#!/usr/bin/env python3
"""Build a reviewable Chrome extension ZIP from the development build allowlist."""
import json
import zipfile
from pathlib import Path

from watch import FILES, ROOT, ensure_native_archive, validate_manifest


def main():
    ensure_native_archive()
    manifest = json.loads((ROOT / 'manifest.json').read_text())
    validate_manifest(manifest, FILES)
    output = ROOT / 'dist' / f"steam-localization-badge-{manifest['version']}.zip"
    output.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED) as archive:
        for name in (*FILES, 'LICENSE'):
            info = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            archive.writestr(info, (ROOT / name).read_bytes())
    print(output)


if __name__ == '__main__':
    main()
