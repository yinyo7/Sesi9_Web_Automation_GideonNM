const { Builder, By, until } = require('selenium-webdriver');
const firefox = require('selenium-webdriver/firefox');
const assert = require('assert');

describe('SauceDemo Inventory Tests', function () {
  this.timeout(30000);

  let driver;

  before(async function () {
    driver = await new Builder()
      .forBrowser('firefox')
      .setFirefoxOptions(new firefox.Options())
      .build();
  });

  // Navigate to site before each test
  beforeEach(async function () {
    await driver.get('https://www.saucedemo.com/');
  });

/*   after(async function () {
    await driver.quit();
  }); */

  it('Verify users login successfully with valid credentials', async function () {
    await driver.wait(until.elementLocated(By.id('user-name')), 5000);

    await driver.findElement(By.id('user-name')).sendKeys('standard_user');
    await driver.findElement(By.id('password')).sendKeys('secret_sauce');
    await driver.findElement(By.id('login-button')).click();

    await driver.wait(until.urlContains('inventory.html'), 5000);

    // Assertions
    const currentUrl = await driver.getCurrentUrl();
    assert.strictEqual(currentUrl, 'https://www.saucedemo.com/inventory.html');

    const titleText = await driver.findElement(By.className('title')).getText();
    assert.strictEqual(titleText, 'Products');
  });

  it('Verify products are sorted alphabetically (A to Z)', async function () {
    // 1. Log in (Required to reach the inventory page)
    await driver.findElement(By.id('user-name')).sendKeys('standard_user');
    await driver.findElement(By.id('password')).sendKeys('secret_sauce');
    await driver.findElement(By.id('login-button')).click();

    // 2. Locate the Sort Dropdown and select 'az'
    const sortDropdown = await driver.findElement(By.className('product_sort_container'));
    await sortDropdown.click(); // Open dropdown
    await sortDropdown.findElement(By.css('option[value="az"]')).click();

    // 3. Collect all product names from the UI
    const nameElements = await driver.findElements(By.className('inventory_item_name'));
    
    // Extract text from each element
    let uiNames = [];
    for (let element of nameElements) {
        uiNames.push(await element.getText());
    }

    // 4. Create an expected sorted list using JavaScript
    const expectedSortedNames = [...uiNames].sort();

    // 5. Compare the UI order against the expected Alphabetical order
    assert.deepStrictEqual(
        uiNames, 
        expectedSortedNames, 
        'The products are not correctly sorted A to Z'
    );
  });

});