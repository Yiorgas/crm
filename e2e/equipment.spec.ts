import { test, expect } from '@playwright/test';

test.describe('Equipment Lifecycle', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('/');
    });

    test('can create a new equipment asset', async ({ page }) => {
        // 1. Navigate to equipment page
        await page.getByRole('link', { name: /оборудование/i }).first().click();
        await expect(page).toHaveURL(/equipment/);
        await expect(page.locator('text=Оборудование и активы')).toBeVisible();
        await page.waitForLoadState('networkidle');

        // 2. Click "Новый актив"
        await page.getByRole('button', { name: /новый актив/i }).click();
        await expect(page.locator('[name="equipment_name"]')).toBeVisible();

        const assetName = `E2E-Asset-${Date.now()}`;
        const serialNumber = `SN-${Date.now()}`;

        // 3. Fill form
        await page.locator('[name="equipment_name"]').fill(assetName);

        // Select Type
        const typeSelect = page.locator('[name="type_id"]');
        const firstType = await typeSelect.locator('option:not([disabled])').first().getAttribute('value');
        if (firstType) await typeSelect.selectOption(firstType);

        await page.locator('[name="equipment_serial_number"]').fill(serialNumber);

        // Select Status: "В наличии" (In Stock) to avoid responsible person logic
        // We need to find the option that corresponds to "In Stock" or "В наличии"
        const statusSelect = page.locator('[name="status_id"]');
        // Let's iterate options to find "В наличии" or failover to first available
        const inStockOption = statusSelect.locator('option:has-text("В наличии")');
        if (await inStockOption.count() > 0) {
            const val = await inStockOption.getAttribute('value');
            if (val) await statusSelect.selectOption(val);
        } else {
            // Fallback to first available if "In Stock" not found by text (should be there)
            const firstStatus = await statusSelect.locator('option:not([disabled])').first().getAttribute('value');
            if (firstStatus) await statusSelect.selectOption(firstStatus);
        }

        // Select Location
        const locationSelect = page.locator('[name="location_id"]');
        const firstLocation = await locationSelect.locator('option:not([disabled])').first().getAttribute('value');
        if (firstLocation) await locationSelect.selectOption(firstLocation);

        // 4. Save
        await page.getByRole('button', { name: /сохранить/i }).click();

        // 5. Verify success
        await expect(page.locator('text=Актив успешно создан!')).toBeVisible();

        // 6. Verify modal closed
        await expect(page.locator('[name="equipment_name"]')).not.toBeVisible();

        // 7. Verify item in table
        await page.waitForLoadState('networkidle');
        await expect(page.locator(`text=${assetName}`).first()).toBeVisible();
    });
});
