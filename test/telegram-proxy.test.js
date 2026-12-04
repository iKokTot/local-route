const test = require('node:test');
const assert = require('node:assert/strict');
const net = require('node:net');
const { proxySettings, proxySecret, proxyLink, portAvailable, listenerReady, telegramConnectionWarning, telegramResponseReceived } = require('../src/core/telegram-proxy');

test('Telegram proxy validates ports and generates persistent-compatible MTProto links', () => {
  const secret = proxySecret();
  assert.match(secret, /^[a-f0-9]{32}$/);
  assert.equal(proxyLink(1443, secret), `tg://proxy?server=127.0.0.1&port=1443&secret=dd${secret}`);
  assert.throws(() => proxySettings({ port: 0 }));
  assert.throws(() => proxySettings({ port: 70000 }));
  assert.throws(() => proxyLink(1443, 'invalid'));
});

test('Telegram port checks distinguish a busy listener from an available port', async () => {
  const server = net.createServer((socket) => socket.end());
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  try {
    assert.equal(await portAvailable(port), false);
    assert.equal(await listenerReady(port), true);
  } finally { await new Promise((resolve) => server.close(resolve)); }
  assert.equal(await portAvailable(port), true);
  assert.equal(await listenerReady(port), false);
});

test('Telegram connection failures are translated without claiming a working remote connection', () => {
  for (const line of [
    'WARNING [127.0.0.1:42] CF WebSocket timed out (host=hidden tls=True); retry in 30s',
    'WARNING TCP fallback to 149.154.167.220:443 failed: TimeoutError(); retry in 30s',
    'INFO DC4 no fallback available',
    'INFO CF worker pool refill failed for DC4, retry in 30s',
    'WARNING CF WebSocket failed (host=hidden tls=True): ConnectionResetError()',
    'ERROR Failed to restart server: OSError()',
  ]) {
    assert.ok(telegramConnectionWarning(line));
    assert.doesNotMatch(telegramConnectionWarning(line), /149\.154|host=|127\.0/);
  }
  for (const line of [
    'INFO Listening on 127.0.0.1:1443',
    'INFO DC4 -> WS pool hit',
    'WARNING timeout during handshake', // Can be caused by our loopback readiness check.
    'WARNING bad handshake (wrong secret or proto)',
  ]) assert.equal(telegramConnectionWarning(line), '');
});

test('Telegram recovery evidence requires received packets, not warmup or an empty session', () => {
  assert.equal(telegramResponseReceived('INFO DC2 WS session closed (normal): ^47.0B (1 pkts) v106.0B (1 pkts) in 0.2s'),true);
  assert.equal(telegramResponseReceived('INFO DC2 WS session closed (normal): ^1.0KB (2 pkts) v12.0KB (42 pkts) in 0.2s'),true);
  assert.equal(telegramResponseReceived('INFO DC2 WS session closed (normal): ^47.0B (1 pkts) v0.0B (0 pkts) in 0.2s'),false);
  assert.equal(telegramResponseReceived('INFO DC4 -> WS pool hit'),false);
});
