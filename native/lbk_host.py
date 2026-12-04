"""Read the local LBK catalog for the browser extension (GPL-3.0-only).

Database lookup adapted from decky-lang-badge main.py at 5ea78967df527934c1d2381bdcda55f47ce32ffe.
"""
import json
from contextlib import closing
import glob
import os
from pathlib import Path
import re
import shutil
import sqlite3
import struct
import subprocess
import sys
from urllib.parse import quote


def _find_linux_launcher():
    home = Path.home()
    for base in (home / 'Applications', home / '.local' / 'bin', home / 'Downloads'):
        if base.is_dir():
            for p in sorted(base.iterdir()):
                if 'lbk' in p.name.lower() and p.name.lower().endswith('.appimage') and p.is_file():
                    return ('appimage', str(p))
    for flatpak_root in (
        home / '.local' / 'share' / 'flatpak' / 'app' / 'com.lbk.launcher',
        Path('/var/lib/flatpak/app/com.lbk.launcher'),
    ):
        if flatpak_root.is_dir():
            return ('flatpak', 'com.lbk.launcher')
    if shutil.which('xdg-mime'):
        try:
            res = subprocess.run(['xdg-mime', 'query', 'default', 'x-scheme-handler/lbk'],
                                 capture_output=True, text=True, timeout=2)
            if res.returncode == 0 and res.stdout.strip():
                return ('xdg', res.stdout.strip())
        except OSError:
            pass
    return None


def _find_macos_launcher():
    home = Path.home()
    for app_path in (
        home / 'Applications' / 'LBK Launcher.app',
        Path('/Applications/LBK Launcher.app'),
    ):
        if app_path.is_dir():
            return str(app_path)
    return None


def registered_launcher():
    if sys.platform == 'win32':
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
    if sys.platform == 'darwin':
        return bool(_find_macos_launcher())
    if sys.platform.startswith('linux'):
        return bool(_find_linux_launcher())
    return None


def _find_lbk_db(appdata):
    candidates = []
    if appdata:
        candidates.extend([Path(appdata) / name / 'lbk.db' for name in ('lbk-launcher', 'LBK Launcher')])
    home = Path.home()
    if sys.platform == 'darwin':
        app_support = home / 'Library' / 'Application Support'
        candidates.extend([app_support / name / 'lbk.db' for name in ('lbk-launcher', 'LBK Launcher')])
    elif sys.platform != 'win32':
        candidates.extend([
            home / '.config' / 'lbk-launcher' / 'lbk.db',
            home / '.config' / 'LBK Launcher' / 'lbk.db',
            home / '.var' / 'app' / 'com.lbk.launcher' / 'config' / 'lbk-launcher' / 'lbk.db',
            home / '.var' / 'app' / 'com.lbk.launcher' / 'config' / 'LBK Launcher' / 'lbk.db',
        ])
    return next((candidate for candidate in candidates if candidate.is_file()), None)


def lookup(app_id, appdata, installed):
    if not isinstance(app_id, str) or not re.fullmatch(r'[0-9]{1,12}', app_id):
        raise ValueError('Invalid app ID')
    path = _find_lbk_db(appdata)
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
    deep_link = f"lbk://games/{quote(slug, safe='')}/{quote(team, safe='')}"
    try:
        if sys.platform == 'win32':
            os.startfile(deep_link)
            return {'success': True}
        if sys.platform == 'darwin':
            subprocess.Popen(['open', deep_link], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return {'success': True}
        if sys.platform.startswith('linux'):
            launcher = _find_linux_launcher()
            if launcher and launcher[0] == 'xdg':
                subprocess.Popen(['xdg-open', deep_link], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            elif launcher and launcher[0] == 'appimage':
                subprocess.Popen([launcher[1], deep_link], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            elif launcher and launcher[0] == 'flatpak':
                subprocess.Popen(['flatpak', 'run', launcher[1], deep_link], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            else:
                subprocess.Popen(['xdg-open', deep_link], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return {'success': True}
        return {'error': 'unsupported_platform'}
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
