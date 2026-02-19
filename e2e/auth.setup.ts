import { test as setup, expect } from '@playwright/test';
import path from 'path';

const authFile = path.join(__dirname, '.auth', 'user.json');

setup('authenticate as Admin', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');

    // Fill login form
    await page.locator('#username').fill('Admin');
    await page.locator('#password').fill('1234');

    // Submit
    await page.getByRole('button', { name: /войти/i }).click();

    // Wait for dashboard content to appear (proves login succeeded)
    await expect(page.locator('text=Статистика заявок')).toBeVisible({ timeout: 15_000 });

    // Save signed-in state (cookies + localStorage)
    await page.context().storageState({ path: authFile });
});
