# Create a portable local review archive from an explicit list of project paths.
[CmdletBinding()]
param([string]$Destination = 'Doha-Skyline.zip')
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$target = [System.IO.Path]::GetFullPath((Join-Path $root $Destination))
if ([System.IO.Path]::GetDirectoryName($target) -ne $root -or [System.IO.Path]::GetExtension($target) -ne '.zip') {
    throw 'Choose a .zip filename in the project directory.'
}
$files = @('.env.example', '.gitignore', '.prettierrc', 'eslint.config.mjs', 'middleware.ts', 'next.config.mjs',
    'package-lock.json', 'package.json', 'playwright.config.ts', 'postcss.config.mjs', 'README.md', 'tsconfig.json',
    'vercel.json', 'vitest.config.ts')
$directories = @('app', 'components', 'data', 'docs', 'lib', 'public', 'scripts', 'tests', 'theme', '.github')
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [System.IO.Compression.ZipFile]::Open($target, [System.IO.Compression.ZipArchiveMode]::Create)
try {
    $items = foreach ($file in $files) { Get-Item -LiteralPath (Join-Path $root $file) -Force }
    $items += foreach ($folder in $directories) { Get-ChildItem -LiteralPath (Join-Path $root $folder) -Recurse -File -Force }
    foreach ($item in $items) {
        $relative = $item.FullName.Substring($root.Length+1).Replace('\','/')
        if ($item.Extension -in @('.mp4','.avif','.webp','.png','.wasm')) {
            $mode = [System.IO.Compression.CompressionLevel]::NoCompression
        } else {
            $mode = [System.IO.Compression.CompressionLevel]::Fastest
        }
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $item.FullName, "doha/$relative", $mode) | Out-Null
    }
} finally {
    $archive.Dispose()
}
$verify = [System.IO.Compression.ZipFile]::OpenRead($target)
try {
    foreach ($required in 'package-lock.json','app/[lang]/layout.tsx','docs/presentation.html','docs/film/city.mp4','docs/film/city-4k.mp4',
        'docs/film/torch.mp4','docs/film/tornado.mp4','docs/film/arabic.mp4','docs/film/lift.mp4','docs/film/portrait.mp4','public/gulf.avif') {
        if ($verify.GetEntry("doha/$required").Length -lt 1) { throw "Missing $required" }
    }
    Write-Output "Verified $($verify.Entries.Count) files in $target"
} finally {
    $verify.Dispose()
}
