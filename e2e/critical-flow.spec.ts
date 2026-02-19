import { test, expect } from '@playwright/test';

// ----- TEST 1: Login Flow -----

test.describe('Authentication', () => {
    // This test does NOT use the saved auth state — it tests the login form itself
    test.use({ storageState: { cookies: [], origins: [] } });

    test('successful login redirects to dashboard', async ({ page }) => {
        await page.goto('/login');

        await page.locator('#username').fill('Admin');
        await page.locator('#password').fill('1234');
        await page.getByRole('button', { name: /войти/i }).click();

        // Dashboard content proves login succeeded
        await expect(page.locator('text=Статистика заявок')).toBeVisible({ timeout: 15_000 });
    });

    test('invalid credentials show error message', async ({ page }) => {
        await page.goto('/login');

        await page.locator('#username').fill('Admin');
        await page.locator('#password').fill('wrong_password');
        await page.getByRole('button', { name: /войти/i }).click();

        await expect(page.locator('text=Неверный логин или пароль')).toBeVisible({ timeout: 5_000 });
        expect(page.url()).toContain('/login');
    });
});

// ----- TEST 2: Request Lifecycle -----

test.describe('Request Lifecycle', () => {

    test('can navigate to requests page', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('text=Статистика заявок')).toBeVisible({ timeout: 10_000 });
        await page.getByRole('link', { name: /заявки/i }).first().click();
        await expect(page.locator('text=Список заявок')).toBeVisible({ timeout: 10_000 });
    });

    test('can create a new request', async ({ page }) => {
        // 1. Navigate to requests page via sidebar
        await page.goto('/');
        await expect(page.locator('text=Статистика заявок')).toBeVisible({ timeout: 10_000 });
        await page.getByRole('link', { name: /заявки/i }).first().click();
        await expect(page.locator('text=Список заявок')).toBeVisible({ timeout: 10_000 });
        await page.waitForLoadState('networkidle');

        // 2. Click "+ Новая заявка"
        await page.getByRole('button', { name: /новая заявка/i }).click();
        await expect(page.locator('[name="request_theme"]')).toBeVisible({ timeout: 5_000 });

        // 3. Fill required fields
        const requestTheme = `E2E-Test-${Date.now()}`;
        await page.locator('[name="request_theme"]').fill(requestTheme);

        // Select first available option for each dropdown
        for (const fieldName of ['initiator_id', 'specialist_id', 'category_id', 'priority_id', 'status_id']) {
            const select = page.locator(`[name="${fieldName}"]`);
            if (await select.isVisible()) {
                const firstValue = await select.locator('option:not([disabled])').first().getAttribute('value');
                if (firstValue) await select.selectOption(firstValue);
            }
        }

        // Description
        await page.locator('[name="request_description"]').fill('E2E-тест Playwright');

        // 4. Save
        await page.getByRole('button', { name: /сохранить/i }).click();

        // 5. Verify: the success toast "Заявка успешно создана!" should appear
        await expect(page.locator('text=успешно создана')).toBeVisible({ timeout: 10_000 });

        // 6. Close the view modal via the X button (top-right corner)
        // The modal has an X close button with XMarkIcon SVG
        const closeXButton = page.locator('button:has(svg)').filter({ has: page.locator('[class*="w-6 h-6"]') });
        // Alternative: use the "Закрыть" button specifically within the modal footer
        const modalCloseButton = page.locator('button').filter({ hasText: 'Закрыть' }).last();

        await modalCloseButton.click();

        // 7. Verify the request appears in the table
        await page.waitForLoadState('networkidle');
        await expect(page.locator(`text=${requestTheme}`).first()).toBeVisible({ timeout: 10_000 });
    });
});
