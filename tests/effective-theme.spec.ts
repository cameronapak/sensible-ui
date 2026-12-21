import { expect, test } from "@playwright/test";

for (const os of ["light", "dark"] as const) {
  test(`reader and portal honor manual selection on a ${os} OS`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: os });
    await page.goto(
      new URL("../examples/effective-theme.html", import.meta.url).href,
    );
    const toggle = page.getByRole("button", { name: "Dark mode" });
    const note = page.getByRole("button", { name: "Toggle note" });
    const outer = page.locator("main");
    const original = await outer.evaluate(
      (el) => getComputedStyle(el).backgroundColor,
    );

    async function checkTheme(theme: string) {
      await expect(page.locator("#note:popover-open")).toBeVisible();
      await expect(outer).toHaveCSS("background-color", original);
      await expect(outer).toHaveCSS("color-scheme", "light");
      for (const selector of ["verse-preview", "#note"]) {
        const surface = page.locator(selector);
        const content = surface.locator("div, small");
        await expect(content).toHaveCount(2);
        const colors = await surface.evaluate((el) => {
          // Convert computed OKLCH to sRGB before applying WCAG relative luminance.
          const ctx = document.createElement("canvas").getContext("2d")!;
          function luminance(color: string) {
            ctx.clearRect(0, 0, 1, 1);
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 1, 1);
            const pixel = ctx.getImageData(0, 0, 1, 1).data;
            if (pixel[3] !== 255) throw new Error(`Expected opaque ${color}`);
            const [r, g, b] = Array.from(pixel, (byte) => {
              const c = byte / 255;
              return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          }
          const background = luminance(getComputedStyle(el).backgroundColor);
          const labels = Array.from(
            (el.shadowRoot ?? el).querySelectorAll("div, small"),
            (node) => {
              const style = getComputedStyle(node);
              const text = luminance(style.color);
              const ratio =
                (Math.max(background, text) + 0.05) /
                (Math.min(background, text) + 0.05);
              return {
                name: node.textContent,
                scheme: style.colorScheme,
                ratio,
              };
            },
          );
          return { background, labels };
        });
        expect(colors.background < 0.5, selector).toBe(theme === "dark");
        for (const label of colors.labels) {
          expect(label.scheme, label.name).toBe(theme);
          expect(label.ratio, label.name).toBeGreaterThanOrEqual(4.5);
        }
      }
    }

    if (os === "dark") await toggle.click();
    await note.click();
    await checkTheme(os);
    await toggle.click();
    const manual = os === "dark" ? "light" : "dark";
    await checkTheme(manual);
    await note.click();
    await expect(page.locator("#note")).toBeHidden();
    await note.click();
    await checkTheme(manual);
  });
}
