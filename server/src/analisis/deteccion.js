
import {
    REGLAS_SEGUIMIENTO,
    ESTADOS_SEGUIMIENTO,
    esDificultad
} from './configuracion.js';

export function ordenarValoraciones(registros) {
    return [...registros].sort((a, b) =>
        new Date(b.fecha) - new Date(a.fecha)
        || Number(b.id) - Number(a.id)
    );
}

export function clasificarDificultad(registros) {
    const ordenados = ordenarValoraciones(registros);
    const [ultima, anterior] = ordenados;

    if (!ultima) {
        return {
            estado: ESTADOS_SEGUIMIENTO.SIN_EVIDENCIA,
            nivelActual: null,
            nivelAnterior: null,
            numeroValoraciones: 0
        };
    }

    const minimo =
        REGLAS_SEGUIMIENTO.MIN_OBSERVACIONES_PRIORITARIA;

    const recientes = ordenados.slice(0, minimo);

    let estado = ESTADOS_SEGUIMIENTO.SIN_ALERTA;

    if (esDificultad(ultima.nivel)) {
        const reiterada =
            recientes.length === minimo &&
            recientes.every(v => esDificultad(v.nivel));

        estado = reiterada
            ? ESTADOS_SEGUIMIENTO.REVISION_PRIORITARIA
            : ESTADOS_SEGUIMIENTO.ATENCION_INICIAL;
    }

    return {
        estado,
        nivelActual: ultima.nivel,
        nivelAnterior: anterior?.nivel ?? null,
        fechaUltimaValoracion: ultima.fecha,
        numeroValoraciones: ordenados.length
    };
}
