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
if (-not $installed -or $installed.Count -eq 0) {
    [Console]::Error.WriteLine('ERROR No Windows speech recognizer installed')
    exit 1
}
if (-not ($installed | Where-Object { $_.Culture.Name -eq $culture.Name })) {
    $culture = $installed[0].Culture
}
$engine = [System.Speech.Recognition.SpeechRecognitionEngine]::new($culture)
try {
    $engine.LoadGrammar([System.Speech.Recognition.DictationGrammar]::new())
    $engine.SetInputToDefaultAudioDevice()
    [Console]::WriteLine('READY')
    while ($true) {
        $r = $engine.Recognize([TimeSpan]::FromSeconds(4))
        if ($null -ne $r) {
            if ($r.Confidence -ge 0.50) {
                [Console]::WriteLine('TEXT ' + $r.Text)
            } else {
                [Console]::Error.WriteLine('LOW_CONFIDENCE ' + $r.Confidence.ToString('0.00', [Globalization.CultureInfo]::InvariantCulture) + ' ' + $r.Text)
            }
        }
    }
} finally { $engine.Dispose() }
