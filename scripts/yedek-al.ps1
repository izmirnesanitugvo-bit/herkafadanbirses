$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$backupDir = Join-Path $root 'yedekler'
New-Item -ItemType Directory -Force -Path $backupDir | Out-Null

$stamp = Get-Date -Format 'yyyy-MM-dd'
$zipPath = Join-Path $backupDir "HerKafadanBirSes-Yedek-$stamp.zip"
$stage = Join-Path $backupDir "_stage_$stamp"

if (Test-Path $stage) { Remove-Item -Recurse -Force $stage }
if (Test-Path $zipPath) { Remove-Item -Force $zipPath }

New-Item -ItemType Directory -Force -Path $stage | Out-Null

try {
    foreach ($f in @('index.html', '.nojekyll', 'robots.txt')) {
        $src = Join-Path $root $f
        if (Test-Path $src) {
            Copy-Item -Path $src -Destination (Join-Path $stage $f) -Force
        }
    }
    foreach ($d in @('css', 'js', 'data', 'assets')) {
        $src = Join-Path $root $d
        if (Test-Path $src) {
            Copy-Item -Path $src -Destination (Join-Path $stage $d) -Recurse -Force
        }
    }

    $fileCount = (Get-ChildItem -Path $stage -Recurse -File -Force).Count
    Compress-Archive -Path (Join-Path $stage '*') -DestinationPath $zipPath -CompressionLevel Optimal -Force
    $sizeMB = [math]::Round((Get-Item $zipPath).Length / 1MB, 2)

    Write-Host "Yedek hazir: $zipPath"
    Write-Host "Toplam dosya: $fileCount | Boyut: $sizeMB MB"
} finally {
    if (Test-Path $stage) { Remove-Item -Recurse -Force $stage }
}
