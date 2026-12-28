import {expect, test} from "@playwright/test";
import contact from "../src/content/contact.json" with {type: "json"};

for (const width of [320, 390]) {
  test(`the city, state and ZIP stay together at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 844});
    await page.goto("/contact/");
    await page.evaluate(() => document.fonts.ready);
    const email = page.getByRole("link", {name: contact.email, exact: true});
    await expect(email).toHaveAttribute("href", "mailto:" + contact.email);
    const city = page.getByText(contact.locality, {exact: true});
    const lines = await city.evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const cityLines = range.getClientRects().length;
      const cityTop = range.getBoundingClientRect().top;
      range.setStartAfter(el.closest("address").querySelector("br:last-of-type"));
      range.setEndBefore(el);
      return {cityLines, wraps: cityTop > range.getBoundingClientRect().top + 1};
    });
    expect(lines).toEqual({cityLines: 1, wraps: width === 320});
  });
}
