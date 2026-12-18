import { useEffect, useMemo, useState } from 'react'
import { MapPin, Search, X } from 'lucide-react'
import type { City } from './engine'

const countries = ['en', 'zh'].map(lang => new Intl.DisplayNames([lang], { type: 'region' }))
const country = (city: City, zh: boolean) => countries[+zh].of(city[2])
export function cityName(city: City, zh: boolean) {
  const name = (zh && city[6]) || city[0]
  return [name, city[1] !== city[0] ? city[1] : '', country(city, zh)].filter(Boolean).join(', ')
}

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[-.,' ]/g, '')
}

async function loadPlaces() {
  const response = await fetch(`${import.meta.env.BASE_URL}cities.json`)
  if (!response.ok) throw new Error('City index unavailable')
  const rows: City[] = await response.json()
  return rows.map(city => ({
    city,
    keys: [city[0], city[6], city[7]].filter(Boolean).map(normalize),
    address: normalize(city.slice(0, 3).join('')),
  }))
}

interface Props {
  zh: boolean
  value: City | null
  onChange: (city: City | null) => void
}
export function CitySearch({ zh, value, onChange }: Props) {
  const [places, setPlaces] = useState<Awaited<ReturnType<typeof loadPlaces>>>()
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (!open || places || loading || error) return
    setLoading(true)
    loadPlaces().then(setPlaces).catch(() => setError(true)).finally(() => setLoading(false))
  }, [open, places, loading, error])
  const options = useMemo(() => {
    const query = normalize(text)
    if (!places || !open) return []
    if (!query) {
      return ['New York City', 'London', 'Singapore', 'Sydney', 'Tokyo', 'Los Angeles']
        .map(name => places.find(p => p.city[0] === name)?.city)
        .filter((city): city is City => !!city)
    }
    const matches: City[][] = [[], [], []]
    for (const { city, keys, address } of places) {
      if (keys.includes(query)) matches[0].push(city)
      else if (keys.some(k => k.startsWith(query)) || address.startsWith(query)) matches[1].push(city)
      else if (keys.some(k => k.includes(query))) matches[2].push(city)
    }
    return matches.flat().slice(0, 7)
  }, [text, places, open])
  function pick(city: City | null) {
    onChange(city)
    setText('')
    setOpen(false)
    setIndex(0)
  }
  return <div className="place" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
    <label htmlFor="city">{zh ? '出生城市' : 'Birthplace'}</label>
    <div className="control">
      <MapPin />
      <input id="city" autoComplete="off" value={value ? cityName(value, zh) : text}
        role="combobox" aria-expanded={open} aria-autocomplete="list" aria-controls="places"
        aria-activedescendant={open && options[index] ? `place-${index}` : undefined}
        placeholder={zh ? '搜索出生城市' : 'Search for a city'}
        onFocus={e => { e.target.select(); setOpen(true) }}
        onClick={e => { if (value) e.currentTarget.select(); setOpen(true) }}
        onChange={e => { setText(e.target.value); onChange(null); setIndex(0); setOpen(true) }}
        onKeyDown={e => {
          if (e.key === 'Escape') setOpen(false)
          if (e.key === 'Enter' && open && options[index] && !e.nativeEvent.isComposing) {
            e.preventDefault()
            pick(options[index])
          }
          if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
            e.preventDefault()
            setOpen(true)
            const next = Math.max(0, Math.min(options.length - 1, index + (e.key === 'ArrowDown' ? 1 : -1)))
            setIndex(next)
            document.getElementById(`place-${next}`)?.scrollIntoView({ block: 'nearest' })
          }
        }} />
      {value || text ? <button type="button" aria-label={zh ? '清空' : 'Clear city'} onClick={() => {
        pick(null)
        document.getElementById('city')?.focus()
      }}><X /></button> : <Search />}
    </div>
    {open && <div id="places" className="popup" role="listbox">
      {options.map((c, i) => <button key={i} id={`place-${i}`} type="button" role="option"
        aria-selected={i === index} onMouseDown={e => e.preventDefault()}
        onMouseMove={() => setIndex(i)} onClick={() => pick(c)}>
        <MapPin />{cityName(c, zh)}
      </button>)}
      {error ? <button type="button" onClick={() => setError(false)}>{zh ? '城市加载失败，点击重试' : 'City list unavailable. Retry'}</button>
        : !options.length && <p>{places ? zh ? '未找到城市，请试试附近的大城市。' : 'No matches. Try a nearby city.'
          : zh ? '加载城市中…' : 'Loading cities…'}</p>}
    </div>}
  </div>
}
