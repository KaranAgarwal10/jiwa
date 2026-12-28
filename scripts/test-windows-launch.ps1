# Use on a clean release runner with no existing Jiwa session.
param([Parameter(Mandatory)][string]$Root)
$ErrorActionPreference = 'Stop'
$exe = Join-Path $Root 'Jiwa.exe'
$expected = Join-Path $Root 'resources\app.asar.unpacked\node_modules\@koromix\koffi-win32-x64\win32_x64\koffi.node'
if (Get-Process -Name Jiwa -ErrorAction SilentlyContinue) {
  throw 'An existing Jiwa instance would intercept this startup test.'
}

$tempBase = if ($env:RUNNER_TEMP) { $env:RUNNER_TEMP } elseif ($env:TEMP) { $env:TEMP } else { [IO.Path]::GetTempPath() }
$profileDir = Join-Path $tempBase ([guid]::NewGuid().ToString())
$started = Get-Date
$proc = Start-Process -FilePath $exe -ArgumentList "--user-data-dir=""$profileDir""" -PassThru
try {
  # An Electron startup error can leave a process sitting in a modal dialog.
  # Require the native module from this package, not just a live process.
  $loaded = $false
  for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Seconds 1
    $proc.Refresh()
    if ($proc.HasExited) { throw "Jiwa exited on launch ($($proc.ExitCode))" }
    if ($expected -in @($proc.Modules | ForEach-Object { $_.FileName })) {
      $loaded = $true
      break
    }
  }
  if (!$loaded) { throw "Jiwa did not load $expected" }
  Start-Sleep -Seconds 3
  if ($proc.HasExited) { throw "Jiwa exited after loading Koffi" }
  Write-Host "Jiwa launched and loaded $expected"
  $blocks = Get-WinEvent -FilterHashtable @{
    LogName = 'Microsoft-Windows-CodeIntegrity/Operational'
    Id = 3077
    StartTime = $started
  } -ErrorAction SilentlyContinue | Where-Object { $_.Message -match 'Jiwa|koffi\.node|dxcompiler\.dll' }
  if ($blocks) { throw 'Code Integrity blocked a Jiwa component during launch.' }
} finally {
  if (!$proc.HasExited) {
    if ($PSVersionTable.PSVersion.Major -ge 7) { $proc.Kill($true) }
    else { taskkill /T /F /PID $proc.Id | Out-Null }
  }
  $proc.WaitForExit(10000) | Out-Null
  if (Test-Path $profileDir) { Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $profileDir }
}
