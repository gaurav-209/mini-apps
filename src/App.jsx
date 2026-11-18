import { Suspense, useEffect, useState } from 'react'
import { apps } from './apps/registry'

// Hash routing (#/weatherme): no router dependency, back button and shareable links work.
function useRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, '')
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onChange = () => {
      setRoute(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

function Dashboard() {
  return (
    <div className="dash">
      <div className="dash-inner">
        <header className="dash-head">
          <span className="dash-logo" aria-hidden>◆</span>
          <div>
            <h1>Mini Apps</h1>
            <p>Small, focused tools. Pick one to open it.</p>
          </div>
          <span className="dash-count">{apps.length} apps</span>
        </header>

        <ul className="dash-grid">
          {apps.map((app) => (
            <li key={app.id}>
              <a className="app-card" href={`#/${app.id}`} style={{ '--accent': app.accent }}>
                <div className="app-thumb">
                  {app.thumb || <span className="thumb-initial">{app.name[0]}</span>}
                </div>
                <div className="app-body">
                  <h2>{app.name}</h2>
                  <p>{app.description}</p>
                  <div className="app-foot">
                    <span className="app-tags">
                      {app.tags?.map((t) => <span key={t}>{t}</span>)}
                    </span>
                    <span className="app-open">Open <span aria-hidden>→</span></span>
                  </div>
                </div>
              </a>
            </li>
          ))}
          <li className="app-soon" aria-label="More apps coming soon">
            <span aria-hidden>+</span>
            More apps coming soon
          </li>
        </ul>
      </div>
    </div>
  )
}

function AppFrame({ app }) {
  const App = app.load
  useEffect(() => {
    document.title = `${app.name} · Mini Apps`
    return () => { document.title = 'Mini Apps' }
  }, [app])
  return (
    <>
      <nav className="frame-bar" aria-label="App navigation">
        <a href="#/" className="frame-back"><span aria-hidden>←</span> All apps</a>
        <span className="frame-name"><i style={{ background: app.accent }} aria-hidden />{app.name}</span>
      </nav>
      <Suspense fallback={<p className="frame-loading">Loading {app.name}…</p>}>
        <App />
      </Suspense>
    </>
  )
}

export default function Root() {
  const route = useRoute()
  const app = apps.find((a) => a.id === route)
  return app ? <AppFrame key={app.id} app={app} /> : <Dashboard />
}
