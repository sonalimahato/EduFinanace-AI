$ErrorActionPreference = "Stop"

$repoRoot = $PSScriptRoot
$backendPath = Join-Path $repoRoot "backend"
$frontendPath = Join-Path $repoRoot "frontend"
$pythonPath = Join-Path $repoRoot ".venv\Scripts\python.exe"
$npmCommand = Get-Command npm.cmd -ErrorAction Stop | Select-Object -First 1 -ExpandProperty Source

function Test-PortInUse([int]$Port, [System.Net.IPAddress]$Address) {
    $listener = [System.Net.Sockets.TcpListener]::new(
        $Address,
        $Port
    )
    try {
        $listener.Start()
        return $false
    } catch {
        return $true
    } finally {
        $listener.Stop()
    }
}

function Find-FreePort([int]$PreferredPort, [System.Net.IPAddress]$Address) {
    $port = $PreferredPort
    while (Test-PortInUse $port $Address) {
        $port++
    }
    return $port
}

if (-not (Test-Path $pythonPath)) {
    throw "Python environment not found at $pythonPath. Create .venv and install backend\requirements.txt first."
}
if (-not (Test-Path (Join-Path $frontendPath "package.json"))) {
    throw "Frontend package.json not found at $frontendPath."
}

$backendPort = Find-FreePort 8010 ([System.Net.IPAddress]::Loopback)
$frontendPort = Find-FreePort 5173 ([System.Net.IPAddress]::Any)
$loopbackAddress = [System.Net.IPAddress]::Loopback.ToString()
$backendPath = $backendPath.Replace("'", "''")
$frontendPath = $frontendPath.Replace("'", "''")
$pythonPath = $pythonPath.Replace("'", "''")
$npmCommand = $npmCommand.Replace("'", "''")

$corsOrigins = "http://$loopbackAddress`:$frontendPort"
$backendCommand = "Set-Location -LiteralPath '$backendPath'; `$env:ALLOWED_ORIGINS='$corsOrigins'; & '$pythonPath' -m uvicorn main:app --reload --host $loopbackAddress --port $backendPort"
$frontendCommand = "Set-Location -LiteralPath '$frontendPath'; `$env:VITE_API_URL='http://$loopbackAddress`:$backendPort'; & '$npmCommand' run dev -- --host 0.0.0.0 --port $frontendPort --strictPort"

Start-Process powershell.exe -ArgumentList @("-NoExit", "-Command", $backendCommand) | Out-Null
Start-Process powershell.exe -ArgumentList @("-NoExit", "-Command", $frontendCommand) | Out-Null

$apiUrl = "http://$loopbackAddress`:$backendPort"
$appUrl = "http://$loopbackAddress`:$frontendPort/login"
$apiReady = $false
$frontendReady = $false
$lastStartupError = ""
$startupDeadline = (Get-Date).AddSeconds(30)
while ((Get-Date) -lt $startupDeadline) {
    try {
        $null = Invoke-WebRequest -Uri "$apiUrl/health" -UseBasicParsing -TimeoutSec 1
        $apiReady = $true
    } catch {
        $lastStartupError = $_.Exception.Message
    }

    try {
        $null = Invoke-WebRequest -Uri "http://$loopbackAddress`:$frontendPort" -UseBasicParsing -TimeoutSec 1
        $frontendReady = $true
    } catch { 
        $lastStartupError = $_.Exception.Message
    }

    if ($apiReady -and $frontendReady) {
        break
    }
    Start-Sleep -Seconds 1
}

if (-not $apiReady -or -not $frontendReady) {
    $frontendUrl = "http://$loopbackAddress`:$frontendPort"
    throw "EduFinance did not start correctly. API ready=$apiReady ($apiUrl); frontend ready=$frontendReady ($frontendUrl). $lastStartupError Check the two server windows for errors."
}

Write-Host "EduFinance is ready."
Write-Host "Open this app URL to register or log in: $appUrl"
Write-Host "API documentation (not needed for normal use): $apiUrl/docs"
Start-Process $appUrl
