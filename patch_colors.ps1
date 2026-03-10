$dir = "C:\Users\ASUS TUF\Desktop\PulseTheASL\frontend\src\pages"
$pages = Get-ChildItem "$dir\*.jsx"

$froms = @(
  "rgba(255,255,255,0.03)",
  "rgba(255,255,255,0.04)",
  "rgba(255,255,255,0.05)",
  "rgba(255,255,255,0.06)",
  "rgba(255,255,255,0.08)",
  "rgba(255,255,255,0.1)",
  "rgba(255,255,255,0.10)",
  "rgba(255,255,255,0.12)",
  "rgba(255,255,255,0.15)",
  "rgba(255,255,255,0.02)",
  "rgba(124,58,237,0.2)",
  "rgba(124,58,237,0.25)",
  "rgba(124,58,237,0.3)",
  "rgba(124,58,237,0.4)",
  "rgba(124,58,237,0.15)",
  "rgba(124,58,237,0.1)",
  "rgba(124,58,237,0.12)",
  "#7c3aed",
  "#a855f7",
  "#06b6d4",
  "#1a1a3e",
  "rgba(6,182,212,0.4)"
)
$tos = @(
  "var(--card)",
  "var(--card)",
  "rgba(45,106,79,0.06)",
  "rgba(45,106,79,0.08)",
  "rgba(45,106,79,0.1)",
  "rgba(45,106,79,0.1)",
  "rgba(45,106,79,0.1)",
  "rgba(45,106,79,0.12)",
  "rgba(45,106,79,0.14)",
  "var(--card)",
  "rgba(45,106,79,0.18)",
  "rgba(45,106,79,0.22)",
  "rgba(45,106,79,0.28)",
  "rgba(45,106,79,0.35)",
  "rgba(45,106,79,0.14)",
  "rgba(45,106,79,0.09)",
  "rgba(45,106,79,0.1)",
  "#2d6a4f",
  "#40926a",
  "#e76f51",
  "#fffdf7",
  "rgba(231,111,81,0.4)"
)

foreach ($file in $pages) {
  $c = [System.IO.File]::ReadAllText($file.FullName)
  $orig = $c
  for ($i = 0; $i -lt $froms.Count; $i++) {
    $c = $c.Replace($froms[$i], $tos[$i])
  }
  # Fix hardcoded light text colors
  $c = $c.Replace("'#f1f5f9'", "'var(--ink)'")
  $c = $c.Replace("'#94a3b8'", "'var(--dim)'")
  $c = $c.Replace('"#f1f5f9"', '"var(--ink)"')
  if ($c -ne $orig) {
    [System.IO.File]::WriteAllText($file.FullName, $c, [System.Text.UTF8Encoding]::new($false))
    Write-Host "Updated: $($file.Name)"
  }
}
Write-Host "Done."
