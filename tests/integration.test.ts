import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseArgs, readCsv, writeCsv } from '../skills/cold-email-starter-kit/scripts/_lib.ts';
const root = resolve(import.meta.dirname, '..');
const dir = mkdtempSync(join(tmpdir(), 'outbound-test-'));
const upload = 'skills/smartlead-campaign-upload-public/scripts/upload.ts';
const variants = join(dir, 'variants.yaml');
const leads = join(dir, 'leads.csv');
writeFileSync(variants, `name: Synthetic test only
schedule:
  timezone: Africa/Lagos
  days: [1, 2, 3, 4, 5]
  start_hour: "09:00"
  end_hour: "16:00"
  min_time_btw_emails: 10
  max_leads_per_day: 20
inbox_selection:
  tag: active
  count: 1
sequences:
  - step: 1
    delay_days: 0
    variants:
      - label: A
        subject: A test for {{company_name}}
        body: |
          Hi {{first_name}},
          Could a sample report help?
`);
writeCsv(leads, [{email:'alex@example.com', first_name:'Alex', last_name:'Sample', company_name:'Example, Inc'}]);
function run(file: string, args: string[] = [], extra: Record<string,string> = {}, mock = false) {
 return spawnSync(process.execPath, ['--import','tsx', ...(mock ? ['--import','./tests/mock-smartlead.mjs']:[]), file, ...args], {cwd:root, encoding:'utf8', env:{...process.env, SMARTLEAD_API_KEY:'', ...extra}, timeout:15000});
}
test('CLI accepts equals and spaced flags, repeated values, and embedded equals', () => {
 const p = parseArgs(['--name=ACME=Ltd','--title','CEO','--title=Founder','--dry-run']);
 assert.equal(p.flags.name,'ACME=Ltd'); assert.equal(p.flags.title,'CEO|Founder'); assert.equal(p.flags['dry-run'],true);
});
test('CSV round trip preserves quotes, commas and embedded newlines', () => {
 const f=join(dir,'quoted.csv'); const rows=[{email:'a@example.com',note:'Says "hello",\nnew line'}];
 writeCsv(f, rows); assert.deepEqual(readCsv(f),rows);
});
test('upload dry run accepts multiline YAML and needs no credentials', () => {
 const r=run(upload,[`--leads=${leads}`,`--variants=${variants}`,'--dry-run']);
 assert.equal(r.status,0,r.stderr); const summary=JSON.parse(r.stdout);
 assert.equal(summary.networkRequests,0); assert.equal(summary.leads,1); assert.equal(summary.status,'DRAFT');
});
test('mocked upload completes the entire DRAFT workflow and preserves copy', () => {
 const log=join(dir,'requests.jsonl'); const r=run(upload,[`--leads=${leads}`,`--variants=${variants}`],{SMARTLEAD_API_KEY:'synthetic-key',MOCK_LOG:log},true);
 assert.equal(r.status,0,r.stderr); assert.match(r.stdout,/created in DRAFT/);
 const requests=readFileSync(log,'utf8').trim().split('\n').map(line => JSON.parse(line));
 assert.equal(requests.length,7); assert.ok(requests.every(x=>!x.path.endsWith('/status')));
 assert.match(requests.find(x=>x.path.endsWith('/sequences')).body.sequences[0].seq_variants[0].email_body,/Hi .*\nCould/);
 assert.equal(requests.find(x=>x.path.endsWith('/leads')).body.lead_list[0].company_name,'Example, Inc');
});
test('rejected lead batch fails instead of reporting a successful campaign', () => {
 const r=run(upload,[`--leads=${leads}`,`--variants=${variants}`],{SMARTLEAD_API_KEY:'synthetic-key',MOCK_LOG:join(dir,'failed.jsonl'),MOCK_FAIL_LEADS:'1'},true);
 assert.equal(r.status,1); assert.match(r.stderr,/Partial upload/); assert.doesNotMatch(r.stdout,/created in DRAFT/);
});
test('missing lead columns fail before any API request', () => {
 const f=join(dir,'bad.csv');writeFileSync(f,'email\na@example.com\n');
 const r=run(upload,[`--leads=${f}`,`--variants=${variants}`,'--dry-run']);assert.equal(r.status,1);assert.match(r.stderr,/missing required columns/);
});
test('scorecard handles quoted titles and YAML ICP filters', () => {
 const f=join(dir,'score.csv'),p=join(dir,'profile.yaml');
 writeCsv(f,Array.from({length:100},(_,i)=>({email:`alex@company${i}.example`,first_name:'Alex',last_name:'Sample',job_title:'VP, Sales',company_industry:'Software',company_headcount:'50',email_status:'valid'})));
 writeFileSync(p,'job_titles: ["VP, Sales"]\nindustries_in: [Software]\nheadcount_min: 10\nheadcount_max: 100\n');
 const r=run('skills/list-quality-scorecard/scripts/score-list.ts',[`--list=${f}`,`--icp-file=${p}`]);assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/A\+ \(100\/100\)/);
});
test('install registers all 28 skills and can be repeated safely', () => {
 const dest=join(dir,'installed');
 for(let i=0;i<2;i++) {const r=spawnSync(process.execPath,['tools/install-skills.mjs',`--dest=${dest}`],{cwd:root,encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).installed,28);}
 assert.match(readFileSync(join(dest,'cold-email-kickoff','SKILL.md'),'utf8'),/name: cold-email-kickoff/);
});
test.after(()=>rmSync(dir,{recursive:true,force:true}));
