import assert from 'node:assert/strict'
import test from 'node:test'
import { calculate, possibleTimes, type Birth } from '../src/engine'

const birth: Birth = {
  date: '1995-07-15', time: '10:30', gender: 'male', method: 'solar', rollover: '00',
  city: ['New York City', 'New York', 'US', 40.7143, -74.006, 'America/New_York', '纽约', ''],
}

test('summer time is removed exactly once before the longitude and solar correction', () => {
  const chart = calculate(birth)
  assert.equal(chart.local.offset, '-04:00')
  assert.equal(chart.utc.hour, 14)
  assert.equal(chart.solar.toString({ smallestUnit: 'minute' }), '1995-07-15T09:28')
  assert.deepEqual(chart.pillars.map(p => p.pair), ['乙亥', '癸未', '丁未', '乙巳'])
  assert.equal(chart.forward, false)
  assert.equal(chart.cycles[0].pair, '壬午')
  assert.equal(calculate({ ...birth, gender: 'female' }).cycles[0].pair, '甲申')
})

test('unavailable and repeated local times block ambiguous submissions', () => {
  const zone = birth.city[5]
  assert.deepEqual(possibleTimes('2024-03-10', '02:30', zone), [])
  assert.deepEqual(possibleTimes('2024-11-03', '01:30', zone).map(t => t.offset), ['-04:00', '-05:00'])
  const repeat = { ...birth, date: '2024-11-03', time: '01:30' }
  assert.throws(() => calculate(repeat), RangeError)
  assert.equal(calculate({ ...repeat, fold: 'earlier' }).utc.hour, 5)
  assert.equal(calculate({ ...repeat, fold: 'later' }).utc.hour, 6)
})

test('Li Chun occurs around 08:27 UTC on February 4, 2024 in every clock mode', () => {
  for (const method of ['solar', 'local', 'beijing'] as const) {
    const pair = (time: string) => calculate({ ...birth, date: '2024-02-04', time, method })
      .pillars.slice(0, 2).map(p => p.pair)
    assert.deepEqual(pair('03:25'), ['癸卯', '乙丑'])
    assert.deepEqual(pair('03:30'), ['甲辰', '丙寅'])
  }
})

test('late Zi keeps the same hour pillar but supports two day boundaries', () => {
  const late: Birth = { ...birth, date: '2000-01-07', time: '23:30', method: 'local' }
  const pairs = (info: Birth) => calculate(info).pillars.slice(2).map(p => p.pair)
  assert.deepEqual(pairs(late), ['甲子', '丙子'])
  assert.deepEqual(pairs({ ...late, rollover: '23' }), ['乙丑', '丙子'])
  assert.deepEqual(pairs({ ...late, date: '2000-01-08', time: '00:30' }), ['乙丑', '丙子'])
})

test('true solar correction can cross midnight without shifting solar terms', () => {
  const chart = calculate({ ...birth, time: '00:10' })
  assert.equal(chart.solar.day, 14)
  assert.equal(chart.beijing.day, 15)
  assert.equal(chart.pillars[2].pair, '丙午')
})

test('Samoa keeps the civil side of the date line on both sides of its 2011 switch', () => {
  const city: Birth['city'] = ['Apia', '', 'WS', -13.83, -171.77, 'Pacific/Apia', '', '']
  assert.deepEqual(possibleTimes('2011-12-30', '12:00', city[5]), [])
  for (const date of ['2011-12-29', '2011-12-31']) {
    const { solar } = calculate({ ...birth, city, date, time: '12:00' })
    assert.equal(solar.toPlainDate().toString(), date)
    assert.equal(solar.hour, 10)
  }
})

test('unknown birth time does not add an invented hour to the element counts', () => {
  const chart = calculate({ ...birth, time: '' })
  assert.equal(chart.pillars.length, 3)
  assert.equal(chart.counts.reduce((a, b) => a + b), 6)
})

test('historical offsets include fractional hours and southern hemisphere summer time', () => {
  const cases = [
    ['Asia/Kathmandu', '1985-01-15', '+05:30'], ['Asia/Kathmandu', '1995-01-15', '+05:45'],
    ['Europe/London', '1995-07-15', '+01:00'], ['Australia/Sydney', '1995-01-15', '+11:00'],
    ['Asia/Singapore', '1975-01-15', '+07:30'], ['Asia/Tokyo', '1995-07-15', '+09:00'],
    ['America/Los_Angeles', '1995-01-15', '-08:00'],
  ]
  for (const [zone, date, offset] of cases) assert.equal(possibleTimes(date, '12:00', zone)[0].offset, offset)
})
