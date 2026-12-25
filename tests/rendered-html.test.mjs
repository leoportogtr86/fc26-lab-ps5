import assert from "node:assert/strict";
import test from "node:test";

async function render(extraHeaders = {}) {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html", ...extraHeaders },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("renderiza navegação e biblioteca de comandos", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /<html[^>]*lang="pt-BR"/);
  assert.doesNotMatch(html, /name="codex-preview"/);
  assert.match(html, /FC26 Lab/);
  assert.match(html, /COMANDOS DE CAMPO/);
  assert.match(html, /aria-label="Filtros de comandos"/);
  assert.match(html, /Favoritos/);
});

test("renderiza todos os 48 comandos e opções de nível", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /<html[^>]*lang="pt-BR"/);
  assert.doesNotMatch(html, /name="codex-preview"/);
  assert.equal((html.match(/class="command-card"/g) || []).length, 48);
  assert.match(html, /<option>Base<\/option>/);
  assert.match(html, /<option>Avançado<\/option>/);
  assert.match(html, /Adicionar [^"]+ dos favoritos/);
});

