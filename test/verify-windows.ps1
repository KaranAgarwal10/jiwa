# The release job checks real signatures. This fixture uses text files.
$ErrorActionPreference = "Stop"
$verify = Join-Path $PSScriptRoot '../scripts/verify-windows.ps1'
$fixture = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
$publisher = "Test Publisher"
$native = 'resources\app.asar.unpacked\node_modules\@koromix\koffi-win32-x64\win32_x64\koffi.node'
$koffi = Join-Path $fixture $native

function Get-AuthenticodeSignature([string]$LiteralPath) {
  $kind = Get-Content -LiteralPath $LiteralPath
  $signer = [pscustomobject]@{ Subject = $publisher }
  if ($kind -eq 'Vendor') { $signer.Subject = "Microsoft Corporation" }
  $signer | Add-Member ScriptMethod GetNameInfo { $this.Subject }
  $timestamp = if ($kind -ne 'Untimed') { $signer } else { $null }
  $status = if ($kind -eq 'Unsigned') { 'NotSigned' } else { 'Valid' }
  [pscustomobject]@{
    SignerCertificate = $signer
    TimeStamperCertificate = $timestamp
    Status = $status
    StatusMessage = $kind
  }
}

function Expect-Failure([string]$Pattern) {
  try {
    & $verify -Path $fixture -Publisher $publisher
  } catch {
    if ($_.Exception.Message -notmatch $Pattern) { throw }
    return
  }
  throw "Verification unexpectedly passed for $Pattern"
}

try {
  [IO.Directory]::CreateDirectory((Split-Path $koffi)) | Out-Null
  foreach ($name in 'Jiwa.exe', 'dxcompiler.dll', 'ffmpeg.dll', 'Jiwa_wer.dll',
                     'vk_swiftshader.dll', 'vulkan-1.dll', $native) {
    Set-Content -LiteralPath (Join-Path $fixture $name) -Value 'Valid'
  }
  Set-Content -LiteralPath (Join-Path $fixture 'd3dcompiler_47.dll') -Value 'Vendor'
  & $verify -Path $fixture -Publisher $publisher
  & $verify -Path (Join-Path $fixture 'Jiwa.exe') -Publisher $publisher
  $nested = Join-Path $fixture 'resources\d3dcompiler_47.dll'
  Set-Content -LiteralPath $nested -Value 'Vendor'
  Expect-Failure "$publisher.*d3dcompiler_47"
  Remove-Item -LiteralPath $nested
  foreach ($kind in 'Unsigned', 'Untimed', 'Vendor') {
    Set-Content -LiteralPath $koffi -Value $kind
    Expect-Failure "$publisher.*koffi.node"
  }
  Set-Content -LiteralPath $koffi -Value 'Valid'
  Remove-Item -LiteralPath (Join-Path $fixture 'ffmpeg.dll')
  Expect-Failure 'Missing Windows components.*ffmpeg.dll'
  Set-Content -LiteralPath (Join-Path $fixture 'ffmpeg.dll') -Value 'Valid'
  Remove-Item -LiteralPath $koffi
  Expect-Failure 'Missing Windows components.*koffi.node'
} finally {
  if (Test-Path -LiteralPath $fixture) { Remove-Item -LiteralPath $fixture -Recurse -Force }
}
