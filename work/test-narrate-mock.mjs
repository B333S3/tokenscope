// Transport test for src/narrate.js LLM path.
// Spins a local OpenAI-compatible stub, points narrate() at it, and checks
// the returned narrative is used and labelled llm:<model>. Also checks the
// no-key path falls back to template. This tests plumbing only — the stub's
// text is a canned sentence, not a real model output.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { narrate } from '../src/narrate.js';

const bundle = JSON.parse(
  readFileSync(new URL('./bundle-bonk-2026-12-08T14-09-29-061Z.json', import.meta.url), 'utf8'),
);
const { data, analysis } = bundle;

const server = createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    const parsed = JSON.parse(body);
    if (!parsed.messages?.[1]?.content.includes('MODERATE RISK')) {
      res.writeHead(400, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'findings payload missing verdict' }));
      return;
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        choices: [
          { message: { content: 'STUB NARRATIVE: BONK shows moderate risk per the supplied findings.' } },
        ],
      }),
    );
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const cfg = { llm: { apiKey: 'stub-key', baseUrl: `http://127.0.0.1:${port}/v1`, model: 'stub-model' } };
const viaLlm = await narrate(cfg, data, analysis);
console.log('llm path engine:', viaLlm.engine);
console.log('llm path text:', viaLlm.text);

const viaTemplate = await narrate({ llm: { apiKey: '', model: '' } }, data, analysis);
console.log('fallback engine:', viaTemplate.engine);
console.log('fallback text (first 300 chars):', viaTemplate.text.slice(0, 300));

const badCfg = { llm: { apiKey: 'x', baseUrl: 'http://127.0.0.1:1/v1', model: 'nope' } };
const viaBad = await narrate(badCfg, data, analysis);
console.log('dead-endpoint engine (must be template):', viaBad.engine);

server.close();
const ok =
  viaLlm.engine === 'llm:stub-model' &&
  viaLlm.text.startsWith('STUB NARRATIVE') &&
  viaTemplate.engine === 'template' &&
  viaBad.engine === 'template';
console.log(ok ? 'NARRATE TEST: PASS' : 'NARRATE TEST: FAIL');
process.exit(ok ? 0 : 1);
