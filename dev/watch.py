#!/usr/bin/env python3
"""Build and watch a separate unpacked development extension."""
import hashlib
import io
import json
import time
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / '.dev-extension'
FLAGS = tuple(path.relative_to(ROOT).as_posix() for path in sorted((ROOT / 'flags').glob('*.svg'))) + ('flags/LICENSE',)
ICONS = tuple(f'icons/icon{size}.png' for size in (16, 32, 48, 128))
LOCALES = tuple(path.relative_to(ROOT).as_posix() for path in sorted((ROOT / '_locales').glob('*/messages.json')))
FILES = FLAGS + ICONS + LOCALES + ('LICENSE-ultimate-steam-enhancer', 'background.js', 'languages.js', 'translations.js', 'content.js', 'content.css', 'tiles.js', 'library.js', 'options.html', 'options.js', 'options.css', 'flag-ukraine.png', 'native/lbk-setup.zip', 'manifest.json')
DEV_FILES = ()
NATIVE_FILES = ('Install-LBK-Bridge.cmd', 'install.ps1', 'host.cmd', 'install.sh', 'host.sh', 'lbk_host.py')


def ensure_native_archive():
    # Rebuild from source so the downloaded installer cannot drift from the host code.
    output = io.BytesIO()
    with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED) as archive:
        for name in NATIVE_FILES:
            info = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            archive.writestr(info, (ROOT / 'native' / name).read_bytes())
    target = ROOT / 'native' / 'lbk-setup.zip'
    data = output.getvalue()
    if target.exists() and target.read_bytes() == data:
        return
    temp_path = None
    try:
        with tempfile.NamedTemporaryFile(dir=target.parent, prefix='.lbk-setup-', delete=False) as temporary:
            temp_path = Path(temporary.name)
            temporary.write(data)
        temp_path.replace(target)
    finally:
        if temp_path is not None:
            temp_path.unlink(missing_ok=True)


def validate_manifest(manifest, names):
    from fnmatch import fnmatchcase

    required = {manifest['background']['service_worker'], manifest['options_ui']['page']}
    required.update(manifest.get('icons', {}).values())
    required.update(manifest.get('action', {}).get('default_icon', {}).values())
    for script in manifest['content_scripts']:
        required.update(script.get('js', []))
        required.update(script.get('css', []))
    for resource in manifest.get('web_accessible_resources', []):
        for name in resource['resources']:
            if '*' in name:
                if not any(fnmatchcase(candidate, name) for candidate in names):
                    raise ValueError(f'Missing build files for pattern: {name}')
            else:
                required.add(name)
    missing = required - set(names)
    if missing:
        raise ValueError(f'Missing build files: {sorted(missing)}')


def build():
    contents = {name: (ROOT / name).read_bytes() for name in FILES}
    dev_contents = {name: (ROOT / 'dev' / name).read_bytes() for name in DEV_FILES}
    revision = hashlib.sha256(b''.join(contents.values()) + b''.join(dev_contents.values())).hexdigest()
    manifest = json.loads(contents['manifest.json'])
    validate_manifest(manifest, contents)

    OUTPUT.mkdir(exist_ok=True)

    def write_atomic(name, data):
        target = OUTPUT / name
        target.parent.mkdir(parents=True, exist_ok=True)
        temporary = target.with_name(f'.{target.name}.tmp')
        temporary.write_bytes(data)
        temporary.replace(target)

    for name in FILES[:-1]:
        write_atomic(name, contents[name])
    for name in DEV_FILES:
        write_atomic(name, dev_contents[name])
    write_atomic('manifest.json', (json.dumps(manifest, indent=2) + '\n').encode())
    write_atomic('revision.txt', f"{manifest['version']}:{revision}".encode())
    return revision


def main():
    last = None
    print(f'Watching {ROOT}; load unpacked extension from {OUTPUT}', flush=True)
    while True:
        try:
            ensure_native_archive()
            contents = [(ROOT / name).read_bytes() for name in FILES] + [(ROOT / 'dev' / name).read_bytes() for name in DEV_FILES]
            revision = hashlib.sha256(b''.join(contents)).hexdigest()
            if revision != last:
                last = build()
                print(f'Development extension updated: {last[:12]}', flush=True)
        except (OSError, ValueError) as error:
            print(f'Waiting for valid source files: {error}', flush=True)
        time.sleep(1)


if __name__ == '__main__':
    main()
