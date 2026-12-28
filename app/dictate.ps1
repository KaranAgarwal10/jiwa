param([switch]$Speak)
$ErrorActionPreference = 'Stop'
[Console]::InputEncoding = [Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
Add-Type -AssemblyName System.Speech
if ($Speak) {
    $speaker = [System.Speech.Synthesis.SpeechSynthesizer]::new()
    try {
        $text = [Console]::In.ReadToEnd()
        if (-not [string]::IsNullOrWhiteSpace($text)) { $speaker.Speak($text) }
    } finally { $speaker.Dispose() }
    exit
}
$culture = [Globalization.CultureInfo]::GetCultureInfo('en-US')
$installed = [System.Speech.Recognition.SpeechRecognitionEngine]::InstalledRecognizers()
if ($installed -and -not ($installed | Where-Object { $_.Culture.Name -eq $culture.Name })) {
    $culture = $installed[0].Culture
}
$engine = [System.Speech.Recognition.SpeechRecognitionEngine]::new($culture)
try {
    $engine.LoadGrammar([System.Speech.Recognition.DictationGrammar]::new())
    $engine.SetInputToDefaultAudioDevice()
    [Console]::WriteLine('READY')
    while ($true) {
        $r = $engine.Recognize([TimeSpan]::FromSeconds(4))
        if ($null -ne $r -and $r.Confidence -ge 0.50) {
            [Console]::WriteLine('TEXT ' + $r.Text)
        }
    }
} finally { $engine.Dispose() }
