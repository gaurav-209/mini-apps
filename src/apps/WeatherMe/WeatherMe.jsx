import { useEffect, useRef, useState } from 'react'
import './WeatherMe.css'

// weatherapi.com key from .env (VITE_WEATHER_API_KEY). Vite bakes it into the bundle, so use a free-plan key.
const API_KEY = import.meta.env.VITE_WEATHER_API_KEY
const apiUrl = (q) =>
  `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodeURIComponent(q)}&days=3&aqi=yes&alerts=no`

// Condition codes: https://www.weatherapi.com/docs/weather_conditions.json
const SNOW = [1066, 1069, 1072, 1114, 1117, 1168, 1171, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1249, 1252, 1255, 1258, 1261, 1264]
const STORM = [1087, 1273, 1276, 1279, 1282]
function kindOf(code) {
  if (code === 1000) return 'clear'
  if (code === 1003) return 'partly'
  if (code === 1006 || code === 1009) return 'cloud'
  if ([1030, 1135, 1147].includes(code)) return 'fog'
  if (code >= 1012 && code <= 1048) return 'haze' // haze, dust, smoke, smog, sand
  if (STORM.includes(code)) return 'storm'
  if (SNOW.includes(code)) return 'snow'
  return 'rain'
}

const UV = [[2, 'Low'], [5, 'Moderate'], [7, 'High'], [10, 'Very high'], [Infinity, 'Extreme']]
const uvLabel = (uv) => UV.find(([max]) => uv <= max)[1]
const AQI = ['', 'Good', 'Moderate', 'Unhealthy for some', 'Unhealthy', 'Very unhealthy', 'Hazardous']

const toMinutes = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
function minutes12(s) {
  const [hm, ap] = s.split(' ')
  let [h, m] = hm.split(':').map(Number)
  if (ap === 'PM' && h !== 12) h += 12
  if (ap === 'AM' && h === 12) h = 0
  return h * 60 + m
}
const weekday = (date) => new Date(`${date}T12:00`).toLocaleDateString('en', { weekday: 'long' })
const localLabel = (lt) =>
  new Date(lt.replace(' ', 'T')).toLocaleString('en', { weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: false })

// Deterministic "random" so raindrops/stars don't jump around on every render.
const rnd = (i, salt) => { const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x) }
const range = (n) => Array.from({ length: n }, (_, i) => i)

// ---------- Animated sky ----------
const SKY = {
  clear: ['#2f80ed', '#7cc6f5'],
  golden: ['#4a6fd8', '#f19a6b', '#ffd59a'],
  night: ['#060a1c', '#1a2650'],
  cloud: ['#62758b', '#aab8c7'],
  rain: ['#34465a', '#6c8096'],
  storm: ['#141922', '#38404f'],
  snow: ['#a3b8cd', '#e6eef6'],
  fog: ['#98a4af', '#d8dee3'],
  haze: ['#b39c7d', '#e9dcc5'],
}
const CLOUDS = { clear: 0, golden: 2, partly: 3, cloud: 7, rain: 6, storm: 7, snow: 4, fog: 2, haze: 0 }
const CLOUD_TONE = { cloud: 'grey', rain: 'dark', storm: 'storm', snow: 'light', fog: 'light' }

function sceneOf(kind, isDay, golden) {
  if (!isDay && (kind === 'clear' || kind === 'partly')) return 'night'
  if (isDay && golden && (kind === 'clear' || kind === 'partly')) return 'golden'
  return kind === 'partly' ? 'clear' : kind
}

function Cloud({ i, tone }) {
  const w = 150 + rnd(i, 1) * 190
  const dur = 70 + rnd(i, 2) * 80
  return (
    <svg
      className={`ws-cloud ${tone}`}
      viewBox="0 0 200 100"
      style={{
        width: `calc(${w}px * var(--cloud-scale, 1))`,
        left: `${rnd(i, 18) * 80}%`, // resting spot when reduced motion stops the drift
        top: `calc(2% + ${rnd(i, 3).toFixed(3)} * var(--cloud-band, 26%))`, // stay above the text
        opacity: 0.65 + rnd(i, 4) * 0.35,
        animationDuration: `${dur}s`,
        animationDelay: `${-rnd(i, 5) * dur}s`,
      }}
    >
      <path d="M46 92H158A34 34 0 0 0 158 24A48 48 0 0 0 70 22A36 36 0 0 0 46 92Z" />
    </svg>
  )
}

