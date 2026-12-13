
$ErrorActionPreference = "Stop"
$base = "https://tfg-competencias-api.onrender.com/api"
$pruebas = [System.Collections.Generic.List[object]]::new()

function Registrar($id, $descripcion, $correcto, $detalle) {
    $estado = if ($correcto) { "OK" } else { "ERROR" }

    $pruebas.Add([PSCustomObject]@{
        Prueba      = $id
        Descripcion = $descripcion
        Resultado   = $estado
        Detalle     = $detalle
    })

    $color = if ($correcto) { "Green" } else { "Red" }
    Write-Host "$estado | $id | $descripcion" -ForegroundColor $color
}

$totalValoraciones = 0
$totalIniciales = 0
$totalPrioritarias = 0
$totalSinObservaciones = 0
$totalObservadosSinAlertas = 0

foreach ($id in 1..4) {

    Write-Host "`n=== IMPARTICION $id ===" -ForegroundColor Cyan

    $detalle = Invoke-RestMethod "$base/grupos/$id/estudiantes"
    $seg = Invoke-RestMethod "$base/imparticiones/$id/seguimiento"
    $r = $seg.resumen

    $estudiantes = @(
        $seg.perfiles |
        ForEach-Object { $_.alumnos } |
        Where-Object { $null -ne $_ } |
        Sort-Object id -Unique
    )

    $iniciales = @($seg.atencionesIniciales | Where-Object { $null -ne $_ })
    $prioritarias = @($seg.dificultades | Where-Object { $null -ne $_ })
    $sinObservaciones = @($seg.sinObservaciones | Where-Object { $null -ne $_ })

    $alertas = @($iniciales + $prioritarias)

    $totalValoraciones += $r.totalValoraciones
    $totalIniciales += $iniciales.Count
    $totalPrioritarias += $prioritarias.Count
    $totalSinObservaciones += $sinObservaciones.Count

    Registrar "I$id-01" "Numero de estudiantes" `
        ($estudiantes.Count -eq $r.totalEstudiantes) `
        "$($estudiantes.Count) / $($r.totalEstudiantes)"

    Registrar "I$id-02" "Coherencia de observaciones" `
        (($r.estudiantesObservados + $r.estudiantesSinObservaciones) -eq $r.totalEstudiantes) `
        "Observados: $($r.estudiantesObservados)"

    Registrar "I$id-03" "Estudiantes sin observaciones" `
        ($sinObservaciones.Count -eq $r.estudiantesSinObservaciones) `
        "$($sinObservaciones.Count)"

    Registrar "I$id-04" "Recuento de atenciones iniciales" `
        ($iniciales.Count -eq $r.totalAtencionesIniciales) `
        "$($iniciales.Count)"

    Registrar "I$id-05" "Recuento de revisiones prioritarias" `
        ($prioritarias.Count -eq $r.totalAlertas) `
        "$($prioritarias.Count)"

    foreach ($estudiante in $estudiantes) {

        $eid = $estudiante.id

        $esperadas = @(
            $alertas |
            Where-Object { $_.estudianteId -eq $eid } |
            ForEach-Object {
                "$($_.indicadorId)|$($_.estado)|$($_.nivelActual)"
            } |
            Sort-Object
        )

        $respuesta = Invoke-RestMethod `
            "$base/estudiantes/$eid/propuestas-refuerzo?imparticionId=$id"

        $obtenidas = @(
            $respuesta |
            Where-Object { $null -ne $_ } |
            ForEach-Object {
                "$($_.indicadorId)|$($_.estado)|$($_.nivelActual)"
            } |
            Sort-Object
        )

        $coinciden = (
            ($esperadas.Count -eq $obtenidas.Count) -and
            (($esperadas -join ";") -ceq ($obtenidas -join ";"))
        )

        Registrar "I$id-E$eid" `
            "Consistencia individual estudiante $eid" `
            $coinciden `
            "Esperadas: $($esperadas.Count); obtenidas: $($obtenidas.Count)"

        if (
            ($esperadas.Count -eq 0) -and
            ($eid -notin @($sinObservaciones.id))
        ) {
            $totalObservadosSinAlertas++
        }
    }
}

Registrar "COB-01" "Escenario con valoraciones" `
    ($totalValoraciones -gt 0) "$totalValoraciones"

Registrar "COB-02" "Escenario de atencion inicial" `
    ($totalIniciales -gt 0) "$totalIniciales"

Registrar "COB-03" "Escenario de revision prioritaria" `
    ($totalPrioritarias -gt 0) "$totalPrioritarias"

Registrar "COB-04" "Escenario sin observaciones" `
    ($totalSinObservaciones -gt 0) "$totalSinObservaciones"

Registrar "COB-05" "Estudiantes observados sin alertas" `
    ($totalObservadosSinAlertas -gt 0) "$totalObservadosSinAlertas"

$correctas = @($pruebas | Where-Object Resultado -eq "OK").Count
$errores = @($pruebas | Where-Object Resultado -eq "ERROR").Count

$pruebas | Export-Csv `
    "$PSScriptRoot/resultados-consistencia-produccion-v2.csv" `
    -NoTypeInformation -Encoding UTF8

Write-Output "`n=== RESUMEN FINAL ==="
Write-Output "Valoraciones: $totalValoraciones"
Write-Output "Atenciones iniciales: $totalIniciales"
Write-Output "Revisiones prioritarias: $totalPrioritarias"
Write-Output "Estudiantes sin observaciones: $totalSinObservaciones"
Write-Output "Observados sin alertas: $totalObservadosSinAlertas"
Write-Output "Comprobaciones: $($pruebas.Count)"
Write-Output "Superadas: $correctas"
Write-Output "Errores: $errores"

if ($errores -gt 0) {
    $pruebas | Where-Object Resultado -eq "ERROR" | Format-List
}
