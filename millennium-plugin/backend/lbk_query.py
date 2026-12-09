"""Read-only LBK Launcher catalog query and launch helper for the Millennium plugin (GPL-3.0-only)."""
import json
import os
import re
import sqlite3
import subprocess
import sys
from pathlib import Path
from urllib.parse import quote


def find_lbk_db() -> Path | None:
    candidates: list[Path] = []
    appdata = os.environ.get("APPDATA", "")
    if appdata:
        candidates.extend([
            Path(appdata) / "lbk-launcher" / "lbk.db",
            Path(appdata) / "LBK Launcher" / "lbk.db",
        ])
    home = Path.home()
    candidates.extend([
        home / ".config" / "lbk-launcher" / "lbk.db",
        home / ".config" / "LBK Launcher" / "lbk.db",
        home / ".var" / "app" / "com.lbk.launcher" / "config" / "lbk-launcher" / "lbk.db",
        home / ".var" / "app" / "com.lbk.launcher" / "config" / "LBK Launcher" / "lbk.db",
    ])
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    return None


def _registered_lbk_handler() -> bool:
    if sys.platform != "win32":
        return True
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\lbk\shell\open\command") as key:
            value, _ = winreg.QueryValueEx(key, "")
            return bool(str(value).strip())
    except OSError:
        return False


def _visibility_where(cols: set[str]) -> list[str]:
    where = ["steam_app_id IS NOT NULL"]
    if "approved" in cols:
        where.append("approved = 1")
    if "hide" in cols and "user_unlocked" in cols:
        where.append("(hide = 0 OR user_unlocked = 1)")
    elif "hide" in cols:
        where.append("hide = 0")
    return where


def _open_db_readonly(db_path: Path) -> sqlite3.Connection:
    uri = db_path.resolve().as_uri() + "?mode=ro"
    conn = sqlite3.connect(uri, uri=True, timeout=3.0)
    conn.row_factory = sqlite3.Row
    return conn


def _parse_vdf_installed_workshop_ids(text: str) -> set[str]:
    ids: set[str] = set()
    m = re.search(r'"WorkshopItemsInstalled"\s*\{', text or "")
    if not m:
        return ids
    idx = m.end()
    depth = 1
    in_quotes = False
    escaped = False
    n = len(text)
    while idx < n and depth > 0:
        ch = text[idx]
        if in_quotes:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                in_quotes = False
            idx += 1
            continue
        if ch == '"':
            end_q = text.find('"', idx + 1)
            if end_q == -1:
                break
            if depth == 1:
                token = text[idx + 1 : end_q]
                if token.isdigit():
                    ids.add(token)
            idx = end_q + 1
            continue
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
        idx += 1
    return ids


