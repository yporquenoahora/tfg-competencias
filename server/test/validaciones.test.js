
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  indicadorSeleccionadoEnImparticion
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
