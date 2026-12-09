# COSMOS weekly update: re-sample OpenAlex, tag, import, and keep the old corpus if anything fails.
# Run by hand:      powershell -ExecutionPolicy Bypass -File scripts\weekly_update.ps1
# Scheduled weekly: scripts\schedule_weekly_update.ps1  (Windows Task Scheduler)
# Python writes progress to stderr; in Windows PowerShell 5.1 "Stop" would treat that as an error.
$ErrorActionPreference = "Continue"
$Root    = Split-Path -Parent $PSScriptRoot
$Backend = Join-Path $Root "backend"
$Python  = Join-Path $Backend ".venv\Scripts\python.exe"
$Raw     = Join-Path $Root "data\raw"
$LogDir  = Join-Path $Root "data\logs"
New-Item -ItemType Directory -Force $LogDir | Out-Null
$Log = Join-Path $LogDir ("update-" + (Get-Date -Format "yyyy-MM-dd") + ".log")
$env:PYTHONIOENCODING = "utf-8"

function Write-Log($msg) { $line = "$(Get-Date -Format s)  $msg"; Write-Output $line; Add-Content -Path $Log -Value $line -Encoding utf8 }
function Invoke-Py { & $Python @args 2>&1 | ForEach-Object { "$_" } | Add-Content -Path $Log -Encoding utf8 }

Set-Location $Backend
try {
    Write-Log "Collecting a fresh sample from OpenAlex..."
    $Export = Join-Path $Raw "openalex_export.new.jsonl"
    Invoke-Py -m app.collect --fresh --out $Export
    if ($LASTEXITCODE -ne 0) { throw "collector failed (exit $LASTEXITCODE)" }

    $count = (Get-Content $Export | Measure-Object -Line).Lines
    if ($count -lt 5000) { throw "only $count papers collected; keeping the current corpus" }

    Write-Log "Importing $count papers..."
    $Tax = Join-Path $Raw "openalex_taxonomy.json"
    Invoke-Py -m app.ingest $Export --taxonomy $Tax
    if ($LASTEXITCODE -ne 0) { throw "importer failed (exit $LASTEXITCODE)" }

    Move-Item -Force $Export (Join-Path $Raw "openalex_export.jsonl")
    # Keep only the last 2 dated download caches.
    Get-ChildItem (Join-Path $Raw "openalex") -Directory -ErrorAction SilentlyContinue |
        Sort-Object Name -Descending | Select-Object -Skip 2 | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    Write-Log "Done. Restart the API (DATA_MODE=production) to serve the new corpus."
} catch {
    Write-Log "FAILED: $_"
    exit 1
}
