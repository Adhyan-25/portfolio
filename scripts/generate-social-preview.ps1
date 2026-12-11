$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'social-preview.svg'
$output = Join-Path (Split-Path $PSScriptRoot -Parent) 'public/social-preview.png'
& inkscape $source "--export-filename=$output" --export-width=1200
if ($LASTEXITCODE -ne 0) { throw 'Could not export the social preview.' }
