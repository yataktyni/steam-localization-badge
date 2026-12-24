-- Steam Localization Badge - Millennium Lua Backend (GPL-3.0-only)
local millennium = require("millennium")
local logger = require("logger")
local http = require("http")
local json = require("json")
local fs = require("fs")
local utils = require("utils")

local CACHE_TTL_SEC = 21600
local LBK_CACHE_TTL_SEC = 120
local HTTP_HEADERS = {
    ["User-Agent"] = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    ["Accept"] = "text/html,application/json",
}

local kuli_cache = {}
local zog_index_cache = {}
local lbk_cache = nil
local lbk_cache_ts = 0

local function safe_json_decode(raw)
    if type(raw) ~= "string" or raw == "" then
        return nil
    end
    local ok, data = pcall(json.decode, raw)
    if ok then
        return data
    end
    return nil
end

local function normalize_title(value)
    if type(value) ~= "string" then
        return ""
    end
    local s = value:gsub("<[^>]*>", " ")
    s = s:gsub("&amp;", "&"):gsub("&quot;", '"'):gsub("&apos;", "'"):gsub("&#39;", "'"):gsub("&#x27;", "'")
    s = s:gsub("&lt;", "<"):gsub("&gt;", ">"):gsub("&nbsp;", " ")
    s = s:gsub("%s+", " ")
    return utils.trim(s):lower()
end

local function slugify(name)
    if type(name) ~= "string" then
        return ""
    end
    local s = name
    s = s:gsub("%s*%([Ss]hortcut%)$", ""):gsub("%s*%([Nn]on%-[Ss]team%)$", "")
    s = s:gsub("%s*%([Aa]pp%)$", ""):gsub("%s*%([Gg]ame%)$", "")
    s = s:gsub("%s*[Vv]er?%.?%s*%d+[%d%.]*$", "")
    for _, suffix in ipairs({
        "Remastered", "Definitive Edition", "Director's Cut", "Enhanced Edition",
        "Game of the Year", "GOTY", "Special Edition", "Legendary Edition",
        "Complete Edition", "Deluxe Edition", "Ultimate Edition",
    }) do
        local esc = suffix:gsub("([^%w])", "%%%1")
        s = s:gsub("%s+" .. esc .. "$", "")
    end
    s = utils.trim(s):lower()
    s = s:gsub("[':’]", ""):gsub("&", "and"):gsub("[^a-z0-9]+", "-"):gsub("^%-+", ""):gsub("%-+$", "")
    return s
end

local function parse_kuli_page(html, expected_name, slug)
    if type(html) ~= "string" or html == "" then
        return nil, false
    end
    local lower = html:lower()
    if lower:find("page%-not%-found", 1) or lower:find("сторінку не знайдено", 1, true) then
        return nil, false
    end
    if not (lower:find("product%-details%-page") or lower:find("product%-essential") or lower:find("item__instruction%-main")) then
        return nil, false
    end
    local title = html:match("<[Hh]1[^>]*class=[\"'][^\"']*product%-title%-name[^\"']*[\"'][^>]*>(.-)</[Hh]1>")
    if not title then
        return nil, true
    end
    if normalize_title(title) ~= normalize_title(expected_name) then
        return nil, false
    end
    local status = lower:find("item__instruction%-main") and "community" or "official"
    return { status = status, url = "https://kuli.com.ua/" .. slug }, false
end

local function fetch_url(url)
    local resp, err = http.get(url, { timeout = 10, headers = HTTP_HEADERS })
    if not resp then
        return nil, 0, err or "request failed"
    end
    return resp.body or "", tonumber(resp.status) or 0, nil
end

local prystanok_cache = {}
local prystanok_retry_after = 0
function GetPrystanok(app_id)
    app_id = tostring(app_id or "")
    if not app_id:match("^%d+$") or #app_id > 10 or tonumber(app_id) > 4294967295 then return json.encode({ error = true }) end
    local cached = prystanok_cache[app_id]
    local now = utils.time()
    if cached and now - cached.ts < 600 then return json.encode(cached.value) end
    if now < prystanok_retry_after then return json.encode({ error = true }) end
    local body, code = fetch_url("https://prystanok.com.ua/api/games/steam?appids=" .. app_id)
    if code == 429 then prystanok_retry_after = now + 60 end
    if code ~= 200 then return json.encode({ error = true }) end
    local data = safe_json_decode(body)
    local game = type(data) == "table" and data[app_id] or nil
    if type(game) ~= "table" then return json.encode({ error = true }) end
    local function read_game(entry, host)
        if type(entry) ~= "table" or type(entry.Url) ~= "string" or not entry.Url:match("^https://" .. host .. "/") then return nil end
        local flags = type(entry.Localization) == "string" and entry.Localization or ""
        if not flags:match("%f[%a]Text%f[%A]") and not flags:match("%f[%a]Audio%f[%A]") then return nil end
        local descriptor = type(entry.Descriptor) == "string" and entry.Descriptor or ""
        if descriptor:match("%f[%a]Planned%f[%A]") then return nil end
        return { url = entry.Url, flags = flags, descriptor = descriptor }
    end
    local value = { kuli = read_game(game.KuliGame, "kuli%.com%.ua"), lbk = read_game(game.LbkLauncherGame, "lbklauncher%.com") }
    prystanok_cache[app_id] = { ts = now, value = value }
    return json.encode(value)
end

