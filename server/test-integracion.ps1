
$ErrorActionPreference = "Stop"

$api = "http://localhost:3000/api"
$imparticionId = 1

$script:correctas = 0
$script:fallidas = 0

function Comprobar($nombre, [bool]$resultado) {
    if ($resultado) {
        Write-Host "[OK] $nombre" -ForegroundColor Green
        $script:correctas++
    } else {
        Write-Host "[ERROR] $nombre" -ForegroundColor Red
        $script:fallidas++
    }
}

function Obtener-Array($url) {
    $respuesta = Invoke-WebRequest -Uri $url -UseBasicParsing
    $datos = ConvertFrom-Json -InputObject $respuesta.Content

    return $datos
}

function Comprobar-HTTP($url, $esperado) {
    try {
        $respuesta = Invoke-WebRequest `
            -Uri $url -UseBasicParsing

        $codigo = [int]$respuesta.StatusCode
    } catch {
        if ($null -eq $_.Exception.Response) {
            throw
        }

        $codigo = [int]$_.Exception.Response.StatusCode
    }

    Comprobar "HTTP $esperado - $url" ($codigo -eq $esperado)
}

Write-Host "`nVALIDACION DE INTEGRACION REST`n"

# INT01: disponibilidad
Comprobar-HTTP "$api/health" 200

# INT02: seguimiento grupal
$seguimiento = Invoke-RestMethod `
    "$api/imparticiones/$imparticionId/seguimiento"

Comprobar "Seguimiento grupal disponible" `
    ($null -ne $seguimiento.resumen)

Comprobar "Contrato de respuesta completo" `
    (
        $null -ne $seguimiento.imparticion -and
        $null -ne $seguimiento.perfiles -and
        $null -ne $seguimiento.porIndicador -and
        $null -ne $seguimiento.dificultades -and
        $null -ne $seguimiento.atencionesIniciales
    )

Comprobar "Coherencia del total de estudiantes" `
    (
        $seguimiento.resumen.totalEstudiantes -eq
        (
            $seguimiento.resumen.estudiantesObservados +
            $seguimiento.resumen.estudiantesSinObservaciones
        )
    )

# INT03 e INT04: propuestas prioritarias e iniciales
$prioritarias = @($seguimiento.dificultades)
$iniciales = @($seguimiento.atencionesIniciales)

$alertas = @($prioritarias + $iniciales)

Comprobar "Existen alertas prioritarias para probar" `
    ($prioritarias.Count -gt 0)

Comprobar "Existen atenciones iniciales para probar" `
    ($iniciales.Count -gt 0)

# INT11: coherencia entre seguimiento y propuestas
foreach ($alerta in $alertas) {
    $id = $alerta.estudianteId

    $url = "$api/estudiantes/$id/propuestas-refuerzo"
    $url += "?imparticionId=$imparticionId"

    $propuestas = @(Obtener-Array $url)

    $coincidencias = @(
        $propuestas | Where-Object {
            $_.indicadorId -eq $alerta.indicadorId -and
            $_.estado -eq $alerta.estado -and
            $_.nivelActual -eq $alerta.nivelActual
        }
    )

    Comprobar `
        "Estudiante $id - indicador $($alerta.indicadorId) - $($alerta.estado)" `
        ($coincidencias.Count -eq 1)
}

# INT06: ausencia de observaciones
$sinObservaciones = @($seguimiento.sinObservaciones)

if ($sinObservaciones.Count -gt 0) {
    $id = $sinObservaciones[0].id

    $propuestas = @(
        Obtener-Array `
            "$api/estudiantes/$id/propuestas-refuerzo?imparticionId=$imparticionId"
    )

    Comprobar "Sin observaciones: sin propuestas" `
        ($propuestas.Count -eq 0)
} else {
    Write-Host "[OMITIDA] No hay estudiantes sin observaciones"
}

# INT07: parametros incorrectos
Comprobar-HTTP `
    "$api/estudiantes/abc/propuestas-refuerzo?imparticionId=$imparticionId" 400

Comprobar-HTTP `
    "$api/estudiantes/0/propuestas-refuerzo?imparticionId=$imparticionId" 400

Comprobar-HTTP `
    "$api/estudiantes/1/propuestas-refuerzo" 400

Comprobar-HTTP `
    "$api/estudiantes/1/propuestas-refuerzo?imparticionId=-1" 400

# INT08: estudiante sin matricula valida
Comprobar-HTTP `
    "$api/estudiantes/2147483647/propuestas-refuerzo?imparticionId=$imparticionId" 400

# INT09: imparticion inexistente
Comprobar-HTTP `
    "$api/estudiantes/1/propuestas-refuerzo?imparticionId=2147483647" 404

# INT10: ausencia de efectos secundarios
if ($prioritarias.Count -gt 0) {
    $id = $prioritarias[0].estudianteId

    $urlPlanes = "$api/estudiantes/$id/planes-refuerzo"

    $antes = (Invoke-WebRequest `
        -Uri $urlPlanes -UseBasicParsing).Content

    $null = Obtener-Array `
        "$api/estudiantes/$id/propuestas-refuerzo?imparticionId=$imparticionId"

    $despues = (Invoke-WebRequest `
        -Uri $urlPlanes -UseBasicParsing).Content

    Comprobar "Consultar propuestas no modifica planes" `
        ($antes -eq $despues)
}

Write-Host "`nRESULTADOS"
Write-Host "Correctas: $script:correctas"
Write-Host "Fallidas:  $script:fallidas"

if ($script:fallidas -gt 0) {
    exit 1
}

exit 0
