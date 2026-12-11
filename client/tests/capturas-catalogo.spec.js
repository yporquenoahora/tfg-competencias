import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const destino = path.resolve(
  '../docs/validacion/evidencias/implementacion'
);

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
    const elemento = typeof selector === 'string'
      ? page.locator(selector)
      : selector;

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

async function navegar(page, nombre) {
  await page.locator('nav.menu-principal')
    .getByRole('button', { name: nombre, exact: true })
    .click();

  await estabilizar(page);
}

test('Catálogo, configuración, rúbricas y currículo', async ({ page }) => {
  test.setTimeout(180000);

  await mkdir(destino, { recursive: true });

  await page.goto('./');
  await estabilizar(page);

  await page.locator('#grupo-activo').selectOption('1');
  await page.locator('#modulo-activo').selectOption('1');

  await test.step('CAP01A - Estructura competencial', async () => {
    await navegar(page, 'Catálogo');

    const competencia = page.locator('article.registro')
      .filter({
        has: page.getByRole('heading', {
          name: 'Organización del trabajo (DEMO)',
          exact: true
        })
      });

    await competencia.getByRole('button', {
      name: 'Ver dimensiones e indicadores',
      exact: true
    }).click();

    await expect(
      competencia.locator('.dimensiones')
    ).toBeVisible();

    await capturar(
      page,
      'CAP01A_estructura_competencial',
      competencia
    );
  });

  await test.step('CAP02 - Configuración de seguimiento', async () => {
    const competencia = page.locator('article.registro')
      .filter({
        has: page.getByRole('heading', {
          name: 'Organización del trabajo (DEMO)',
          exact: true
        })
      });

    await competencia.getByRole('button', {
      name: 'Seleccionar todos',
      exact: true
    }).click();

    const comunicacion = page.locator('article.registro')
      .filter({
        has: page.getByRole('heading', {
          name: 'Comunicación',
          exact: true
        })
      });

    await comunicacion.getByRole('button', {
      name: 'Ver dimensiones e indicadores',
      exact: true
    }).click();

    await comunicacion.locator('input[type="checkbox"]')
      .first().check();

    const resumen = page.locator('section.panel')
      .filter({
        has: page.getByRole('heading', {
          name: 'Resumen de configuración',
          exact: true
        })
      });

    await expect(resumen.locator('li')).toHaveCount(5);

    await capturar(
      page,
      'CAP02_configuracion_seguimiento',
      resumen
    );

    // No se guarda la configuración.
    await page.getByRole('button', {
      name: 'Limpiar selección',
      exact: true
    }).click();
  });

  await test.step('CAP03B - Rúbrica y descriptor', async () => {
    await navegar(page, 'Alumno');

    await page.locator('#estudiante').selectOption('2');
    await estabilizar(page);

    const configuracion = page.locator(
      '#configuracion-evaluacion'
    );

    const opciones = await configuracion.locator('option')
      .evaluateAll(elementos =>
        elementos.map(e => e.value).filter(Boolean)
      );

    expect(opciones.length).toBeGreaterThan(0);

    await configuracion.selectOption(opciones[0]);
    await estabilizar(page);

    const indicador = page.locator('#indicador-valoracion');

    const indicadores = await indicador.locator('option')
      .evaluateAll(elementos =>
        elementos.map(e => ({
          value: e.value,
          label: e.textContent.trim()
        }))
      );

    const elegido = indicadores.find(o =>
      o.label.includes('Identifica las tareas necesarias')
    );

    expect(elegido).toBeTruthy();

    await indicador.selectOption(elegido.value);

    await page.locator('#nivel-valoracion').selectOption('2');

    await expect(
      page.locator('.descriptor-elegido')
    ).toBeVisible();

    await capturar(
      page,
      'CAP03B_rubrica_descriptor',
      valoracion
    );
  });

  await test.step('CAP04 - Actividad y evidencia', async () => {
    await page.locator('details.opciones-evidencia summary')
      .click();

    await page.locator('#modo-ejercicio')
      .selectOption('nueva');

    await page.locator('#actividad-valoracion')
      .selectOption('');

    await page.locator('#titulo-ejercicio')
      .fill('Validación de una historia XML mediante XSD');

    await page.locator('#ut-ejercicio').fill('7');

    await page.locator('#descripcion-ejercicio').fill(
      'El estudiante identifica las tareas principales, ' +
      'pero necesita ayuda para organizar la secuencia ' +
      'de validación del documento XML.'
    );

    await page.locator('#observacion-valoracion').fill(
      'Requiere una pauta de planificación antes de iniciar la actividad.'
    );

    await capturar(
      page,
      'CAP04_actividad_evidencia',
      valoracion
    );

    // No se registra la valoración ni se crea la actividad.
  });

  await test.step('CAP17A - Detalle curricular', async () => {
    await navegar(page, 'Módulos');

    await page.getByPlaceholder(
      'Por ejemplo, Bases de datos'
    ).fill('Lenguajes de marcas');

    const modulo = page.locator('button.opcion-modulo')
      .filter({ hasText: /Lenguajes de marcas/i })
      .first();

    await expect(modulo).toBeVisible();
    await modulo.click();

    const ficha = page.locator('.ficha-modulo');

    await expect(ficha).toBeVisible();

    await expect(ficha.getByRole('heading', {
      name: 'Resultados de aprendizaje y criterios',
      exact: true
    })).toBeVisible();

    const resultados = ficha.locator('details')
      .filter({ has: page.locator('summary strong') });

    expect(await resultados.count()).toBeGreaterThan(0);

    await resultados.first().locator('summary').click();

    await capturar(
      page,
      'CAP17A_detalle_curricular',
      ficha
    );

    // No se asigna el módulo al grupo.
  });
});
