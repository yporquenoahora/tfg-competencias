
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    clasificarDificultad
} from '../src/analisis/deteccion.js';

import {
    generarPropuesta,
    generarPropuestas
} from '../src/analisis/intervencion.js';

function historial(niveles, indicadorId = 1) {
    return niveles.map((nivel, i) => ({
        id: i + 1,
        estudianteId: 1,
        imparticionId: 1,
        indicadorId,
        indicador: {
            descripcion: `Indicador ${indicadorId}`
        },
        nivel,
        fecha: new Date(Date.UTC(2026, 8, i + 1))
    }));
}

const casos = [
    [[], 'sin_evidencia'],
    [[1], 'atencion_inicial'],
    [[2], 'atencion_inicial'],
    [[3], 'sin_alerta'],
    [[4], 'sin_alerta'],
    [[4, 2], 'atencion_inicial'],
    [[2, 1], 'revision_prioritaria'],
    [[2, 2], 'revision_prioritaria'],
    [[1, 2, 3], 'sin_alerta'],
    [[1, 4, 1], 'atencion_inicial']
];

for (const [niveles, esperado] of casos) {
    test(`Clasificación ${JSON.stringify(niveles)}`, () => {
        const resultado =
            clasificarDificultad(historial(niveles));

        assert.equal(resultado.estado, esperado);
    });
}

test('Ordenación independiente del orden de entrada', () => {
    const registros = historial([4, 2, 1]).reverse();

    assert.equal(
        clasificarDificultad(registros).estado,
        'revision_prioritaria'
    );
});

test('Desempate por identificador', () => {
    const registros = historial([2, 3]);

    registros[0].fecha = registros[1].fecha;

    assert.equal(
        clasificarDificultad(registros).nivelActual,
        3
    );
});

test('No modifica los registros originales', () => {
    const registros = historial([1, 2, 3]);
    const copia = structuredClone(registros);

    clasificarDificultad(registros);

    assert.deepEqual(registros, copia);
});

test('Sin alerta no genera propuesta', () => {
    assert.equal(
        generarPropuesta(historial([2, 3])),
        null
    );
});

test('Atención inicial genera intervención breve', () => {
    const propuesta = generarPropuesta(historial([4, 2]));

    assert.equal(propuesta.estado, 'atencion_inicial');
    assert.match(propuesta.descripcion, /siguiente actividad/);
});

test('Revisión prioritaria genera apoyo estructurado', () => {
    const propuesta = generarPropuesta(historial([2, 1]));

    assert.equal(propuesta.estado, 'revision_prioritaria');
    assert.match(propuesta.descripcion, /dos actividades/);
});

test('Generación independiente por indicador', () => {
    const propuestas = generarPropuestas([
        ...historial([2, 1], 1),
        ...historial([3, 4], 2),
        ...historial([4, 2], 3)
    ]);

    assert.equal(propuestas.length, 2);
    assert.deepEqual(
        propuestas.map(p => p.indicadorId),
        [1, 3]
    );
});


test('Sin evidencia no genera propuesta', () => {
    assert.equal(
        generarPropuesta([]),
        null
    );
});

test('Propuesta sin descripción del indicador', () => {
    const registros = historial([2]);

    registros[0].indicador = {};

    const propuesta = generarPropuesta(registros);

    assert.equal(
        propuesta.indicador,
        'el indicador observado'
    );

    assert.equal(
        propuesta.objetivo,
        'Mejorar el desempeño en: el indicador observado'
    );
});

test('Propuesta sin objeto indicador', () => {
    const registros = historial([2]);

    delete registros[0].indicador;

    assert.equal(
        generarPropuesta(registros).indicador,
        'el indicador observado'
    );
});
