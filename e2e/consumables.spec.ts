import { test, expect } from '@playwright/test';

test.describe('Consumables Lifecycle', () => {

    test.beforeEach(async ({ page }) => {
        // Ensure we are logged in (using auth.setup state)
        await page.goto('/');
    });

    test('can create a new consumable', async ({ page }) => {
        // 1. Navigate to consumables page
        await page.getByRole('link', { name: /расходники/i }).first().click();
        await expect(page).toHaveURL(/consumables/);
        await expect(page.locator('text=Расходные материалы')).toBeVisible();
        await page.waitForLoadState('networkidle');

        // 2. Click "Новый расходник"
        await page.getByRole('button', { name: /новый расходник/i }).click();
        await expect(page.locator('[name="consumable_name"]')).toBeVisible();

        const consumableName = `E2E-Consumable-${Date.now()}`;

        // 3. Fill form
        await page.locator('[name="consumable_name"]').fill(consumableName);

        // Select Type (first available)
        const typeSelect = page.locator('[name="type_id"]');
        const firstType = await typeSelect.locator('option:not([disabled])').first().getAttribute('value');
        if (firstType) await typeSelect.selectOption(firstType);

        // Select Location (first available)
        const locationSelect = page.locator('[name="location_id"]');
        const firstLocation = await locationSelect.locator('option:not([disabled])').first().getAttribute('value');
        if (firstLocation) await locationSelect.selectOption(firstLocation);

        // Quantity and Unit
        await page.locator('[name="consumable_quantity"]').fill('100');
        await page.locator('[name="consumable_unit"]').fill('шт.');
        await page.locator('[name="consumable_min_stock"]').fill('10');

        // 4. Save
        await page.getByRole('button', { name: /сохранить/i }).click();

        // 5. Verify success
        await expect(page.locator('text=Расходник успешно создан!')).toBeVisible();

        // 6. Verify modal closed
        await expect(page.locator('[name="consumable_name"]')).not.toBeVisible();

        // 7. Verify item in table
        await page.waitForLoadState('networkidle');
        // Use .first() to avoid strict mode violation if name appears in multiple places
        await expect(page.locator(`text=${consumableName}`).first()).toBeVisible();
    });
});
