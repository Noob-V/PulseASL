$dir = "C:\Users\ASUS TUF\Desktop\PulseTheASL\frontend\src\components"
$pages = Get-ChildItem "$dir\*.jsx"
$froms = @("#7c3aed","#a855f7","#06b6d4","rgba(124,58,237,0.3)","rgba(124,58,237,0.2)","rgba(124,58,237,0.15)","rgba(255,255,255,0.04)","rgba(255,255,255,0.03)")
$tos   = @("#2d6a4f","#40926a","#e76f51","rgba(45,106,79,0.28)","rgba(45,106,79,0.18)","rgba(45,106,79,0.14)","var(--card)","var(--card)")
foreach ($file in $pages) {
  $c = [System.IO.File]::ReadAllText($file.FullName)
  $orig = $c
  for ($i=0;$i -lt $froms.Count;$i++) { $c = $c.Replace($froms[$i],$tos[$i]) }
  if ($c -ne $orig) {
    [System.IO.File]::WriteAllText($file.FullName,$c,[System.Text.UTF8Encoding]::new($false))
    Write-Host "Updated: $($file.Name)"
  }
}
Write-Host "Done."
