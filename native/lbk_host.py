"""Read the local LBK catalog for the browser extension (GPL-3.0-only).

Database lookup adapted from decky-lang-badge main.py at 5ea78967df527934c1d2381bdcda55f47ce32ffe.
"""
import json
from contextlib import closing
import os
from pathlib import Path
import re
import sqlite3
import struct
import sys
from urllib.parse import quote


def registered_launcher():
    if sys.platform != 'win32':
        return None
    import winreg
    try:
        with winreg.OpenKey(winreg.HKEY_CLASSES_ROOT, r'lbk\shell\open\command') as key:
            command = os.path.expandvars(winreg.QueryValueEx(key, None)[0])
        match = re.match(r'^\s*"([^"]+\.exe)"', command, re.I) or re.match(r'^\s*(.+?\.exe)(?:\s|$)', command, re.I)
        return bool(match and Path(match.group(1)).is_file())
    except FileNotFoundError:
        return False
    except OSError:
        return None


def lookup(app_id, appdata, installed):
    if not isinstance(app_id, str) or not re.fullmatch(r'[0-9]{1,12}', app_id):
        raise ValueError('Invalid app ID')
    candidates = [Path(appdata) / name / 'lbk.db' for name in ('lbk-launcher', 'LBK Launcher')]
    path = next((candidate for candidate in candidates if candidate.is_file()), None)
    if not path:
        return {'installed': installed, 'catalog': 'unavailable', 'translations': []}
    try:
        with closing(sqlite3.connect(path.resolve().as_uri() + '?mode=ro', uri=True, timeout=3)) as db:
            db.row_factory = sqlite3.Row
            columns = {row[1] for row in db.execute('PRAGMA table_info(games)')}
            if not {'id', 'steam_app_id', 'team'} <= columns:
                return {'installed': installed, 'catalog': 'unavailable', 'translations': []}
            slug = "COALESCE(NULLIF(slug, ''), id)" if 'slug' in columns else 'id'
            conditions = ['steam_app_id = ?']
            if 'approved' in columns:
                conditions.append('approved = 1')
            if 'hide' in columns and 'user_unlocked' in columns:
                conditions.append('(hide = 0 OR user_unlocked = 1)')
            elif 'hide' in columns:
                conditions.append('hide = 0')
            ordering = []
            if 'translation_progress' in columns:
                ordering.append('COALESCE(translation_progress, 0) DESC')
            if 'downloads' in columns:
                ordering.append('COALESCE(downloads, 0) DESC')
            order_sql = ' ORDER BY ' + ', '.join(ordering) if ordering else ''
            rows = db.execute(f'SELECT {slug} AS slug, team FROM games WHERE ' + ' AND '.join(conditions) + order_sql, (int(app_id),))
            translations = [{'slug': str(row['slug']), 'team': str(row['team'])} for row in rows if row['slug'] and row['team']]
            return {'installed': installed, 'catalog': 'available', 'translations': translations}
    except sqlite3.Error:
        return {'installed': installed, 'catalog': 'unavailable', 'translations': []}


def open_translation(app_id, slug, team, appdata, installed):
    if not isinstance(slug, str) or not isinstance(team, str) or not slug or not team:
        return {'error': 'invalid_translation'}
    result = lookup(app_id, appdata, installed)
    if installed is not True or result['catalog'] != 'available' or {'slug': slug, 'team': team} not in result['translations']:
        return {'error': 'translation_unavailable'}
    if sys.platform != 'win32':
        return {'error': 'unsupported_platform'}
    try:
        os.startfile(f"lbk://games/{quote(slug, safe='')}/{quote(team, safe='')}")
        return {'success': True}
    except OSError:
        return {'error': 'launch_failed'}


def main():
    if sys.platform == 'win32':
        import msvcrt
        msvcrt.setmode(sys.stdin.fileno(), os.O_BINARY)
        msvcrt.setmode(sys.stdout.fileno(), os.O_BINARY)
    try:
        header = sys.stdin.buffer.read(4)
        if len(header) != 4:
            return
        size = struct.unpack('=I', header)[0]
        if size > 4096:
            raise ValueError('Message too large')
        payload = sys.stdin.buffer.read(size)
        if len(payload) != size:
            raise ValueError('Incomplete message')
        request = json.loads(payload)
        appdata = os.environ.get('APPDATA', '')
        installed = registered_launcher()
        if request.get('action') == 'open':
            response = open_translation(request.get('appId'), request.get('slug'), request.get('team'), appdata, installed)
        elif request.get('action') in (None, 'lookup'):
            response = lookup(request.get('appId'), appdata, installed)
        else:
            response = {'error': 'invalid_action'}
    except (ValueError, TypeError, AttributeError, OSError):
        response = {'error': 'lookup_failed'}
    encoded = json.dumps(response, ensure_ascii=False).encode('utf-8')
    sys.stdout.buffer.write(struct.pack('=I', len(encoded)) + encoded)
    sys.stdout.buffer.flush()


if __name__ == '__main__':
    main()
