Set WshShell = WScript.CreateObject("WScript.Shell")
strDesktop = WshShell.SpecialFolders("Desktop")
Set oShellLink = WshShell.CreateShortcut(strDesktop & "\Windrop.lnk")
oShellLink.TargetPath = "c:\Users\chrr8\OneDrive\Desktop\Start Windrop.bat"
oShellLink.WorkingDirectory = "c:\Users\chrr8\OneDrive\Desktop\mac notch\windows-notch"
oShellLink.IconLocation = "c:\Users\chrr8\OneDrive\Desktop\mac notch\windows-notch\assets\icon.png,0"
oShellLink.Description = "Open Windrop Utility"
oShellLink.WindowStyle = 7
oShellLink.Save
