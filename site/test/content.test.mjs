import assert from "node:assert/strict";
import { test } from "node:test";
import { loadContent } from "../content.mjs";
import seed from "../content.json" with { type: "json" };

test("a configured HTTPS snapshot drives the build", async (t) => {
  const endpoint = "https://cms.example.test/api/portfolio";
  process.env.PORTFOLIO_CONTENT_URL = endpoint;
  t.after(() => delete process.env.PORTFOLIO_CONTENT_URL);
  const snapshot = { ...seed, projects: [] };
  const fetchMock = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.href, endpoint);
    assert.equal(options.redirect, "error");
    return Response.json(snapshot);
  });

  assert.deepEqual(await loadContent(), snapshot);
  assert.equal(fetchMock.mock.callCount(), 1);
});

test("a configured source fails the build if its snapshot is unavailable or invalid", async (t) => {
  process.env.PORTFOLIO_CONTENT_URL = "https://cms.example.test/api/portfolio";
  t.after(() => delete process.env.PORTFOLIO_CONTENT_URL);
  const fetchMock = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));
  await assert.rejects(loadContent, /HTTP 503/);

  fetchMock.mock.mockImplementation(async () => Response.json({ projects: [] }));
  await assert.rejects(loadContent, /Invalid portfolio content/);
});
