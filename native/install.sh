#!/usr/bin/env sh
set -eu

EXTENSION_ID=""
while [ $# -gt 0 ]; do
  case "$1" in
    -e|--extension-id)
      EXTENSION_ID="${2:-}"
      shift 2
      ;;
    *)
      if [ -z "$EXTENSION_ID" ]; then
        EXTENSION_ID="$1"
      fi
      shift
      ;;
  esac
done

if [ -z "$EXTENSION_ID" ]; then
  printf "Paste the extension ID from the extension settings: "
  IFS= read -r EXTENSION_ID
fi

EXTENSION_ID=$(printf "%s" "$EXTENSION_ID" | tr -d '[:space:]')
if ! printf "%s" "$EXTENSION_ID" | grep -Eq '^[a-p]{32}$'; then
  echo "Invalid extension ID. Copy the ID from the extension settings and retry." >&2
  exit 1
fi

PYTHON_BIN=""
if command -v python3 >/dev/null 2>&1; then
  PYTHON_BIN="python3"
elif command -v python >/dev/null 2>&1; then
  PYTHON_BIN="python"
else
  echo "Python 3 was not found. Install Python 3 with sqlite3 support and retry." >&2
  exit 1
fi

if ! "$PYTHON_BIN" -c 'import sqlite3' >/dev/null 2>&1; then
  echo "Python 3 with SQLite support is required." >&2
  exit 1
fi

echo "Python and SQLite are available."

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
HOST_NAME="com.steam_localization_badge.lbk"
OS_NAME=$(uname -s)

if [ "$OS_NAME" = "Darwin" ]; then
  TARGET_DIR="$HOME/Library/Application Support/SteamLocalizationBadge/native"
else
  TARGET_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/steam-localization-badge/native"
fi

mkdir -p "$TARGET_DIR"
cp "$SCRIPT_DIR/lbk_host.py" "$TARGET_DIR/lbk_host.py"
cp "$SCRIPT_DIR/host.sh" "$TARGET_DIR/host.sh"
chmod 755 "$TARGET_DIR/lbk_host.py" "$TARGET_DIR/host.sh"

MANIFEST_PATH="$TARGET_DIR/manifest.json"
"$PYTHON_BIN" - "$MANIFEST_PATH" "$HOST_NAME" "$TARGET_DIR/host.sh" "$EXTENSION_ID" <<'PY'
import json
import os
import re
import sys
from pathlib import Path

manifest_path = Path(sys.argv[1])
host_name = sys.argv[2]
host_exec = sys.argv[3]
ext_id = sys.argv[4]

origins = []
if manifest_path.is_file():
    old = json.loads(manifest_path.read_text(encoding="utf-8"))
    if old.get("name") != host_name:
        raise SystemExit("Existing native host manifest belongs to another host.")
    origins = [
        o for o in old.get("allowed_origins", [])
        if isinstance(o, str) and re.fullmatch(r"chrome-extension://[a-p]{32}/", o)
    ]

new_origin = f"chrome-extension://{ext_id}/"
if new_origin not in origins:
    origins.append(new_origin)

manifest = {
    "name": host_name,
    "description": "Local LBK catalog lookup",
    "path": host_exec,
    "type": "stdio",
    "allowed_origins": origins,
}
manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
PY

register_dir() {
  dir="$1"
  mkdir -p "$dir"
  ln -sf "$MANIFEST_PATH" "$dir/$HOST_NAME.json"
}

if [ "$OS_NAME" = "Darwin" ]; then
  APP_SUP="$HOME/Library/Application Support"
  register_dir "$APP_SUP/Google/Chrome/NativeMessagingHosts"
  register_dir "$APP_SUP/Chromium/NativeMessagingHosts"
  register_dir "$APP_SUP/Vivaldi/NativeMessagingHosts"
  register_dir "$APP_SUP/BraveSoftware/Brave-Browser/NativeMessagingHosts"
  register_dir "$APP_SUP/Microsoft Edge/NativeMessagingHosts"
else
  CFG="${XDG_CONFIG_HOME:-$HOME/.config}"
  register_dir "$CFG/google-chrome/NativeMessagingHosts"
  register_dir "$CFG/chromium/NativeMessagingHosts"
  register_dir "$CFG/vivaldi/NativeMessagingHosts"
  register_dir "$CFG/BraveSoftware/Brave-Browser/NativeMessagingHosts"
  register_dir "$CFG/microsoft-edge/NativeMessagingHosts"
  if [ -d "$HOME/.var/app/org.chromium.Chromium" ]; then
    register_dir "$HOME/.var/app/org.chromium.Chromium/config/chromium/NativeMessagingHosts"
  fi
fi

echo "Installed native host for extension $EXTENSION_ID."

