import { useRef, useState } from 'react'
import { ArrowLeft, Download } from 'lucide-react'
import { type Chart, branches, element, elements, god, isYang, stems } from './engine'
import { cityName } from './cities'
import { methods } from './BirthForm'

const names = ['Wood', 'Fire', 'Earth', 'Metal', 'Water']
const colors = ['#38705b', '#b34634', '#92612e', '#696869', '#36678b']
const animals = 'Rat Ox Tiger Rabbit Dragon Snake Horse Goat Monkey Rooster Dog Pig'.split(' ')
const readings = 'Jia Yi Bing Ding Wu Ji Geng Xin Ren Gui Zi Chou Yin Mao Chen Si Wu Wei Shen You Xu Hai'.split(' ')
const gods: Record<string, string> = {
  比肩: 'Friend', 劫财: 'Rob Wealth', 食神: 'Eating God', 伤官: 'Hurting Officer', 偏财: 'Indirect Wealth',
  正财: 'Direct Wealth', 七杀: 'Seven Killings', 正官: 'Direct Officer', 偏印: 'Indirect Resource', 正印: 'Direct Resource',
}
const nayinNames = [
  'Gold in the Sea', 'Furnace Fire', 'Forest Wood', 'Roadside Earth', 'Sword Gold', 'Mountain Fire',
  'Stream Water', 'City Wall Earth', 'White Wax Gold', 'Willow Wood', 'Spring Water', 'Roof Earth',
  'Thunder Fire', 'Pine & Cypress Wood', 'River Water', 'Gold in Sand', 'Foothill Fire', 'Plain Wood',
  'Wall Earth', 'Gold Leaf', 'Lamp Fire', 'Heavenly Water', 'Post Road Earth', 'Jewelry Gold',
  'Mulberry Wood', 'Great Stream Water', 'Sand Earth', 'Sky Fire', 'Pomegranate Wood', 'Ocean Water',
]
function nayin(pair: string) {
  const stem = stems.indexOf(pair[0])
  const branch = branches.indexOf(pair[1])
  const index = (stem + 10 * ((stem - branch + 12) / 2)) % 60
  return nayinNames[Math.floor(index / 2)]
}
const animal = (char: string, zh: boolean) => (zh ? '鼠牛虎兔龙蛇马羊猴鸡狗猪' : animals)[branches.indexOf(char)]
const tone = (char: string) => colors[elements.indexOf(element(char))]
const reading = (char: string) => readings[(stems + branches).indexOf(char)]
const nature = (char: string, zh: boolean) => zh ? `${isYang(char) ? '阳' : '阴'}${element(char)}`
  : `${isYang(char) ? 'Yang' : 'Yin'} ${names[elements.indexOf(element(char))]}`

type Props = { chart: Chart, zh: boolean }
function Pillars({ chart, zh }: Props) {
  const { pillars, master } = chart
  function deity(stem: string) {
    const name = god(master, stem)
    return zh ? name : gods[name]
  }
  const headings = zh ? ['年柱', '月柱', '日柱', '时柱'] : ['Year', 'Month', 'Day', 'Hour']
  const rows = [
    [zh ? '十神' : 'Ten Gods', pillars.map(({ stem }, i) => i === 2 ? (zh ? '日主' : 'Day Master') : deity(stem))],
    ...['stem', 'branch'].map((key, i) => [
      (zh ? ['天干', '地支'] : ['Heavenly Stems', 'Earthly Branches'])[i],
      pillars.map(pillar => {
        const char = key === 'stem' ? pillar.stem : pillar.branch
        return <div className="symbol" style={{ color: tone(char) }}>
          <b>{char}</b>{zh ? nature(char, true) : reading(char)}<br />
          {!zh && nature(char, false)}{i === 1 && <div>{animal(char, zh)}</div>}
        </div>
      }),
    ] as const),
    [zh ? '藏干 · 十神' : 'Hidden stems & Ten Gods', pillars.map(({ hidden }) => hidden.map(char =>
      <div key={char}><b style={{ color: tone(char) }}>{char}</b> {deity(char)}</div>))],
    [zh ? '纳音' : 'Na Yin', pillars.map(p => <>{p.nayin}{!zh && <div>{nayin(p.pair)}</div>}</>)],
  ] as const
  return <table>
    <thead><tr><td />{headings.map(name => <th scope="col" key={name}>{name}</th>)}</tr></thead>
    <tbody>{rows.map(([name, cells]) => <tr key={name}>
      <th scope="row">{name}</th>
      {headings.map((label, i) => <td key={label}>{cells[i] ?? '—'}</td>)}
    </tr>)}</tbody>
  </table>
}

