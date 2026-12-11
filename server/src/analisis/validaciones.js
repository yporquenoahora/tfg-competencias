import { REGLAS_SEGUIMIENTO } from './configuracion.js';
export async function indicadorSeleccionadoEnImparticion(
  db,
  indicadorId,
  imparticionId
) {
  const seleccion = await db.indicadorSeleccionado.findFirst({
    where: {
      indicadorId,
      configuracion: {
        imparticionId
      }
    },
    select: {
      id: true
    }
  });

  return seleccion !== null;
}


export function nivelesRubricaValidos(niveles) {
  const {
    NIVEL_MINIMO,
    NIVEL_MAXIMO
  } = REGLAS_SEGUIMIENTO;

  const cantidadEsperada =
    NIVEL_MAXIMO - NIVEL_MINIMO + 1;

  if (
    !Array.isArray(niveles) ||
    niveles.length !== cantidadEsperada
  ) {
    return false;
  }

  const valores = new Set();

  for (const nivel of niveles) {
    if (
      !nivel ||
      !Number.isInteger(nivel.valor) ||
      nivel.valor < NIVEL_MINIMO ||
      nivel.valor > NIVEL_MAXIMO ||
      typeof nivel.descripcion !== 'string' ||
      !nivel.descripcion.trim()
    ) {
      return false;
    }

    valores.add(nivel.valor);
  }

  return valores.size === cantidadEsperada;
}
