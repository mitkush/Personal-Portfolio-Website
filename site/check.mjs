import fs from "node:fs";
const paths = new Set(fs.globSync("**/*", { cwd: "dist" }));
const files = [...paths].filter((file) => file.endsWith(".html"));
const errors = [];
for (const file of files) {
  // This path comes from the build output inventory, never from an HTML link.
  const html = fs.readFileSync("dist/" + file, "utf8");
  for (const [, url] of html.matchAll(/(?:href|src)="(\/(?!\/)[^"#?]*)/g)) {
    const target = url.slice(1).replace(/\/$/, "");
    const index = target ? target + "/index.html" : "index.html";
    if ((!url.endsWith("/") && paths.has(target)) || paths.has(index)) continue;
    errors.push(`${file}: missing ${url}`);
  }
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  if (new Set(ids).size !== ids.length) errors.push(`${file}: duplicate IDs`);
  for (const [, hash] of html.matchAll(/href="#([^"]+)"/g))
    if (!ids.includes(hash)) errors.push(`${file}: missing anchor ${hash}`);
  if (
    !html.includes('<main id="main">') ||
    !html.includes('name="description"')
  )
    errors.push(`${file}: missing page metadata or landmark`);
}
if (!files.length) errors.push("No generated HTML pages. Run the build first.");
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `Checked ${files.length} HTML files: internal assets, links, anchors and page landmarks pass.`,
);
