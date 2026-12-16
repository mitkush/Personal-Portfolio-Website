import fs from 'node:fs/promises';
import Ajv from 'ajv/dist/2020.js';
const schema = JSON.parse(await fs.readFile(new URL('../shared/content.schema.json', import.meta.url), 'utf8'));
const validate = new Ajv({allErrors:true}).compile(schema);
export function validateContent(data) {
  if (!validate(data)) {
    const errors = validate.errors.map(({ instancePath, message }) => `${instancePath || "/"} ${message}`);
    throw new Error("Invalid portfolio content: " + errors.slice(0, 12).join("; "));
  }
  const slugs = data.projects.map(p => p.slug);
  if (new Set(slugs).size !== slugs.length || slugs.includes('shriffle-erp') || slugs.includes('index')) throw new Error('Project slugs must be unique and cannot use reserved routes.');
  return data;
}
export async function loadContent() {
  const input = process.env.PORTFOLIO_CONTENT_FILE;
  return validateContent(JSON.parse(await fs.readFile(input || new URL('./content.json', import.meta.url), 'utf8')));
}
