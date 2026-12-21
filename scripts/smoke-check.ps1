param(
    [string]$BaseUrl = "https://solarlink-one.vercel.app"
)

$BaseUrl = $BaseUrl.TrimEnd("/")
$failures = 0
$arContent = $null

foreach ($path in @("/ar", "/en", "/ar/projects/hybrid-30kw", "/sitemap.xml", "/robots.txt")) {
    $url = "$BaseUrl$path"
    try {
        $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 30
        if ($response.StatusCode -eq 200) {
            Write-Host "PASS $path ($($response.StatusCode))"
        }
        else {
            Write-Host "FAIL $path ($($response.StatusCode))"
            $failures++
        }
        if ($path -eq "/ar") { $arContent = [string]$response.Content }
    }
    catch {
        Write-Host "FAIL $path ($($_.Exception.Message))"
        $failures++
    }
}

if ($null -ne $arContent -and $arContent -match 'dir\s*=\s*"rtl"') {
    Write-Host "PASS /ar contains dir=`"rtl`""
}
else {
    Write-Host "FAIL /ar is missing dir=`"rtl`""
    $failures++
}

if ($failures -gt 0) {
    Write-Host "$failures check(s) failed"
    exit 1
}

Write-Host "All checks passed"
exit 0
