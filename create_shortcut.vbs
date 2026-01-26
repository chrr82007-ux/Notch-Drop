Set WshShell = WScript.CreateObject("WScript.Shell")
strDesktop = WshShell.SpecialFolders("Desktop")
Set oShellLink = WshShell.CreateShortcut(strDesktop & "\NotchDrop.lnk")
oShellLink.TargetPath = "c:\Users\chrr8\OneDrive\Desktop\Start NotchDrop.bat"
oShellLink.WorkingDirectory = "c:\Users\chrr8\OneDrive\Desktop\mac notch\windows-notch"
oShellLink.IconLocation = "c:\Users\chrr8\OneDrive\Desktop\mac notch\windows-notch\assets\icon.png,0"
oShellLink.Description = "Open NotchDrop Utility"
oShellLink.WindowStyle = 7
oShellLink.Save
