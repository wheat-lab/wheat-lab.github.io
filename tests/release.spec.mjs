import {expect, test} from "@playwright/test";
import {pages, siteURL} from "../src/pages.js";

// Check the release HTML in a browser before the workflow fingerprints it.
for (const [id, {path}] of Object.entries(pages)) {
  test(`${path} has public metadata and loads the shared header`, async ({page}) => {
    const response = await page.goto(path);
    expect(response.status()).toBe(200);
    await expect(page.locator("#root")).toHaveAttribute("data-page", id);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new URL(path, siteURL).href);
    await expect(page.locator('meta:is([name="robots" i], [name$="bot" i])[content*="noindex" i]')).toHaveCount(0);

    // The menu is enhanced only after React loads. Check the stylesheet and logo too.
    await expect(page.locator(".mast")).toHaveClass(/\bmenu-ready\b/);
    expect(await page.evaluate(() => [...document.styleSheets].some(sheet => sheet.href))).toBe(true);
    const logo = page.locator(".brand img");
    await expect(logo).toHaveAttribute("src", "/media/WHEAT-symbol.svg");
    expect(await logo.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
  });
}
