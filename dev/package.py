#!/usr/bin/env python3
"""Build a reviewable Chrome extension ZIP from the development build allowlist."""
import json
import zipfile
from pathlib import Path

from watch import FILES, ROOT, ensure_native_archive, validate_manifest


MILLENNIUM_ROOT = ROOT / 'millennium-plugin'
MILLENNIUM_FILES = (
    'plugin.json',
    'backend/main.lua',
    'backend/lbk_query.py',
    '.millennium/Dist/index.js',
    '.millennium/Dist/webkit.js',
    'README.md',
    'flags/LICENSE',
) + tuple(
    path.relative_to(MILLENNIUM_ROOT).as_posix()
    for path in sorted((MILLENNIUM_ROOT / 'flags').glob('*.svg'))
)


def _write_zip_entry(archive, name, data):
    info = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
    info.compress_type = zipfile.ZIP_DEFLATED
    info.external_attr = 0o644 << 16
    archive.writestr(info, data)


def build_extension_package(manifest):
    output = ROOT / 'dist' / f"steam-localization-badge-{manifest['version']}.zip"
    output.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED) as archive:
        for name in (*FILES, 'LICENSE'):
            _write_zip_entry(archive, name, (ROOT / name).read_bytes())
    return output


def build_millennium_package(version):
    plugin_manifest = json.loads((MILLENNIUM_ROOT / 'plugin.json').read_text(encoding='utf-8'))
    if plugin_manifest.get('backendType') != 'lua':
        raise ValueError('Millennium plugin must declare backendType=lua')
    for name in MILLENNIUM_FILES:
        if not (MILLENNIUM_ROOT / name).is_file():
            raise ValueError(f'Missing Millennium plugin file: {name}')

    output = ROOT / 'dist' / f'steam-localization-badge-millennium-{version}.zip'
    output.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED) as archive:
        for name in MILLENNIUM_FILES:
            if name == 'plugin.json':
                data = (json.dumps({**plugin_manifest, 'version': version}, indent=2) + '\n').encode('utf-8')
            else:
                data = (MILLENNIUM_ROOT / name).read_bytes()
            _write_zip_entry(archive, name, data)
        _write_zip_entry(archive, 'LICENSE', (ROOT / 'LICENSE').read_bytes())
    return output


def main():
    ensure_native_archive()
    manifest = json.loads((ROOT / 'manifest.json').read_text())
    validate_manifest(manifest, FILES)
    extension_zip = build_extension_package(manifest)
    millennium_zip = build_millennium_package(manifest['version'])
    print(extension_zip)
    print(millennium_zip)


if __name__ == '__main__':
    main()
