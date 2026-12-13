
$ErrorActionPreference = "Stop"

$base = "http://localhost:3000/api"
$marca = "TEST-RUBRICAS-$([guid]::NewGuid().ToString())"

$indicadorA = 5
$indicadorB = 6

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

function Enviar-Post($ruta, $datos) {
    try {
        $respuesta = Invoke-WebRequest `
            -Uri "$base/$ruta" `
            -Method Post `
            -ContentType "application/json" `
            -Body ($datos | ConvertTo-Json -Depth 10) `
            -UseBasicParsing

        return @{
            codigo = [int]$respuesta.StatusCode
            datos = ($respuesta.Content | ConvertFrom-Json)
        }
    }
    catch {
        if ($null -ne $_.Exception.Response) {
            return @{
                codigo = [int]$_.Exception.Response.StatusCode
                datos = $null
            }
        }
        throw
    }
}

function Crear-Niveles($valores) {
    return @(
        foreach ($valor in $valores) {
            @{
                valor = $valor
                descripcion = "Descriptor de prueba $valor"
            }
        }
    )
}

function Crear-Rubrica($sufijo, $niveles, $indicadores = @()) {
    return Enviar-Post "rubricas" @{
        nombre = "$marca-$sufijo"
        descripcion = "Rubrica temporal de prueba"
        niveles = @($niveles)
        indicadorIds = @($indicadores)
    }
}

function Asociar-Rubrica($rubricaId, $indicadorId) {
    return Enviar-Post "rubricas/$rubricaId/indicadores" @{
        indicadorId = $indicadorId
    }
}

Write-Host "`nPRUEBAS BD02 Y BD03" -ForegroundColor Cyan
Write-Host "Marca: $marca"

# Verificar las precondiciones

$rubricasIniciales = @(Invoke-RestMethod -Uri "$base/rubricas")

$ocupados = @(
    $rubricasIniciales |
        ForEach-Object { $_.indicadores } |
        Where-Object {
            $_.indicadorId -in @($indicadorA, $indicadorB)
        }
)

if ($ocupados.Count -gt 0) {
    throw "Los indicadores de prueba ya tienen rubrica"
}

# =============================================
# BD02 - VALIDACION DE ESCALAS
# =============================================

Write-Host "`nBD02 - ESCALAS" -ForegroundColor Cyan

$nivelesValidos = Crear-Niveles @(1, 2, 3, 4)

$r = Crear-Rubrica "A" $nivelesValidos

Comprobar "BD02.18 - Cuatro niveles: HTTP 201" `
    ($r.codigo -eq 201)

if ($r.codigo -ne 201) {
    throw "No se pudo crear la rubrica A"
}

$rubricaA = $r.datos.id

$r = Crear-Rubrica "TRES" (Crear-Niveles @(1, 2, 3))

Comprobar "BD02.19 - Tres niveles: HTTP 400" `
    ($r.codigo -eq 400)

$r = Crear-Rubrica "CINCO" (Crear-Niveles @(1, 2, 3, 4, 5))

Comprobar "BD02.20 - Cinco niveles: HTTP 400" `
    ($r.codigo -eq 400)

$r = Crear-Rubrica "DUPLICADOS" (Crear-Niveles @(1, 2, 2, 4))

Comprobar "BD02.21 - Duplicados: HTTP 400" `
    ($r.codigo -eq 400)

$nivelesVacios = Crear-Niveles @(1, 2, 3, 4)
$nivelesVacios[2].descripcion = " "

$r = Crear-Rubrica "VACIO" $nivelesVacios

Comprobar "BD02.22 - Descriptor vacio: HTTP 400" `
    ($r.codigo -eq 400)

# Segunda rubrica con niveles desordenados

$r = Crear-Rubrica "B" (Crear-Niveles @(4, 2, 1, 3))

Comprobar "BD02.23 - Escala desordenada: HTTP 201" `
    ($r.codigo -eq 201)

if ($r.codigo -ne 201) {
    throw "No se pudo crear la rubrica B"
}

$rubricaB = $r.datos.id

# =============================================
# BD03 - UNICIDAD DE ASOCIACIONES
# =============================================

Write-Host "`nBD03 - ASOCIACIONES" -ForegroundColor Cyan

$r = Asociar-Rubrica $rubricaA $indicadorA

Comprobar "BD03.1 - Indicador libre: HTTP 200" `
    ($r.codigo -eq 200)

$asociacionId = $r.datos.id

$r = Asociar-Rubrica $rubricaA $indicadorA

Comprobar "BD03.2 - Misma asociacion: HTTP 200" `
    ($r.codigo -eq 200)

Comprobar "BD03.2a - Conserva el identificador" `
    ($null -ne $asociacionId -and
     $r.datos.id -eq $asociacionId)

$r = Asociar-Rubrica $rubricaB $indicadorA

Comprobar "BD03.3 - Otra rubrica: HTTP 409" `
    ($r.codigo -eq 409)

$r = Asociar-Rubrica $rubricaA $indicadorB

Comprobar "BD03.4 - Rubrica compartida: HTTP 200" `
    ($r.codigo -eq 200)

$r = Crear-Rubrica "CONFLICTO" $nivelesValidos @($indicadorA)

Comprobar "BD03.5 - Crear con indicador ocupado: HTTP 409" `
    ($r.codigo -eq 409)

# =============================================
# COMPROBACIONES DE PERSISTENCIA
# =============================================

Write-Host "`nPERSISTENCIA" -ForegroundColor Cyan

$todas = @(Invoke-RestMethod -Uri "$base/rubricas")

$creadas = @(
    $todas | Where-Object {
        $_.nombre -like "$marca*"
    }
)

Comprobar "BD03.7 - Solo existen dos rubricas de prueba" `
    ($creadas.Count -eq 2)

$a = $creadas | Where-Object { $_.id -eq $rubricaA }
$b = $creadas | Where-Object { $_.id -eq $rubricaB }

$asociacionesA = @($a.indicadores)
$asociacionesB = @($b.indicadores)

Comprobar "BD03.7a - Rubrica A tiene dos asociaciones" `
    ($asociacionesA.Count -eq 2)

Comprobar "BD03.7b - Rubrica B no tiene asociaciones" `
    ($asociacionesB.Count -eq 0)

Comprobar "BD03.7c - Indicadores correctos" `
    (($asociacionesA.indicadorId -contains $indicadorA) -and
     ($asociacionesA.indicadorId -contains $indicadorB))

Comprobar "BD02.24 - Rubrica A conserva niveles 1 a 4" `
    ((($a.niveles.valor | Sort-Object) -join ",") -eq "1,2,3,4")

Comprobar "BD02.25 - Rubrica B conserva niveles 1 a 4" `
    ((($b.niveles.valor | Sort-Object) -join ",") -eq "1,2,3,4")

Write-Host "`nRUBRICAS CREADAS"

$creadas |
    Select-Object id, nombre |
    Format-Table -AutoSize

Write-Host "`nRESUMEN"
Write-Host "Correctas: $script:correctas"
Write-Host "Fallidas: $script:fallidas"
Write-Host "Marca: $marca"
Write-Host "Rubrica A: $rubricaA"
Write-Host "Rubrica B: $rubricaB"

if ($script:fallidas -gt 0) {
    exit 1
}
