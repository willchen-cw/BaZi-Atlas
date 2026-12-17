import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Check, ChevronDown, Globe2, Menu, X } from 'lucide-react'
import { BirthForm } from './BirthForm'
import { Result } from './Result'
import type { Chart } from './engine'
import '@fontsource-variable/newsreader'
import '@fontsource-variable/dm-sans'
import './style.css'

function Landscape() {
  return <div className="landscape" aria-hidden="true">
    <div className="sun" />
    <svg className="birds" viewBox="0 0 200 100">
      <defs>
        <path id="crane" d="M0 3Q8 1 14 7Q22 0 31 1Q23 2 17 9L15 11L12 10Q8 5 0 3" />
      </defs>
      <use href="#crane" transform="translate(4 52) scale(.49) rotate(8)" />
      <use href="#crane" transform="translate(34 68) scale(.65) rotate(-16)" />
      <use href="#crane" transform="translate(54 36) scale(.9) rotate(-9)" />
      <use href="#crane" transform="translate(90 48) scale(.46) rotate(16)" />
      <use href="#crane" transform="translate(105 20) scale(.72) rotate(5)" />
      <use href="#crane" transform="translate(149 11) scale(.46) rotate(6)" />
      <use href="#crane" transform="translate(138 34) scale(.35) rotate(-17)" />
    </svg>
  </div>
}

function Help({ guide, zh }: { guide: boolean, zh: boolean }) {
  const items = guide ? [
    ['The Four Pillars', '四柱', 'BaZi means “eight characters”. Each of the four columns pairs a Heavenly Stem with an Earthly Branch. Read from year to hour, the columns traditionally represent roots, upbringing, the self and later life.', '八字由年、月、日、时四柱组成，每柱各有一个天干和一个地支。传统上四柱分别象征根源、成长环境、自我与晚年。'],
    ['Day Master', '日主', 'Find the stem at the top of your day pillar. Its element and yin or yang quality form the reference point for the rest of the chart.', '日柱上方的天干即日主。它的阴阳和五行属性是分析其他干支的参照。'],
    ['Five Elements', '五行', 'Wood, Fire, Earth, Metal and Water form a cycle. Wood feeds Fire, Fire creates Earth, Earth bears Metal, Metal gathers Water and Water nourishes Wood. The chart counts visible characters equally, without seasonal weighting.', '五行依次相生，木生火、火生土、土生金、金生水、水生木。图表对可见干支等权计数，不按季节加权。'],
    ['Hidden stems and Ten Gods', '藏干与十神', 'Each branch contains additional stems called hidden stems. The Ten Gods are ten names for how a stem relates to the Day Master through polarity and the Five Elements.', '每个地支包含一个或多个藏干。十神根据其他天干与日主之间的阴阳与五行生克关系确定。'],
    ['Luck pillars', '大运', 'Each luck pillar describes a ten-year period in the traditional system. The direction depends on gender and the year stem. The starting age comes from the distance to the next or previous monthly solar boundary, using three days per year.', '每步大运为十年，顺逆取决于性别与年干阴阳。起运年龄按出生瞬间到前一个或后一个节的时长换算，三天折一年。'],
  ] : [
    ['Which birth time should I enter?', '输入什么时间？', 'Use the local clock time on your birth record. Historical time zones and daylight saving are applied automatically. Select Unknown for a three-pillar estimate based on local noon.', '请按出生证明填写当地钟表时间。系统自动应用历史时区与夏令时。勾选未知时，按当地正午估算三柱。'],
    ['How does true solar time work?', '什么是真太阳时？', 'The default setting converts the local time to UTC, adds four minutes per degree of east longitude and adjusts for the equation of time. You can choose local or Beijing time in Advanced settings.', '默认将当地时间换为 UTC，再按每度经度四分钟及均时差修正。可在高级设置中改用当地钟表时间或北京时间。'],
    ['What if my city is missing?', '找不到出生城市怎么办？', 'Try the English spelling or a nearby city in the same time zone with a similar longitude. The city center is used for solar time, so results close to a two-hour boundary can vary.', '请尝试英文名称，或选择时区相同、经度相近的邻近城市。真太阳时采用城市中心经度，接近时辰分界时可能有误差。'],
    ['Why might another chart differ?', '为什么不同排盘工具的结果不同？', 'BaZi Atlas uses the instant of Start of Spring for the year and the twelve monthly solar boundaries for months in both hemispheres. Day and hour follow your selected clock. The day changes at midnight by default. The Zi hour begins at 23:00, with the same hour stem on both sides of midnight.', '南北半球均以立春瞬间换年、十二节换月。日时柱依所选时间计算，默认零点换日。子时始于 23 点，前后半段使用同一时干。'],
    ['Where is my data stored?', '出生信息保存在哪里？', 'Birth details stay in this browser tab until you reload or close it. You can download the chart as a PNG.', '出生信息只保存在当前页面内存中，刷新或关闭即清除。你可以下载 PNG 命盘图片。'],
  ]
  return <>
    {items.map(([en, cn, text, desc]) => <section key={en}><h3>{zh ? cn : en}</h3><p>{zh ? desc : text}</p></section>)}
    <small>{zh ? '城市数据来自 ' : 'City data adapted from '}<a href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></small>
  </>
}

