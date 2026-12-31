/** Known answers for the collector's tools. Run: npm run test:math */
import assert from 'node:assert/strict'
import { density, fineness, hijriSpan, readNumeral, writeNumeral, SULTANS } from '../src/composables/useNumismath.js'
assert.deepEqual(hijriSpan(1).from, { y: 622, m: 7, d: 16 }); assert.deepEqual(hijriSpan(1255).from, { y: 1839, m: 3, d: 17 }); assert.deepEqual(hijriSpan(1293).from, { y: 1876, m: 1, d: 28 })
assert.ok(Math.abs(density(10, 9.05) - 10.526) < 0.001); assert.equal(density(5, 6), null); assert.ok(Math.abs(fineness(10.31, 'silver', 'copper') - 0.9) < 0.01); assert.equal(fineness(5, 'gold', 'copper'), null)
for (let n = 1; n < 1000; n++) { const w = writeNumeral(n); for (const k of ['roman', 'greek', 'arabic']) assert.ok(readNumeral(w[k]).some((x) => x.k === k && x.n === n), `${k} ${n} ${w[k]}`) }
assert.deepEqual(readNumeral('дукат'), []); for (let i = 1; i < SULTANS.length; i++) assert.ok(SULTANS[i - 1][1] <= SULTANS[i][1])
console.log('Math OK')
