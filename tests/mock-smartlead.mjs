// Deliberately rejects every unrecognised URL; tests cannot hit the network.
import { appendFileSync } from 'node:fs';
globalThis.fetch = async (url, options = {}) => {
 const u = new URL(url);
 if (u.hostname !== 'server.smartlead.ai') throw new Error('Unexpected network destination');
 const body = options.body ? JSON.parse(options.body) : null;
 appendFileSync(process.env.MOCK_LOG, JSON.stringify({path: u.pathname, method: options.method || 'GET', body}) + '\n');
 if (u.pathname.endsWith('/campaigns/create')) return Response.json({id: 42});
 if (u.pathname.endsWith('/email-accounts') && !options.method) return Response.json([{id: 7, tags: [{name:'active'}], is_smtp_success: true, warmup_details:{is_warmup_blocked:false}}]);
 if (/\/campaigns\/42\/(sequences|email-accounts|leads|settings|schedule)$/.test(u.pathname)) {
  if (process.env.MOCK_FAIL_LEADS && u.pathname.endsWith('/leads')) return new Response('Rejected fixture', {status:400});
  return Response.json({ok:true});
 }
 throw new Error(`Unexpected API request: ${u.pathname}`);
};
