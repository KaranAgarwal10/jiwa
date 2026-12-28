$ErrorActionPreference = 'Stop'
[Console]::InputEncoding = [Text.UTF8Encoding]::new($false)
Add-Type -AssemblyName System.Speech
$s = [System.Speech.Synthesis.SpeechSynthesizer]::new()
try {
    $text = [Console]::In.ReadToEnd()
    if (-not [string]::IsNullOrWhiteSpace($text)) { $s.Speak($text) }
} finally { $s.Dispose() }
