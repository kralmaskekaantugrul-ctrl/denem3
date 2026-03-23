$env:Path = "c:\Users\kralm\Desktop\kagan\.tools\nodejs;" + $env:Path

Set-Location $PSScriptRoot

npm run dev -- --hostname 127.0.0.1 --port 3000
