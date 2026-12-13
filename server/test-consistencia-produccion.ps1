
$base = "https://tfg-competencias-api.onrender.com/api"
$imparticionId = 1
$grupoId = 1

$ErrorActionPreference = "Stop"
$script:resultados = @()

function Registrar-Prueba {
    param(
        [string]$Nombre,
        [bool]$Correcto,
        [string]$Detalle = ""
    )

    $script:resultados += [PSCustomObject]@{
        Prueba   = $Nombre
        Correcto = $Correcto
        Detalle  = $Detalle
    }

    if ($Correcto) {
        Write-Host "[OK] $Nombre" -ForegroundColor Green
    }
    else {
        Write-Host "[ERROR] $Nombre" -ForegroundColor Red
    }
}

# 1. Recuperar seguimiento grupal

$seguimiento = Invoke-RestMethod `
    "$base/imparticiones/$imparticionId/seguimiento"

$grupo = Invoke-RestMethod `
    "$base/grupos/$grupoId/estudiantes"

$seguimiento.resumen | Format-List

$prioritarias = @(
    $seguimiento.refuerzos |
        Where-Object { $null -ne $_ }
)

$iniciales = @(
    $seguimiento.atencionesIniciales |
        Where-Object { $null -ne $_ }
)

Registrar-Prueba `
    "ALG-P01 - Existen estudiantes" `
    ($grupo.estudiantes.Count -gt 0)

Registrar-Prueba `
    "ALG-P02 - Total de estudiantes coherente" `
    ($seguimiento.resumen.totalEstudiantes -eq
        $grupo.estudiantes.Count)

Registrar-Prueba `
    "ALG-P03 - Total de alertas prioritarias coherente" `
    ($prioritarias.Count -eq
        $seguimiento.resumen.totalAlertas)

Registrar-Prueba `
    "ALG-P04 - Total de atenciones iniciales coherente" `
    ($iniciales.Count -eq
        $seguimiento.resumen.totalAtencionesIniciales)

Registrar-Prueba `
    "ALG-P05 - Observados y no observados coherentes" `
    (($seguimiento.resumen.estudiantesObservados +
      $seguimiento.resumen.estudiantesSinObservaciones) -eq
      $seguimiento.resumen.totalEstudiantes)

# 2. Contrastar las propuestas de cada estudiante

foreach ($estudiante in $grupo.estudiantes) {

    $id = $estudiante.id

    $esperadas = @()

    foreach ($alerta in $prioritarias) {
        if ($alerta.estudianteId -eq $id) {
            $esperadas += "$($alerta.indicadorId)|revision_prioritaria|$($alerta.nivelActual)"
        }
    }

    foreach ($alerta in $iniciales) {
        if ($alerta.estudianteId -eq $id) {
            $esperadas += "$($alerta.indicadorId)|atencion_inicial|$($alerta.nivelActual)"
        }
    }

    $respuesta = Invoke-WebRequest `
        -Uri "$base/estudiantes/$id/propuestas-refuerzo?imparticionId=$imparticionId" `
        -UseBasicParsing `
        -TimeoutSec 120

    $propuestas = @(
        ($respuesta.Content | ConvertFrom-Json) |
            Where-Object { $null -ne $_ }
    )

    $obtenidas = @(
        foreach ($propuesta in $propuestas) {
            "$($propuesta.indicadorId)|$($propuesta.estado)|$($propuesta.nivelActual)"
        }
    )

    $claveEsperada = ($esperadas | Sort-Object) -join ";"
    $claveObtenida = ($obtenidas | Sort-Object) -join ";"

    $correcto = $claveEsperada -ceq $claveObtenida

    Registrar-Prueba `
        "ALG-EST-$id - $($estudiante.nombre)" `
        $correcto `
        "Esperadas: $claveEsperada / Obtenidas: $claveObtenida"
}

# 3. Resultados

$resultados | Format-Table Prueba, Correcto -AutoSize

$total = $resultados.Count

$correctas = @(
    $resultados | Where-Object { $_.Correcto }
).Count

Write-Host ""
Write-Host "RESULTADO: $correctas / $total"

$resultados | Export-Csv `
    -Path "resultados-consistencia-produccion.csv" `
    -NoTypeInformation `
    -Encoding UTF8

if ($correctas -ne $total) {
    $resultados |
        Where-Object { -not $_.Correcto } |
        Format-List
}
