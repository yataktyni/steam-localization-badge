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


def _parse_vdf_installed_workshop_ids(text):
    ids = set()
    block_match = re.search(r'"WorkshopItemsInstalled"\s*\{(.*?)\n\s*\}', text, re.S)
    if not block_match:
        return ids
    for item_match in re.finditer(r'(?:^|\n)\s*"(\d+)"\s*\{', block_match.group(1)):
        ids.add(item_match.group(1))
    return ids


def _steam_root_candidates():
    candidates = []
    if sys.platform == 'win32':
        import winreg
        for root_hive, sub_key in (
            (winreg.HKEY_CURRENT_USER, r'Software\Valve\Steam'),
            (winreg.HKEY_LOCAL_MACHINE, r'SOFTWARE\WOW6432Node\Valve\Steam'),
        ):
            try:
                with winreg.OpenKey(root_hive, sub_key) as key:
                    val = str(winreg.QueryValueEx(key, 'SteamPath')[0] or '').strip()
                    if val:
                        candidates.append(Path(val))
            except OSError:
                pass
        candidates.append(Path(os.environ.get('PROGRAMFILES(X86)', r'C:\Program Files (x86)')) / 'Steam')
    elif sys.platform == 'darwin':
        candidates.append(Path.home() / 'Library' / 'Application Support' / 'Steam')
    else:
        home = Path.home()
        candidates.extend([
            home / '.local' / 'share' / 'Steam',
            home / '.steam' / 'steam',
            home / '.var' / 'app' / 'com.valvesoftware.Steam' / '.local' / 'share' / 'Steam',
        ])
    return [c for c in candidates if c.is_dir()]


def _read_installed_workshop_ids(app_id):
    ids = set()
    acf_name = f'appworkshop_{app_id}.acf'
    for root in _steam_root_candidates():
        lib_paths = [root]
        vdf = root / 'steamapps' / 'libraryfolders.vdf'
        if vdf.is_file():
            try:
                text = vdf.read_text(encoding='utf-8', errors='ignore')
                for match in re.finditer(r'"path"\s*"([^"]+)"', text):
                    p = Path(match.group(1).replace('\\\\', '\\'))
                    if p.is_dir() and p not in lib_paths:
                        lib_paths.append(p)
            except OSError:
                pass
        for lib in lib_paths:
            acf = lib / 'steamapps' / 'workshop' / acf_name
            if acf.is_file():
                try:
                    ids.update(_parse_vdf_installed_workshop_ids(acf.read_text(encoding='utf-8', errors='ignore')))
                except OSError:
                    pass
    return ids


def _read_installed_cache_ids(db_path):
    cache_dir = Path(db_path).parent / 'installation-cache'
    installed = {}
    if not cache_dir.is_dir():
        return installed
    for entry in cache_dir.iterdir():
        if entry.suffix != '.json' or not entry.is_file():
            continue
        try:
            data = json.loads(entry.read_text(encoding='utf-8'))
            if not isinstance(data, dict):
                continue
            game_path = data.get('gamePath')
            if isinstance(game_path, str) and game_path.strip() and not Path(game_path).is_dir():
                continue
            game_id = str(data.get('gameId') or entry.stem)
            installed[game_id] = data
        except (OSError, ValueError):
            continue
    return installed


def lookup(app_id, appdata, installed):
    if not isinstance(app_id, str) or not re.fullmatch(r'[0-9]{1,12}', app_id):
        raise ValueError('Invalid app ID')
    path = _find_lbk_db(appdata)
    if not path:
        return {'installed': installed, 'installed_any': False, 'has_update_any': False, 'catalog': 'unavailable', 'translations': []}
    try:
        installed_map = _read_installed_cache_ids(path)
        installed_workshop_ids = None
        with closing(sqlite3.connect(path.resolve().as_uri() + '?mode=ro', uri=True, timeout=3)) as db:
            db.row_factory = sqlite3.Row
            columns = {row[1] for row in db.execute('PRAGMA table_info(games)')}
            if not {'id', 'steam_app_id', 'team'} <= columns:
                return {'installed': installed, 'installed_any': False, 'has_update_any': False, 'catalog': 'unavailable', 'translations': []}
            slug_expr = "COALESCE(NULLIF(slug, ''), id) AS slug" if 'slug' in columns else 'id AS slug'
            select_fields = [
                'id',
                slug_expr,
                'name' if 'name' in columns else "'' AS name",
                'team',
                'version' if 'version' in columns else 'NULL AS version',
                'status' if 'status' in columns else "'' AS status",
                'translation_progress' if 'translation_progress' in columns else '0 AS translation_progress',
                'voice_progress' if 'voice_progress' in columns else 'NULL AS voice_progress',
                'voice_archive_path' if 'voice_archive_path' in columns else 'NULL AS voice_archive_path',
                'achievements_archive_path' if 'achievements_archive_path' in columns else 'NULL AS achievements_archive_path',
                'ai' if 'ai' in columns else 'NULL AS ai',
                'workshop_id' if 'workshop_id' in columns else 'NULL AS workshop_id',
            ]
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
            rows = db.execute(
                f"SELECT {', '.join(select_fields)} FROM games WHERE " + ' AND '.join(conditions) + order_sql,
                (int(app_id),),
            ).fetchall()
            translations = []
            installed_any = False
            for row in rows:
                if not row['slug'] or not row['team']:
                    continue
                game_id = str(row['id'])
                workshop_id = str(row['workshop_id'] or '').strip()
                if workshop_id and installed_workshop_ids is None:
                    installed_workshop_ids = _read_installed_workshop_ids(app_id)
                install_record = installed_map.get(game_id)
                is_workshop_installed = bool(workshop_id and installed_workshop_ids and workshop_id in installed_workshop_ids)
                is_installed = (install_record is not None) or is_workshop_installed
                if is_installed:
                    installed_any = True
                voice_prog = row['voice_progress']
                has_voice = bool(row['voice_archive_path']) or (isinstance(voice_prog, int) and voice_prog > 0)
                has_achievements = bool(row['achievements_archive_path'])
                installed_ver = install_record.get('version') if install_record else None
                latest_ver = row['version']
                has_update = bool(
                    is_installed
                    and latest_ver
                    and installed_ver
                    and str(latest_ver).strip() != str(installed_ver).strip()
                )
                translations.append({
                    'id': game_id,
                    'slug': str(row['slug']),
                    'name': str(row['name'] or ''),
                    'team': str(row['team']),
                    'version': latest_ver,
                    'status': str(row['status'] or ''),
                    'translation_progress': int(row['translation_progress'] or 0),
                    'voice_progress': int(voice_prog) if voice_prog is not None else None,
                    'has_voice': has_voice,
                    'has_achievements': has_achievements,
                    'ai': row['ai'],
                    'installed': is_installed,
                    'installed_version': installed_ver,
                    'has_update': has_update,
                })
            return {
                'installed': installed,
                'installed_any': installed_any,
                'has_update_any': any(item['has_update'] for item in translations),
                'catalog': 'available',
                'translations': translations,
            }
    except sqlite3.Error:
        return {'installed': installed, 'installed_any': False, 'has_update_any': False, 'catalog': 'unavailable', 'translations': []}


def open_translation(app_id, slug, team, appdata, installed):
    if not isinstance(slug, str) or not isinstance(team, str) or not slug or not team:
        return {'error': 'invalid_translation'}
    result = lookup(app_id, appdata, installed)
    if installed is not True or result['catalog'] != 'available' or not any(
        item.get('slug') == slug and item.get('team') == team for item in result['translations']
    ):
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
