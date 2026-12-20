import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {search, distanceKm} from '../public/radius.js'

// Only for the simple, unquoted fixtures shipped here.
function fixture(name) {
  const [header, ...lines] = readFileSync(new URL('../samples/' + name + '.csv', import.meta.url), 'utf8').trim().split(/\r?\n/)
  return lines.map(line => {
    const values = line.split(',')
    return Object.fromEntries(header.split(',').map((key,i) =>
      [key, ['latitude','longitude'].includes(key) ? Number(values[i]) : values[i]]))
  })
}
const rows = fixture('Directory')
const origins = fixture('SearchLocations')
const run = (...args) => search(rows, origins, ...args).rows.map(r => r.title)
test('normalized city and nearest first', () => assert.deepEqual(run(' BERLIN ',10), ['North Studio','River Workshop']))
test('postal code and category', () => assert.deepEqual(run('10115',50,'Studio'),['North Studio','Garden Studio']))
test('clear filters', () => assert.equal(run('',10).length,3))
test('unknown location', () => assert.deepEqual(run('unknown',50),[]))
test('invalid radius', () => assert.deepEqual(run('Berlin',0),[]))
test('ambiguous city', () => assert.equal(search(rows,[...origins,origins[0]],'Berlin',50).rows.length,0))
test('invalid coordinates', () => assert.throws(() => distanceKm(rows[0],{latitude:null,longitude:0}), RangeError))
test('inclusive boundary', () => assert.equal(run('Berlin',distanceKm(origins[0],rows[0])).length,1))
test('antimeridian', () => assert.ok(Math.abs(distanceKm({latitude:0,longitude:179},{latitude:0,longitude:-179})-222.39)<0.01))
test('leading zero', () => assert.equal(search(rows,[{...origins[0],postalCode:'01234'}],'01234',10).rows.length,2))
