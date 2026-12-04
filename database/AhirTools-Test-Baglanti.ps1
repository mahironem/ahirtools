$ErrorActionPreference = 'Stop'

try {
    $project = 'uugkawqalmdjovzgyrkn'
    $localDir = Join-Path $env:LOCALAPPDATA 'AhirTools'
    $psql = Join-Path $localDir 'PostgreSQL-18.7/psql.exe'
    $profilePath = Join-Path $localDir 'test-connection.clixml'
    if (-not (Test-Path -LiteralPath $psql -PathType Leaf)) {
        throw 'AhirTools PostgreSQL istemcisi bulunamadi.'
    }
    if (Test-Path -LiteralPath $profilePath) {
        throw 'Mevcut baglanti profili bulundu.'
    }

    Write-Host "Supabase ahirtools-test ($project) > Connect > Session pooler (5432)"
    $pooler = (Read-Host 'Host alanini girin').Trim()
    if ($pooler -notmatch '^aws-[0-9]+-[a-z0-9-]+\.pooler\.supabase\.com$') {
        throw 'Session pooler adresi beklenen bicimde degil.'
    }

    Write-Host 'Database Settings > SSL Configuration bolumunden sertifikayi indirin.'
    $sourceCA = (Read-Host 'Indirilen sertifikanin tam dosya yolu').Trim().Trim('"')
    if (-not (Test-Path -LiteralPath $sourceCA -PathType Leaf)) {
        throw 'Sertifika dosyasi bulunamadi.'
    }

    $password = Read-Host 'Supabase veritabani parolasi' -AsSecureString
    if ($password.Length -eq 0) { throw 'Veritabani parolasi bos.' }
    $credential = [PSCredential]::new("postgres.$project", $password)

    Remove-Item Env:PGHOSTADDR -ErrorAction SilentlyContinue
    $env:PGSSLROOTCERT = $sourceCA
    $env:PGOPTIONS = '-c default_transaction_read_only=on'
    $env:PGPASSWORD = $credential.GetNetworkCredential().Password
    try {
        $conn = "host=$pooler port=5432 dbname=postgres user=postgres.$project sslmode=verify-full gssencmode=disable connect_timeout=7"
        $valid = & $psql -X -w -v ON_ERROR_STOP=1 -At -d $conn -c @'
SELECT current_database() = 'postgres'
   AND to_regclass('public.ordular') IS NOT NULL
   AND to_regclass('public.game_worlds') IS NOT NULL;
'@
        if ($LASTEXITCODE -ne 0 -or $valid -ne 't') {
            throw 'Test veritabani baglantisi dogrulanamadi.'
        }
    } finally {
        Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    }

    $ca = Join-Path $localDir 'test-root.crt'
    if ([IO.Path]::GetFullPath($sourceCA) -ne [IO.Path]::GetFullPath($ca)) {
        Copy-Item -LiteralPath $sourceCA -Destination $ca
    }
    # Export-Clixml encrypts PSCredential with Windows DPAPI for this Windows user.
    [pscustomobject]@{
        Pooler = $pooler
        RootCertificate = $ca
        Credential = $credential
    } | Export-Clixml -LiteralPath $profilePath
    Write-Host 'TLS dogrulandi. Baglanti profili kaydedildi.'
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Read-Host 'Pencereyi kapatmak icin Enter' | Out-Null
