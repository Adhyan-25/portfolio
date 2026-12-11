[CmdletBinding()]
param([string]$OutputPath)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
if (!$OutputPath) { $OutputPath = Join-Path $root 'public/social-preview.png' }
$edge = Join-Path ([Environment]::GetEnvironmentVariable('ProgramFiles(x86)')) 'Microsoft/Edge/Application/msedge.exe'
if (!(Test-Path -LiteralPath $edge -PathType Leaf)) { throw 'Microsoft Edge is required to render the social card.' }
$page = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot 'social-preview.html')).ProviderPath
$tempRoot = [IO.Path]::GetFullPath((Join-Path ([IO.Path]::GetTempPath()) "portfolio-card-render-$PID"))
$null = New-Item -Path $tempRoot -ItemType Directory
try {
  $png = Join-Path $tempRoot 'social-preview.png'
  $flags = @(
    '--headless', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--allow-file-access-from-files', '--force-device-scale-factor=1',
    '--window-size=1200,630', '--virtual-time-budget=1600',
    ('--user-data-dir="{0}"' -f (Join-Path $tempRoot 'edge')),
    ('--screenshot="{0}"' -f $png),
    ('"{0}"' -f ([uri]::new($page)).AbsoluteUri)
  )
  $process = Start-Process -FilePath $edge -ArgumentList $flags -WindowStyle Hidden -Wait -PassThru
  if ($process.ExitCode -ne 0 -or !(Test-Path -LiteralPath $png -PathType Leaf)) { throw 'Edge could not render the social card.' }
  Copy-Item -LiteralPath $png -Destination $OutputPath
  Write-Output "Rendered a 1200 x 630 social card at $OutputPath"
}
finally {
  $resolved = (Resolve-Path -LiteralPath $tempRoot -ErrorAction SilentlyContinue).ProviderPath
  if ($resolved -eq $tempRoot -and (Split-Path $resolved -Leaf) -eq "portfolio-card-render-$PID") {
    Remove-Item -LiteralPath $resolved -Recurse -Force -ErrorAction SilentlyContinue
  }
}
