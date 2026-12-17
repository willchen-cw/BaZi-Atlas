import { Temporal } from '@js-temporal/polyfill'
import { LunarUtil, Solar } from 'lunar-javascript'

export type City = [name: string, region: string, country: string, latitude: number,
  longitude: number, zone: string, chinese: string, native: string]
export type Method = 'solar' | 'local' | 'beijing'
export interface Birth {
  date: string
  time: string
  city: City
  gender: 'male' | 'female'
  method: Method
  rollover: '23' | '00'
  fold?: 'earlier' | 'later'
}

export function possibleTimes(date: string, time: string, zone: string) {
  const wall = Temporal.PlainDateTime.from(`${date}T${time || '12:00'}`)
  const first = wall.toZonedDateTime(zone, { disambiguation: 'earlier' })
  if (!wall.equals(first.toPlainDateTime())) return []
  const last = wall.toZonedDateTime(zone, { disambiguation: 'later' })
  return first.equals(last) ? [first] : [first, last]
}

// NOAA's equation of time (minutes). East longitudes are positive.
function equationOfTime(ms: number) {
  const rad = Math.PI / 180
  const t = (ms / 86400000 - 10957.5) / 36525
  const omega = (125.04 - 1934.136 * t) * rad
  const tilt = 23 + (26 + (21.448 - t * (46.815 + t * (.00059 - t * .001813))) / 60) / 60
  const y = Math.tan((tilt + .00256 * Math.cos(omega)) * rad / 2) ** 2
  const e = .016708634 - t * (.000042037 + .0000001267 * t)
  const l = (280.46646 + t * (36000.76983 + .0003032 * t)) * rad
  const m = (357.52911 + t * (35999.05029 - .0001537 * t)) * rad
  return 4 / rad * (y * Math.sin(2*l) - 2*e*Math.sin(m)
    + 4*e*y*Math.sin(m)*Math.cos(2*l) - .5*y*y*Math.sin(4*l) - 1.25*e*e*Math.sin(2*m))
}

function calendar(dt: Temporal.PlainDateTime) {
  return Solar.fromYmdHms(dt.year, dt.month, dt.day, dt.hour, dt.minute, dt.second).getLunar()
}

export const elements = [...'木火土金水']
export const stems = '甲乙丙丁戊己庚辛壬癸'
export const branches = '子丑寅卯辰巳午未申酉戌亥'
export const element = (char: string) => LunarUtil.WU_XING_GAN[char] || LunarUtil.WU_XING_ZHI[char]
export const isYang = (char: string) => (stems + branches).indexOf(char) % 2 === 0
export const god = (master: string, stem: string) => LunarUtil.SHI_SHEN[master + stem]

export function calculate(input: Birth) {
  const { date, time, city, method, gender, rollover, fold } = input
  const times = possibleTimes(date, time, city[5])
  if (!times.length || (times.length > 1 && !fold)) throw new RangeError('Choose a unique birth instant')
  const local = times[fold === 'later' && times.length > 1 ? 1 : 0]
  const utc = local.withTimeZone('UTC').toPlainDateTime()
  const beijing = utc.add({ hours: 8 })
  const equation = equationOfTime(local.epochMilliseconds)
  // Keep solar dates on the civil side of the date line (e.g. Apia after 2011).
  const dateShift = Math.round((local.offsetNanoseconds / 6e10 - city[4] * 4) / 1440)
  const solar = utc.add({ days: dateShift }).add({ seconds: Math.round((city[4] * 4 + equation) * 60) })
  const clock = { solar, local: local.toPlainDateTime(), beijing }[method]

  // The library's solar terms are tabulated in fixed UTC+8. Compare the actual
  // instant there, but find the sexagenary day and hour on the selected clock.
  const terms = calendar(beijing)
  const daily = calendar(clock)
  const day = rollover === '23' ? daily.getDayInGanZhiExact() : daily.getDayInGanZhiExact2()
  const pairs = [terms.getYearInGanZhiExact(), terms.getMonthInGanZhiExact(), day]
  if (time) pairs.push(daily.getTimeInGanZhi())
  const pillars = pairs.map(pair => ({
    pair, stem: pair[0], branch: pair[1],
    hidden: LunarUtil.ZHI_HIDE_GAN[pair[1]],
    nayin: LunarUtil.NAYIN[pair],
  }))
  const visible = [...pairs.join('')]
  const counts = elements.map(el => visible.filter(c => element(c) === el).length)
  const yang = visible.filter(isYang).length
  const luck = terms.getEightChar().getYun(gender === 'male' ? 1 : 0, 2)
  const start = local.toPlainDate().add({
    years: luck.getStartYear(), months: luck.getStartMonth(), days: luck.getStartDay(),
  })
  const cycles = luck.getDaYun(9).slice(1).map((cycle, i) => ({
    year: start.year + i * 10, pair: cycle.getGanZhi(),
  }))
  return {
    input, local, utc, solar, beijing, clock, equation, dateShift, pillars, master: day[0],
    counts, yang, total: visible.length, cycles, forward: luck.isForward(),
    startYears: luck.getStartYear(), startMonths: luck.getStartMonth(),
  }
}

export type Chart = ReturnType<typeof calculate>
