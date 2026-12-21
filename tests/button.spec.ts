import { expect, test } from "@playwright/test";

for (const bundle of ["dist/sensible-ui.css", "dist/scoped/button.css"]) {
  for (const theme of ["light", "dark", "forced"]) {
    test(`${bundle}: independent toggle states in ${theme}`, async ({
      page,
    }) => {
      await page.emulateMedia({
        reducedMotion: "reduce",
        forcedColors: theme === "forced" ? "active" : "none",
      });
      for (const variant of ["outline", "ghost"]) {
        for (const surface of ["background", "muted"]) {
          await page.setContent(`<body class="sensible-ui ${theme}">
            <div style="padding: 1rem; background: var(--${surface})">
              ${["Notes", "Links", "Images", "Tags"]
                .map(
                  (label, i) =>
                    `<button type="button" data-variant="${variant}" aria-pressed="${i === 0}">${label}</button>`,
                )
                .join(" ")}
            </div>
          </body>`);
          await page.addStyleTag({ path: bundle });
          const buttons = page.getByRole("button");
          const pressed = buttons.first();
          const hovered = buttons.nth(1);
          const focused = buttons.nth(2);
          const fill = (i: number) =>
            buttons
              .nth(i)
              .evaluate((el) => getComputedStyle(el).backgroundColor);
          const marker = () =>
            pressed.evaluate(
              (el) => getComputedStyle(el, "::after").borderBottomWidth,
            );
          await page.keyboard.press("Tab");
          await expect(pressed).toBeFocused();
          await expect(pressed).toHaveCSS("outline-style", "solid");
          await pressed.hover();
          expect(await marker()).toBe("3px");
          await page.keyboard.press("Tab");
          await page.keyboard.press("Tab");
          await hovered.hover();
          await expect(focused).toBeFocused();
          await expect(focused).toHaveCSS("outline-style", "solid");
          if (theme === "forced") {
            await expect(hovered).toHaveCSS("outline-style", "dashed");
          } else {
            expect(await fill(1)).not.toBe(await fill(0));
            expect(await fill(1)).not.toBe(await fill(3));
          }
          await page.mouse.move(0, 0);
          expect(await fill(1)).toBe(await fill(3));
          await expect(hovered).toHaveCSS("outline-style", "none");
          expect(await marker()).toBe("3px");
          const box = await pressed.boundingBox();
          await pressed.evaluate((el) =>
            el.setAttribute("aria-pressed", "false"),
          );
          expect(await marker()).toBe("0px");
          expect(await pressed.boundingBox()).toEqual(box);
          await expect(pressed).toHaveAccessibleName("Notes");
        }
      }
    });
  }
}
