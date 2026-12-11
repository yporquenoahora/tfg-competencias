import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const destino = path.resolve(
  '../docs/validacion/evidencias/implementacion'
);

async function estabilizar(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

async function capturar(page, nombre, elemento = null) {
  await estabilizar(page);

  const opciones = {
    path: path.join(destino, `${nombre}.png`),
    animations: 'disabled'
  };

  if (elemento) {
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

async function pestana(page, nombre) {
  await page.getByRole('button', {
    name: nombre,
    exact: true
  }).click();

  await estabilizar(page);
}

test('Monitorización grupal y gestión del alumnado', async ({ page }) => {
  test.setTimeout(180000);

  await mkdir(destino, { recursive: true });

  await page.goto('./');
  await estabilizar(page);

  await page.locator('#grupo-activo').selectOption('1');
  await page.locator('#modulo-activo').selectOption('1');

  await page.locator('nav.menu-principal')
    .getByRole('button', {
      name: 'Grupo',
      exact: true
    }).click();

  await estabilizar(page);

  await pestana(page, 'Monitorización');

  const dashboard = page.locator('section.dashboard');

  const cola = dashboard.locator('section.tarjeta-mando')
    .filter({
      has: page.getByRole('heading', {
        name: 'Cola de seguimiento',
        exact: true
      })
    });

  await test.step('CAP06A - Atención inicial', async () => {
    await cola.getByRole('button', {
      name: 'Atención',
      exact: true
    }).click();

    await expect(cola.getByRole('heading', {
      name: 'Indicadores en atención inicial'
    })).toBeVisible();

    await capturar(
      page,
      'CAP06A_atencion_inicial',
      cola
    );
  });

  await test.step('CAP06C - Revisión prioritaria', async () => {
    await cola.getByRole('button', {
      name: 'Prioridad',
      exact: true
    }).click();

    await expect(cola.getByRole('heading', {
      name: 'Indicadores que requieren revisión'
    })).toBeVisible();

    await capturar(
      page,
      'CAP06C_revision_prioritaria',
      cola
    );
  });

  await test.step('CAP06D - Sin observaciones', async () => {
    await cola.getByRole('button', {
      name: 'Sin observaciones',
      exact: true
    }).click();

    await expect(cola.getByRole('heading', {
      name: /Alumnado sin observaciones/
    })).toBeVisible();

    await capturar(
      page,
      'CAP06D_sin_observaciones',
      cola
    );
  });

  await test.step('CAP06E - Refuerzos pendientes', async () => {
    await cola.getByRole('button', {
      name: 'Refuerzos',
      exact: true
    }).click();

    await expect(cola.getByRole('heading', {
      name: /Refuerzos pendientes de revisión/
    })).toBeVisible();

    await capturar(
      page,
      'CAP06E_refuerzos_pendientes',
      cola
    );
  });

  await test.step('CAP07B - Perfiles de dificultad', async () => {
    await pestana(page, 'Perfiles y evaluación');

    const perfiles = page.locator('section.panel')
      .filter({
        has: page.getByRole('heading', {
          name: 'Perfiles de dificultad y valoración en bloque',
          exact: true
        })
      });

    await capturar(
      page,
      'CAP07B_perfiles_dificultad',
      perfiles
    );
  });

  await test.step('CAP06B - Valoración colectiva', async () => {
    const perfiles = page.locator('section.panel')
      .filter({
        has: page.getByRole('heading', {
          name: 'Perfiles de dificultad y valoración en bloque',
          exact: true
        })
      });

    const detalle = perfiles.locator('details')
      .filter({
        hasText: 'Alumnado y cobertura del perfil seleccionado'
      });

    if (await detalle.count()) {
      if (!(await detalle.evaluate(e => e.open))) {
        await detalle.locator('summary').click();
      }
    }

    const limpiar = perfiles.getByRole('button', {
      name: 'Limpiar selección',
      exact: true
    });

    if (await limpiar.isVisible() && await limpiar.isEnabled()) {
      await limpiar.click();
    }

    const alumno2 = perfiles.locator(
      'input[type="checkbox"][value="2"]'
    );

    const alumno3 = perfiles.locator(
      'input[type="checkbox"][value="3"]'
    );

    await alumno2.check();
    await alumno3.check();

    const indicador = page.locator('#bloque-indicador');

    const opciones = await indicador.locator('option')
      .evaluateAll(elementos =>
        elementos.map(e => ({
          value: e.value,
          label: e.textContent.trim()
        }))
      );

    const elegido = opciones.find(o =>
      o.label.includes('Identifica las tareas necesarias')
    ) || opciones.find(o => o.value !== '');

    expect(elegido).toBeTruthy();

    await indicador.selectOption(elegido.value);

    await page.locator('#bloque-nivel').selectOption('2');

    await page.locator('#bloque-observacion').fill(
      'Necesita apoyo para organizar las tareas antes de iniciar la actividad.'
    );

    await perfiles.getByRole('button', {
      name: 'Revisar valoración en bloque',
      exact: true
    }).click();

    const confirmacion = perfiles.locator(
      'section[aria-label="Confirmar valoración"]'
    );

    await expect(confirmacion).toBeVisible();

    await expect(confirmacion.getByRole('heading', {
      name: 'Confirmar 2 valoraciones',
      exact: true
    })).toBeVisible();

    await capturar(
      page,
      'CAP06B_valoracion_colectiva',
      confirmacion
    );

    // Se cancela la confirmación sin guardar.
    await confirmacion.getByRole('button', {
      name: 'Editar selección',
      exact: true
    }).click();
  });

  await test.step('CAP19 - Mapa del aula', async () => {
    await pestana(page, 'Aula y matrículas');

    const aula = page.locator('section.panel')
      .filter({
        has: page.getByRole('heading', {
          name: 'Mapa del aula',
          exact: true
        })
      });

    await capturar(
      page,
      'CAP19_mapa_aula',
      aula
    );
  });

  await test.step('CAP19A - Gestión de matrículas', async () => {
    const aula = page.locator('section.panel')
      .filter({
        has: page.getByRole('heading', {
          name: 'Mapa del aula',
          exact: true
        })
      });

    const ficha = aula.getByRole('button', {
      name: /Ver ficha de Estudiante 02/
    });

    await ficha.click();

    await expect(
      aula.locator('#nombre-visible-alumno')
    ).toBeVisible();

    await capturar(
      page,
      'CAP19A_gestion_matriculas',
      aula
    );

    // No se cambia el nombre ni la matrícula.
  });
});
