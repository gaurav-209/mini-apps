import { lazy } from 'react'

// Every mini app is one entry here. The dashboard and routing read this list.
// To add an app: create src/apps/<Name>/<Name>.jsx with a default export, then add an entry below.
//   id      – used in the URL: #/<id>
//   load    – lazy import, so each app's code only downloads when it is opened
//   thumb   – optional preview art for the dashboard card (falls back to the app's initial)
//   accent  – card accent colour

export const apps = [
  {
    id: 'visiting-card',
    name: 'Visiting Card Studio',
    description: 'Pick one of 14 designs, add your details and download a print-ready card, front and back.',
    tags: ['Design', 'PDF · PNG'],
    accent: '#4f46e5',
    load: lazy(() => import('./VisitingCard/VisitingCard')),
    thumb: (
      <div className="thumb-cards" aria-hidden>
        <span className="tc back"><b>NS</b><i>Northwind Studio</i></span>
        <span className="tc front"><b>Aarav Mehta</b><i>Product Designer</i><em /><em /><em /></span>
      </div>
    ),
  },
  {
    id: 'weatherme',
    name: 'WeatherMe',
    description: 'Live weather with an animated sky, a 24-hour outlook, 3-day forecast and air quality.',
    tags: ['Live data', 'Forecast'],
    accent: '#2f80ed',
    load: lazy(() => import('./WeatherMe/WeatherMe')),
    thumb: (
      <div className="thumb-sky" aria-hidden>
        <span className="sun" />
        <svg className="cloud" viewBox="0 0 200 100"><path d="M46 92H158A34 34 0 0 0 158 24A48 48 0 0 0 70 22A36 36 0 0 0 46 92Z" /></svg>
        <span className="temp">13°</span>
        <span className="cond">Sunny · New York</span>
      </div>
    ),
  },
]