function App() {
  const [zh, setZh] = useState(true)
  const [chart, setChart] = useState<Chart>()
  const [guide, setGuide] = useState(true)
  const [menu, setMenu] = useState('')
  const modal = useRef<HTMLDialogElement>(null)
  const titles = zh ? ['排盘', '八字入门', '常见问题'] : ['Calculator', 'BaZi Guide', 'FAQ']
  useEffect(() => {
    document.documentElement.lang = zh ? 'zh-CN' : 'en'
    document.title = zh ? 'BaZi Atlas · 八字排盘' : 'BaZi Atlas · Four Pillars Calculator'
  }, [zh])
  function show(next?: Chart) {
    setChart(next)
    setMenu('')
    window.scrollTo(0, 0)
  }
  return <>
    <Landscape />
    <header onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu('') }}
      onKeyDown={e => { if (e.key === 'Escape') setMenu('') }}>
      <button className="brand" onClick={() => show()}><img src="./seal.svg" alt="" />BaZi Atlas</button>
      <nav className={menu === 'nav' ? 'open' : ''}>
        {titles.map((title, i) => <button key={title} onClick={() => {
          if (!i) return show()
          setMenu('')
          setGuide(i === 1)
          modal.current?.showModal()
        }}>{title}</button>)}
      </nav>
      <div className="lang">
        <button className="language" aria-expanded={menu === 'lang'} onClick={() => setMenu(menu === 'lang' ? '' : 'lang')}>
          <Globe2 />{zh ? '中文' : 'English'}<ChevronDown /></button>
        {menu === 'lang' && <div className="popup">{['English', '简体中文'].map((name, i) =>
          <button key={name} onClick={() => { setZh(!!i); setMenu('') }}>{name}{zh === !!i && <Check />}</button>)}</div>}
      </div>
      <button className="mobile" aria-label={zh ? '菜单' : 'Menu'} aria-expanded={menu === 'nav'} onClick={() => setMenu(menu === 'nav' ? '' : 'nav')}>
        {menu === 'nav' ? <X /> : <Menu />}
      </button>
    </header>
    <div hidden={!!chart}><BirthForm zh={zh} onResult={show} /></div>
    {chart && <Result zh={zh} chart={chart} edit={() => show()} />}
    <dialog ref={modal} aria-labelledby="dialog-title" onClick={e => { if (e.target === modal.current) modal.current.close() }}>
      <article>
        <button className="close" aria-label={zh ? '关闭' : 'Close'} onClick={() => modal.current?.close()}><X /></button>
        <h2 id="dialog-title">{titles[guide ? 1 : 2]}</h2>
        <Help zh={zh} guide={guide} />
      </article>
    </dialog>
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
