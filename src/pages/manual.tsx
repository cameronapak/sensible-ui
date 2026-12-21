import { html } from "hono/html";

const columns = ["Setup", "Default version ID"];
const providers = [
  ["AO Lab", "No API key. Default provider.", "BSB"],
  ["fetch.bible", "No API key. Declare your usage.", "eng_bsb"],
  ["bible-api.com", "No API key. Supports self-hosting.", "web"],
  ["YouVersion", "Requires a public app key.", "3034"],
  [
    "API.Bible",
    "Use a private key on the server.",
    "Choose an available edition.",
  ],
];

const groups = [
  {
    title: "Getting started",
    topics: [
      [
        "first-passage",
        "Your first passage",
        "Start with a short passage you know well. Read it in the preview before adding a search box or a translation picker.",
        "Try Psalm 23:1–3. Check that the reference, translation and verse numbers agree with the text.",
      ],
      [
        "translations",
        "Choose a translation",
        "Offer translations in the reader’s language. Show the full name alongside the abbreviation so readers can tell similar editions apart.",
        "Keep the same passage selected when the reader changes translations. If a verse is missing, explain why the selection changed.",
      ],
      [
        "providers",
        "Compare providers",
        "Check which translations each provider offers in the countries you serve. Availability can differ between a website and a downloadable app.",
        "Try the same passage with each provider. Compare paragraph breaks, footnotes and the copyright notice that comes with the text.",
      ],
    ],
  },
  {
    title: "Publishing",
    topics: [
      [
        "permissions",
        "Check permissions",
        "Confirm that your agreement covers the way you plan to share the text. A license to show a passage online may exclude printed handouts.",
        "Record who granted permission, the editions covered and the date you need to renew.",
      ],
      [
        "privacy",
        "Reader privacy",
        "A passage request can reveal a personal concern. Keep references and search terms out of analytics, error reports and notification previews.",
        "Tell readers when a provider receives their requests. Let them clear recent passages without deleting their preferences.",
      ],
      [
        "offline",
        "Offline reading",
        "Check download rights before saving a chapter on a device. Keep the notice and the edition identifier with the text.",
        "Test in airplane mode. Show what is available locally and offer a retry when the device reconnects.",
      ],
    ],
  },
  {
    title: "Reference",
    topics: [
      [
        "passage",
        "Passage data",
        "Keep the provider’s reference, text and license information together. Treat the formatted reference as a label for readers.",
        "Use the stable book and chapter identifiers to look up the next passage. Display names vary by language.",
      ],
      [
        "display-guidance",
        "Display guidance",
        "Preserve paragraph breaks, poetry and the direction of the original text. Keep the translation name close to the passage.",
        "Check a long chapter at twice the default text size. The notice should still be readable without horizontal scrolling.",
      ],
      [
        "references",
        "Bible references",
        "Accept both a single verse and a range. Show the resolved reference before readers share it.",
        "For a range that crosses a chapter boundary, include both chapter numbers. For example, John 3:36–4:2.",
      ],
      [
        "footnotes",
        "Footnotes",
        "Give each note a link back to its marker. Include the verse number in the return link so readers know where it leads.",
        "Check that markers stay beside the words they explain when a line wraps.",
      ],
      [
        "sharing",
        "Share a passage",
        "Use a permanent link that identifies the passage and translation. Leave private annotations out of the shared address.",
        "Open the link in a fresh browser. A reader without an account should see the reference even if the edition is unavailable.",
      ],
    ],
  },
];

