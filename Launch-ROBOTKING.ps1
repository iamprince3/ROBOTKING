$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$python = Join-Path $PSScriptRoot '.venv\Scripts\python.exe'
if (!(Test-Path -LiteralPath $python)) {
    python -m venv .venv
    if ($LASTEXITCODE) { throw 'Python 3.14 with venv is required.' }
}
& $python -m pip install -q -r backend/requirements.txt
if ($LASTEXITCODE) { throw 'Python package setup failed.' }
Push-Location frontend
try {
    if (!(Test-Path -LiteralPath 'node_modules/.bin/vite.cmd')) {
        npm.cmd ci
        if ($LASTEXITCODE) { throw 'npm install failed.' }
    }
    npm.cmd run build
    if ($LASTEXITCODE) { throw 'Frontend build failed.' }
} finally { Pop-Location }
Write-Host 'Open http://127.0.0.1:8765 in Chrome. Press Ctrl+C here to stop.'
& $python -m uvicorn robotking.api.app:app --app-dir backend --host 127.0.0.1 --port 8765 --no-access-log