function Balance({ chart, zh }: Props) {
  const { counts, total, yang } = chart
  return <section className="balance">
    <h2>{zh ? '五行与阴阳' : 'Five Elements & Yin–Yang'}</h2>
    <p>{zh ? '仅统计可见干支，每字权重相同。' : 'Each visible stem and branch counts once.'}</p>
    {elements.map((el, i) => <div className="bar" key={el}>
      <span style={{ color: colors[i] }}>{el} {zh ? '' : names[i]}</span>
      <div><i style={{ width: `${counts[i]/total*100}%`, background: colors[i] }} /></div>
      <span>{counts[i]} / {total}</span>
    </div>)}
    <div className="bar">
      <span>{zh ? '阳' : 'Yang'} {Math.round(yang/total*100)}%</span>
      <div className="yin"><i style={{ width: `${yang/total*100}%` }} /></div>
      <span>{zh ? '阴' : 'Yin'} {100 - Math.round(yang/total*100)}%</span>
    </div>
  </section>
}

function Timing({ chart, zh }: Props) {
  const { local, input, utc, beijing, solar, clock, equation } = chart
  const format = (dt: typeof utc) => dt.toString({ smallestUnit: 'second' }).replace('T', ' ')
  const rows = [
    [zh ? '当地时间' : 'Local time', `${format(local.toPlainDateTime())} (UTC${local.offset})`],
    [zh ? '时区' : 'Time zone', local.timeZoneId],
    ['UTC', format(utc)],
    [zh ? '北京时间 · 年月柱' : 'Beijing time · year & month', format(beijing)],
    [zh ? '经度修正' : 'Longitude offset', `${input.city[4]}° × 4 = ${(input.city[4]*4).toFixed(2)} min`],
    [zh ? '均时差' : 'Equation of time', `${equation.toFixed(2)} min`],
    ...(chart.dateShift ? [[zh ? '日期变更线修正' : 'Date line adjustment', `${chart.dateShift} ${zh ? '天' : 'day'}`]] : []),
    [zh ? '真太阳时' : 'True solar time', format(solar)],
    [zh ? '排盘时间 · 日时柱' : 'Selected clock · day & hour', format(clock)],
    [zh ? '换日时间' : 'Day boundary', `${input.rollover}:00`],
  ]
  return <details>
    <summary>{zh ? '查看时间换算' : 'Time conversion details'}</summary>
    <dl>{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
  </details>
}

export function Result({ chart, zh, edit }: Props & { edit: () => void }) {
  const { input, master, cycles, forward, startYears, startMonths } = chart
  const ref = useRef<HTMLElement>(null)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  async function download() {
    if (!ref.current) return
    setSaving(true)
    setFailed(false)
    try {
      const { toPng } = await import('html-to-image')
      await document.fonts.ready
      const a = document.createElement('a')
      a.href = await toPng(ref.current, { pixelRatio: 2, backgroundColor: '#fffdf7' })
      a.download = `BaZi-Atlas-${input.date}.png`
      a.click()
    } catch {
      setFailed(true)
    } finally {
      setSaving(false)
    }
  }
  return <main className="result">
    <div className="actions">
      <button onClick={edit}><ArrowLeft />{zh ? '修改信息' : 'Edit details'}</button>
      <button disabled={saving} onClick={download}><Download />{saving ? '…' : zh ? '下载命盘' : 'Download chart'}</button>
    </div>
    {failed && <p role="alert">{zh ? '保存失败，请重试。' : 'Download failed. Please try again.'}</p>}
    <article ref={ref} className="paper">
      <div className="chart-title">BaZi Atlas</div>
      <h1>{zh ? '四柱命盘' : 'Your Four Pillars'}</h1>
      <p>{input.date} · {input.time || (zh ? '时辰未知' : 'Time unknown')} · {cityName(input.city, zh)}</p>
      <p>{methods[input.method][+zh]} · {input.gender === 'male' ? zh ? '男' : 'Male' : zh ? '女' : 'Female'}</p>
      {!input.time && <p className="error">{zh ? '以当地正午估算，时柱留空。临近交节或换日时，其他柱也可能变化。' : 'Estimated at local noon. The hour is omitted. Other pillars may change near a day or solar term boundary.'}</p>}
      <div className="master">
        <span>{zh ? '日主' : 'Day Master'} <b style={{ color: tone(master) }}>{master} {nature(master, zh)}</b></span>
        <span>{zh ? '生肖' : 'Zodiac'} <b>{animal(chart.pillars[0].branch, zh)}</b></span>
      </div>
      <Pillars chart={chart} zh={zh} />
      <Balance chart={chart} zh={zh} />
      <section>
        <h2>{zh ? '十年大运' : 'Ten-year luck pillars'}</h2>
        <p>{zh ? `约 ${startYears} 岁 ${startMonths} 个月起运 · ${forward ? '顺排' : '逆排'} · 下方为起始年份`
          : `Starts at about ${startYears}y ${startMonths}m · ${forward ? 'Forward' : 'Reverse'} · Starting years below`}</p>
        <div className="cycles">{cycles.map(({ pair, year }) => <div key={year}>{year}<b>{pair}</b>
          {!zh && <small>{reading(pair[0])} {reading(pair[1])}</small>}</div>)}</div>
      </section>
      <Timing chart={chart} zh={zh} />
    </article>
  </main>
}
