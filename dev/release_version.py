#!/usr/bin/env python3
"""Validate release tags against the extension manifest."""
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent


def validate(tag, version):
    match = re.fullmatch(r'v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)', tag)
    if not match or any(int(part) > 65535 for part in match.groups()) or not any(int(part) for part in match.groups()):
        raise ValueError('Expected a Chrome-compatible tag in the form v1.2.3')
    if tag[1:] != version:
        raise ValueError('Release tag must match manifest.json version')


def main():
    if len(sys.argv) != 2:
        raise SystemExit('Usage: python dev/release_version.py v1.2.3')
    manifest = json.loads((ROOT / 'manifest.json').read_text(encoding='utf-8'))
    try:
        validate(sys.argv[1], manifest['version'])
    except ValueError as error:
        raise SystemExit(str(error)) from error
    print(f"Verified {sys.argv[1]}")


if __name__ == '__main__':
    main()
