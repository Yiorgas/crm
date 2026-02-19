# PowerShell script to sync users from Active Directory using .NET ADSI
# Usage: powershell.exe -ExecutionPolicy Bypass -File sync-ad.ps1 -Server "192.168.1.1:389" -BindDN "user@domain.com" -Password "pass" -SearchBases '[{"path":"OU=Users,DC=domain,DC=com","label":"Офис"}]'

param(
    [Parameter(Mandatory = $true)]
    [string]$Server,

    [Parameter(Mandatory = $true)]
    [string]$BindDN,

    [Parameter(Mandatory = $true)]
    [string]$Password, # PREVENT: PSUsePlaintextForPassword

    [Parameter(Mandatory=$true)]
    [string]$SearchBases,

    [Parameter(Mandatory=$false)]
    [string]$DebugLogPath
)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

try {
    $ouList = $SearchBases | ConvertFrom-Json
    $allUsers = @()

    foreach ($ou in $ouList) {
        $searchBase = $ou.path
        $locationLabel = $ou.label

        try {
            $cleanServer = $Server -replace "^ldap://", ""
            $ldapPath = "LDAP://$cleanServer/$searchBase"
            
            $authType = [System.DirectoryServices.AuthenticationTypes]::Secure -bor [System.DirectoryServices.AuthenticationTypes]::Sealing -bor [System.DirectoryServices.AuthenticationTypes]::Signing
            $de = New-Object System.DirectoryServices.DirectoryEntry($ldapPath, $BindDN, $Password, $authType)
            
            $searcher = New-Object System.DirectoryServices.DirectorySearcher($de)
            $searcher.Filter = "(&(objectClass=user)(objectCategory=person)(mail=*))"
            $searcher.SearchScope = [System.DirectoryServices.SearchScope]::Subtree
            $searcher.ReferralChasing = [System.DirectoryServices.ReferralChasingOption]::All
            $searcher.PageSize = 1000
            
            $props = @("displayName", "mail", "telephoneNumber", "mobile", "l", "department", "title", "name")
            foreach ($p in $props) { [void]$searcher.PropertiesToLoad.Add($p) }

            $results = $searcher.FindAll()

            foreach ($res in $results) {
                $userProps = $res.Properties
                
                if ($userProps.mail.Count -gt 0) {
                    $phone = if ($userProps.telephonenumber.Count -gt 0) { $userProps.telephonenumber[0] } elseif ($userProps.mobile.Count -gt 0) { $userProps.mobile[0] } else { "" }
                    
                    $allUsers += @{
                        name       = if ($userProps.displayname.Count -gt 0) { $userProps.displayname[0] } else { $userProps.name[0] }
                        email      = $userProps.mail[0]
                        phone      = [string]$phone
                        city       = if ($userProps.l.Count -gt 0) { $userProps.l[0] } else { "" }
                        department = if ($userProps.department.Count -gt 0) { $userProps.department[0] } else { "" }
                        position   = if ($userProps.title.Count -gt 0) { $userProps.title[0] } else { "" }
                        location   = $locationLabel
                    }
                }
            }
            $de.Close()
        } catch {
            $allUsers += @{
                _error = "Failed to query OU '$searchBase': $($_.Exception.Message)"
            }
        }
    }
    Write-Output ($allUsers | ConvertTo-Json -Depth 3 -Compress)
} catch {
    Write-Output (@{ error = $_.Exception.Message } | ConvertTo-Json -Compress)
    exit 1
}
