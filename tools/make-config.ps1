# Builds js/config.js from VWORLD_KEY in .env (for running locally).
# Usage: powershell -ExecutionPolicy Bypass -File tools\make-config.ps1
# (ASCII only on purpose: Windows PowerShell 5.1 misreads non-ASCII in BOM-less scripts.)
$root = Split-Path $PSScriptRoot -Parent
$envFile = Join-Path $root '.env'
if (-not (Test-Path $envFile)) { Write-Error ".env not found: $envFile"; exit 1 }
$key = ''
foreach ($line in [IO.File]::ReadAllLines($envFile, [Text.Encoding]::UTF8)) {
  if ($line -match '^\s*VWORLD_KEY\s*=\s*(.+?)\s*$') { $key = $Matches[1].Trim('"', "'") }
}
if (-not $key) { Write-Error "VWORLD_KEY is missing in .env"; exit 1 }
if ($key -notmatch '^[A-Za-z0-9-]+$') { Write-Error "VWORLD_KEY has unexpected characters"; exit 1 }
$out = Join-Path $root 'js\config.js'
$js = "/* Generated from .env by tools/make-config.ps1. Do not edit; not committed to git. */`nwindow.JK_CFG={vworldKey:'$key'};`n"
[IO.File]::WriteAllText($out, $js, (New-Object Text.UTF8Encoding $false))
Write-Output "Wrote js/config.js"
