import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const destino = path.resolve(
  '../docs/validacion/evidencias/implementacion'
);

const vistas = [
  ['Catálogo', 'CAP01_catalogo'],
  ['Alumno', 'CAP03_seguimiento_individual'],
  ['Grupo', 'CAP06_seguimiento_grupal'],
  ['Curso · Evolución', 'CAP07_evolucion_curso'],
  ['Dificultades', 'CAP08_dificultades_compartidas'],
  ['Módulos', 'CAP17_modulos_curriculares']
];

test('Capturas de las vistas principales', async ({ page }) => {
  await mkdir(destino, { recursive: true });

  await page.goto('./');

  const menu = page.locator('nav.menu-principal');

  await expect(menu).toBeVisible();

  const grupo = page.locator('#grupo-activo');
  const modulo = page.locator('#modulo-activo');

  await expect(grupo).toBeEnabled();
  await grupo.selectOption('1');

  await expect(modulo).toBeEnabled();
  await modulo.selectOption('1');

  await page.waitForLoadState('networkidle');

  for (const [nombre, archivo] of vistas) {
    await test.step(nombre, async () => {
      const boton = menu.getByRole('button', {
        name: nombre,
        exact: true
      });

      await boton.click();

      await expect(boton).toHaveAttribute(
        'aria-current', 'page'
      );

      await page.waitForLoadState('networkidle');
      await page.evaluate(() => document.fonts.ready);

      await page.waitForTimeout(1000);

      await page.screenshot({
        path: path.join(destino, `${archivo}.png`),
        fullPage: true,
        animations: 'disabled'
      });

      console.log(`Captura generada: ${archivo}.png`);
    });
  }
});
