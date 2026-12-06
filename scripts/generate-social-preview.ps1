$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = Split-Path $PSScriptRoot -Parent
$outputPath = Join-Path $root 'public/social-preview.png'
$width = 1200
$height = 630
$bitmap = [System.Drawing.Bitmap]::new($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

function New-RoundedPath([int]$x, [int]$y, [int]$w, [int]$h, [int]$radius) {
  $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
  $diameter = $radius * 2
  $path.AddArc($x, $y, $diameter, $diameter, 180, 90)
  $path.AddArc($x + $w - $diameter, $y, $diameter, $diameter, 270, 90)
  $path.AddArc($x + $w - $diameter, $y + $h - $diameter, $diameter, $diameter, 0, 90)
  $path.AddArc($x, $y + $h - $diameter, $diameter, $diameter, 90, 90)
  $path.CloseFigure()
  return $path
}

function Draw-RoundedPanel([int]$x, [int]$y, [int]$w, [int]$h, [int]$radius, [System.Drawing.Color]$fill, [System.Drawing.Color]$border) {
  $path = New-RoundedPath $x $y $w $h $radius
  $fillBrush = [System.Drawing.SolidBrush]::new($fill)
  $borderPen = [System.Drawing.Pen]::new($border, 1)
  $graphics.FillPath($fillBrush, $path)
  $graphics.DrawPath($borderPen, $path)
  $fillBrush.Dispose()
  $borderPen.Dispose()
  $path.Dispose()
}

function Draw-Text([string]$text, [string]$family, [float]$size, [System.Drawing.FontStyle]$style, [System.Drawing.Color]$color, [float]$x, [float]$y) {
  $font = [System.Drawing.Font]::new($family, $size, $style, [System.Drawing.GraphicsUnit]::Pixel)
  $brush = [System.Drawing.SolidBrush]::new($color)
  $graphics.DrawString($text, $font, $brush, [System.Drawing.PointF]::new($x, $y))
  $font.Dispose()
  $brush.Dispose()
}

try {
  $background = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.Rectangle]::new(0, 0, $width, $height),
    [System.Drawing.Color]::FromArgb(12, 18, 14),
    [System.Drawing.Color]::FromArgb(20, 31, 24),
    18
  )
  $graphics.FillRectangle($background, 0, 0, $width, $height)
  $background.Dispose()

  $dotBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(38, 137, 174, 143))
  for ($y = 28; $y -lt $height; $y += 28) {
    for ($x = 28; $x -lt $width; $x += 28) {
      $graphics.FillEllipse($dotBrush, $x, $y, 2, 2)
    }
  }
  $dotBrush.Dispose()

  $framePen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(74, 109, 132, 111), 1)
  $graphics.DrawRectangle($framePen, 24, 24, $width - 49, $height - 49)
  $framePen.Dispose()

  $white = [System.Drawing.Color]::FromArgb(244, 246, 241)
  $dim = [System.Drawing.Color]::FromArgb(169, 184, 171)
  $green = [System.Drawing.Color]::FromArgb(143, 211, 156)
  $bright = [System.Drawing.Color]::FromArgb(194, 244, 197)
  $border = [System.Drawing.Color]::FromArgb(68, 91, 73)
  $panel = [System.Drawing.Color]::FromArgb(20, 30, 23)

  Draw-RoundedPanel 70 56 48 48 8 ([System.Drawing.Color]::FromArgb(143, 211, 156)) $border
  Draw-Text '>_' 'Consolas' 24 ([System.Drawing.FontStyle]::Bold) ([System.Drawing.Color]::FromArgb(14, 22, 17)) 79 65
  Draw-Text 'adhyan@portfolio' 'Consolas' 23 ([System.Drawing.FontStyle]::Bold) $green 134 58
  Draw-Text 'PORTFOLIO v1.0' 'Consolas' 14 ([System.Drawing.FontStyle]::Regular) $dim 135 88

  Draw-RoundedPanel 895 62 235 38 18 ([System.Drawing.Color]::FromArgb(28, 42, 32)) $border
  Draw-Text 'FULL STACK  /  BACKEND' 'Consolas' 13 ([System.Drawing.FontStyle]::Bold) $green 915 72

  Draw-Text 'Adhyan Negi' 'Segoe UI' 74 ([System.Drawing.FontStyle]::Bold) $white 70 181
  Draw-Text 'Full stack developer' 'Segoe UI' 34 ([System.Drawing.FontStyle]::Bold) $green 74 276
  Draw-Text 'Building across the stack, with a focus on' 'Segoe UI' 23 ([System.Drawing.FontStyle]::Regular) $dim 75 353
  Draw-Text 'backend systems, APIs, and scalable applications.' 'Segoe UI' 23 ([System.Drawing.FontStyle]::Regular) $dim 75 389

  Draw-Text 'AREAS OF INTEREST' 'Consolas' 13 ([System.Drawing.FontStyle]::Bold) $green 75 483
  Draw-RoundedPanel 75 510 190 50 7 ([System.Drawing.Color]::FromArgb(26, 39, 30)) $border
  Draw-Text 'Backend systems' 'Segoe UI' 15 ([System.Drawing.FontStyle]::Bold) $white 91 526
  Draw-RoundedPanel 278 510 145 50 7 ([System.Drawing.Color]::FromArgb(26, 39, 30)) $border
  Draw-Text 'API design' 'Segoe UI' 15 ([System.Drawing.FontStyle]::Bold) $white 294 526
  Draw-RoundedPanel 436 510 186 50 7 ([System.Drawing.Color]::FromArgb(26, 39, 30)) $border
  Draw-Text 'Scalable apps' 'Segoe UI' 15 ([System.Drawing.FontStyle]::Bold) $white 452 526

  Draw-RoundedPanel 758 158 372 402 12 $panel $border
  Draw-RoundedPanel 780 180 8 8 4 ([System.Drawing.Color]::FromArgb(224, 170, 112)) $border
  Draw-RoundedPanel 796 180 8 8 4 ([System.Drawing.Color]::FromArgb(143, 211, 156)) $border
  Draw-RoundedPanel 812 180 8 8 4 ([System.Drawing.Color]::FromArgb(119, 182, 133)) $border
  Draw-Text 'adhyan@portfolio: ~/focus' 'Consolas' 13 ([System.Drawing.FontStyle]::Regular) $dim 842 176
  $divider = [System.Drawing.Pen]::new($border, 1)
  $graphics.DrawLine($divider, 758, 210, 1129, 210)
  $graphics.DrawLine($divider, 786, 378, 1100, 378)
  $divider.Dispose()

  Draw-Text '$ whoami' 'Consolas' 14 ([System.Drawing.FontStyle]::Regular) $green 787 235
  Draw-Text 'Full stack developer' 'Segoe UI' 24 ([System.Drawing.FontStyle]::Bold) $white 787 271
  Draw-Text 'Build across the product, UI to API.' 'Segoe UI' 15 ([System.Drawing.FontStyle]::Regular) $dim 787 310
  Draw-Text '$ focus --areas' 'Consolas' 14 ([System.Drawing.FontStyle]::Regular) $green 787 402
  Draw-Text 'Backend  ·  APIs  ·  data' 'Segoe UI' 20 ([System.Drawing.FontStyle]::Bold) $white 787 438
  Draw-Text 'Reliable systems, designed to scale.' 'Segoe UI' 15 ([System.Drawing.FontStyle]::Regular) $dim 787 477

  $footer = [System.Drawing.Pen]::new($green, 2)
  $graphics.DrawLine($footer, 787, 525, 835, 525)
  $footer.Dispose()
  Draw-Text 'Build  ·  Measure  ·  Learn' 'Consolas' 13 ([System.Drawing.FontStyle]::Regular) $bright 846 516

  $bitmap.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
  Write-Output "Created $outputPath ($width x $height)."
}
finally {
  $graphics.Dispose()
  $bitmap.Dispose()
}
