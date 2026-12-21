import { expect, test, type Page } from "@playwright/test";

async function current(page: Page, id: string) {
  await expect(page.locator('nav [aria-current="location"]')).toHaveAttribute(
    "href",
    `#${id}`,
  );
}

test("direct and repeated disclosure links reveal the destination, including on history traversal", async ({
  page,
}) => {
  await page.goto("/manual/#display-guidance");
  const panel = page.locator("#display-guidance");
  const summary = panel.locator(":scope > summary");
  await expect(summary).toBeFocused();
  await expect(panel).toHaveJSProperty("open", true);
  await current(page, "display-guidance");
  await summary.click();
  await current(page, "passage");
  const length = await page.evaluate(() => history.length);
  await page.locator('nav a[href="#display-guidance"]').click();
  await expect(summary).toBeFocused();
  await current(page, "display-guidance");
  expect(await page.evaluate(() => history.length)).toBe(length);
  await page.locator('nav a[href="#sharing"]').click();
  await current(page, "sharing");
  await page.goBack();
  await expect(summary).toBeFocused();
  await current(page, "display-guidance");
  await page.goForward();
  await expect(page.locator("#sharing")).toBeFocused();
  await current(page, "sharing");
});

test("nested fragments open both ancestors and clear the sticky summary", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 400 });
  await page.goto("/manual/#attribution");
  await expect(page.locator("main details[open]")).toHaveCount(2);
  await expect(page.locator("#attribution")).toBeFocused();
  await current(page, "display-guidance");
  const nav = await page.locator("nav").boundingBox();
  expect(nav.y).toBe(0);
  expect((await page.locator("#attribution").boundingBox()).y).toBeGreaterThan(
    nav.height,
  );
  await expect(page.locator("#attribution")).toBeInViewport();
});

test("scrolling updates only the rail, even on a short screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1100, height: 280 });
  await page.goto("/manual/#translations");
  const length = await page.evaluate(() => history.length);
  for (const id of ["sharing", "privacy", "first-passage"]) {
    await page.locator(`#${id}`).evaluate((node) => node.scrollIntoView());
    await current(page, id);
    await expect(page.locator("nav [aria-current]")).toBeInViewport({
      ratio: 1,
    });
    await expect(page.locator("#translations")).toBeFocused();
    await expect(page).toHaveURL(/#translations$/);
    expect(await page.evaluate(() => history.length)).toBe(length);
  }
});

test("expanding earlier content updates the reading position without a scroll event", async ({
  page,
}) => {
  await page.goto("/manual/#display-guidance");
  await current(page, "display-guidance");
  await page.evaluate(() => {
    document.documentElement.style.overflowAnchor = "none";
    document.querySelector("section details").setAttribute("open", "");
  });
  await current(page, "passage");
  await expect(page.locator("#display-guidance > summary")).toBeFocused();
});

test("Contents follows the layout, bounds its links and supports Tab, Escape and Enter", async ({
  page,
}) => {
  await page.goto("/manual/");
  const summary = page.locator("nav summary");
  const links = page.locator("nav a");
  await expect(summary).toBeHidden();
  await page.setViewportSize({ width: 360, height: 320 });
  await expect(summary).toBeVisible();
  await summary.focus();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("region", { name: "Bible SDK providers" }),
  ).toBeFocused();
  await summary.click();
  await page.keyboard.press("Tab");
  await expect(links.first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(summary).toBeFocused();
  await expect(links.first()).toBeHidden();
  await page.keyboard.press("Enter");
  await expect(page.locator("nav div")).toBeInViewport({ ratio: 1 });
  await links.last().focus();
  await expect(links.last()).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  await expect(page.locator("#sharing")).toBeFocused();
  await expect(links.last()).toBeHidden();
  await current(page, "sharing");
  expect((await page.locator("#sharing").boundingBox()).y).toBeGreaterThan(
    (await page.locator("nav").boundingBox()).height,
  );
  await summary.click();
  await expect(links.last()).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 1100, height: 320 });
  await expect(summary).toBeHidden();
  await expect(links.last()).toBeInViewport({ ratio: 1 });
});

test("each provider keeps its setup and version in view in a narrow manual", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/manual/#providers");
  const region = page.getByRole("region", { name: "Bible SDK providers" });
  await expect(region.getByRole("rowheader")).toHaveCount(5);
  const row = region.getByRole("row", { name: /YouVersion/ });
  await expect(row.locator('[data-slot="table-label"]:visible')).toHaveText([
    "Setup",
    "Default version ID",
  ]);
  await expect(row.getByRole("cell", { name: "3034" })).toBeVisible();
  expect(await region.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(
    0,
  );
  await current(page, "providers");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 375, height: 520 } });
  test("native Contents, links and nested disclosures still work", async ({
    page,
  }) => {
    await page.goto("/manual/");
    await page.locator("nav summary").click();
    await page.locator('nav a[href="#display-guidance"]').click();
    await expect(page).toHaveURL(/#display-guidance$/);
    const summary = page.locator("#display-guidance > summary");
    await expect(summary).toBeInViewport();
    await summary.click();
    await page.getByText("Copyright notices").click();
    await expect(page.locator("#attribution")).toBeInViewport();
  });
});
