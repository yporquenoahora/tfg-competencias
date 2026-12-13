
$ErrorActionPreference = "Stop"

$base = "https://tfg-competencias-api.onrender.com/api"
$repeticiones = 30
$calentamiento = 3
$umbral = 2000

$seg = Invoke-RestMethod "$base/imparticiones/3/seguimiento"

$estudianteId = @(
    $seg.dificultades
    $seg.atencionesIniciales
) | Where-Object {
    $null -ne $_ -and $_.estudianteId
} | Select-Object -First 1 -ExpandProperty estudianteId

if (-not $estudianteId) {
    $estudianteId = $seg.perfiles |
        ForEach-Object { $_.alumnos } |
        Select-Object -First 1 -ExpandProperty id
}

if (-not $estudianteId) {
    throw "No se ha localizado un estudiante valido."
}

$servicios = @(
    @{ Nombre = "Catalogo"; Ruta = "/competencias" }
    @{ Nombre = "Configuraciones"; Ruta = "/configuraciones" }
    @{ Nombre = "Contexto academico"; Ruta = "/grupos/3/estudiantes" }
    @{ Nombre = "Seguimiento grupal"; Ruta = "/imparticiones/3/seguimiento" }
    @{
        Nombre = "Propuestas individuales"
        Ruta = "/estudiantes/$estudianteId/propuestas-refuerzo?imparticionId=3"
    }
    @{
        Nombre = "Dificultades compartidas"
        Ruta = "/curso/atascos?curso=2026%2F2027"
    }
)

$mediciones = [System.Collections.Generic.List[object]]::new()
$resumen = [System.Collections.Generic.List[object]]::new()

function Percentil($valores, $p) {
    $ordenados = @($valores | Sort-Object)

    if ($ordenados.Count -eq 0) {
        return $null
    }

    $indice = [Math]::Ceiling($p * $ordenados.Count) - 1
    return $ordenados[$indice]
}

foreach ($servicio in $servicios) {

    Write-Host "`n=== $($servicio.Nombre) ===" -ForegroundColor Cyan

    $url = "$base$($servicio.Ruta)"

    # Calentamiento excluido de las mediciones.
    for ($i = 1; $i -le $calentamiento; $i++) {
        $null = Invoke-RestMethod $url -TimeoutSec 60
    }

    $tiempos = [System.Collections.Generic.List[double]]::new()
    $errores = 0

    for ($i = 1; $i -le $repeticiones; $i++) {

        $reloj = [System.Diagnostics.Stopwatch]::StartNew()
        $estado = "OK"

        try {
            $null = Invoke-RestMethod $url -TimeoutSec 60
        }
        catch {
            $estado = "ERROR"
            $errores++
        }
        finally {
            $reloj.Stop()
        }

        $ms = [Math]::Round($reloj.Elapsed.TotalMilliseconds, 2)

        if ($estado -eq "OK") {
            $tiempos.Add($ms)
        }

        $mediciones.Add([PSCustomObject]@{
            Servicio = $servicio.Nombre
            Peticion = $i
            TiempoMs = $ms
            Estado   = $estado
        })

        Write-Host "$i/$repeticiones | $ms ms | $estado"

        Start-Sleep -Milliseconds 200
    }

    $p95 = Percentil $tiempos 0.95
    $p50 = Percentil $tiempos 0.50
    $estadisticas = $tiempos | Measure-Object -Average -Minimum -Maximum

    $resultado = if (
        ($errores -eq 0) -and
        ($null -ne $p95) -and
        ($p95 -lt $umbral)
    ) {
        "OK"
    } else {
        "ERROR"
    }

    $resumen.Add([PSCustomObject]@{
        Servicio   = $servicio.Nombre
        Peticiones = $repeticiones
        Errores    = $errores
        MinMs      = $estadisticas.Minimum
        MediaMs    = [Math]::Round($estadisticas.Average, 2)
        P50Ms      = $p50
        P95Ms      = $p95
        MaxMs      = $estadisticas.Maximum
        Resultado  = $resultado
    })
}

$mediciones | Export-Csv `
    "$PSScriptRoot/resultados-rendimiento-detalle.csv" `
    -NoTypeInformation -Encoding UTF8

$resumen | Export-Csv `
    "$PSScriptRoot/resultados-rendimiento-resumen.csv" `
    -NoTypeInformation -Encoding UTF8

Write-Output "`n=== RESUMEN FINAL ==="

$resumen | Format-List

Write-Output "Peticiones medidas: $($mediciones.Count)"
Write-Output "Servicios evaluados: $($resumen.Count)"
Write-Output "Servicios satisfactorios: $(@($resumen | Where-Object Resultado -eq 'OK').Count)"
Write-Output "Errores HTTP o de conexion: $(($resumen | Measure-Object Errores -Sum).Sum)"