export function Manual() {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Scripture reader manual | Sensible UI</title>
        <link rel="stylesheet" href="../index.css" />
        {html`<style>
          html {
            scroll-behavior: auto;
          }
          body {
            max-width: 68rem;
            margin: auto;
            padding: 1rem;
          }
          header {
            padding-bottom: 1rem;
          }
          header p {
            color: var(--muted-foreground);
          }
          header h1 {
            margin-block: 0 0.5rem;
          }
          body > a {
            display: inline-block;
            margin-bottom: 1rem;
          }
          nav {
            position: sticky;
            top: 0;
            z-index: 1;
          }
          nav div {
            max-height: calc(100dvh - 5rem);
            overflow: auto;
            overscroll-behavior: contain;
          }
          nav.stacked div {
            position: absolute;
            inset: 100% 0 auto;
            max-height: min(55dvh, 24rem, 100dvh - 7rem);
            border: 1px solid var(--sidebar-border);
            border-radius: var(--radius);
            background: var(--sidebar);
          }
          nav details::details-content {
            overflow: visible;
            transition: none;
          }
          main [id] {
            scroll-margin-top: var(--offset, 1rem);
          }
          main > * + section {
            border-top: 1px solid var(--border);
            padding-top: 2rem;
          }
          section {
            padding-bottom: 1rem;
          }
          section:last-child {
            min-height: 100dvh;
          }
          main > details {
            margin-bottom: 2rem;
          }
          @media (scripting: none) {
            nav {
              position: static;
            }
            nav div {
              max-height: none;
            }
          }
        </style>`}
      </head>
      <body>
        <a href="../">← Sensible UI</a>
        <sensible-sidebar-layout>
          <nav aria-label="Contents">
            <sensible-sidebar>
              <details>
                <summary>Contents</summary>
                <div>
                  {groups.map((group) => (
                    <>
                      <h2>{group.title}</h2>
                      <ul>
                        {group.topics.map(([id, title]) => (
                          <li>
                            <a href={`#${id}`}>{title}</a>
                          </li>
                        ))}
                      </ul>
                    </>
                  ))}
                </div>
              </details>
            </sensible-sidebar>
          </nav>
          <main>
            <header>
              <h1>Scripture reader manual</h1>
              <p>
                Build a reading experience, from the first verse to a shared
                passage.
              </p>
            </header>
            {groups.flatMap((group) =>
              group.topics.map(([id, title, intro, example]) => {
                if (id === "display-guidance")
                  return (
                    <details id={id}>
                      <summary>{title}</summary>
                      <p>{intro}</p>
                      <div>
                        <details>
                          <summary>Copyright notices</summary>
                          <p id="attribution" tabindex={-1}>
                            Use the exact credit supplied by the publisher.{" "}
                            {example}
                          </p>
                        </details>
                      </div>
                    </details>
                  );
                return (
                  <section>
                    <h2 id={id} tabindex={-1}>
                      {title}
                    </h2>
                    <p>{intro}</p>
                    {id === "providers" && (
                      <div
                        data-slot="table-container"
                        role="region"
                        aria-labelledby="provider-caption"
                        tabindex={0}
                      >
                        <table data-variant="records" role="table">
                          <caption id="provider-caption">
                            Bible SDK providers
                          </caption>
                          <thead role="rowgroup">
                            <tr role="row">
                              {["Provider", ...columns].map((label) => (
                                <th role="columnheader" scope="col">
                                  {label}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody role="rowgroup">
                            {providers.map(([name, ...cells]) => (
                              <tr role="row">
                                <th role="rowheader" scope="row">
                                  {name}
                                </th>
                                {cells.map((value, index) => (
                                  <td role="cell">
                                    <span
                                      data-slot="table-label"
                                      aria-hidden="true"
                                    >
                                      {columns[index]}
                                    </span>
                                    {value}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    <p>{example}</p>
                    {id === "permissions" && (
                      <p>
                        See <a href="#display-guidance">Display guidance</a> for{" "}
                        <a href="#attribution">attribution examples</a>.
                      </p>
                    )}
                    {id === "passage" && (
                      <details>
                        <summary>Example record</summary>
                        <pre>
                          <code>{`Book: Psalms\nChapter: 23\nFirst verse: 1\nLast verse: 3\nLanguage: English`}</code>
                        </pre>
                      </details>
                    )}
                  </section>
                );
              }),
            )}
          </main>
        </sensible-sidebar-layout>
        {html`<script type="module">
          const nav = document.querySelector("nav");
          const contents = nav.querySelector("details");
          const summary = contents.querySelector("summary");
          const rail = contents.querySelector("div");
          const main = document.querySelector("main");
          const entries = Array.from(rail.querySelectorAll("a"), (link) => ({
            link,
            target: document.getElementById(link.hash.slice(1)),
          }));
          let stacked, current, offset;

          function revealCurrent() {
            if (!contents.open) return;
            const row = current.link.getBoundingClientRect();
            const box = rail.getBoundingClientRect();
            if (row.top < box.top || row.bottom > box.bottom) {
              rail.scrollTop +=
                row.top - box.top - (box.height - row.height) / 2;
            }
          }

          function track() {
            const active =
              entries.findLast(({ target }) => {
                const { top, bottom } = target.getBoundingClientRect();
                return (
                  top <= offset + 1 &&
                  (!target.matches("details") ||
                    (target.open && bottom > offset))
                );
              }) ?? entries[0];
            if (current === active) return;
            current?.link.removeAttribute("aria-current");
            current = active;
            current.link.setAttribute("aria-current", "location");
            revealCurrent();
          }

          function layout() {
            const narrow = nav.offsetLeft === main.offsetLeft;
            if (stacked !== narrow) {
              stacked = narrow;
              nav.classList.toggle("stacked", stacked);
              summary.hidden = !stacked;
              contents.open = !stacked;
            }
            offset = (stacked ? nav.offsetHeight : 0) + 16;
            main.style.setProperty("--offset", offset + "px");
            track();
            revealCurrent();
          }

          function followHash() {
            const target = document.getElementById(location.hash.slice(1));
            if (!target) return;
            for (
              let panel = target.closest("details");
              panel;
              panel = panel.parentElement.closest("details")
            ) {
              panel.open = true;
            }
            target.scrollIntoView();
            const destination =
              target.querySelector(":scope > summary") ?? target;
            destination.focus({ preventScroll: true });
            track();
          }

          contents.addEventListener("toggle", revealCurrent);
          contents.addEventListener("keydown", (event) => {
            if (stacked && event.key === "Escape") {
              contents.open = false;
              summary.focus({ preventScroll: true });
            }
          });
          contents.addEventListener("focusout", (event) => {
            if (
              stacked &&
              event.relatedTarget &&
              !contents.contains(event.relatedTarget)
            )
              contents.open = false;
          });
          document.addEventListener("click", (event) => {
            const link = event.target.closest('a[href^="#"]');
            if (
              event.ctrlKey ||
              event.metaKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            if (stacked && (link || !nav.contains(event.target)))
              contents.open = false;
            if (link && link.hash === location.hash)
              requestAnimationFrame(followHash);
          });
          layout();
          // Let the browser finish its initial fragment jump before focusing the summary.
          window.addEventListener("load", () =>
            requestAnimationFrame(followHash),
          );
          window.addEventListener("hashchange", followHash);
          window.addEventListener("scroll", track);
          window.addEventListener("resize", layout);
          new ResizeObserver(track).observe(main);
        </script>`}
      </body>
    </html>
  );
}
