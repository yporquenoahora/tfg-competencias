
$ErrorActionPreference = "Stop"

$base = "http://localhost:3000/api"

$estudianteId = 1
$imparticionId = 1
$indicadorValido = 1
$indicadorInvalido = 9

$marca = "TEST-BD01-$([guid]::NewGuid().ToString())"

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

function Enviar-Valoracion($ruta, $datos) {
    try {
        $respuesta = Invoke-WebRequest `
            -Uri "$base/$ruta" `
            -Method Post `
            -ContentType "application/json" `
            -Body ($datos | ConvertTo-Json -Depth 10) `
            -UseBasicParsing

        return [int]$respuesta.StatusCode
    }
    catch {
        if ($null -ne $_.Exception.Response) {
            return [int]$_.Exception.Response.StatusCode
        }
        throw
    }
}

function Obtener-ValoracionesPrueba {
    $historial = Invoke-RestMethod `
        -Uri "$base/estudiantes/$estudianteId/valoraciones"

    return @(
        $historial.valoraciones | Where-Object {
            $_.observacion -like "$marca*"
        }
    )
}

Write-Host "`nAUDITORIA BD01" -ForegroundColor Cyan
Write-Host "Marca de prueba: $marca"

# BD01.5 - Valoracion individual valida

$datos = @{
    estudianteId = $estudianteId
    imparticionId = $imparticionId
    indicadorId = $indicadorValido
    nivel = 3
    observacion = "$marca-INDIVIDUAL-VALIDA"
}

$codigo = Enviar-Valoracion "valoraciones" $datos

Comprobar "BD01.5 - Individual valida: HTTP 201" `
    ($codigo -eq 201)

# BD01.6 - Valoracion individual invalida

$datos.indicadorId = $indicadorInvalido
$datos.observacion = "$marca-INDIVIDUAL-INVALIDA"

$codigo = Enviar-Valoracion "valoraciones" $datos

Comprobar "BD01.6 - Individual invalida: HTTP 400" `
    ($codigo -eq 400)

# BD01.7 - Valoracion en bloque valida

$datosBloque = @{
    estudianteIds = @($estudianteId)
    imparticionId = $imparticionId
    indicadorId = $indicadorValido
    nivel = 3
    observacion = "$marca-BLOQUE-VALIDO"
}

$codigo = Enviar-Valoracion "valoraciones/bloque" $datosBloque

Comprobar "BD01.7 - Bloque valido: HTTP 201" `
    ($codigo -eq 201)

# BD01.8 - Valoracion en bloque invalida

$datosBloque.indicadorId = $indicadorInvalido
$datosBloque.observacion = "$marca-BLOQUE-INVALIDO"

$codigo = Enviar-Valoracion "valoraciones/bloque" $datosBloque

Comprobar "BD01.8 - Bloque invalido: HTTP 400" `
    ($codigo -eq 400)

# BD01.9 - Comprobar persistencia

$registros = @(Obtener-ValoracionesPrueba)

Comprobar "BD01.9 - Exactamente dos registros creados" `
    ($registros.Count -eq 2)

# BD01.10 - Comprobar ausencia de registros invalidos

$invalidos = @(
    $registros | Where-Object {
        $_.indicadorId -eq $indicadorInvalido
    }
)

Comprobar "BD01.10 - Ningun registro invalido persistido" `
    ($invalidos.Count -eq 0)

Write-Host "`nREGISTROS CREADOS"

$registros |
    Select-Object id, indicadorId, nivel, observacion |
    Format-Table -AutoSize

Write-Host "`nRESUMEN"
Write-Host "Correctas: $script:correctas"
Write-Host "Fallidas: $script:fallidas"
Write-Host "Marca: $marca"

if ($script:fallidas -gt 0) {
    exit 1
}

