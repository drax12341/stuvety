$ErrorActionPreference = 'Stop'
$jdk = $env:JAVA_HOME
if (-not $jdk) {
    $jdk = (Get-ChildItem -LiteralPath "$env:USERPROFILE/.jdks" -Directory | Where-Object Name -Like '*26*' | Select-Object -First 1).FullName
}
if (-not $jdk) { throw 'Java 26 is required. Set JAVA_HOME to your JDK directory.' }
$projectRoot = $PSScriptRoot
$classes = Join-Path $projectRoot 'target/classes'
$dist = Join-Path $projectRoot 'dist'
New-Item -ItemType Directory -Force -Path $classes, $dist | Out-Null
$sources = Get-ChildItem -LiteralPath "$projectRoot/src/main/java" -Filter '*.java' -Recurse | Select-Object -ExpandProperty FullName
& "$jdk/bin/javac.exe" --release 26 -encoding UTF-8 -d $classes @sources
if ($LASTEXITCODE -ne 0) { throw 'Compilation failed.' }
$web = Join-Path $classes 'web'
New-Item -ItemType Directory -Force -Path $web | Out-Null
Get-ChildItem -LiteralPath "$projectRoot/src/main/resources/web" -File | Copy-Item -Destination $web -Force
& "$jdk/bin/jar.exe" --create --file "$dist/stuvety.jar" --main-class org.example.Main -C $classes .
if ($LASTEXITCODE -ne 0) { throw 'Packaging failed.' }
Write-Output "Built $dist/stuvety.jar"
