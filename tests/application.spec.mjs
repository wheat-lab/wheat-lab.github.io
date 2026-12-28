import {expect, test} from "@playwright/test";
import application from "../src/content/application.json" with {type: "json"};
import contact from "../src/content/contact.json" with {type: "json"};
import recruitment from "../src/content/join.json" with {type: "json"};

const questions = application.sections.flatMap(section => section.fields);
const fields = Object.fromEntries(questions.map(field => [field.id, field]));
const emailHeading = field => field.emailLabel || field.label;
const motivation = emailHeading(fields.interests);
const plannedStart = emailHeading(fields.start) + "\nFall 2027";
const reason = "I want to study how parents & children learn together.";
const review = page => page.getByRole("button", {name: "Review application"}).click();

async function fillApplication(page, interests = reason) {
  await page.goto("/join-us/");
  const apply = page.getByRole("link", {name: recruitment.undergraduate.linkLabel, exact: true});
  await expect(apply).toHaveAttribute("href", "/join-us/apply/");
  await apply.click();
  await page.locator("#name").fill("Alex Example");
  await page.locator("#email").fill("alex+lab@example.org");
  await page.locator("#school").fill("Example University");
  await page.locator("#year").selectOption(fields.year.options[0]);
  await page.locator("#major").fill("Psychology");
  await page.getByLabel(fields.interests.label).and(page.locator("#interests")).fill(interests);
  await page.locator("#other").fill("I volunteer at a reading program.");
  await page.locator("#goals").fill("Learn how to design a study.");
  await page.getByRole("radio", {name: fields.commitment.options[0], exact: true}).check();
  await page.locator("#start").fill("Fall 2027");
}

// Inspect the draft without opening a mail client or sending anything.
async function emailLink(page, name) {
  const link = page.getByRole("link", {name, exact: true});
  await expect(link).toBeVisible();
  const url = new URL(await link.getAttribute("href"));
  expect(url.protocol).toBe("mailto:");
  expect(url.pathname).toBe(contact.email);
  expect(url.searchParams.get("subject")).toBe(application.subject);
  return url.searchParams;
}

test("250 words are rejected and 249 words pass after editing", async ({page}) => {
  const words = Array(249).fill("child").join(" ");
  await fillApplication(page, words + " development");
  await review(page);
  await expect(page.locator("#interests")).toBeFocused();
  expect(await page.locator("#interests").evaluate(el => el.validity.customError)).toBe(true);
  await page.locator("#interests").fill(words);
  await review(page);
  await expect(page.locator(".draft-text")).toContainText(words);
});

test("a short application without research experience produces a complete draft", async ({page}) => {
  await fillApplication(page);
  await review(page);
  const requiredHeadings = questions.filter(field => !field.optional).map(emailHeading);
  await expect(page.locator(".draft-text dt")).toHaveText(requiredHeadings);
  const mail = await emailLink(page, "Open email draft");
  const body = mail.get("body").replaceAll("\r\n", "\n");
  expect(body).toContain(motivation + "\n" + reason);
  const headings = body.split("\n\n").map(entry => entry.split("\n")[0]);
  expect(headings).toEqual(requiredHeadings);
  expect(body).toContain(plannedStart);
});

test.describe("Phone navigation", () => {
  test.use({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true});

  test("Back preserves all answers and Forward uses the latest edits", async ({page}) => {
    await fillApplication(page);
    await page.locator("#experience").fill("A class project.");
    await page.locator("#skills").fill("Excel");
    const form = page.locator("form");
    const values = () => form.evaluate(el => Object.fromEntries(new FormData(el)));
    const original = await values();
    const url = page.url();
    await review(page);
    await expect(page.locator(".draft-text")).toBeVisible();
    expect(page.url()).toBe(url);
    expect(await page.evaluate(() => history.state)).toEqual({applicationReview: true});
    await page.goBack();
    await expect(form).toBeVisible();
    expect(await values()).toEqual(original);
    const edited = "I want to learn about caregiver well-being.";
    await page.locator("#interests").fill(edited);
    await page.goForward();
    await expect(page.locator(".draft-text")).toContainText(edited);
    await expect(page.locator(".draft-text")).not.toContainText(reason);
    expect((await emailLink(page, "Open email draft")).get("body")).toContain(edited);
  });
});

test("long replies copy as plain text and the new email has no truncated body", async ({page}) => {
  const longAnswer = Array(16).fill(reason).join(" ") + "\n\nSecond paragraph & final line.";
  await fillApplication(page, longAnswer);
  // Keep the test isolated from the user's clipboard.
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {
    value: {writeText: async text => {window.copied = text;}},
  }));
  await review(page);
  expect((await emailLink(page, "Open new email")).has("body")).toBe(false);
  const copy = page.getByRole("button", {name: "Copy application"});
  await copy.click();
  const copied = await page.evaluate(() => window.copied);
  expect(copied).toContain(motivation + "\n" + longAnswer);
  expect(copied).toContain(plannedStart);
  await page.evaluate(() => {navigator.clipboard.writeText = undefined;});
  await copy.click();
  await expect(page.getByLabel("Application in plain text")).toHaveValue(copied);
});

test.describe("Without JavaScript", () => {
  test.use({javaScriptEnabled: false});

  test("the static page lists all questions and email instructions", async ({page}) => {
    await page.goto("/join-us/apply/");
    await expect(page.locator("form")).toHaveCount(0);
    await expect(page.locator(".application")).toContainText(application.subject);
    await emailLink(page, contact.email);
    await expect(page.locator(".application li")).toContainText(questions.map(field => field.label));
  });
});
