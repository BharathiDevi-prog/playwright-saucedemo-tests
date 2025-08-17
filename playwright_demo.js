// @ts-check
import { test, expect } from '@playwright/test';

const BASE_URL = "https://www.saucedemo.com/v1/";

async function login(page, username, password) {
  await page.goto(BASE_URL);
  await page.fill('#user-name', username);
  await page.fill('#password', password);
  await page.click('#login-button');
  await expect(page).toHaveURL(/inventory/);
}

test.describe('SauceDemo Test Cases', () => {

  test('TC-001 - Add three least expensive products, remove one, checkout', async ({ page }) => {
    await login(page, 'standard_user', 'secret_sauce');

    // Sort by Price (Low to High)
    await page.selectOption('.product_sort_container', 'lohi');

    // Pick first three products
    const products = await page.$$('.inventory_item');
    const selected = products.slice(0, 3);

    for (const item of selected) {
      await item.locator('button').click();
    }
    await expect(page.locator('.shopping_cart_badge')).toHaveText('3');

    // Go to cart
    await page.click('.shopping_cart_link');
    await expect(page.locator('.cart_item')).toHaveCount(3);

    // Remove 2nd least expensive
    await (await selected[1].locator('button')).click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('2');

    // Checkout
    await page.click('text=CHECKOUT');
    await page.fill('#first-name', 'John');
    await page.fill('#last-name', 'Doe');
    await page.fill('#postal-code', '12345');
    await page.click('input[type=submit]');

    // Verify overview
    await expect(page.locator('.cart_item')).toHaveCount(2);
    await expect(page.locator('.summary_info')).toContainText('Total');

    // Finish order
    await page.click('text=FINISH');
    await expect(page.locator('.complete-header')).toHaveText('THANK YOU FOR YOUR ORDER');
  });

  test('TC-002 - Verify 3rd highest-priced product consistency (standard_user)', async ({ page }) => {
    await login(page, 'standard_user', 'secret_sauce');

    await page.selectOption('.product_sort_container', 'hilo');
    const products = await page.$$('.inventory_item');
    const third = products[2]; // 3rd highest
    const name = await third.locator('.inventory_item_name').innerText();
    const price = await third.locator('.inventory_item_price').innerText();

    await third.locator('.inventory_item_name').click();
    await expect(page.locator('.inventory_details_name')).toHaveText(name);
    await expect(page.locator('.inventory_details_price')).toHaveText(price);
  });

  test('TC-003 - Verify 3rd highest-priced product consistency (problem_user)', async ({ page }) => {
    await login(page, 'problem_user', 'secret_sauce');

    await page.selectOption('.product_sort_container', 'hilo');
    const products = await page.$$('.inventory_item');
    const third = products[2]; // 3rd highest
    const name = await third.locator('.inventory_item_name').innerText();
    const price = await third.locator('.inventory_item_price').innerText();

    await third.locator('.inventory_item_name').click();
    await expect(page.locator('.inventory_details_name')).toHaveText(name);
    await expect(page.locator('.inventory_details_price')).toHaveText(price);
  });

});
