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
