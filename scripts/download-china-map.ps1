$ErrorActionPreference = "Stop"

New-Item -ItemType Directory -Force -Path "public\maps" | Out-Null

$urls = @(
  "https://geojson.cn/api/tiandi/100000.json",
  "https://geojson.cn/api/china/100000.json"
)

foreach ($url in $urls) {
  try {
    Write-Host "Trying $url"
    Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile "public\maps\china.json"

    $json = Get-Content "public\maps\china.json" -Raw | ConvertFrom-Json

    if ($json.type -eq "FeatureCollection" -and $json.features.Count -gt 0) {
      Write-Host "China map downloaded successfully. Features:" $json.features.Count
      exit 0
    } else {
      Write-Host "Downloaded file is invalid or empty."
    }
  } catch {
    Write-Host "Failed:" $_.Exception.Message
  }
}

Write-Error "Failed to download valid china.json. Please download manually."
