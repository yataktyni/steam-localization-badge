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

local function query_lbk_db_via_python()
    return run_lbk_query_py(nil)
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
        local db_res = query_lbk_db_via_python()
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
        local res = run_lbk_query_py("--launch " .. app_id .. " " .. tid)
        if type(res) == "table" then
            return json.encode(res)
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
