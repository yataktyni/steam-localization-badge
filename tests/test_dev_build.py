import json
import tempfile
import struct
import zipfile
from html.parser import HTMLParser
import unittest
from pathlib import Path
from unittest.mock import patch

from dev import watch


class DevBuildTests(unittest.TestCase):
    def test_missing_manifest_file_does_not_replace_existing_build(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            output = root / 'output'
            output.mkdir()
            (output / 'manifest.json').write_text('previous')
            (root / 'manifest.json').write_text(json.dumps({
                'background': {'service_worker': 'background.js'},
                'options_ui': {'page': 'options.html'},
                'content_scripts': [{'js': ['content.js']}],
            }))
            (root / 'background.js').write_text('background')
            (root / 'content.js').write_text('content')
            (root / 'dev').mkdir()
            (root / 'dev' / 'dev-background.js').write_text('dev')
            with patch.object(watch, 'ROOT', root), patch.object(watch, 'OUTPUT', output), \
                 patch.object(watch, 'FILES', ('background.js', 'content.js', 'manifest.json')), \
                 patch.object(watch, 'DEV_FILES', ('dev-background.js',)):
                with self.assertRaisesRegex(ValueError, 'options.html'):
                    watch.build()
            self.assertEqual((output / 'manifest.json').read_text(), 'previous')

    def test_activated_message_is_outside_hidden_promo_form(self):
        class PromoParser(HTMLParser):
            def __init__(self):
                super().__init__()
                self.stack = []
                self.activated_parent = None
                self.activated_text = ''

            def handle_starttag(self, tag, attrs):
                attrs = dict(attrs)
                if tag not in {'input', 'link', 'meta', 'br', 'img'}:
                    self.stack.append((tag, attrs.get('id')))
                if attrs.get('id') == 'promoActivated':
                    self.activated_parent = [item[1] for item in self.stack[:-1]]

            def handle_endtag(self, tag):
                if self.stack and self.stack[-1][0] == tag:
                    self.stack.pop()

            def handle_data(self, data):
                if any(item[1] == 'promoActivated' for item in self.stack):
                    self.activated_text += data

        parser = PromoParser()
        parser.feed((watch.ROOT / 'options.html').read_text(encoding='utf-8'))
        self.assertIsNotNone(parser.activated_parent)
        self.assertNotIn('promoLocked', parser.activated_parent)
        self.assertIn('розблоковано', parser.activated_text)

    def test_native_archive_is_generated_from_sources_and_updates(self):
        from io import BytesIO

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'native').mkdir()
            for name in watch.NATIVE_FILES:
                (root / 'native' / name).write_bytes(name.encode())
            with patch.object(watch, 'ROOT', root):
                watch.ensure_native_archive()
                first = (root / 'native' / 'lbk-setup.zip').read_bytes()
                watch.ensure_native_archive()
                self.assertEqual(first, (root / 'native' / 'lbk-setup.zip').read_bytes())
                (root / 'native' / 'lbk_host.py').write_bytes(b'updated')
                watch.ensure_native_archive()
                with zipfile.ZipFile(BytesIO((root / 'native' / 'lbk-setup.zip').read_bytes())) as archive:
                    self.assertEqual(set(archive.namelist()), set(watch.NATIVE_FILES))
                    self.assertEqual(archive.read('lbk_host.py'), b'updated')

    def test_release_includes_localized_store_metadata(self):
        manifest = json.loads((watch.ROOT / 'manifest.json').read_text(encoding='utf-8'))
        self.assertEqual(manifest['default_locale'], 'en')
        self.assertEqual(manifest['name'], '__MSG_extensionName__')
        self.assertEqual(manifest['description'], '__MSG_extensionDescription__')
        for language in ('en', 'uk'):
            name = f'_locales/{language}/messages.json'
            self.assertIn(name, watch.FILES)
            messages = json.loads((watch.ROOT / name).read_text(encoding='utf-8'))
            self.assertTrue(messages['extensionName']['message'])
            self.assertTrue(messages['extensionDescription']['message'])
            self.assertLessEqual(len(messages['extensionDescription']['message']), 132)

    def test_release_tags_must_match_chrome_version(self):
        from dev.release_version import validate

        validate('v0.2.9', '0.2.9')
        for tag, version in [('v0.2.8', '0.2.9'), ('v0.0.0', '0.0.0'), ('v01.2.3', '01.2.3'), ('v1.65536.0', '1.65536.0'), ('v1.2.3-rc.1', '1.2.3-rc.1')]:
            with self.subTest(tag=tag), self.assertRaises(ValueError):
                validate(tag, version)

    def test_release_package_contains_manifest_icons_and_no_dev_files(self):
        from subprocess import run
        import sys

        run([sys.executable, 'dev/package.py'], check=True, capture_output=True)
        manifest = json.loads((watch.ROOT / 'manifest.json').read_text())
        package = watch.ROOT / 'dist' / f"steam-localization-badge-{manifest['version']}.zip"
        first = package.read_bytes()
        run([sys.executable, 'dev/package.py'], check=True, capture_output=True)
        self.assertEqual(first, package.read_bytes())
        with zipfile.ZipFile(package) as archive:
            names = set(archive.namelist())
            self.assertTrue(all('\\' not in name for name in names))
            self.assertFalse(any(name.startswith(('.git/', '.agent/', '.dev-extension/', 'tests/', 'millennium-plugin/')) for name in names))
            for size, name in manifest['icons'].items():
                data = archive.read(name)
                self.assertEqual(data[:8], b'\x89PNG\r\n\x1a\n')
                self.assertEqual(struct.unpack('>II', data[16:24]), (int(size), int(size)))
            self.assertTrue(set(manifest['action']['default_icon'].values()).issubset(names))
            from io import BytesIO
            with zipfile.ZipFile(BytesIO(archive.read('native/lbk-setup.zip'))) as native:
                self.assertEqual(set(native.namelist()), set(watch.NATIVE_FILES))
                for name in watch.NATIVE_FILES:
                    self.assertEqual(native.read(name), (watch.ROOT / 'native' / name).read_bytes())

    def test_millennium_package_builds_separately_and_contains_required_files(self):
        from subprocess import run
        import sys

        run([sys.executable, 'dev/package.py'], check=True, capture_output=True)
        manifest = json.loads((watch.ROOT / 'manifest.json').read_text(encoding='utf-8'))
        package = watch.ROOT / 'dist' / f"steam-localization-badge-millennium-{manifest['version']}.zip"
        self.assertTrue(package.is_file())
        with zipfile.ZipFile(package) as archive:
            names = set(archive.namelist())
            expected_flags = {f'flags/{path.name}' for path in (watch.ROOT / 'millennium-plugin' / 'flags').glob('*.svg')}
            self.assertGreaterEqual(len(expected_flags), 29)
            self.assertEqual(
                names,
                {
                    'plugin.json',
                    'backend/main.lua',
                    'backend/lbk_query.py',
                    '.millennium/Dist/index.js',
                    '.millennium/Dist/webkit.js',
                    'README.md',
                    'LICENSE',
                    'flags/LICENSE',
                    *expected_flags,
                },
            )
            plugin_manifest = json.loads(archive.read('plugin.json').decode('utf-8'))
            self.assertEqual(plugin_manifest['name'], 'steam-localization-badge')
            self.assertEqual(plugin_manifest['backendType'], 'lua')
            self.assertEqual(plugin_manifest['version'], manifest['version'])


if __name__ == '__main__':
    unittest.main()