function Scene({ kind, isDay, scene }) {
  const sunny = isDay && ['clear', 'partly', 'haze'].includes(kind)
  const clouds = kind === 'partly' ? 3 : CLOUDS[kind] ?? 0
  const tone = CLOUD_TONE[kind] || 'light'
  return (
    <div className="ws-scene" aria-hidden>
      {!isDay && (kind === 'clear' || kind === 'partly') && (
        <>
          {range(60).map((i) => (
            <i key={i} className="ws-star" style={{
              left: `${rnd(i, 6) * 100}%`, top: `${rnd(i, 7) * 70}%`,
              width: 1 + rnd(i, 8) * 2.2, animationDelay: `${-rnd(i, 9) * 4}s`,
            }} />
          ))}
          <div className="ws-moon" />
        </>
      )}
      {sunny && (
        <div className={`ws-sun ${scene === 'golden' ? 'low' : ''} ${kind === 'haze' ? 'pale' : ''}`}>
          <svg viewBox="-60 -60 120 120" className="rays">
            {range(12).map((i) => <line key={i} x1="0" y1="-38" x2="0" y2="-54" transform={`rotate(${i * 30})`} />)}
          </svg>
          <span className="disc" />
        </div>
      )}
      {(kind === 'fog' || kind === 'haze') && range(4).map((i) => (
        <span key={i} className="ws-fog" style={{ top: `${20 + i * 18}%`, animationDuration: `${30 + i * 9}s`, animationDelay: `${-i * 7}s` }} />
      ))}
      <div className="ws-clouds">{range(clouds).map((i) => <Cloud key={i} i={i} tone={tone} />)}</div>
      {(kind === 'rain' || kind === 'storm') && range(kind === 'storm' ? 90 : 70).map((i) => (
        <i key={i} className="ws-drop" style={{
          left: `${rnd(i, 10) * 104 - 2}%`, height: 10 + rnd(i, 11) * 14,
          animationDuration: `${0.55 + rnd(i, 12) * 0.45}s`, animationDelay: `${-rnd(i, 13) * 2}s`,
        }} />
      ))}
      {kind === 'snow' && range(60).map((i) => (
        <i key={i} className="ws-flake" style={{
          left: `${rnd(i, 14) * 100}%`, width: 3 + rnd(i, 15) * 5,
          animationDuration: `${6 + rnd(i, 16) * 7}s`, animationDelay: `${-rnd(i, 17) * 12}s`,
        }} />
      ))}
      {kind === 'storm' && <div className="ws-flash" />}
      {!isDay && !['clear', 'partly'].includes(kind) && <div className="ws-dim" />}
    </div>
  )
}

