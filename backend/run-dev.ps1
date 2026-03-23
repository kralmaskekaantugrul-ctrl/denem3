$env:GOCACHE = "c:\Users\kralm\Desktop\Bornshop\.cache\go-build"
$env:GOMODCACHE = "c:\Users\kralm\Desktop\Bornshop\.cache\go-mod"
$env:GOTMPDIR = "c:\Users\kralm\Desktop\Bornshop\.cache\go-tmp"

New-Item -ItemType Directory -Force -Path $env:GOCACHE, $env:GOMODCACHE, $env:GOTMPDIR | Out-Null
Set-Location $PSScriptRoot

& "C:\Program Files\Go\bin\go.exe" run cmd\server\main.go
