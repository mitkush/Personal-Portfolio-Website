import Ajv from "ajv/dist/2020.js";
import schema from "../shared/content.schema.json" with { type: "json" };
import seed from "./content.json" with { type: "json" };

const validate = new Ajv({ allErrors: true }).compile(schema);
const maxSnapshotBytes = 16 * 1024 * 1024;
const reservedSlugs = new Set(["shriffle-erp", "index"]);

export function validateContent(data) {
  if (!validate(data)) {
    const errors = validate.errors.map(
      ({ instancePath, message }) => `${instancePath || "/"} ${message}`,
    );
    throw new Error("Invalid portfolio content: " + errors.slice(0, 12).join("; "));
  }

  const slugs = data.projects.map((project) => project.slug);
  if (new Set(slugs).size !== slugs.length || slugs.some((slug) => reservedSlugs.has(slug))) {
    throw new Error("Project slugs must be unique and cannot use reserved routes.");
  }
  return data;
}

async function downloadSnapshot(source) {
  const url = new URL(source);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    throw new Error("PORTFOLIO_CONTENT_URL must be an HTTPS endpoint without credentials, a query or a fragment.");
  }

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(90_000),
  });
  if (!response.ok || !response.body) {
    throw new Error(`The portfolio snapshot request failed with HTTP ${response.status}.`);
  }

  return readSnapshot(response.body);
}

async function readSnapshot(stream) {
  const chunks = [];
  let totalBytes = 0;
  for await (const chunk of stream) {
    totalBytes += chunk.byteLength;
    if (totalBytes > maxSnapshotBytes) {
      throw new Error("The portfolio snapshot exceeds 16 MiB.");
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export async function loadContent() {
  const fromStdin = process.env.PORTFOLIO_CONTENT_STDIN === "1";
  if (process.env.PORTFOLIO_CONTENT_FILE) {
    throw new Error("Use PORTFOLIO_CONTENT_STDIN=1 and redirect the snapshot to standard input.");
  }
  const url = process.env.PORTFOLIO_CONTENT_URL;
  if (fromStdin && url) {
    throw new Error("Set only one portfolio content source.");
  }
  if (url) return validateContent(await downloadSnapshot(url));
  if (fromStdin) return validateContent(await readSnapshot(process.stdin));
  return validateContent(seed);
}
