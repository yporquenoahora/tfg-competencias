import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const destino = path.resolve(
  '../docs/validacion/evidencias/implementacion'
);

const evolucion = 'section[aria-labelledby="titulo-evolucion"]';
const valoracion = 'section[aria-labelledby="titulo-valoracion"]';

async function estabilizar(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

async function capturar(page, nombre, selector = null) {
  await estabilizar(page);

  const opciones = {
    path: path.join(destino, `${nombre}.png`),
    animations: 'disabled'
  };

  if (selector) {
    const elemento = page.locator(selector);
    await expect(elemento).toBeVisible();
    await elemento.screenshot(opciones);
  } else {
    await page.screenshot({
      ...opciones,
      fullPage: true
    });
  }

  console.log(`Captura generada: ${nombre}.png`);
}

async function seleccionarAlumno(page, id) {
  const alumno = page.locator('#estudiante');
  await alumno.selectOption(String(id));
  await estabilizar(page);
  await expect(alumno).toHaveValue(String(id));
}

async function seleccionarIndicador(page, texto) {
  const selector = page.locator(evolucion).locator('select').first();

  await expect(selector).toBeVisible();

  const opciones = await selector.locator('option').evaluateAll(
    elementos => elementos.map(e => ({
      value: e.value,
      label: e.textContent.trim()
    }))
  );

  const opcion = opciones.find(o => o.label.includes(texto));

  if (!opcion) {
    throw new Error(
      `Indicador no encontrado: ${texto}. ` +
      JSON.stringify(opciones)
    );
  }

  await selector.selectOption(opcion.value);
  await estabilizar(page);
}

async function abrirPlanes(page) {
  await page.getByRole('button', {
    name: 'Gestionar',
    exact: true
  }).click();

  await expect(page.getByRole('dialog')).toBeVisible();
  await estabilizar(page);
}

async function cerrarPanel(page) {
  await page.getByRole('dialog').getByRole('button', {
    name: 'Cerrar',
    exact: true
  }).click();

  await expect(page.getByRole('dialog')).toHaveCount(0);
}

test('Capturas específicas del seguimiento individual', async ({ page }) => {
  test.setTimeout(180000);

  await mkdir(destino, { recursive: true });

  await page.goto('./');

  await page.locator('#grupo-activo').selectOption('1');
  await page.locator('#modulo-activo').selectOption('1');

  await page.locator('nav.menu-principal').getByRole('button', {
    name: 'Alumno',
    exact: true
  }).click();

  await estabilizar(page);

  await test.step('Estudiante 01: evolución positiva', async () => {
    await seleccionarAlumno(page, 1);

    await seleccionarIndicador(
      page,
      'Identifica las tareas necesarias'
    );

    await capturar(
      page,
      'CAP05A_evolucion_positiva',
      evolucion
    );

    await capturar(
      page,
      'CAP10_trazabilidad_curricular',
      evolucion
    );
  });

  await test.step('Estudiante 02: registro individual', async () => {
    await seleccionarAlumno(page, 2);

    const configuracion = page.locator('#configuracion-evaluacion');

    const opciones = await configuracion.locator('option').evaluateAll(
      elementos => elementos.map(e => ({
        value: e.value,
        label: e.textContent.trim()
      }))
    );

    console.log('Configuraciones disponibles:', opciones);

    const disponible = opciones.find(o => o.value !== '');

    if (disponible) {
      await configuracion.selectOption(disponible.value);
      await estabilizar(page);

      const indicador = page.locator('#indicador-valoracion');

      if (await indicador.count()) {
        const valores = await indicador.locator('option').evaluateAll(
          elementos => elementos.map(e => e.value).filter(Boolean)
        );

        if (valores.length) {
          await indicador.selectOption(valores[0]);
        }
      }

      await capturar(
        page,
        'CAP03A_registro_individual',
        valoracion
      );
    } else {
      console.warn('No hay configuraciones disponibles para CAP03A');
    }
  });

  await test.step('Estudiante 02: propuestas de intervención', async () => {
    await abrirPlanes(page);

    await capturar(
      page,
      'CAP11_propuestas_intervencion',
      '[role="dialog"]'
    );

    await cerrarPanel(page);
  });

  await test.step('Estudiante 03: evolución y retroceso', async () => {
    await seleccionarAlumno(page, 3);

    await seleccionarIndicador(
      page,
      'Explica de forma comprensible'
    );

    await capturar(
      page,
      'CAP05B_retroceso_observado',
      evolucion
    );
  });

  await test.step('Estudiante 03: historial', async () => {
    await page.getByRole('button', {
      name: 'Ver todo',
      exact: true
    }).click();

    await expect(page.getByRole('dialog')).toBeVisible();

    await capturar(
      page,
      'CAP18_historial_valoraciones',
      '[role="dialog"]'
    );

    await cerrarPanel(page);
  });

  await test.step('Estudiante 03: plan de refuerzo', async () => {
    await abrirPlanes(page);

    await capturar(
      page,
      'CAP13_plan_refuerzo_registrado',
      '[role="dialog"]'
    );

    await cerrarPanel(page);
  });
});
