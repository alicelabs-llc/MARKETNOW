import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const noFetch = 'globalThis.fetch = async () => { throw new Error("Network is forbidden in this test"); };';
const script = noFetch + ' await import(' + JSON.stringify(new URL('../index.js', import.meta.url).href) + ');';
const transport = new StdioClientTransport({
  command: process.execPath,
  args: ['--input-type=module', '-e', script],
});
const client = new Client({ name: 'owasp-availability-check', version: '1.0.0' }, { capabilities: {} });
try {
  await client.connect(transport);
  const { tools } = await client.listTools();
  assert.ok(!tools.some(({ name }) => name === 'marketnow_get_owasp_compliance'));
  assert.ok(tools.some(({ name }) => name === 'marketnow_fingerprint_tool'));
  assert.ok(tools.some(({ name }) => name === 'marketnow_list_categories'));
  const discontinued = await client.callTool({ name: 'marketnow_get_owasp_compliance', arguments: {} });
  assert.equal(discontinued.isError, true);
  const payload = JSON.parse(discontinued.content[0].text);
  assert.equal(payload.success, false);
  assert.equal(payload.error, 'FEATURE_UNAVAILABLE');
  assert.doesNotMatch(payload.message, /Network is forbidden/);
  console.log('Discontinued OWASP lookup is not advertised and returns a structured, network-free error.');
} finally {
  await client.close();
}
