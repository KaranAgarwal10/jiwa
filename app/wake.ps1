param([switch]$TestAudio)
$ErrorActionPreference='Stop'
[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
Add-Type -AssemblyName System.Speech
$culture=[Globalization.CultureInfo]::GetCultureInfo('en-US')
$installed=[System.Speech.Recognition.SpeechRecognitionEngine]::InstalledRecognizers()
if(-not $installed -or $installed.Count -eq 0){
  [Console]::Error.WriteLine('No Windows speech recognizer is installed.')
  exit 2
}
if(-not ($installed | Where-Object { $_.Culture.Name -eq $culture.Name })){
  $culture=$installed[0].Culture
}
$engine=[System.Speech.Recognition.SpeechRecognitionEngine]::new($culture)
$spec=Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot 'wake.json') | ConvertFrom-Json
$phrases=[Collections.Generic.List[string]]::new()
foreach($prefix in $spec.wake){$phrases.Add($prefix)}
foreach($cmd in $spec.commands.PSObject.Properties.Value){
  foreach($phrase in $cmd){
    $phrases.Add($phrase)
    foreach($prefix in $spec.wake){$phrases.Add("$prefix $phrase")}
  }
}
$grammar=[System.Speech.Recognition.GrammarBuilder]::new()
$grammar.Culture=$culture
$grammar.Append([System.Speech.Recognition.Choices]::new($phrases.ToArray()))
$engine.LoadGrammar([System.Speech.Recognition.Grammar]::new($grammar))
try {
 if($TestAudio){
   $voice=[System.Speech.Synthesis.SpeechSynthesizer]::new()
   try {
     foreach($text in 'hey jeeva','hey jeeva open notepad','open calculator','stop'){
      $stream=[IO.MemoryStream]::new()
      try {
        $voice.SetOutputToWaveStream($stream)
        $voice.Speak($text)
        $voice.SetOutputToNull()
        $stream.Position=0
        $engine.SetInputToWaveStream($stream)
        $r=$engine.Recognize()
        if($null -ne $r){Write-Output "$text => $($r.Text) $($r.Confidence)"}
        else{Write-Output "$text => <no match>"}
      } finally {
        $engine.SetInputToNull()
        $stream.Dispose()
      }
     }
   } finally {$voice.Dispose()}
   exit
 }
 $attached=$false
 for($attempt=1; $attempt -le 4; $attempt++){
   try {
     $engine.SetInputToDefaultAudioDevice()
     $attached=$true
     break
   } catch {
     [Console]::Error.WriteLine("Audio input error ($attempt/4): $($_.Exception.Message)")
     if($attempt -lt 4){Start-Sleep -Milliseconds 400}
   }
 }
 if(-not $attached){exit 3}
 [Console]::WriteLine('READY')
 $failures=0
 while($true){
   try {
     $r=$engine.Recognize([TimeSpan]::FromSeconds(5))
     $failures=0
     # Sure enough to act at 0.85. Between 0.76 and 0.85 Jiwa only asks again.
     if($null -ne $r -and $r.Confidence -ge 0.85){[Console]::WriteLine('HEARD '+$r.Text)}
     elseif($null -ne $r -and $r.Confidence -ge 0.76){[Console]::WriteLine('UNSURE '+$r.Text)}
   } catch {
     $failures++
     [Console]::Error.WriteLine("Recognize error ($failures/5): $($_.Exception.Message)")
     if($failures -ge 5){exit 4}
     Start-Sleep -Milliseconds 400
     try { $engine.SetInputToDefaultAudioDevice() } catch {
       [Console]::Error.WriteLine("Audio reattach error: $($_.Exception.Message)")
     }
   }
 }
} finally {$engine.Dispose()}
