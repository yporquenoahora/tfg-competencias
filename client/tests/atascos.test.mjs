
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  agruparKMeans,
  analizarAtascos
} from '../src/lib/atascos.js';

const perfiles = [
  { id: 'A1', vector: [0.1, 0.1] },
  { id: 'A2', vector: [0.2, 0.2] },
  { id: 'B1', vector: [0.8, 0.1] },
  { id: 'B2', vector: [0.9, 0.2] },
  { id: 'C1', vector: [0.1, 0.8] },
  { id: 'C2', vector: [0.2, 0.9] }
];

test('KME01 - Tres agrupaciones conocidas', () => {
  const resultado = agruparKMeans(perfiles, 3);

  const grupos = new Map(
    resultado.map(p => [p.id, p.cluster])
  );

  assert.equal(resultado.length, 6);
  assert.equal(new Set(grupos.values()).size, 3);

  assert.equal(grupos.get('A1'), grupos.get('A2'));
  assert.equal(grupos.get('B1'), grupos.get('B2'));
  assert.equal(grupos.get('C1'), grupos.get('C2'));

  assert.notEqual(grupos.get('A1'), grupos.get('B1'));
  assert.notEqual(grupos.get('A1'), grupos.get('C1'));
  assert.notEqual(grupos.get('B1'), grupos.get('C1'));
});

test('KME02 - Resultado determinista', () => {
  assert.deepEqual(
    agruparKMeans(perfiles, 3),
    agruparKMeans(perfiles, 3)
  );
});

test('KME03 - Entrada vacia', () => {
  assert.deepEqual(agruparKMeans([], 3), []);
});

test('KME04 - Un unico perfil', () => {
  const resultado = agruparKMeans([
    { id: 'A', vector: [0.2, 0.3] }
  ], 3);

  assert.equal(resultado.length, 1);
  assert.equal(resultado[0].cluster, 0);
});

test('KME05 - Perfiles identicos', () => {
  const resultado = agruparKMeans([
    { id: 'A', vector: [0.2, 0.3] },
    { id: 'B', vector: [0.2, 0.3] },
    { id: 'C', vector: [0.2, 0.3] }
  ], 3);

  assert.equal(
    new Set(resultado.map(p => p.cluster)).size,
    1
  );
});

test('KME06 - Inmutabilidad de los perfiles', () => {
  const original = structuredClone(perfiles);

  agruparKMeans(perfiles, 3);

  assert.deepEqual(perfiles, original);
});

test('KME07 - Cobertura y calculo de proporciones', () => {
  const imparticion = {
    id: 1,
    nombreModulo: 'Modulo de prueba',
    grupo: { id: 1, nombre: 'Grupo de prueba' }
  };

  const fila = (estudianteId, id, unidad, nivel, motivo) => ({
    estudianteId,
    imparticion,
    nivel,
    motivo,
    evidencia: {
      id,
      actividad: {
        unidad,
        titulo: `Actividad ${unidad}`
      }
    }
  });

  const filas = [
    fila(1, 1, 1, 1, 'm1'),
    fila(1, 1, 1, 2, 'm1'),
    fila(1, 2, 2, 2, 'm2'),
    fila(1, 3, 3, 4, null),

    fila(2, 4, 1, 1, 'm1'),
    fila(2, 5, 2, 3, null)
  ];

  const motivos = [
    ['m1', 'Motivo 1'],
    ['m2', 'Motivo 2']
  ];

  const resultado = analizarAtascos(
    filas,
    motivos,
    null
  );

  assert.equal(resultado.puntos.length, 1);
  assert.equal(resultado.sinCobertura, 1);
  assert.equal(resultado.entregas, 5);
  assert.equal(resultado.entregasAfectadas, 3);
  assert.equal(resultado.afectados, 2);

  const perfil = resultado.puntos[0];

  assert.equal(perfil.id, '1/1');
  assert.equal(perfil.cobertura, 3);
  assert.equal(perfil.entregas, 3);
  assert.equal(perfil.afectadas, 2);
  assert.equal(perfil.proporcion, 2 / 3);
  assert.deepEqual(perfil.vector, [1 / 3, 1 / 3]);
});
