
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  indicadorSeleccionadoEnImparticion,
  nivelesRubricaValidos
} from '../src/analisis/validaciones.js';

function crearDbSimulada(resultado) {
  const consultas = [];

  const db = {
    indicadorSeleccionado: {
      async findFirst(consulta) {
        consultas.push(consulta);
        return resultado;
      }
    }
  };

  return { db, consultas };
}

test('BD01.1 - acepta un indicador seleccionado', async () => {
  const { db } = crearDbSimulada({ id: 1 });

  const resultado =
    await indicadorSeleccionadoEnImparticion(db, 3, 5);

  assert.equal(resultado, true);
});

test('BD01.2 - rechaza un indicador no seleccionado', async () => {
  const { db } = crearDbSimulada(null);

  const resultado =
    await indicadorSeleccionadoEnImparticion(db, 3, 5);

  assert.equal(resultado, false);
});

test('BD01.3 - consulta el indicador y la impartición correctos',
  async () => {
    const { db, consultas } = crearDbSimulada({ id: 1 });

    await indicadorSeleccionadoEnImparticion(db, 7, 12);

    assert.equal(consultas.length, 1);

    assert.deepEqual(consultas[0], {
      where: {
        indicadorId: 7,
        configuracion: {
          imparticionId: 12
        }
      },
      select: {
        id: true
      }
    });
  }
);

test('BD01.4 - propaga los errores de acceso a datos',
  async () => {
    const db = {
      indicadorSeleccionado: {
        async findFirst() {
          throw new Error('Error de conexión');
        }
      }
    };

    await assert.rejects(
      indicadorSeleccionadoEnImparticion(db, 3, 5),
      /Error de conexión/
    );
  }
);


function crearNiveles(valores) {
  return valores.map(valor => ({
    valor,
    descripcion: `Descriptor del nivel ${valor}`
  }));
}

const casosRubrica = [
  ['BD02.1 - Escala válida', [1, 2, 3, 4], true],
  ['BD02.2 - Escala desordenada', [4, 2, 1, 3], true],
  ['BD02.3 - Tres niveles', [1, 2, 3], false],
  ['BD02.4 - Cinco niveles', [1, 2, 3, 4, 5], false],
  ['BD02.5 - Niveles duplicados', [1, 2, 2, 4], false],
  ['BD02.6 - Nivel cero', [0, 1, 2, 3], false],
  ['BD02.7 - Nivel superior a cuatro', [1, 2, 3, 5], false],
  ['BD02.8 - Nivel decimal', [1, 2, 3.5, 4], false],
  ['BD02.9 - Nivel como texto', [1, 2, '3', 4], false],
  ['BD02.10 - Escala vacía', [], false]
];

for (const [nombre, valores, esperado] of casosRubrica) {
  test(nombre, () => {
    assert.equal(
      nivelesRubricaValidos(crearNiveles(valores)),
      esperado
    );
  });
}

test('BD02.11 - Rechaza descriptor vacío', () => {
  const niveles = crearNiveles([1, 2, 3, 4]);
  niveles[2].descripcion = '';

  assert.equal(nivelesRubricaValidos(niveles), false);
});

test('BD02.12 - Rechaza descriptor con espacios', () => {
  const niveles = crearNiveles([1, 2, 3, 4]);
  niveles[2].descripcion = '   ';

  assert.equal(nivelesRubricaValidos(niveles), false);
});

test('BD02.13 - Rechaza descriptor no textual', () => {
  const niveles = crearNiveles([1, 2, 3, 4]);
  niveles[2].descripcion = 123;

  assert.equal(nivelesRubricaValidos(niveles), false);
});

test('BD02.14 - Rechaza entrada nula', () => {
  assert.equal(nivelesRubricaValidos(null), false);
});

test('BD02.15 - Rechaza entrada que no es array', () => {
  assert.equal(nivelesRubricaValidos({}), false);
});

test('BD02.16 - Rechaza nivel nulo', () => {
  const niveles = crearNiveles([1, 2, 3, 4]);
  niveles[2] = null;

  assert.equal(nivelesRubricaValidos(niveles), false);
});

test('BD02.17 - No modifica la escala original', () => {
  const niveles = crearNiveles([4, 2, 1, 3]);
  const copia = structuredClone(niveles);

  nivelesRubricaValidos(niveles);

  assert.deepEqual(niveles, copia);
});
