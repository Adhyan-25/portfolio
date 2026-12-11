$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'social-preview.svg'
$output = Join-Path (Split-Path $PSScriptRoot -Parent) 'public/social-preview-textured.jpg'
$temp = Join-Path ([System.IO.Path]::GetTempPath()) ("social-preview-" + [guid]::NewGuid() + ".png")
try {
  & inkscape $source "--export-filename=$temp" --export-width=1200
  if ($LASTEXITCODE -ne 0) { throw 'Could not export the social preview.' }
  & python -c "from PIL import Image; import sys; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2], quality=74, subsampling=2, optimize=True)" $temp $output
  if ($LASTEXITCODE -ne 0) { throw 'Could not encode the social preview.' }
} finally {
  Remove-Item -LiteralPath $temp -ErrorAction SilentlyContinue
}
