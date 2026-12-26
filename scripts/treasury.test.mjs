// Run with node --test scripts/treasury.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {observations,onRequestGet} from '../functions/api/treasury.js';
const row=(day,value)=>`<entry><d:NEW_DATE m:type="Edm.DateTime">${day}T00:00:00</d:NEW_DATE><d:BC_10YEAR m:type="Edm.Double">${value}</d:BC_10YEAR></entry>`;
test('deduplicates and sorts Treasury observations, excluding blanks, invalid dates and other months',()=>{
  const sample=row('2025-02-05',4.4)+row('2025-02-28',4.39)+row('2025-02-05',4.4)
    +row('2025-02-30',4.1)+row('2025-02-06','')+row('2025-02-07','NaN')+row('2025-01-30',4);
  assert.deepEqual(observations(sample,'202502'),[{date:'2025-02-28',yieldPct:4.39},{date:'2025-02-05',yieldPct:4.4}]);
});
test('falls back across a year boundary and does not return invented rates on failure',async t=>{
  t.mock.timers.enable({apis:['Date'],now:Date.UTC(2025,0,3)});
  const mock=t.mock.method(globalThis,'fetch',async url=>new Response(url.endsWith('202501')?row('2025-01-02',4.57):row('2024-12-31',4.58)));
  assert.deepEqual(await (await onRequestGet()).json(),[{date:'2025-01-02',yieldPct:4.57},{date:'2024-12-31',yieldPct:4.58}]);
  mock.mock.mockImplementation(async()=>new Response('',{status:503}));
  assert.equal((await onRequestGet()).status,503);
});