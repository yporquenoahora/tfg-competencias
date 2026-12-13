
$servidor = Read-Host "URL del servicio web de Render"
$base = $servidor.TrimEnd("/") + "/api"

$script:resultados = @()

function Test-API {
    param(
        [string]$Nombre,
        [string]$Ruta,
        [int]$Esperado = 200
    )

    $codigo = 0
    $detalle = ""

    try {
        $respuesta = Invoke-WebRequest `
            -Uri "$base$Ruta" `
            -UseBasicParsing `
            -TimeoutSec 120 `
            -ErrorAction Stop

        $codigo = [int]$respuesta.StatusCode
    }
    catch {
        if ($_.Exception.Response) {
            $codigo = [int]$_.Exception.Response.StatusCode
        }
        else {
            $detalle = $_.Exception.Message
        }
    }

    $correcto = $codigo -eq $Esperado

    $script:resultados += [PSCustomObject]@{
        Prueba   = $Nombre
        Esperado = $Esperado
        Obtenido = $codigo
        Correcto = $correcto
        Detalle  = $detalle
    }

    if ($correcto) {
        Write-Host "[OK] $Nombre" -ForegroundColor Green
    }
    else {
        Write-Host "[ERROR] $Nombre" -ForegroundColor Red
    }
}

# Servicios generales

Test-API "REST01 - Disponibilidad" "/health"
Test-API "REST02 - Competencias" "/competencias"
Test-API "REST03 - Configuraciones" "/configuraciones"
Test-API "REST04 - Grupos" "/grupos"
Test-API "REST05 - Rubricas" "/rubricas"
Test-API "REST06 - Catalogo curricular" "/catalogo-curricular"
Test-API "REST07 - Motivos de seguimiento" "/motivos-seguimiento"
Test-API "REST08 - Modulos profesionales" "/modulos"

# Obtener identificadores reales de produccion

$grupos = Invoke-RestMethod "$base/grupos"

$grupos | Format-Table id, nombre, curso, ciclo

$grupoId = Read-Host "ID de un grupo con datos de seguimiento"

$grupo = Invoke-RestMethod "$base/grupos/$grupoId/estudiantes"

$grupo.imparticiones |
    Format-Table id, nombreModulo, curso

$imparticionId = Read-Host "ID de la imparticion"

$grupo.estudiantes |
    Format-Table id, codigo, nombre

$estudianteId = Read-Host "ID de un estudiante matriculado"

# Seguimiento

Test-API "REST09 - Estudiantes del grupo" `
    "/grupos/$grupoId/estudiantes"

Test-API "REST10 - Seguimiento grupal" `
    "/imparticiones/$imparticionId/seguimiento"

Test-API "REST11 - Historial individual" `
    "/estudiantes/$estudianteId/valoraciones"

Test-API "REST12 - Propuestas de refuerzo" `
    "/estudiantes/${estudianteId}/propuestas-refuerzo?imparticionId=$imparticionId"

Test-API "REST13 - Planes de refuerzo" `
    "/estudiantes/$estudianteId/planes-refuerzo"

# Validaciones negativas

Test-API "REST14 - Estudiante no valido" `
    "/estudiantes/abc/propuestas-refuerzo?imparticionId=$imparticionId" 400

Test-API "REST15 - Imparticion no valida" `
    "/estudiantes/${estudianteId}/propuestas-refuerzo?imparticionId=0" 400

Test-API "REST16 - Imparticion no indicada" `
    "/estudiantes/$estudianteId/propuestas-refuerzo" 400

Test-API "REST17 - Imparticion inexistente" `
    "/estudiantes/${estudianteId}/propuestas-refuerzo?imparticionId=2147483647" 404

# Resultados

$resultados | Format-Table -AutoSize

$total = $resultados.Count
$correctas = @(
    $resultados | Where-Object { $_.Correcto }
).Count

Write-Host ""
Write-Host "RESULTADO: $correctas / $total"

$resultados | Export-Csv `
    -Path "resultados-rest-produccion.csv" `
    -NoTypeInformation `
    -Encoding UTF8

if ($correctas -ne $total) {
    exit 1
}
