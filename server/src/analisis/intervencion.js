
import { clasificarDificultad } from './deteccion.js';
import { ESTADOS_SEGUIMIENTO } from './configuracion.js';

export function generarPropuesta(registros) {
    const resultado = clasificarDificultad(registros);

    const estrategias = {
        [ESTADOS_SEGUIMIENTO.ATENCION_INICIAL]:
            'Revisar con el estudiante las dificultades observadas, ' +
            'ofrecer una pauta concreta de trabajo y realizar una ' +
            'nueva observación en la siguiente actividad.',

        [ESTADOS_SEGUIMIENTO.REVISION_PRIORITARIA]:
            'Acordar con el estudiante una secuencia breve de tareas, ' +
            'proporcionar una guía de apoyo y observar nuevamente ' +
            'el indicador en dos actividades. Registrar las evidencias ' +
            'y ajustar el apoyo según los resultados.'
    };

    const descripcion = estrategias[resultado.estado];

    if (!descripcion) return null;

    const indicador = registros[0].indicador;
    const nombre = indicador?.descripcion
        ?? 'el indicador observado';

    return {
        indicadorId: Number(registros[0].indicadorId),
        indicador: nombre,
        estado: resultado.estado,
        nivelActual: resultado.nivelActual,
        objetivo: `Mejorar el desempeño en: ${nombre}`,
        descripcion
    };
}

export function generarPropuestas(valoraciones) {
    const grupos = new Map();

    for (const valoracion of valoraciones) {
        const id = Number(valoracion.indicadorId);

        if (!grupos.has(id)) grupos.set(id, []);

        grupos.get(id).push(valoracion);
    }

    return [...grupos.values()]
        .map(generarPropuesta)
        .filter(Boolean);
}
