import { useState, type FormEvent } from 'react'
import { ArrowRight, CalendarDays, ChevronDown, CircleHelp, Clock3, LockKeyhole, Mars, SlidersHorizontal, Venus } from 'lucide-react'
import { calculate, possibleTimes, type Birth, type Chart, type City, type Method } from './engine'
import { CitySearch } from './cities'

export const methods = {
  solar: ['True solar time', '真太阳时'],
  local: ['Local clock time', '当地钟表时间'],
  beijing: ['Beijing time (UTC+8)', '北京时间 (UTC+8)'],
}
interface Props {
  zh: boolean
  onResult: (chart: Chart) => void
  onOpenFaq: () => void
}

export function BirthForm({ zh, onResult, onOpenFaq }: Props) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [unknown, setUnknown] = useState(false)
  const [city, setCity] = useState<City | null>(null)
  const [gender, setGender] = useState<Birth['gender']>('male')
  const [method, setMethod] = useState<Method>('solar')
  const [rollover, setRollover] = useState<Birth['rollover']>('00')
  const [fold, setFold] = useState<Birth['fold']>()
  const [advanced, setAdvanced] = useState(false)
  const [error, setError] = useState<string[]>([])
  const [offsets, setOffsets] = useState<string[]>([])
  function clear() {
    setError([])
    setOffsets([])
    setFold(undefined)
  }
  function submit(event: FormEvent) {
    event.preventDefault()
    if (!date || date < '1900-01-01' || date > '2100-12-31') return setError(['Enter a date from 1900 to 2100.', '请输入 1900 至 2100 年之间的日期。'])
    if (!time && !unknown) return setError(['Enter a birth time or check “Unknown”.', '请输入出生时间或勾选「未知」。'])
    if (!city) return setError(['Select your birthplace from the city list.', '请从列表中选择出生城市。'])
    try {
      const birthTime = unknown ? '' : time
      const options = possibleTimes(date, birthTime, city[5])
      if (!options.length) return setError(['The clocks skipped this time in your city. Check your local birth time.', '当地时钟调整跳过了该时刻，请检查出生时间。'])
      if (options.length > 1 && !fold) {
        setError([])
        return setOffsets(options.map(o => o.offset))
      }
      onResult(calculate({ date, time: birthTime, city, gender, method, rollover, fold }))
    } catch {
      setError(['Unable to calculate this date and time zone. Check the details or try an updated browser.', '该日期与时区无法计算，请核实信息或更新浏览器。'])
    }
  }
  return <main className="landing">
    <div className="intro">
      <h1>{zh ? '八字排盘' : 'BaZi Calculator'}<span className="stamp" aria-hidden="true">{zh ? '命理' : '八字'}</span></h1>
      <p>{zh ? '从出生时刻，探索你的四柱命盘。' : 'Discover your Four Pillars of Destiny.'}</p>
    </div>
    <form className="paper" noValidate onSubmit={submit}>
      <i className="corners" aria-hidden="true" /><i className="corners bottom" aria-hidden="true" />
      <div className="two">
        <div>
          <label htmlFor="birth-date">{zh ? '出生日期' : 'Birth date'}</label>
          <div className="control picker" data-placeholder={zh ? '选择日期' : 'Select date'}>
            <CalendarDays />
            <input id="birth-date" type="date" min="1900-01-01" max="2100-12-31" required value={date}
              onChange={e => { clear(); setDate(e.target.value) }} />
            <ChevronDown />
          </div>
        </div>
        <div>
          <div className="time-label"><label htmlFor="birth-time">{zh ? '出生时间' : 'Birth time'}</label>
            <label className="unknown"><input type="checkbox" checked={unknown} onChange={e => {
              clear()
              setUnknown(e.target.checked)
            }} />{zh ? '未知' : 'Unknown'}</label></div>
          <div className="control picker" data-placeholder={unknown ? (zh ? '未知' : 'Unknown') : (zh ? '选择时间' : 'Select time')}>
            <Clock3 />
            <input id="birth-time" type="time" required disabled={unknown} value={unknown ? '' : time}
              onChange={e => { clear(); setTime(e.target.value) }} />
            <ChevronDown />
          </div>
        </div>
      </div>
      <CitySearch zh={zh} value={city} onChange={next => { clear(); setCity(next) }} />
      <fieldset>
        <legend>{zh ? '性别' : 'Gender'}</legend>
        <div className="two">
          <button type="button" aria-pressed={gender === 'male'} onClick={() => setGender('male')}>
            <Mars />{zh ? '男' : 'Male'}</button>
          <button type="button" aria-pressed={gender === 'female'} onClick={() => setGender('female')}>
            <Venus />{zh ? '女' : 'Female'}</button>
        </div>
      </fieldset>
      <div className="advanced">
        <div className="advanced-heading">
          <button type="button" aria-expanded={advanced} onClick={() => setAdvanced(!advanced)}>
            <SlidersHorizontal />{zh ? '高级设置' : 'Advanced settings'}<ChevronDown />
          </button>
          <button className="help-trigger" type="button" aria-label={zh ? '查看常见问题中的三种排盘时间说明' : 'Read the FAQ about the three time modes'}
            aria-haspopup="dialog" aria-describedby="mode-tip"
            onClick={onOpenFaq}><CircleHelp /></button>
          <span id="mode-tip" role="tooltip">{zh
            ? '请填写出生地的当地时间。点击查看常见问题，了解真太阳时、当地钟表时间和北京时间的换算方式及示例。'
            : 'Enter local birth time. Open the FAQ for examples comparing true solar time, local clock time and Beijing time.'}</span>
        </div>
        {advanced && <div className="two">
          <label>{zh ? '排盘时间' : 'Time basis'}
            <select value={method} onChange={e => setMethod(e.target.value as Method)}>
              {Object.entries(methods).map(([key, names]) => <option key={key} value={key}>{names[+zh]}</option>)}
            </select>
          </label>
          <label>{zh ? '换日规则' : 'Day boundary'}
            <select value={rollover} onChange={e => setRollover(e.target.value as Birth['rollover'])}>
              <option value="00">{zh ? '00:00 子正换日' : '00:00 · Midnight'}</option>
              <option value="23">{zh ? '23:00 子初换日' : '23:00 · Start of Zi'}</option>
            </select>
          </label>
        </div>}
      </div>
      {offsets.length > 1 && <div className="fold" role="alert">
        <p>{zh ? '当地时钟回拨，这个时间出现了两次。请选择一次。' : 'The clock went back. Which occurrence was it?'}</p>
        <div className="two">{offsets.map((offset, i) => {
          const option = i ? 'later' : 'earlier'
          return <button key={offset} type="button" aria-pressed={fold === option} onClick={() => setFold(option)}>
            {zh ? `第${i+1}次` : i ? 'Later' : 'Earlier'} UTC{offset}</button>
        })}</div>
      </div>}
      {error.length > 0 && <p className="error" role="alert">{error[+zh]}</p>}
      <button className="primary" type="submit">{zh ? '生成八字命盘' : 'Calculate my chart'}<ArrowRight /></button>
    </form>
    <p className="private"><LockKeyhole />{zh ? '出生信息仅在你的设备上处理。' : 'Your birth details stay on this device.'}</p>
  </main>
}
