
export const REGLAS_SEGUIMIENTO = Object.freeze({
    NIVEL_MINIMO: 1,
    NIVEL_MAXIMO: 4,
    UMBRAL_DIFICULTAD: 2,
    MIN_OBSERVACIONES_PRIORITARIA: 2,
    DIAS_VENTANA: 14,
    MS_DIA: 86_400_000
});

export const ESTADOS_SEGUIMIENTO = Object.freeze({
    SIN_EVIDENCIA: 'sin_evidencia',
    SIN_ALERTA: 'sin_alerta',
    ATENCION_INICIAL: 'atencion_inicial',
    REVISION_PRIORITARIA: 'revision_prioritaria'
});

export function esDificultad(nivel) {
    return Number(nivel) <= REGLAS_SEGUIMIENTO.UMBRAL_DIFICULTAD;
}
