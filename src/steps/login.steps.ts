import { expect } from '@playwright/test';
import { Given, Then, When } from '../fixtures';
import { customer, unknownUser } from '../test-data';

Given('I am on the login page', async ({ loginPage }) => {
  await loginPage.goto();
});

When('I sign in as the demo customer', async ({ loginPage }) => {
  await loginPage.login(customer.email, customer.password);
});

When('I sign in with an unknown email', async ({ loginPage }) => {
  await loginPage.login(unknownUser.email, unknownUser.password);
});

Then('I land on {string}', async ({ loginPage, page }, title: string) => {
  await expect(page).toHaveURL(/\/account$/);
  await expect(loginPage.pageTitle).toHaveText(title);
});

Then("the user menu shows the customer's name", async ({ loginPage }) => {
  await expect(loginPage.userMenu).toHaveText(customer.fullName);
});

Then('I see the login error {string}', async ({ loginPage }, message: string) => {
  await expect(loginPage.error).toContainText(message);
});
