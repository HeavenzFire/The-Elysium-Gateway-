# Start the local Elysium Master UI and enable its loopback-only Unified Field bridge.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not (Test-Path (Join-Path $root "package.json"))) {
  throw "package.json was not found at $root"
}

$env:HF_MASTER_BRIDGE_ENABLED = "true"
$env:HOST = "127.0.0.1"

Write-Host "Starting Elysium Master on http://127.0.0.1:3000"
Write-Host "Loopback targets: dashboard 8800, task inbox 18796, coordinator 18797."
Write-Host "The 16-role coordinator is optional; it will be reported offline if not running."
Write-Host "Press Ctrl+C to stop the Gateway server."

npm run dev
