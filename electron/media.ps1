# Media Controller for NotchDrop
# Uses Windows.Media.Control to get media info from Spotify, etc.

# Load WinRT types properly
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager,Windows.Media.Control,ContentType=WindowsRuntime]

# Helper to await async operations
function Await-Task {
    param($WinRtTask, $ResultType = 'System.Object')
    $asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
        $_.Name -eq 'AsTask' -and
        $_.GetParameters().Count -eq 1 -and
        $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
    })[0]
    $asTaskGeneric = $asTask.MakeGenericMethod($ResultType)
    $task = $asTaskGeneric.Invoke($null, @($WinRtTask))
    $task.Wait(-1) | Out-Null
    return $task.Result
}

$cmdPath = [System.IO.Path]::Combine($env:TEMP, "notch-media-cmd.json")

try {
    # Get session manager
    $sessionManagerRequest = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()
    $sessionManager = Await-Task -WinRtTask $sessionManagerRequest -ResultType ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
    
    while ($true) {
        try {
            $session = $sessionManager.GetCurrentSession()
            
            # Process commands (Check often)
            if (Test-Path $cmdPath) {
                try {
                    $cmdJson = Get-Content $cmdPath -Raw -ErrorAction SilentlyContinue
                    Remove-Item $cmdPath -Force -ErrorAction SilentlyContinue
                    
                    if ($cmdJson -and $session) {
                        $cmd = $cmdJson | ConvertFrom-Json
                        switch ($cmd.command) {
                            "playpause" { 
                                $task = $session.TryTogglePlayPauseAsync()
                                $null = Await-Task -WinRtTask $task -ResultType ([bool])
                            }
                            "next" { 
                                $task = $session.TrySkipNextAsync()
                                $null = Await-Task -WinRtTask $task -ResultType ([bool])
                            }
                            "prev" { 
                                $task = $session.TrySkipPreviousAsync()
                                $null = Await-Task -WinRtTask $task -ResultType ([bool])
                            }
                            "seek" {
                                if ($cmd.value) {
                                    $task = $session.TryChangePlaybackPositionAsync([long]$cmd.value)
                                    $null = Await-Task -WinRtTask $task -ResultType ([bool])
                                }
                            }
                        }
                        # Force immediate update after command
                        $ticks = 10 
                    }
                } catch { }
            }
            
            # Get media info (Check every ~2 seconds)
            $ticks++
            if ($ticks -ge 4) { # 4 * 1000ms = 4s
                $ticks = 0
                if ($session) {
                    $mediaPropsTask = $session.TryGetMediaPropertiesAsync()
                    $info = Await-Task -WinRtTask $mediaPropsTask -ResultType ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
                    
                    $timeline = $session.GetTimelineProperties()
                    $playback = $session.GetPlaybackInfo()
                    
                    $isPlaying = ($playback.PlaybackStatus -eq 4)
                    $title = if ($info.Title) { $info.Title -replace '"', '\"' } else { "" }
                    $artist = if ($info.Artist) { $info.Artist -replace '"', '\"' } else { "" }
                    $pos = [math]::Round($timeline.Position.TotalSeconds, 1)
                    $dur = [math]::Round($timeline.EndTime.TotalSeconds, 1)
                    
                    if ($pos -lt 0) { $pos = 0 }
                    if ($dur -lt 0) { $dur = 0 }
                    
                    $json = "{`"playing`":$($isPlaying.ToString().ToLower()),`"title`":`"$title`",`"artist`":`"$artist`",`"position`":$pos,`"duration`":$dur}"
                    Write-Output $json
                } else {
                    Write-Output '{"playing":false,"title":"","artist":"","position":0,"duration":0}'
                }
            }
        } catch {
            # Write-Output '{"playing":false,"title":"","artist":"","position":0,"duration":0}'
        }
        
        Start-Sleep -Milliseconds 1000
    }
} catch {
    Write-Output '{"playing":false,"error":"failed to initialize"}'
    Start-Sleep -Seconds 5
}
