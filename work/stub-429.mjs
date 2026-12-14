// Stub CoinGecko server that answers 429 to everything (rate-limit sim).
import { createServer } from 'node:http';
const server = createServer((req, res) => {
  res.writeHead(429, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: { message: 'rate limit exceeded (stub)' } }));
});
server.listen(0, '127.0.0.1', () => console.log(server.address().port));