function CheckKuli(name)
    local ok, out = pcall(function()
        if type(name) ~= "string" or utils.trim(name) == "" then
            return json.encode({ result = json.null })
        end
        local key = normalize_title(name)
        local now = utils.time()
        local cached = kuli_cache[key]
        if cached and (now - cached.ts) < CACHE_TTL_SEC then
            return json.encode({ result = cached.value or json.null })
        end

        local slug = slugify(name)
        if slug ~= "" then
            local body, code = fetch_url("https://kuli.com.ua/" .. slug)
            if code ~= 404 then
                if code < 200 or code >= 300 then
                    return json.encode({ error = true })
                end
                local parsed, missing_title = parse_kuli_page(body, name, slug)
                if missing_title then
                    return json.encode({ error = true })
                end
                if parsed then
                    kuli_cache[key] = { value = parsed, ts = now }
                    return json.encode({ result = parsed })
                end
            end
        end

        local search_url = "https://kuli.com.ua/games?query=" .. utils.url_encode(name)
        local sbody, scode = fetch_url(search_url)
        if scode < 200 or scode >= 300 then
            return json.encode({ error = true })
        end

        local matched_slug = nil
        for href, inner in sbody:gmatch('<a[^>]*href=["\']/([a-z0-9%-]+)["\'][^>]*>(.-)</a>') do
            local title = inner:match("<[Hh][1-6][^>]*class=[\"'][^\"']*product%-title[^\"']*[\"'][^>]*>(.-)</[Hh][1-6]>")
            if title and normalize_title(title) == key then
                matched_slug = href
                break
            end
        end

        if matched_slug and matched_slug ~= slug then
            local body, code = fetch_url("https://kuli.com.ua/" .. matched_slug)
            if code >= 200 and code < 300 then
                local parsed = parse_kuli_page(body, name, matched_slug)
                if parsed then
                    kuli_cache[key] = { value = parsed, ts = now }
                    return json.encode({ result = parsed })
                end
            elseif code ~= 404 then
                return json.encode({ error = true })
            end
        end

        kuli_cache[key] = { value = false, ts = now }
        return json.encode({ result = json.null })
    end)
    if not ok then
        logger:warn("[SLB] CheckKuli error: " .. tostring(out))
        return json.encode({ error = true })
    end
    return out
end

function CheckZog(name)
    local ok, out = pcall(function()
        if type(name) ~= "string" or utils.trim(name) == "" then
            return json.encode({ url = json.null })
        end
        local trimmed = utils.trim(name)
        local lower = trimmed:lower()
        local first_word = lower:match("^(%S+)") or ""
        if first_word == "" then
            return json.encode({ url = json.null })
        end
        local is_cyrillic = first_word:find("[\192-\255\168\184]") ~= nil
        local pages = {}
        if is_cyrillic then
            table.insert(pages, "https://www.zoneofgames.ru/games/rus/1/")
        else
            local letters = { first_word:sub(1, 1) }
            if first_word == "the" or first_word == "a" or first_word == "an" then
                local second = lower:match("^%S+%s+(%S)")
                if second then
                    table.insert(letters, second)
                end
            end
            local alpha = "abcdefghijklmnopqrstuvwxyz"
            for _, ch in ipairs(letters) do
                local idx = alpha:find(ch, 1, true)
                local num = idx and idx or 0
                table.insert(pages, "https://www.zoneofgames.ru/games/eng/" .. tostring(num) .. "/")
            end
        end

        local now = utils.time()
        local expected = normalize_title(trimmed)
        local matches = {}
        local seen = {}

        for _, purl in ipairs(pages) do
            local entry = zog_index_cache[purl]
            if not entry or (now - entry.ts) > CACHE_TTL_SEC then
                local body, code = fetch_url(purl)
                if code < 200 or code >= 300 then
                    return json.encode({ error = true })
                end
                entry = { html = body, ts = now }
                zog_index_cache[purl] = entry
            end
            for block in entry.html:gmatch('<td[^>]*class=["\'][^"\']*gameinfoblock[^"\']*["\'][^>]*>(.-)</td>') do
                for href, label in block:gmatch('<a[^>]*href=["\']([^"\']+)["\'][^>]*>(.-)</a>') do
                    local clean = label:gsub("<[^>]*>", " "):gsub("^(.-),%s*([Tt][Hh][Ee]|[Aa][Nn]?)$", "%2 %1")
                    if href:match("^/games/[a-zA-Z0-9_/%-]+$") and normalize_title(clean) == expected then
                        if not seen[href] then
                            seen[href] = true
                            table.insert(matches, href)
                        end
                    end
                end
            end
        end

        if #matches ~= 1 then
            return json.encode({ url = json.null })
        end

        local target_url = "https://www.zoneofgames.ru" .. matches[1]
        local t_body, t_code = fetch_url(target_url)
        if t_code < 200 or t_code >= 300 then
            return json.encode({ error = true })
        end
        for tbl in t_body:gmatch("<table[^>]*>(.-)</table>") do
            if tbl:find("Переводы:", 1, true) and tbl:find('href=["\']/[^/]', 1) then
                return json.encode({ url = target_url })
            end
        end
        return json.encode({ url = json.null })
    end)
    if not ok then
        logger:warn("[SLB] CheckZog error: " .. tostring(out))
        return json.encode({ error = true })
    end
    return out
end

