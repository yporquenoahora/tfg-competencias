
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    intervalo,
    resumirIndicadores,
    compararQuincenas
} from '../src/periodos.js';


function valoracion(estudianteId, indicadorId, nivel) {
    return {
        estudianteId,
        indicadorId,
        nivel,
        estudiante: {
            nombre: `Estudiante ${estudianteId}`
        },
        indicador: {
            descripcion: `Indicador ${indicadorId}`
        }
    };
}

test('Detección grupal según el umbral configurado', () => {
    const resultado = resumirIndicadores([
        valoracion(1, 1, 1),
        valoracion(2, 1, 2),
        valoracion(3, 1, 3),
        valoracion(4, 1, 4)
    ]);

    assert.equal(resultado[0].observados, 4);
    assert.equal(resultado[0].dificultad.length, 2);
});

test('Solo considera la última valoración por estudiante', () => {
    // La función recibe registros ordenados de más reciente a antiguo.
    const resultado = resumirIndicadores([
        valoracion(1, 1, 4),
        valoracion(1, 1, 1)
    ]);

    assert.equal(resultado[0].observados, 1);
    assert.equal(resultado[0].dificultad.length, 0);
});

test('Ordenación por número de dificultades', () => {
    const resultado = resumirIndicadores([
        valoracion(1, 1, 2),
        valoracion(1, 2, 1),
        valoracion(2, 2, 2)
    ]);

    assert.equal(resultado[0].id, 2);
    assert.equal(resultado[1].id, 1);
});

test('Ausencia de valoraciones', () => {
    assert.deepEqual(resumirIndicadores([]), []);
});

test('Mejora al superar el umbral', () => {
    const anterior = new Map([['1/1', 2]]);
    const actual = new Map([['1/1', 3]]);

    assert.deepEqual(
        compararQuincenas(actual, anterior),
        {
            mejora: 1,
            estable: 0,
            retroceso: 0,
            comparables: 1
        }
    );
});

test('Estabilidad dentro del intervalo de dificultad', () => {
    const anterior = new Map([['1/1', 1]]);
    const actual = new Map([['1/1', 2]]);

    assert.equal(
        compararQuincenas(actual, anterior).estable,
        1
    );
});

test('Retroceso al atravesar el umbral', () => {
    const anterior = new Map([['1/1', 4]]);
    const actual = new Map([['1/1', 2]]);

    assert.equal(
        compararQuincenas(actual, anterior).retroceso,
        1
    );
});

test('Exclusión de observaciones no comparables', () => {
    const anterior = new Map([['1/1', 2]]);
    const actual = new Map([['2/1', 3]]);

    assert.equal(
        compararQuincenas(actual, anterior).comparables,
        0
    );
});

test('Ausencia de quincena anterior', () => {
    const actual = new Map([['1/1', 3]]);

    assert.equal(
        compararQuincenas(actual, undefined).comparables,
        0
    );
});

test('Compensación de cambios entre indicadores', () => {
    const anterior = new Map([
        ['1/1', 2],
        ['1/2', 4]
    ]);

    const actual = new Map([
        ['1/1', 3],
        ['1/2', 2]
    ]);

    assert.equal(
        compararQuincenas(actual, anterior).estable,
        1
    );
});


test('Intervalo sin límites temporales', () => {
    assert.deepEqual(intervalo(), {
        inicio: null,
        fin: null
    });
});

test('Intervalo con fechas válidas', () => {
    const resultado = intervalo(
        '2026-09-01',
        '2026-09-14'
    );

    assert.equal(
        resultado.inicio.toISOString(),
        '2026-09-01T00:00:00.000Z'
    );

    assert.equal(
        resultado.fin.toISOString(),
        '2026-09-15T00:00:00.000Z'
    );
});

test('Intervalo de un único día', () => {
    const resultado = intervalo(
        '2026-09-01',
        '2026-09-01'
    );

    assert.equal(
        resultado.fin - resultado.inicio,
        86_400_000
    );
});

test('Intervalo sin fecha de inicio', () => {
    const resultado = intervalo(
        undefined,
        '2026-09-14'
    );

    assert.equal(resultado.inicio, null);
    assert.ok(resultado.fin instanceof Date);
});

test('Intervalo sin fecha de fin', () => {
    const resultado = intervalo('2026-09-01');

    assert.ok(resultado.inicio instanceof Date);
    assert.equal(resultado.fin, null);
});

test('Rechazo de formato de fecha incorrecto', () => {
    assert.throws(
        () => intervalo('01/09/2026'),
        RangeError
    );
});

test('Rechazo de fecha inexistente', () => {
    assert.throws(
        () => intervalo('2026-02-30'),
        RangeError
    );
});

test('Rechazo de intervalo invertido', () => {
    assert.throws(
        () => intervalo('2026-09-14', '2026-09-01'),
        RangeError
    );
});

test('Rechazo de fecha de tipo incorrecto', () => {
    assert.throws(
        () => intervalo(20260901),
        RangeError
    );
});