def _steam_root_candidates() -> list[Path]:
    home = Path.home()
    candidates: list[Path] = []
    if sys.platform == "win32":
        try:
            import winreg
            for hive, sub in (
                (winreg.HKEY_CURRENT_USER, r"Software\Valve\Steam"),
                (winreg.HKEY_LOCAL_MACHINE, r"SOFTWARE\WOW6432Node\Valve\Steam"),
            ):
                try:
                    with winreg.OpenKey(hive, sub) as key:
                        val = str(winreg.QueryValueEx(key, "SteamPath")[0] or "").strip()
                        if val:
                            candidates.append(Path(val))
                except OSError:
                    pass
        except OSError:
            pass
        candidates.append(Path(os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)")) / "Steam")
    elif sys.platform == "darwin":
        candidates.append(home / "Library" / "Application Support" / "Steam")
    else:
        candidates.extend([
            home / ".local" / "share" / "Steam",
            home / ".steam" / "steam",
            home / ".var" / "app" / "com.valvesoftware.Steam" / ".local" / "share" / "Steam",
        ])
    return candidates


def _read_installed_workshop_map() -> dict[str, set[str]]:
    libs: list[Path] = []
    seen: set[str] = set()
    for root in _steam_root_candidates():
        if root.is_dir():
            r_key = str(root.resolve()).lower()
            if r_key not in seen:
                seen.add(r_key)
                libs.append(root)
        vdf = root / "steamapps" / "libraryfolders.vdf"
        if vdf.is_file():
            try:
                for raw in re.findall(r'"path"\s+"([^"]+)"', vdf.read_text(encoding="utf-8", errors="ignore")):
                    lib = Path(raw.replace("\\\\", "\\"))
                    if lib.is_dir():
                        l_key = str(lib.resolve()).lower()
                        if l_key not in seen:
                            seen.add(l_key)
                            libs.append(lib)
            except Exception:
                pass
    workshop_map: dict[str, set[str]] = {}
    for lib in libs:
        w_dir = lib / "steamapps" / "workshop"
        if not w_dir.is_dir():
            continue
        for acf in w_dir.glob("appworkshop_*.acf"):
            m = re.match(r"appworkshop_(\d+)\.acf$", acf.name)
            if not m:
                continue
            try:
                ids = _parse_vdf_installed_workshop_ids(acf.read_text(encoding="utf-8", errors="ignore"))
                if ids:
                    workshop_map.setdefault(m.group(1), set()).update(ids)
            except Exception:
                pass
    return workshop_map


def query_catalog() -> dict:
    db_path = find_lbk_db()
    if not db_path:
        return {"available": False, "games": {}}

    conn: sqlite3.Connection | None = None
    try:
        conn = _open_db_readonly(db_path)
        cur = conn.cursor()
        cols = {row[1] for row in cur.execute("PRAGMA table_info(games)").fetchall()}
        if not cols or "steam_app_id" not in cols or "id" not in cols:
            return {"available": False, "games": {}}

        select_fields = [
            "id",
            "steam_app_id",
            "slug" if "slug" in cols else "id AS slug",
            "name" if "name" in cols else "'' AS name",
            "team" if "team" in cols else "'' AS team",
            "version" if "version" in cols else "NULL AS version",
            "translation_progress" if "translation_progress" in cols else "0 AS translation_progress",
            "voice_progress" if "voice_progress" in cols else "NULL AS voice_progress",
            "voice_archive_path" if "voice_archive_path" in cols else "NULL AS voice_archive_path",
            "achievements_archive_path" if "achievements_archive_path" in cols else "NULL AS achievements_archive_path",
            "ai" if "ai" in cols else "NULL AS ai",
            "workshop_id" if "workshop_id" in cols else "NULL AS workshop_id",
        ]
        where = _visibility_where(cols)
        order_parts = []
        if "translation_progress" in cols:
            order_parts.append("COALESCE(translation_progress, 0) DESC")
        if "downloads" in cols:
            order_parts.append("COALESCE(downloads, 0) DESC")
        order_sql = (" ORDER BY " + ", ".join(order_parts)) if order_parts else ""

        workshop_map = _read_installed_workshop_map()
        sql = f"SELECT {', '.join(select_fields)} FROM games WHERE {' AND '.join(where)}{order_sql}"
        games: dict[str, list[dict]] = {}
        for row in cur.execute(sql).fetchall():
            app_id = str(row["steam_app_id"])
            slug = str(row["slug"] or row["id"])
            team = str(row["team"] or "")
            workshop_id = str(row["workshop_id"] or "").strip()
            voice_prog = row["voice_progress"]
            has_voice = bool(row["voice_archive_path"]) or (isinstance(voice_prog, int) and voice_prog > 0)
            ws_installed = bool(workshop_id and workshop_id in workshop_map.get(app_id, set()))
            games.setdefault(app_id, []).append({
                "id": str(row["id"]),
                "slug": slug,
                "name": str(row["name"] or ""),
                "team": team,
                "version": row["version"],
                "translation_progress": int(row["translation_progress"] or 0),
                "voice_progress": int(voice_prog) if voice_prog is not None else None,
                "has_voice": has_voice,
                "has_achievements": bool(row["achievements_archive_path"]),
                "ai": row["ai"],
                "workshop_id": workshop_id or None,
                "workshop_installed": ws_installed,
                "deep_link": f"lbk://games/{quote(slug, safe='')}/{quote(team, safe='')}",
            })
        return {"available": True, "games": games}
    except Exception as exc:
        return {"available": False, "games": {}, "error": str(exc)}
    finally:
        if conn is not None:
            try:
                conn.close()
            except Exception:
                pass


def launch_translation(app_id: str, translation_id: str) -> dict:
    if not str(app_id).isdigit() or not translation_id:
        return {"success": False, "error": "invalid_args"}
    if not _registered_lbk_handler():
        return {"success": False, "error": "not_installed"}

    db_path = find_lbk_db()
    if not db_path:
        return {"success": False, "error": "catalog_unavailable"}

    conn: sqlite3.Connection | None = None
    try:
        conn = _open_db_readonly(db_path)
        cols = {row[1] for row in conn.execute("PRAGMA table_info(games)").fetchall()}
        if not {"id", "steam_app_id", "team"} <= cols:
            return {"success": False, "error": "catalog_unavailable"}
        slug_expr = "COALESCE(NULLIF(slug, ''), id)" if "slug" in cols else "id"
        where = _visibility_where(cols) + ["steam_app_id = ?", "id = ?"]
        sql = f"SELECT {slug_expr} AS slug, team FROM games WHERE {' AND '.join(where)} LIMIT 1"
        row = conn.execute(sql, (int(app_id), str(translation_id))).fetchone()
        if not row or not row["slug"] or not row["team"]:
            return {"success": False, "error": "translation_unavailable"}
        deep_link = f"lbk://games/{quote(str(row['slug']), safe='')}/{quote(str(row['team']), safe='')}"
        if sys.platform == "win32":
            os.startfile(deep_link)
        else:
            subprocess.Popen(["xdg-open", deep_link], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return {"success": True}
    except OSError as exc:
        return {"success": False, "error": "launch_failed", "detail": str(exc)}
    finally:
        if conn is not None:
            try:
                conn.close()
            except Exception:
                pass


def main() -> None:
    if len(sys.argv) >= 4 and sys.argv[1] == "--launch":
        print(json.dumps(launch_translation(sys.argv[2], sys.argv[3]), ensure_ascii=False))
        return
    print(json.dumps(query_catalog(), ensure_ascii=False))


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    main()