function FetchSteamStore(app_id)
    local ok, out = pcall(function()
        local id = tostring(app_id or ""):match("^(%d+)$")
        if not id then
            return json.encode({ error = true })
        end
        local body, code = fetch_url("https://store.steampowered.com/api/appdetails?appids=" .. id .. "&l=en&filters=basic")
        if code == 429 then
            return json.encode({ rateLimited = true })
        end
        if code < 200 or code >= 300 then
            return json.encode({ error = true })
        end
        local data = safe_json_decode(body)
        local entry = data and data[id]
        if not entry or not entry.success or not entry.data then
            return json.encode({ error = true })
        end
        return json.encode({
            success = true,
            name = entry.data.name or "",
            supported_languages = entry.data.supported_languages or "",
        })
    end)
    if not ok then
        return json.encode({ error = true })
    end
    return out
end

local function path_sep()
    return utils.getenv("APPDATA") and "\\" or "/"
end

local function join_path(a, b)
    local sep = path_sep()
    if a:sub(-1) == "/" or a:sub(-1) == "\\" then
        return a .. b
    end
    return a .. sep .. b
end

local function find_lbk_dir()
    local candidates = {}
    local appdata = utils.getenv("APPDATA")
    if appdata and appdata ~= "" then
        table.insert(candidates, join_path(appdata, "lbk-launcher"))
        table.insert(candidates, join_path(appdata, "LBK Launcher"))
    end
    local home = utils.getenv("HOME")
    if home and home ~= "" then
        table.insert(candidates, join_path(join_path(home, ".config"), "lbk-launcher"))
        table.insert(candidates, join_path(join_path(home, ".config"), "LBK Launcher"))
        table.insert(candidates, home .. "/.var/app/com.lbk.launcher/config/lbk-launcher")
        table.insert(candidates, home .. "/.var/app/com.lbk.launcher/config/LBK Launcher")
    end
    for _, dir in ipairs(candidates) do
        if fs.is_directory(dir) then
            local has_db = fs.exists(join_path(dir, "lbk.db"))
            local has_cache = fs.is_directory(join_path(dir, "installation-cache"))
            local has_ach = fs.is_directory(join_path(dir, "achievement-strings"))
            if has_db or has_cache or has_ach then
                return dir
            end
        end
    end
    return nil
end

