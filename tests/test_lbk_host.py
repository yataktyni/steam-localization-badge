import json
from contextlib import closing
import os
from pathlib import Path
import sqlite3
import struct
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from native.lbk_host import lookup, open_translation, registered_launcher


class LbkHostTests(unittest.TestCase):
    def test_catalog_lookup_and_filters(self):
        with tempfile.TemporaryDirectory() as temp:
            directory = Path(temp) / 'lbk-launcher'
            directory.mkdir()
            with closing(sqlite3.connect(directory / 'lbk.db')) as db, db:
                db.execute('CREATE TABLE games (id TEXT, steam_app_id INTEGER, slug TEXT, team TEXT, approved INTEGER, hide INTEGER, user_unlocked INTEGER, translation_progress INTEGER)')
                db.executemany('INSERT INTO games VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [
                    ('1', 490110, 'the_precinct', 'DELAWAR, DenK0_UA', 1, 0, 0, 100),
                    ('2', 490110, 'hidden', 'Other', 1, 1, 0, 50),
                    ('3', 490110, 'unapproved', 'Other', 0, 0, 0, 50),
                    ('4', 1, 'different', 'Other', 1, 0, 0, 100),
                ])
            result = lookup('490110', temp, True)
            self.assertEqual([(item['slug'], item['team']) for item in result['translations']], [('the_precinct', 'DELAWAR, DenK0_UA')])
            self.assertEqual(result['translations'][0]['translation_progress'], 100)
            self.assertEqual(result['catalog'], 'available')
            self.assertEqual(lookup('20', temp, True)['translations'], [])
            with self.assertRaises(ValueError):
                lookup('1 OR 1=1', temp, True)

    def test_lookup_returns_rich_metadata_and_installed_update_state(self):
        with tempfile.TemporaryDirectory() as temp:
            directory = Path(temp) / 'lbk-launcher'
            cache_dir = directory / 'installation-cache'
            cache_dir.mkdir(parents=True)
            (cache_dir / 'g1.json').write_text(json.dumps({'gameId': 'g1', 'version': '1.0'}), encoding='utf-8')
            with closing(sqlite3.connect(directory / 'lbk.db')) as db, db:
                db.execute(
                    'CREATE TABLE games (id TEXT, steam_app_id INTEGER, slug TEXT, name TEXT, team TEXT, version TEXT, status TEXT, '
                    'translation_progress INTEGER, voice_progress INTEGER, voice_archive_path TEXT, achievements_archive_path TEXT, ai TEXT, approved INTEGER)'
                )
                db.execute(
                    'INSERT INTO games VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                    ('g1', 1030300, 'silksong', 'Silksong', 'Laki Team', '1.1', 'released', 100, 75, 'voice.zip', 'ach.zip', 'DeepL', 1),
                )
            result = lookup('1030300', temp, True)
            self.assertTrue(result['installed_any'])
            self.assertTrue(result['has_update_any'])
            tr = result['translations'][0]
            self.assertEqual(tr['version'], '1.1')
            self.assertEqual(tr['installed_version'], '1.0')
            self.assertTrue(tr['has_update'])
            self.assertTrue(tr['has_voice'])
            self.assertEqual(tr['voice_progress'], 75)
            self.assertTrue(tr['has_achievements'])
            self.assertEqual(tr['ai'], 'DeepL')


    def test_lookup_closes_the_read_only_connection(self):
        with tempfile.TemporaryDirectory() as temp:
            directory = Path(temp) / 'lbk-launcher'
            directory.mkdir()
            with closing(sqlite3.connect(directory / 'lbk.db')) as db, db:
                db.execute('CREATE TABLE games (id TEXT, steam_app_id INTEGER, team TEXT)')
            connections = []
            original = sqlite3.connect

            def track(*args, **kwargs):
                db = original(*args, **kwargs)
                connections.append(db)
                return db

            with patch('native.lbk_host.sqlite3.connect', side_effect=track):
                lookup('490110', temp, True)
            self.assertEqual(len(connections), 1)
            with self.assertRaises(sqlite3.ProgrammingError):
                connections[0].execute('SELECT 1')

    def test_open_requires_matching_local_translation(self):
        with tempfile.TemporaryDirectory() as temp:
            directory = Path(temp) / 'lbk-launcher'
            directory.mkdir()
            with closing(sqlite3.connect(directory / 'lbk.db')) as db, db:
                db.execute('CREATE TABLE games (id TEXT, steam_app_id INTEGER, slug TEXT, team TEXT, approved INTEGER)')
                db.execute('INSERT INTO games VALUES (?, ?, ?, ?, ?)', ('1', 490110, 'the_precinct', 'DELAWAR, DenK0_UA', 1))
            with patch('native.lbk_host.sys.platform', 'win32'), patch('native.lbk_host.os.startfile', create=True) as start:
                result = open_translation('490110', 'the_precinct', 'DELAWAR, DenK0_UA', temp, True)
                self.assertTrue(result['success'])
                start.assert_called_once_with('lbk://games/the_precinct/DELAWAR%2C%20DenK0_UA')
                self.assertEqual(open_translation('490110', 'other', 'DELAWAR, DenK0_UA', temp, True)['error'], 'translation_unavailable')
                self.assertEqual(open_translation('490110', 'the_precinct', 'DELAWAR, DenK0_UA', temp, False)['error'], 'translation_unavailable')
                self.assertEqual(start.call_count, 1)

            with patch('native.lbk_host.sys.platform', 'darwin'), patch('native.lbk_host.subprocess.Popen') as popen:
                result = open_translation('490110', 'the_precinct', 'DELAWAR, DenK0_UA', temp, True)
                self.assertTrue(result['success'])
                popen.assert_called_once()
                self.assertEqual(popen.call_args.args[0], ['open', 'lbk://games/the_precinct/DELAWAR%2C%20DenK0_UA'])

            with patch('native.lbk_host.sys.platform', 'linux'), patch('native.lbk_host._find_linux_launcher', return_value=('xdg', 'lbk.desktop')), patch('native.lbk_host.subprocess.Popen') as popen:
                result = open_translation('490110', 'the_precinct', 'DELAWAR, DenK0_UA', temp, True)
                self.assertTrue(result['success'])
                popen.assert_called_once()
                self.assertEqual(popen.call_args.args[0], ['xdg-open', 'lbk://games/the_precinct/DELAWAR%2C%20DenK0_UA'])

    def test_posix_installer_creates_manifest_and_preserves_origins(self):
        with tempfile.TemporaryDirectory() as temp:
            home = Path(temp)
            first = 'a' * 32
            second = 'b' * 32
            env = {**os.environ, 'HOME': str(home), 'XDG_DATA_HOME': str(home / '.local' / 'share'), 'XDG_CONFIG_HOME': str(home / '.config')}
            subprocess.run(['sh', 'native/install.sh', '-e', first], check=True, env=env, capture_output=True)
            subprocess.run(['sh', 'native/install.sh', '-e', second], check=True, env=env, capture_output=True)
            manifest_path = home / '.local' / 'share' / 'steam-localization-badge' / 'native' / 'manifest.json'
            manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
            self.assertEqual(manifest['allowed_origins'], [f'chrome-extension://{first}/', f'chrome-extension://{second}/'])
            self.assertTrue(Path(manifest['path']).is_file())
            self.assertTrue((home / '.config' / 'google-chrome' / 'NativeMessagingHosts' / 'com.steam_localization_badge.lbk.json').exists())

    def test_native_protocol_and_missing_database(self):
        with tempfile.TemporaryDirectory() as temp:
            msg = json.dumps({'appId': '490110'}).encode()
            process = subprocess.run([sys.executable, 'native/lbk_host.py'], input=struct.pack('=I', len(msg)) + msg,
                                     capture_output=True, check=True, env={**os.environ, 'APPDATA': temp})
            length = struct.unpack('=I', process.stdout[:4])[0]
            result = json.loads(process.stdout[4:])
            self.assertEqual(length, len(process.stdout) - 4)
            self.assertEqual(result['catalog'], 'unavailable')
            self.assertEqual(result['installed'], registered_launcher())


if __name__ == '__main__':
    unittest.main()
