import { esDificultad } from './analisis/configuracion.js';

export function intervalo(desde, hasta) {
  function fecha(valor) {
    if (!valor) return null;
    if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
      throw new RangeError('Usa fechas con formato AAAA-MM-DD');
    }
    const dia = new Date(valor + 'T00:00:00Z');
    if (!Number.isFinite(+dia) || dia.toISOString().slice(0, 10) !== valor) {
      throw new RangeError('Fecha no válida');
    }
    return dia;
  }

  const inicio = fecha(desde);
  const fin = fecha(hasta);
  if (inicio && fin && inicio > fin) throw new RangeError('El inicio debe preceder al fin');
  if (fin) fin.setUTCDate(fin.getUTCDate() + 1);
  return { inicio, fin };
}

export function resumirIndicadores(valoraciones) {
  const indicadores = new Map();
  const pares = new Set();
  for (const valoracion of valoraciones) {
    const clave = `${valoracion.indicadorId}/${valoracion.estudianteId}`;
    if (pares.has(clave)) continue;
    pares.add(clave);
    const fila = indicadores.get(valoracion.indicadorId) ?? {
      id: valoracion.indicadorId, nombre: valoracion.indicador.descripcion,
      observados: 0, dificultad: [], alumnosObservados: [],
    };
    indicadores.set(fila.id, fila);
    fila.observados++;
    fila.alumnosObservados.push(valoracion.estudianteId);
    if (esDificultad(valoracion.nivel)) {
      fila.dificultad.push({ id: valoracion.estudianteId, nombre: valoracion.estudiante.nombre });
    }
  }
  return [...indicadores.values()].sort((a, b) => b.dificultad.length - a.dificultad.length || a.id - b.id);
}

export function compararQuincenas(actual, anterior) {
  const alumnado = new Map();
  if (anterior) {
    for (const [clave, nivel] of actual) {
      if (!anterior.has(clave)) continue;
      const estudiante = clave.split('/')[0];
      const balance =  Number(!esDificultad(nivel)) -
        Number(!esDificultad(anterior.get(clave)));
      alumnado.set(estudiante, (alumnado.get(estudiante) ?? 0) + balance);
    }
  }
  const grupos = { mejora: 0, estable: 0, retroceso: 0 };
  for (const balance of alumnado.values()) {
    grupos[balance > 0 ? 'mejora' : balance < 0 ? 'retroceso' : 'estable']++;
  }
  return { ...grupos, comparables: alumnado.size };
}

export function agruparPerfiles(estudiantes, porIndicador) {
  const perfiles = new Map(estudiantes.map((e) => [e.id, { observados: 0, dificultades: [] }]));
  for (const indicador of porIndicador) {
    for (const id of indicador.alumnosObservados) perfiles.get(id).observados++;
    for (const { id } of indicador.dificultad) perfiles.get(id).dificultades.push(indicador.id);
  }
  const grupos = new Map();
  for (const { id, nombre } of estudiantes) {
    const { observados, dificultades } = perfiles.get(id);
    dificultades.sort((a, b) => a - b);
    const clave = !observados ? 'sin-evidencia' : dificultades.join(',') || 'sin-dificultad';
    if (!grupos.has(clave)) grupos.set(clave, {
      clave, indicadores: dificultades.map((id) => porIndicador.find((fila) => fila.id === id).nombre), alumnos: [],
    });
    grupos.get(clave).alumnos.push({ id, nombre, observados });
  }
  return [...grupos.values()].sort((a, b) => b.alumnos.length - a.alumnos.length);
}
