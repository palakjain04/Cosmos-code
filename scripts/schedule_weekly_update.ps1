# Register (or replace) a Windows scheduled task that runs the COSMOS update every Sunday at 03:00.
# Remove it with:  Unregister-ScheduledTask -TaskName "COSMOS weekly update" -Confirm:$false
$Script  = Join-Path $PSScriptRoot "weekly_update.ps1"
$Action  = New-ScheduledTaskAction -Execute "powershell.exe" `
           -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$Script`""
$Trigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Sunday -At 3am
# StartWhenAvailable: if the PC was off on Sunday, run at the next start-up.
$Settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 2)
Register-ScheduledTask -TaskName "COSMOS weekly update" -Action $Action -Trigger $Trigger `
    -Settings $Settings -Description "Re-sample OpenAlex and rebuild the COSMOS corpus" -Force | Out-Null
Get-ScheduledTask -TaskName "COSMOS weekly update" | Get-ScheduledTaskInfo | Select-Object TaskName, NextRunTime
