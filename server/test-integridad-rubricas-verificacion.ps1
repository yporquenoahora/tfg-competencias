
$ErrorActionPreference = "Stop"

$base = "http://localhost:3000/api"

$marca = "TEST-RUBRICAS-7a813cd0-9d91-455c-81ba-366bb773d41f"

$rubricaA = 2
$rubricaB = 3

$script:correctas = 0
$script:fallidas = 0

function Comprobar($nombre, $condicion) {
    if ($condicion) {
        Write-Host "[OK] $nombre" -ForegroundColor Green
        $script:correctas++
    } else {
        Write-Host "[ERROR] $nombre" -ForegroundColor Red
        $script:fallidas++
    }
}

# Obtener el JSON directamente

$respuesta = Invoke-WebRequest `
    -Uri "$base/rubricas" `
    -UseBasicParsing

$todas = $respuesta.Content | ConvertFrom-Json

# Seleccionar exclusivamente las rubricas de esta prueba

$creadas = @(
    $todas | Where-Object {
        $_.nombre -in @("$marca-A", "$marca-B")
    }
)

Comprobar "BD03.7 - Dos rubricas de prueba" `
    ($creadas.Count -eq 2)

$a = $creadas | Where-Object { $_.id -eq $rubricaA }
$b = $creadas | Where-Object { $_.id -eq $rubricaB }

if ($null -eq $a -or $null -eq $b) {
    Write-Host "Respuesta JSON recibida:"
    Write-Host $respuesta.Content
    throw "No se localizaron ambas rubricas"
}

$asociacionesA = @(
    $a.indicadores | Where-Object { $null -ne $_ }
)

$asociacionesB = @(
    $b.indicadores | Where-Object { $null -ne $_ }
)

Comprobar "BD03.7a - Dos asociaciones en A" `
    ($asociacionesA.Count -eq 2)

Comprobar "BD03.7b - Ninguna asociacion en B" `
    ($asociacionesB.Count -eq 0)

$idsA = @(
    $asociacionesA |
        ForEach-Object { $_.indicadorId } |
        Sort-Object
)

Comprobar "BD03.7c - Indicadores exactamente 5 y 6" `
    (($idsA -join ",") -eq "5,6")

$nivelesA = @(
    $a.niveles |
        ForEach-Object { $_.valor } |
        Sort-Object
)

$nivelesB = @(
    $b.niveles |
        ForEach-Object { $_.valor } |
        Sort-Object
)

Comprobar "BD02.24 - Niveles de A: 1,2,3,4" `
    (($nivelesA -join ",") -eq "1,2,3,4")

Comprobar "BD02.25 - Niveles de B: 1,2,3,4" `
    (($nivelesB -join ",") -eq "1,2,3,4")

Write-Host "`nRUBRICAS VERIFICADAS"

$creadas |
    Select-Object id, nombre |
    Format-Table -AutoSize

Write-Host "`nRESUMEN"
Write-Host "Correctas: $script:correctas"
Write-Host "Fallidas: $script:fallidas"

if ($script:fallidas -gt 0) {
    exit 1
}
