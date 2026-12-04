param([string]$ExtensionId)
$ErrorActionPreference = 'Stop'
if (-not $ExtensionId) { $ExtensionId = Read-Host 'Paste the extension ID from the extension settings' }
$ExtensionId = $ExtensionId.Trim()
if ($ExtensionId -notmatch '^[a-p]{32}$') { throw 'Invalid extension ID. Copy the ID from the extension settings and retry.' }
if (-not (Get-Command py.exe -ErrorAction SilentlyContinue)) { throw 'Python launcher (py.exe) was not found. Install Python 3 from python.org and retry.' }
& py.exe -3 -c 'import sqlite3'
if ($LASTEXITCODE -ne 0) { throw 'Python 3 with SQLite is required.' }
Write-Host 'Python and SQLite are available.'
$hostName = 'com.steam_localization_badge.lbk'
$target = Join-Path $env:LOCALAPPDATA 'SteamLocalizationBadge\native'
New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item (Join-Path $PSScriptRoot 'lbk_host.py') $target -Force
Copy-Item (Join-Path $PSScriptRoot 'host.cmd') $target -Force
$manifestPath = Join-Path $target 'manifest.json'
$origins = @()
if (Test-Path $manifestPath) {
    $oldManifest = Get-Content -Raw -Encoding UTF8 $manifestPath | ConvertFrom-Json
    if ($oldManifest.name -ne $hostName) { throw 'Existing native host manifest belongs to another host.' }
    $origins = @($oldManifest.allowed_origins | Where-Object { $_ -match '^chrome-extension://[a-p]{32}/$' })
}
$origins = @($origins + "chrome-extension://$ExtensionId/" | Select-Object -Unique)
$manifest = @{ name = $hostName; description = 'Local LBK catalog lookup'; path = (Join-Path $target 'host.cmd'); type = 'stdio'; allowed_origins = $origins }
[System.IO.File]::WriteAllText($manifestPath, ($manifest | ConvertTo-Json -Depth 3), [System.Text.UTF8Encoding]::new($false))
$key = "HKCU:\Software\Google\Chrome\NativeMessagingHosts\$hostName"
New-Item -Path $key -Force | Out-Null
Set-Item -Path $key -Value $manifestPath
Write-Host "Installed native host for extension $ExtensionId."
