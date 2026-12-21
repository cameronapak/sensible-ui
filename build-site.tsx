import { mkdir } from "node:fs/promises";
import app from "./src/app.tsx";
import { agentDocuments } from "./src/agent-docs.ts";

const output = "./dist/static";
for (const route of ["/", "/scoped/", "/manual/"]) {
  const response = await app.request(route);
  if (!response.ok)
    throw new Error(`Failed to render ${route}: ${response.status}`);
  const html = await response.text();
  if (!html.startsWith("<!DOCTYPE html>")) {
    throw new Error(`${route} must render in standards mode`);
  }
  await mkdir(`${output}${route}`, { recursive: true });
  await Bun.write(`${output}${route}index.html`, html);
}

await Promise.all([
  ...Object.entries(agentDocuments).map(([url, path]) =>
    Bun.write(`${output}${url}`, Bun.file(path)),
  ),
  Bun.write(`${output}/index.css`, Bun.file("./dist/sensible-ui.css")),
  Bun.write(`${output}/code.css`, Bun.file("./src/css/code.css")),
  Bun.write(`${output}/code.js`, Bun.file("./dist/sensible-code.js")),
  Bun.write(
    `${output}/input-group.js`,
    Bun.file("./dist/sensible-input-group.js"),
  ),
  Bun.write(`${output}/tooltip.js`, Bun.file("./dist/sensible-tooltip.js")),
  Bun.write(`${output}/scoped.css`, Bun.file("./dist/scoped/sensible-ui.css")),
  Bun.write(
    `${output}/utilities.css`,
    Bun.file("./dist/sensible-ui.utilities.css"),
  ),
  Bun.write(`${output}/site.css`, Bun.file("./src/site.css")),
  Bun.write(`${output}/site.js`, Bun.file("./src/site.js")),
  Bun.write(`${output}/favicon.ico`, Bun.file("./src/favicon.ico")),
  Bun.write(`${output}/favicon.svg`, Bun.file("./src/favicon.svg")),
  Bun.write(`${output}/og-image.png`, Bun.file("./src/og-image.png")),
]);