local function read_installed_cache(lbk_dir)
    local installed = {}
    local cache_dir = join_path(lbk_dir, "installation-cache")
    if not fs.is_directory(cache_dir) then
        return installed
    end
    local entries = fs.list(cache_dir) or {}
    for _, entry in ipairs(entries) do
        local name = type(entry) == "table" and (entry.name or "") or tostring(entry)
        local file_path = (type(entry) == "table" and entry.path) or join_path(cache_dir, name)
        if name == "" and type(file_path) == "string" then
            name = file_path:match("([^/\\]+)$") or ""
        end
        if name:sub(-5) == ".json" then
            local raw = utils.read_file(file_path)
            local data = safe_json_decode(raw)
            if type(data) == "table" then
                local gp = data.gamePath
                local valid_path = type(gp) ~= "string" or utils.trim(gp) == "" or fs.is_directory(gp)
                if valid_path then
                    local gid = tostring(data.gameId or name:sub(1, #name - 5))
                    installed[gid] = data
                end
            end
        end
    end
    return installed
end

local function read_achievement_strings(lbk_dir)
    local apps = {}
    local ach_dir = join_path(lbk_dir, "achievement-strings")
    if not fs.is_directory(ach_dir) then
        return { v = 1, apps = apps }
    end
    local entries = fs.list(ach_dir) or {}
    for _, entry in ipairs(entries) do
        local name = type(entry) == "table" and (entry.name or "") or tostring(entry)
        local file_path = (type(entry) == "table" and entry.path) or join_path(ach_dir, name)
        if name == "" and type(file_path) == "string" then
            name = file_path:match("([^/\\]+)$") or ""
        end
        local app_id = name:match("^(%d+)%.json$")
        if app_id then
            local raw = utils.read_file(file_path)
            local data = safe_json_decode(raw)
            if type(data) == "table" and data.format == 1 and tostring(data.appid) == app_id and type(data.strings) == "table" then
                apps[app_id] = data.strings
            end
        end
    end
    return { v = 1, apps = apps }
end

local flags_cache = nil

local function run_lbk_query_py(extra_args)
    local backend_dir = utils.get_backend_path()
    if not backend_dir or backend_dir == "" then
        return nil
    end
    local script_path = join_path(backend_dir, "lbk_query.py")
    if not fs.exists(script_path) then
        return nil
    end
    local is_win = utils.getenv("APPDATA") ~= nil
    local suffix = (extra_args and extra_args ~= "") and (" " .. extra_args) or ""
    local cmds = is_win
        and { 'py -3 "' .. script_path .. '"' .. suffix, 'python "' .. script_path .. '"' .. suffix, 'python3 "' .. script_path .. '"' .. suffix }
        or { 'python3 "' .. script_path .. '"' .. suffix, 'python "' .. script_path .. '"' .. suffix }

    for _, cmd in ipairs(cmds) do
        local output, status = utils.exec(cmd)
        if status == 0 and type(output) == "string" and output ~= "" then
            local parsed = safe_json_decode(output)
            if type(parsed) == "table" then
                return parsed
            end
        end
    end
    return nil
end

local function url_encode(str)
    return (tostring(str or ""):gsub("([^A-Za-z0-9%-_.~])", function(c)
        return string.format("%%%02X", string.byte(c))
    end))
end

local sqlite3_lib = nil
local sqlite3_load_attempted = false
local shell32_lib = nil
local shell32_load_attempted = false

local function get_ffi()
    local ok, ffi = pcall(require, "ffi")
    if ok and type(ffi) == "table" then
        return ffi
    end
    return nil
end

local function load_sqlite3_ffi()
    if sqlite3_load_attempted then
        return sqlite3_lib, get_ffi()
    end
    sqlite3_load_attempted = true
    local ffi = get_ffi()
    if not ffi then
        return nil, nil
    end
    pcall(ffi.cdef, [[
        typedef struct sqlite3 sqlite3;
        typedef struct sqlite3_stmt sqlite3_stmt;
        int sqlite3_open_v2(const char *filename, sqlite3 **ppDb, int flags, const char *zVfs);
        int sqlite3_close(sqlite3 *db);
        int sqlite3_busy_timeout(sqlite3 *db, int ms);
        int sqlite3_prepare_v2(sqlite3 *db, const char *zSql, int nByte, sqlite3_stmt **ppStmt, const char **pzTail);
        int sqlite3_step(sqlite3_stmt *pStmt);
        int sqlite3_finalize(sqlite3_stmt *pStmt);
        int sqlite3_bind_int64(sqlite3_stmt *pStmt, int idx, int64_t val);
        int sqlite3_bind_text(sqlite3_stmt *pStmt, int idx, const char *val, int nBytes, void(*destructor)(void*));
        int sqlite3_column_count(sqlite3_stmt *pStmt);
        int sqlite3_column_type(sqlite3_stmt *pStmt, int iCol);
        int64_t sqlite3_column_int64(sqlite3_stmt *pStmt, int iCol);
        double sqlite3_column_double(sqlite3_stmt *pStmt, int iCol);
        const unsigned char *sqlite3_column_text(sqlite3_stmt *pStmt, int iCol);
        int sqlite3_column_bytes(sqlite3_stmt *pStmt, int iCol);
    ]])
    local is_win = utils.getenv("APPDATA") ~= nil
    local candidates = is_win
        and { "winsqlite3", "sqlite3" }
        or (fs.is_directory("/Applications") and { "sqlite3", "/usr/lib/libsqlite3.dylib" } or { "sqlite3", "libsqlite3.so.0" })
    for _, name in ipairs(candidates) do
        local ok, lib = pcall(ffi.load, name)
        if ok and lib then
            sqlite3_lib = lib
            return sqlite3_lib, ffi
        end
    end
    return nil, ffi
end

local function load_shell32_ffi()
    if shell32_load_attempted then
        return shell32_lib, get_ffi()
    end
    shell32_load_attempted = true
    local ffi = get_ffi()
    if not ffi or utils.getenv("APPDATA") == nil then
        return nil, ffi
    end
    pcall(ffi.cdef, [[
        void* ShellExecuteA(void* hwnd, const char* lpOperation, const char* lpFile, const char* lpParameters, const char* lpDirectory, int nShowCmd);
    ]])
    local ok, lib = pcall(ffi.load, "shell32")
    if ok and lib then
        shell32_lib = lib
    end
    return shell32_lib, ffi
end

local function sqlite_col_value(lib, ffi, stmt, idx)
    local ctype = lib.sqlite3_column_type(stmt, idx)
    if ctype == 5 then -- SQLITE_NULL
        return nil
    elseif ctype == 1 then -- SQLITE_INTEGER
        return tonumber(lib.sqlite3_column_int64(stmt, idx))
    elseif ctype == 2 then -- SQLITE_FLOAT
        return tonumber(lib.sqlite3_column_double(stmt, idx))
    end
    local ptr = lib.sqlite3_column_text(stmt, idx)
    if ptr == nil then
        return nil
    end
    local nbytes = lib.sqlite3_column_bytes(stmt, idx)
    if nbytes <= 0 then
        return ""
    end
    return ffi.string(ptr, nbytes)
end

local function open_sqlite_readonly(lib, ffi, db_path)
    local db_pp = ffi.new("sqlite3*[1]")
    -- SQLITE_OPEN_READONLY = 1
    if lib.sqlite3_open_v2(db_path, db_pp, 1, nil) ~= 0 then
        if db_pp[0] ~= nil then
            pcall(lib.sqlite3_close, db_pp[0])
        end
        return nil
    end
    local db = db_pp[0]
    pcall(lib.sqlite3_busy_timeout, db, 3000)
    return db
end

local function read_games_table_cols(lib, ffi, db)
    local stmt_pp = ffi.new("sqlite3_stmt*[1]")
    if lib.sqlite3_prepare_v2(db, "PRAGMA table_info(games)", -1, stmt_pp, nil) ~= 0 then
        return nil
    end
    local stmt = stmt_pp[0]
    local cols = {}
    while lib.sqlite3_step(stmt) == 100 do -- SQLITE_ROW
        local col_name = sqlite_col_value(lib, ffi, stmt, 1)
        if type(col_name) == "string" and col_name ~= "" then
            cols[col_name] = true
        end
    end
    lib.sqlite3_finalize(stmt)
    return cols
end

local function build_visibility_where(cols)
    local where = { "steam_app_id IS NOT NULL" }
    if cols.status then
        table.insert(where, "(status IS NULL OR status != 'rejected')")
    end
    if cols.approved then
        table.insert(where, "approved = 1")
    end
    if cols.hide and cols.user_unlocked then
        table.insert(where, "(hide = 0 OR user_unlocked = 1)")
    elseif cols.hide then
        table.insert(where, "hide = 0")
    end
    return where
end

local function parse_vdf_installed_workshop_ids(text)
    local ids = {}
    if type(text) ~= "string" or text == "" then
        return ids
    end
    local _, start_end = text:find('"WorkshopItemsInstalled"%s*{')
    if not start_end then
        return ids
    end
    local idx = start_end + 1
    local n = #text
    local depth = 1
    local in_quotes = false
    local escaped = false
    while idx <= n and depth > 0 do
        local ch = text:sub(idx, idx)
        if in_quotes then
            if escaped then
                escaped = false
            elseif ch == "\\" then
                escaped = true
            elseif ch == '"' then
                in_quotes = false
            end
            idx = idx + 1
        elseif ch == '"' then
            local end_q = text:find('"', idx + 1, true)
            if not end_q then
                break
            end
            if depth == 1 then
                local token = text:sub(idx + 1, end_q - 1)
                if token:match("^%d+$") then
                    ids[token] = true
                end
            end
            idx = end_q + 1
        elseif ch == "{" then
            depth = depth + 1
            idx = idx + 1
        elseif ch == "}" then
            depth = depth - 1
            idx = idx + 1
        else
            idx = idx + 1
        end
    end
    return ids
end

local function steam_root_candidates()
    local candidates = {}
    if utils.getenv("APPDATA") ~= nil then
        for _, reg_cmd in ipairs({
            'reg query "HKCU\\Software\\Valve\\Steam" /v SteamPath 2>nul',
            'reg query "HKLM\\SOFTWARE\\WOW6432Node\\Valve\\Steam" /v SteamPath 2>nul',
        }) do
            local output, status = utils.exec(reg_cmd)
            if status == 0 and type(output) == "string" then
                local val = output:match("REG_[A-Z_]+%s+([^\r\n]+)")
                if val and utils.trim(val) ~= "" then
                    table.insert(candidates, (utils.trim(val):gsub("/", "\\")))
                end
            end
        end
        local pf86 = utils.getenv("PROGRAMFILES(X86)") or "C:\\Program Files (x86)"
        table.insert(candidates, join_path(pf86, "Steam"))
    elseif fs.is_directory("/Applications") then
        local home = utils.getenv("HOME") or ""
        if home ~= "" then
            table.insert(candidates, home .. "/Library/Application Support/Steam")
        end
    else
        local home = utils.getenv("HOME") or ""
        if home ~= "" then
            table.insert(candidates, home .. "/.local/share/Steam")
            table.insert(candidates, home .. "/.steam/steam")
            table.insert(candidates, home .. "/.var/app/com.valvesoftware.Steam/.local/share/Steam")
        end
    end
    return candidates
end

local function read_installed_workshop_map()
    local libs = {}
    local seen = {}
    local function add_lib(path)
        if type(path) ~= "string" or path == "" then return end
        local norm = path:gsub("[/\\]+$", "")
        local key = norm:lower()
        if not seen[key] and fs.is_directory(norm) then
            seen[key] = true
            table.insert(libs, norm)
        end
    end
    for _, root in ipairs(steam_root_candidates()) do
        add_lib(root)
        local vdf_path = join_path(join_path(root, "steamapps"), "libraryfolders.vdf")
        if fs.exists(vdf_path) then
            local raw = utils.read_file(vdf_path)
            if type(raw) == "string" then
                for lib_raw in raw:gmatch('"path"%s+"([^"]+)"') do
                    add_lib((lib_raw:gsub("\\\\", "\\")))
                end
            end
        end
    end

    local workshop_map = {}
    for _, lib in ipairs(libs) do
        local w_dir = join_path(join_path(lib, "steamapps"), "workshop")
        if fs.is_directory(w_dir) then
            for _, entry in ipairs(fs.list(w_dir) or {}) do
                local name = type(entry) == "table" and (entry.name or "") or tostring(entry)
                local file_path = (type(entry) == "table" and entry.path) or join_path(w_dir, name)
                if name == "" and type(file_path) == "string" then
                    name = file_path:match("([^/\\]+)$") or ""
                end
                local app_id = name:match("^appworkshop_(%d+)%.acf$")
                if app_id then
                    local raw = utils.read_file(file_path)
                    local ids = parse_vdf_installed_workshop_ids(raw)
                    if next(ids) ~= nil then
                        workshop_map[app_id] = workshop_map[app_id] or {}
                        for wid, _ in pairs(ids) do
                            workshop_map[app_id][wid] = true
                        end
                    end
                end
            end
        end
    end
    return workshop_map
end

local function query_lbk_db_via_ffi(lbk_dir)
    local lib, ffi = load_sqlite3_ffi()
    if not lib or not ffi then
        return nil
    end
    local db_path = join_path(lbk_dir, "lbk.db")
    if not fs.exists(db_path) then
        return { available = false, games = {} }
    end
    local db = open_sqlite_readonly(lib, ffi, db_path)
    if not db then
        return nil
    end

    local ok, res = pcall(function()
        local cols = read_games_table_cols(lib, ffi, db)
        if not cols or not cols.steam_app_id or not cols.id then
            return { available = false, games = {} }
        end

        local select_fields = {
            "id",
            "steam_app_id",
            cols.slug and "slug" or "id AS slug",
            cols.name and "name" or "'' AS name",
            cols.team and "team" or "'' AS team",
            cols.version and "version" or "NULL AS version",
            cols.translation_progress and "translation_progress" or "0 AS translation_progress",
            cols.voice_progress and "voice_progress" or "NULL AS voice_progress",
            cols.voice_archive_path and "voice_archive_path" or "NULL AS voice_archive_path",
            cols.achievements_archive_path and "achievements_archive_path" or "NULL AS achievements_archive_path",
            cols.ai and "ai" or "NULL AS ai",
            cols.workshop_id and "workshop_id" or "NULL AS workshop_id",
        }
        local where = build_visibility_where(cols)
        local order_parts = {}
        if cols.translation_progress then
            table.insert(order_parts, "COALESCE(translation_progress, 0) DESC")
        end
        if cols.downloads then
            table.insert(order_parts, "COALESCE(downloads, 0) DESC")
        end
        local order_sql = (#order_parts > 0) and (" ORDER BY " .. table.concat(order_parts, ", ")) or ""
        local sql = "SELECT " .. table.concat(select_fields, ", ") .. " FROM games WHERE " .. table.concat(where, " AND ") .. order_sql

        local stmt_pp = ffi.new("sqlite3_stmt*[1]")
        if lib.sqlite3_prepare_v2(db, sql, -1, stmt_pp, nil) ~= 0 then
            return nil
        end
        local stmt = stmt_pp[0]
        local workshop_map = read_installed_workshop_map()
        local games = {}

        local step_ok, step_err = pcall(function()
            while lib.sqlite3_step(stmt) == 100 do -- SQLITE_ROW
                local raw_id = sqlite_col_value(lib, ffi, stmt, 0)
                local raw_app = sqlite_col_value(lib, ffi, stmt, 1)
                if raw_id ~= nil and raw_app ~= nil then
                    local id_str = tostring(raw_id)
                    local app_id = tostring(raw_app)
                    local raw_slug = sqlite_col_value(lib, ffi, stmt, 2)
                    local slug = (raw_slug ~= nil and tostring(raw_slug) ~= "") and tostring(raw_slug) or id_str
                    local name = tostring(sqlite_col_value(lib, ffi, stmt, 3) or "")
                    local team = tostring(sqlite_col_value(lib, ffi, stmt, 4) or "")
                    local version = sqlite_col_value(lib, ffi, stmt, 5)
                    local trans_prog = tonumber(sqlite_col_value(lib, ffi, stmt, 6)) or 0
                    local voice_prog_raw = sqlite_col_value(lib, ffi, stmt, 7)
                    local voice_prog = voice_prog_raw ~= nil and tonumber(voice_prog_raw) or nil
                    local voice_arch = sqlite_col_value(lib, ffi, stmt, 8)
                    local ach_arch = sqlite_col_value(lib, ffi, stmt, 9)
                    local ai_val = sqlite_col_value(lib, ffi, stmt, 10)
                    local ws_raw = sqlite_col_value(lib, ffi, stmt, 11)
                    local workshop_id = ws_raw ~= nil and utils.trim(tostring(ws_raw)) or ""
                    local has_voice = (voice_arch ~= nil and tostring(voice_arch) ~= "") or (type(voice_prog) == "number" and voice_prog > 0)
                    local ws_installed = (workshop_id ~= "" and workshop_map[app_id] ~= nil and workshop_map[app_id][workshop_id] == true)

                    games[app_id] = games[app_id] or {}
                    table.insert(games[app_id], {
                        id = id_str,
                        slug = slug,
                        name = name,
                        team = team,
                        version = version,
                        translation_progress = math.floor(trans_prog),
                        voice_progress = voice_prog and math.floor(voice_prog) or nil,
                        has_voice = has_voice,
                        has_achievements = (ach_arch ~= nil and tostring(ach_arch) ~= ""),
                        ai = ai_val,
                        workshop_id = workshop_id ~= "" and workshop_id or nil,
                        workshop_installed = ws_installed,
                        deep_link = "lbk://games/" .. url_encode(slug) .. "/" .. url_encode(team),
                    })
                end
            end
        end)
        lib.sqlite3_finalize(stmt)
        if not step_ok then
            error(step_err)
        end
        logger:info("[SLB] LBK catalog loaded via FFI")
        return { available = true, games = games }
    end)

    pcall(lib.sqlite3_close, db)
    if not ok then
        logger:warn("[SLB] query_lbk_db_via_ffi failed: " .. tostring(res))
        return nil
    end
    return res
end

local function query_lbk_db_via_python()
    return run_lbk_query_py(nil)
end

local function query_lbk_db(lbk_dir)
    local ffi_res = query_lbk_db_via_ffi(lbk_dir)
    if type(ffi_res) == "table" then
        return ffi_res
    end
    return query_lbk_db_via_python()
end

function GetLbkData(force)
    local ok, out = pcall(function()
        local now = utils.time()
        local is_force = force == true or force == "true"
        if not is_force and lbk_cache and (now - lbk_cache_ts) < LBK_CACHE_TTL_SEC then
            return json.encode(lbk_cache)
        end

        local lbk_dir = find_lbk_dir()
        if not lbk_dir then
            lbk_cache = { available = false, games = {}, achievements = { v = 1, apps = {} } }
            lbk_cache_ts = now
            return json.encode(lbk_cache)
        end

        local installed_map = read_installed_cache(lbk_dir)
        local achievements = read_achievement_strings(lbk_dir)
        local db_res = query_lbk_db(lbk_dir)
        local games = {}

        if db_res and db_res.available and type(db_res.games) == "table" then
            for app_id, list in pairs(db_res.games) do
                if type(list) == "table" and #list > 0 then
                    local enriched = {}
                    local installed_any = false
                    local has_update_any = false
                    local has_voice_any = false
                    for _, tr in ipairs(list) do
                        local rec = installed_map[tostring(tr.id)]
                        local is_inst = (rec ~= nil) or (tr.workshop_installed == true)
                        local inst_ver = rec and rec.version or nil
                        local has_upd = (rec ~= nil) and tr.version ~= nil and inst_ver ~= nil and tostring(tr.version) ~= tostring(inst_ver)
                        if is_inst then installed_any = true end
                        if has_upd then has_update_any = true end
                        if tr.has_voice then has_voice_any = true end
                        tr.installed = is_inst
                        tr.installed_version = inst_ver
                        tr.has_update = has_upd
                        table.insert(enriched, tr)
                    end
                    games[tostring(app_id)] = {
                        installed = installed_any,
                        has_update = has_update_any,
                        has_voice = has_voice_any,
                        count = #enriched,
                        translations = enriched,
                    }
                end
            end
        end

        lbk_cache = {
            available = db_res ~= nil and db_res.available == true,
            db_found = fs.exists(join_path(lbk_dir, "lbk.db")),
            games = games,
            achievements = achievements,
        }
        lbk_cache_ts = now
        return json.encode(lbk_cache)
    end)
    if not ok then
        logger:warn("[SLB] GetLbkData error: " .. tostring(out))
        return json.encode({ available = false, games = {}, achievements = { v = 1, apps = {} } })
    end
    return out
end

local function expand_win_env(str)
    return (str:gsub("%%([A-Za-z0-9_%(%)]+)%%", function(name)
        return utils.getenv(name) or ("%" .. name .. "%")
    end))
end

local function check_lbk_handler_fallback()
    if utils.getenv("APPDATA") ~= nil then
        local output, status = utils.exec('reg query "HKCR\\lbk\\shell\\open\\command" /ve 2>nul')
        if status ~= 0 or type(output) ~= "string" then
            return { installed = false }
        end
        local raw_cmd = output:match("REG_[A-Z_]+%s+([^\r\n]+)")
        if not raw_cmd then
            return { installed = false }
        end
        local cmd = expand_win_env(utils.trim(raw_cmd))
        local exe = cmd:match('^"([^"]+%.[eE][xX][eE])"')
            or cmd:match("^(.-%.[eE][xX][eE])%s")
            or cmd:match("^(.-%.[eE][xX][eE])$")
        if exe and fs.exists(exe) then
            return { installed = true }
        end
        return { installed = false }
    end

    if fs.is_directory("/Applications") then
        local home = utils.getenv("HOME") or ""
        local installed = fs.is_directory("/Applications/LBK Launcher.app")
            or (home ~= "" and fs.is_directory(home .. "/Applications/LBK Launcher.app"))
        return { installed = installed }
    end

    local output, status = utils.exec("xdg-mime query default x-scheme-handler/lbk 2>/dev/null")
    if status == 0 and type(output) == "string" then
        return { installed = utils.trim(output) ~= "" }
    end
    return {}
end

local function launch_lbk_via_ffi(app_id, tid)
    local ok_fb, fb = pcall(check_lbk_handler_fallback)
    if ok_fb and type(fb) == "table" and fb.installed == false then
        return { success = false, error = "not_installed" }
    end

    local lbk_dir = find_lbk_dir()
    if not lbk_dir then
        return { success = false, error = "catalog_unavailable" }
    end
    local db_path = join_path(lbk_dir, "lbk.db")
    if not fs.exists(db_path) then
        return { success = false, error = "catalog_unavailable" }
    end

    local lib, ffi = load_sqlite3_ffi()
    if not lib or not ffi then
        return nil
    end

    local db = open_sqlite_readonly(lib, ffi, db_path)
    if not db then
        return nil
    end

    local ok, res = pcall(function()
        local cols = read_games_table_cols(lib, ffi, db)
        if not cols or not cols.id or not cols.steam_app_id or not cols.team then
            return { success = false, error = "catalog_unavailable" }
        end

        local slug_expr = cols.slug and "COALESCE(NULLIF(slug, ''), id)" or "id"
        local where = build_visibility_where(cols)
        table.insert(where, "steam_app_id = ?")
        table.insert(where, "id = ?")
        local sql = "SELECT " .. slug_expr .. " AS slug, team FROM games WHERE " .. table.concat(where, " AND ") .. " LIMIT 1"

        local stmt_pp = ffi.new("sqlite3_stmt*[1]")
        if lib.sqlite3_prepare_v2(db, sql, -1, stmt_pp, nil) ~= 0 then
            return nil
        end
        local stmt = stmt_pp[0]
        local tid_str = tostring(tid)
        local app_num = tonumber(app_id)
        local slug_val, team_val = nil, nil

        local step_ok, step_err = pcall(function()
            lib.sqlite3_bind_int64(stmt, 1, app_num)
            lib.sqlite3_bind_text(stmt, 2, tid_str, #tid_str, nil)
            if lib.sqlite3_step(stmt) == 100 then -- SQLITE_ROW
                slug_val = sqlite_col_value(lib, ffi, stmt, 0)
                team_val = sqlite_col_value(lib, ffi, stmt, 1)
            end
        end)
        lib.sqlite3_finalize(stmt)
        if not step_ok then
            error(step_err)
        end

        if not slug_val or tostring(slug_val) == "" or not team_val or tostring(team_val) == "" then
            return { success = false, error = "translation_unavailable" }
        end

        local deep_link = "lbk://games/" .. url_encode(slug_val) .. "/" .. url_encode(team_val)
        if utils.getenv("APPDATA") ~= nil then
            local s32, s_ffi = load_shell32_ffi()
            if s32 and s_ffi then
                local hinst = s32.ShellExecuteA(nil, "open", deep_link, nil, nil, 1)
                if tonumber(s_ffi.cast("intptr_t", hinst)) > 32 then
                    return { success = true }
                end
                return { success = false, error = "launch_failed" }
            end
            local _, status = utils.exec('start "" "' .. deep_link .. '"')
            return status == 0 and { success = true } or { success = false, error = "launch_failed" }
        end

        local opener = fs.is_directory("/Applications") and "open" or "xdg-open"
        local _, status = utils.exec(opener .. ' "' .. deep_link .. '" >/dev/null 2>&1 &')
        return status == 0 and { success = true } or { success = false, error = "launch_failed" }
    end)

    pcall(lib.sqlite3_close, db)
    if not ok then
        logger:warn("[SLB] launch_lbk_via_ffi failed: " .. tostring(res))
        return nil
    end
    return res
end

function LaunchLbk(payload)
    local ok, out = pcall(function()
        local req = type(payload) == "string" and safe_json_decode(payload) or payload
        if type(req) ~= "table" then
            return json.encode({ success = false, error = "invalid_args" })
        end
        local app_id = tostring(req.app_id or ""):match("^(%d+)$")
        local tid = tostring(req.translation_id or ""):match("^([A-Za-z0-9_%-]+)$")
        if not app_id or not tid then
            return json.encode({ success = false, error = "invalid_args" })
        end
        local ffi_res = launch_lbk_via_ffi(app_id, tid)
        if type(ffi_res) == "table" then
            return json.encode(ffi_res)
        end
        local res = run_lbk_query_py("--launch " .. app_id .. " " .. tid)
        if type(res) == "table" then
            return json.encode(res)
        end
        local ok_fb, fb = pcall(check_lbk_handler_fallback)
        if ok_fb and type(fb) == "table" and fb.installed == false then
            return json.encode({ success = false, error = "not_installed" })
        end
        return json.encode({ success = false, error = "python_unavailable" })
    end)
    if not ok then
        logger:warn("[SLB] LaunchLbk error: " .. tostring(out))
        return json.encode({ success = false, error = "launch_failed" })
    end
    return out
end

function GetFlagIcons()
    local ok, out = pcall(function()
        if flags_cache then
            return json.encode(flags_cache)
        end
        local backend_dir = utils.get_backend_path()
        if not backend_dir or backend_dir == "" then
            return json.encode({})
        end
        local plugin_dir = backend_dir:gsub("[/\\]backend[/\\]?$", "")
        local flags_dir = join_path(plugin_dir, "flags")
        if not fs.is_directory(flags_dir) then
            return json.encode({})
        end
        local icons = {}
        for _, entry in ipairs(fs.list(flags_dir) or {}) do
            local name = type(entry) == "table" and (entry.name or "") or tostring(entry)
            local file_path = (type(entry) == "table" and entry.path) or join_path(flags_dir, name)
            if name == "" and type(file_path) == "string" then
                name = file_path:match("([^/\\]+)$") or ""
            end
            local code = name:match("^([a-z0-9%-]+)%.svg$")
            if code then
                local svg = utils.read_file(file_path)
                if type(svg) == "string" and svg ~= "" then
                    icons[code] = svg
                end
            end
        end
        flags_cache = icons
        return json.encode(icons)
    end)
    if not ok then
        logger:warn("[SLB] GetFlagIcons error: " .. tostring(out))
        return json.encode({})
    end
    return out
end

local function settings_file_path()
    local backend_dir = utils.get_backend_path()
    if not backend_dir or backend_dir == "" then
        return nil
    end
    local plugin_dir = backend_dir:gsub("[/\\]backend[/\\]?$", "")
    return join_path(plugin_dir, "settings.json")
end

function GetSettings()
    local ok, out = pcall(function()
        local p = settings_file_path()
        if p and fs.exists(p) then
            local raw = utils.read_file(p)
            local decoded = safe_json_decode(raw)
            if type(decoded) == "table" then
                return json.encode(decoded)
            end
        end
        return json.encode({})
    end)
    if not ok then
        return json.encode({})
    end
    return out
end

function SaveSettings(payload)
    local ok, out = pcall(function()
        local incoming = type(payload) == "string" and safe_json_decode(payload) or payload
        if type(incoming) ~= "table" then
            return json.encode({ ok = false })
        end
        local p = settings_file_path()
        if not p then
            return json.encode({ ok = false })
        end
        local current = {}
        if fs.exists(p) then
            local prev = safe_json_decode(utils.read_file(p))
            if type(prev) == "table" then
                current = prev
            end
        end
        for k, v in pairs(incoming) do
            current[k] = v
        end
        local f = io.open(p, "wb")
        if not f then
            return json.encode({ ok = false })
        end
        f:write(json.encode(current))
        f:close()
        return json.encode({ ok = true, settings = current })
    end)
    if not ok then
        logger:warn("[SLB] SaveSettings error: " .. tostring(out))
        return json.encode({ ok = false })
    end
    return out
end

function GetLbkStatus()
    local ok_fb, fb = pcall(check_lbk_handler_fallback)
    if ok_fb and type(fb) == "table" and fb.installed ~= nil then
        return json.encode(fb)
    end
    local ok, out = pcall(function() return run_lbk_query_py("--status") end)
    if ok and type(out) == "table" and out.installed ~= nil then
        return json.encode(out)
    end
    return json.encode({})
end

local function on_load()
    millennium.ready()
    logger:info("[SLB] Millennium backend loaded")
end

local function on_frontend_loaded()
    logger:info("[SLB] Millennium frontend connected")
end

return {
    on_load = on_load,
    on_frontend_loaded = on_frontend_loaded,
}
