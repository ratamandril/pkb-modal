import { expect, test } from '@playwright/test';

const dialog = (page: import('@playwright/test').Page) =>
  page.getByRole('dialog', { name: 'Nueva actividad' });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(dialog(page)).toBeVisible();
});

test('validates required input and returns normalized form data', async ({ page }) => {
  const modal = dialog(page);

  await modal.getByRole('button', { name: 'Confirmar' }).click();
  await expect(modal.getByRole('alert')).toHaveText('Escribe un nombre para la actividad.');
  await expect(modal.getByLabel('Nombre de la actividad')).toHaveAttribute('aria-invalid', 'true');

  await modal.getByLabel('Nombre de la actividad').fill('  Noche de karaoke  ');
  await expect(modal.getByRole('alert')).toHaveCount(0);
  await modal.getByRole('combobox').click();
  await page.getByRole('option', { name: 'Actividad gastronómica' }).click();
  await modal.getByLabel('Notas').fill('  Prueba automatizada  ');
  await modal.getByRole('checkbox', { name: 'Actividad pública' }).click();
  await modal.getByRole('button', { name: 'Confirmar' }).click();

  await expect(dialog(page)).toBeHidden();
  await expect(page.locator('.result-code')).toContainText('"name": "Noche de karaoke"');
  await expect(page.locator('.result-code')).toContainText('"category": "food"');
  await expect(page.locator('.result-code')).toContainText('"isPublic": false');
  await expect(page.locator('.result-code')).toContainText('"notes": "Prueba automatizada"');
});

test('opens Select and Popover inside the modal portal container', async ({ page }) => {
  const modal = dialog(page);
  const portalContainer = modal.locator('.radix-portal-container');

  await modal.getByRole('button', { name: 'Acerca de este formulario' }).click();
  await expect(portalContainer.getByText('Modal de demostración')).toBeVisible();
  await expect(portalContainer.locator('[data-radix-popper-content-wrapper]')).toBeVisible();

  await modal.getByRole('button', { name: 'Acerca de este formulario' }).click();
  await modal.getByRole('combobox').click();
  await expect(portalContainer.getByRole('option', { name: 'Actividad gastronómica' })).toBeVisible();
  await portalContainer.getByRole('option', { name: 'Actividad gastronómica' }).click();
  await expect(modal.getByRole('combobox')).toContainText('Actividad gastronómica');
});

test('cancels, closes with Escape and can reopen without stale state', async ({ page }) => {
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(page.locator('.closed-state')).toContainText('El modal se canceló o se cerró.');

  await page.getByRole('button', { name: 'Abrir modal' }).click();
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();

  await page.getByRole('button', { name: 'Volver a abrir' }).click();
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page).getByLabel('Nombre de la actividad')).toHaveValue('');
});

test('captures the modal in dark and light themes', async ({ page }) => {
  const modal = dialog(page);

  await expect(modal).toHaveScreenshot('activity-modal-dark.png');

  await page.getByRole('button', { name: 'Tema claro' }).click();
  await expect(modal).toHaveScreenshot('activity-modal-light.png');
});

test('captures Radix portal states', async ({ page }) => {
  const modal = dialog(page);

  await modal.getByRole('button', { name: 'Acerca de este formulario' }).click();
  await expect(modal).toHaveScreenshot('activity-modal-popover.png');

  await modal.getByRole('button', { name: 'Acerca de este formulario' }).click();
  await modal.getByRole('combobox').click();
  await expect(modal).toHaveScreenshot('activity-modal-select.png');
});