// ---------- Small weather icons for the forecast ----------
function Icon({ code, isDay = 1, size = 30 }) {
  const kind = kindOf(code)
  const sun = <g className="i-sun"><circle cx="12" cy="12" r="4.2" />{range(8).map((i) => <line key={i} x1="12" y1="3" x2="12" y2="5.2" transform={`rotate(${i * 45} 12 12)`} />)}</g>
  const moon = <path className="i-moon" d="M15.5 3.5a8.5 8.5 0 1 0 5 13.2A7 7 0 0 1 15.5 3.5z" />
  const cloud = (cls = 'i-cloud', dx = 0, dy = 0) => (
    <path className={cls} transform={`translate(${dx} ${dy})`} d="M7.5 19h9.3a3.9 3.9 0 0 0 .4-7.8 5.6 5.6 0 0 0-10.7-.9A3.6 3.6 0 0 0 7.5 19z" />
  )
  let body
  if (kind === 'clear') body = isDay ? sun : moon
  else if (kind === 'partly') body = <><g transform="translate(-3.5 -3.5) scale(.85)">{isDay ? sun : moon}</g>{cloud('i-cloud', 1.5, 2)}</>
  else if (kind === 'cloud') body = <>{cloud('i-cloud back', -2.5, -3.5)}{cloud()}</>
  else if (kind === 'fog' || kind === 'haze') body = <g className="i-fog">{[8, 12, 16].map((y, i) => <line key={y} x1={4 + i} y1={y} x2={20 - i} y2={y} />)}</g>
  else if (kind === 'snow') body = <>{cloud('i-cloud', 0, -3)}<g className="i-snow">{[[8, 20], [12, 22], [16, 20]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.3" />)}</g></>
  else if (kind === 'storm') body = <>{cloud('i-cloud dark', 0, -3)}<path className="i-bolt" d="M12.5 15l-3 5h2.4l-1 4 3.6-5.6h-2.5l1.2-3.4z" /></>
  else body = <>{cloud('i-cloud dark', 0, -3)}<g className="i-rain">{[8, 12, 16].map((x) => <line key={x} x1={x} y1="18.5" x2={x - 1.3} y2="22" />)}</g></>
  return <svg className="ws-icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden>{body}</svg>
}

export default function WeatherMe() {
  const [query, setQuery] = useState('')
  const [data, setData] = useState(null)
  const [metric, setMetric] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const ctrl = useRef(null)

  const load = async (q) => {
    ctrl.current?.abort() // newest search wins
    const c = (ctrl.current = new AbortController())
    setLoading(true)
    setError('')
    try {
      const res = await fetch(apiUrl(q), { signal: c.signal })
      const json = await res.json()
      if (!res.ok) {
        throw new Error(json?.error?.code === 1006 ? `No place called “${q}” found.` : 'Weather service is unavailable right now.')
      }
      setData(json)
    } catch (e) {
      if (e.name === 'AbortError') return
      setError(e instanceof TypeError ? 'Network error. Check your connection.' : e.message)
    } finally {
      if (ctrl.current === c) setLoading(false)
    }
  }

  useEffect(() => { load('New York') }, [])

  const onSearch = (e) => {
    e.preventDefault()
    if (query.trim()) load(query.trim())
  }
  const locate = () => {
    if (!navigator.geolocation) return setError('Your browser cannot share location.')
    navigator.geolocation.getCurrentPosition(
      (p) => load(`${p.coords.latitude.toFixed(3)},${p.coords.longitude.toFixed(3)}`),
      () => setError('Location access was denied.')
    )
  }

  const u = metric ? 'c' : 'f'
  const t = (o, base) => Math.round(o[`${base}_${u}`])

  // Sky defaults while the first request loads.
  let kind = 'clear'
  let isDay = 1
  let scene = 'clear'
  let content = null

  if (data) {
    const { location: loc, current: cur, forecast } = data
    const days = forecast.forecastday
    const today = days[0]
    const now = toMinutes(loc.localtime.slice(11, 16))
    const rise = minutes12(today.astro.sunrise)
    const set = minutes12(today.astro.sunset)
    const golden = Math.abs(now - rise) < 45 || Math.abs(now - set) < 45
    kind = kindOf(cur.condition.code)
    isDay = cur.is_day
    scene = sceneOf(kind, isDay, golden)

    const hours = days.flatMap((d) => d.hour).filter((h) => h.time_epoch > loc.localtime_epoch - 3600).slice(0, 24)
    const lo = Math.min(...days.map((d) => d.day[`mintemp_${u}`]))
    const hi = Math.max(...days.map((d) => d.day[`maxtemp_${u}`]))
    const pct = (v) => ((v - lo) / (hi - lo || 1)) * 100
    const aq = cur.air_quality
    const details = [
      { label: 'Wind', value: `${Math.round(metric ? cur.wind_kph : cur.wind_mph)} ${metric ? 'km/h' : 'mph'}`,
        sub: `From ${cur.wind_dir} · gusts ${Math.round(metric ? cur.gust_kph : cur.gust_mph)}` },
      { label: 'Humidity', value: `${cur.humidity}%`, sub: `Dew point ${t(cur, 'dewpoint')}°` },
      { label: 'UV index', value: `${cur.uv}`, sub: uvLabel(cur.uv) },
      aq && { label: 'Air quality', value: AQI[aq['us-epa-index']] || '—', sub: `PM2.5 ${Math.round(aq.pm2_5)} µg/m³` },
      { label: 'Rain today', value: `${metric ? today.day.totalprecip_mm : today.day.totalprecip_in} ${metric ? 'mm' : 'in'}`,
        sub: `${today.day.daily_chance_of_rain}% chance` },
      { label: 'Visibility', value: `${metric ? cur.vis_km : cur.vis_miles} ${metric ? 'km' : 'mi'}`, sub: `Cloud cover ${cur.cloud}%` },
      { label: 'Pressure', value: `${metric ? cur.pressure_mb : cur.pressure_in} ${metric ? 'hPa' : 'inHg'}` },
      { label: 'Sunrise · Sunset', value: `${today.astro.sunrise.replace(/^0/, '')}`, sub: `Sunset ${today.astro.sunset.replace(/^0/, '')}` },
    ].filter(Boolean)

    content = {
      hero: (
        <div className="ws-hero" aria-live="polite">
          <p className="ws-time">{localLabel(loc.localtime)}</p>
          <h1>{loc.name}</h1>
          <p className="ws-region">{[loc.region !== loc.name && loc.region, loc.country].filter(Boolean).join(', ')}</p>
          <p className="ws-temp">{t(cur, 'temp')}°</p>
          <p className="ws-cond">{cur.condition.text}</p>
          <p className="ws-hl">H {t(today.day, 'maxtemp')}° · L {t(today.day, 'mintemp')}° · Feels like {t(cur, 'feelslike')}°</p>
        </div>
      ),
      sheet: (
        <>
          <section aria-labelledby="ws-h-hours">
            <h2 id="ws-h-hours" className="ws-h">Next 24 hours</h2>
            <ol className="ws-hours" tabIndex={0}>
              {hours.map((h, i) => (
                <li key={h.time_epoch} className={i === 0 ? 'now' : ''}>
                  <span className="time">{i === 0 ? 'Now' : h.time.slice(11, 16)}</span>
                  <Icon code={h.condition.code} isDay={h.is_day} />
                  <span className="temp">{t(h, 'temp')}°</span>
                  <span className="rain">{h.chance_of_rain >= 10 ? `${h.chance_of_rain}%` : ''}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className="ws-cols">
            <section aria-labelledby="ws-h-days">
              <h2 id="ws-h-days" className="ws-h">{days.length}-day forecast</h2>
              <ul className="ws-days">
                {days.map((d, i) => (
                  <li key={d.date}>
                    <Icon code={d.day.condition.code} size={34} />
                    <span className="day">
                      {i === 0 ? 'Today' : weekday(d.date)}
                      <small>{d.day.condition.text}{d.day.daily_chance_of_rain >= 10 && ` · ${d.day.daily_chance_of_rain}% rain`}</small>
                    </span>
                    <span className="lo">{t(d.day, 'mintemp')}°</span>
                    <span className="bar">
                      <i style={{ left: `${pct(d.day[`mintemp_${u}`])}%`, right: `${100 - pct(d.day[`maxtemp_${u}`])}%` }} />
                      {i === 0 && <b style={{ left: `${pct(cur[`temp_${u}`])}%` }} title="Now" />}
                    </span>
                    <span className="hi">{t(d.day, 'maxtemp')}°</span>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="ws-h-details">
              <h2 id="ws-h-details" className="ws-h">Details</h2>
              <dl className="ws-details">
                {details.map((x) => (
                  <div key={x.label}>
                    <dt>{x.label}</dt>
                    <dd>{x.value}</dd>
                    {x.sub && <dd className="sub">{x.sub}</dd>}
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </>
      ),
    }
  }

  const sky = SKY[scene]
  const darkInk = isDay && ['snow', 'fog', 'haze'].includes(scene)
  return (
    <div className="ws" style={{ '--sky': `linear-gradient(180deg, ${sky.join(', ')})`, '--sky-end': sky.at(-1) }}>
      <header className={`ws-top ${darkInk ? 'ink-dark' : ''}`}>
        <Scene kind={kind} isDay={isDay} scene={scene} />
        {loading && <span className="ws-progress" aria-hidden />}
        <div className="ws-bar">
          <span className="ws-brand">weatherme</span>
          <form className="ws-search" onSubmit={onSearch} role="search">
            <label htmlFor="ws-q" className="sr-only">Search city</label>
            <input id="ws-q" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a city" autoComplete="off" maxLength={80} />
            <button type="submit" aria-label="Search">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><circle cx="11" cy="11" r="6.5" /><line x1="16" y1="16" x2="20.5" y2="20.5" /></svg>
            </button>
          </form>
          <button type="button" className="ws-round" onClick={locate} aria-label="Use my location" title="Use my location">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>
          </button>
          <div className="ws-units" role="group" aria-label="Units">
            <button type="button" aria-pressed={metric} onClick={() => setMetric(true)}>°C</button>
            <button type="button" aria-pressed={!metric} onClick={() => setMetric(false)}>°F</button>
          </div>
        </div>
        {content ? content.hero : <div className="ws-hero"><p className="ws-cond">{loading ? 'Checking the sky…' : ''}</p></div>}
      </header>

      <main className="ws-sheet">
        <div className="ws-sheet-inner">
          {error && <p className="ws-error" role="alert">{error}</p>}
          {content?.sheet}
          <p className="ws-credit">Data from weatherapi.com{data && ` · updated ${data.current.last_updated.slice(11)} local time`}</p>
        </div>
      </main>
    </div>
  )
}
