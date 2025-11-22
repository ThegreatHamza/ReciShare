# PowerShell script to run dev server
# This bypasses execution policy for this script only

$ErrorActionPreference = "Stop"

Write-Host "Starting ReciShare development server..." -ForegroundColor Green

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    & "C:\Program Files\nodejs\npm.cmd" install
}

# Run dev server
Write-Host "Starting Vite dev server..." -ForegroundColor Green
& "C:\Program Files\nodejs\npm.cmd" run dev

