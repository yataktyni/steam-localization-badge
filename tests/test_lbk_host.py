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
            self.assertEqual(result['translations'], [{'slug': 'the_precinct', 'team': 'DELAWAR, DenK0_UA'}])
            self.assertEqual(result['catalog'], 'available')
            self.assertEqual(lookup('20', temp, True)['translations'], [])
            with self.assertRaises(ValueError):
                lookup('1 OR 1=1', temp, True)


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
