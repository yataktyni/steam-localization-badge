from pathlib import Path
import shutil
import subprocess
import unittest


class PrystanokLuaTests(unittest.TestCase):
    def test_lookup_validates_sources_and_caches(self):
        lua = shutil.which('luajit')
        if not lua:
            self.skipTest('luajit unavailable')
        backend = Path('millennium-plugin/backend/main.lua').resolve()
        script = r'''
package.preload.millennium = function() return {} end
package.preload.logger = function() return { info=function() end, warn=function() end } end
local requests = 0
package.preload.http = function() return { get=function(url) requests=requests+1; return {status=200,body="sample"} end } end
package.preload.fs = function() return {} end
package.preload.utils = function() return {time=function() return 1000 end} end
local last
package.preload.json = function() return {encode=function(v) last=v; return "ok" end, decode=function()
  return { ["367520"] = {
    KuliGame={Url="https://kuli.com.ua/hollow-knight",Localization="Unofficial, Text"},
    LbkLauncherGame={Url="https://lbklauncher.com/games/hollow_knight",Descriptor="Standalone, Completed",Localization="Text, NoAi"}
  }, ["367521"] = { LbkLauncherGame={Url="https://lbklauncher.com.evil/games/x",Descriptor="Completed",Localization="Text"} } }
end} end
dofile(BACKEND)
GetPrystanok("367520")
assert(last.kuli.url == "https://kuli.com.ua/hollow-knight")
assert(last.lbk.url == "https://lbklauncher.com/games/hollow_knight")
GetPrystanok("367520")
assert(requests == 1)
GetPrystanok("367521")
assert(last.lbk == nil)
GetPrystanok("../1")
assert(last.error and requests == 2)
'''.replace('BACKEND', repr(str(backend)))
        result = subprocess.run([lua, '-e', script], text=True, capture_output=True)
        self.assertEqual(result.returncode, 0, result.stderr)
