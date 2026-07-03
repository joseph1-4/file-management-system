<#
Adds a hosts entry for file-management.local pointing to 127.0.0.1.
Requires running PowerShell as Administrator.
Usage: Right-click PowerShell -> Run as Administrator, then:
    .\scripts\add_hosts.ps1
#>

$hostsPath = "$env:SystemRoot\System32\drivers\etc\hosts"
$entry = "127.0.0.1 file-management.local"

function Test-Admin {
    $current = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
    return $current.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

if (-not (Test-Admin)) {
    Write-Error "This script must be run as Administrator. Open an elevated PowerShell and re-run."
    exit 1
}

try {
    $content = Get-Content -Path $hostsPath -ErrorAction Stop
} catch {
    Write-Error "Failed to read hosts file: $_"
    exit 1
}

if ($content -contains $entry) {
    Write-Host "Hosts entry already exists: $entry"
    exit 0
}

Add-Content -Path $hostsPath -Value "`n# file-management local vhost`n$entry"
Write-Host "Added hosts entry: $entry"
