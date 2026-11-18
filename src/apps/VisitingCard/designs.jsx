import mailIcon from './images/Mail.png'
import phoneIcon from './images/Phone.png'
import geoIcon from './images/Geo.png'

// Every card face is 336x192px = 3.5in x 2in (standard visiting card) at 96dpi.
// Only CSS that html2canvas can render is used: no clip-path, oklch, text-stroke or background-clip:text.

export const sample = {
  name: 'Aarav Mehta',
  title: 'Product Designer',
  company: 'Northwind Studio',
  phone: '+91 98765 43210',
  email: 'aarav@northwind.co',
  website: 'northwind.co',
  address: '12 MG Road, Bengaluru',
}

const initials = (s = '') =>
  s.trim().split(/\s+/).filter((w) => /^[\p{L}\p{N}]/u.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
const mark = (d) => initials(d.company || d.name)

const contactRows = (d) =>
  [['P', d.phone], ['E', d.email], ['W', d.website], ['A', d.address]].filter(([, v]) => v)

function Contact({ d, labels = true, className = '' }) {
  return (
    <ul className={`vc-contact ${className}`}>
      {contactRows(d).map(([k, v]) => (
        <li key={k}>
          {labels && <b>{k}</b>}
          {v}
        </li>
      ))}
    </ul>
  )
}

export const designs = [
  {
    id: 'classic',
    name: 'Classic Blue',
    vibe: 'The original card, tidied up',
    Front: ({ d }) => (
      <div className="vc vc-classic">
        <div className="bar" />
        <div className="vc-stack">
          <div className="head">
            <div>
              <h3>{d.name}</h3>
              <p className="role">{d.title}</p>
            </div>
            <div className="avatar">{initials(d.name)}</div>
          </div>
          <ul className="vc-contact">
            {d.email && <li><img src={mailIcon} alt="" />{d.email}</li>}
            {d.phone && <li><img src={phoneIcon} alt="" />{d.phone}</li>}
            {d.address && <li><img src={geoIcon} alt="" />{d.address}</li>}
          </ul>
          {d.company && <p className="company">{d.company}</p>}
        </div>
      </div>
    ),
    Back: ({ d }) => (
      <div className="vc vc-classic-back">
        <div className="vc-center">
          <h3>{d.company || d.name}</h3>
          <span className="rule" />
          {d.website && <p>{d.website}</p>}
        </div>
      </div>
    ),
  },
  {
    id: 'minimal',
    name: 'Minimal White',
    vibe: 'White space, nothing extra',
    Front: ({ d }) => (
      <div className="vc vc-minimal">
        <div className="vc-stack">
          <div>
            <h3>{d.name}</h3>
            <p className="role">
              {d.title}
              {d.company && ` · ${d.company}`}
            </p>
          </div>
          <div>
            <span className="rule" />
            <Contact d={d} labels={false} />
          </div>
        </div>
      </div>
    ),
    Back: ({ d }) => (
      <div className="vc vc-minimal-back">
        <div className="vc-center">
          <p className="mono">{mark(d)}</p>
          {d.company && <p className="co">{d.company}</p>}
        </div>
      </div>
    ),
  },
  {
    id: 'luxe',
    name: 'Luxe Gold',
    vibe: 'Quiet luxury: black and gold',
    Front: ({ d }) => (
      <div className="vc vc-luxe">
        <div className="frame" />
        <div className="vc-center">
          <h3>{d.name}</h3>
          <p className="role">{d.title}</p>
          <span className="rule" />
          <Contact d={d} labels={false} />
        </div>
      </div>
    ),
    Back: ({ d }) => (
      <div className="vc vc-luxe vc-luxe-back">
        <div className="frame" />
        <div className="vc-center">
          <div className="seal">{mark(d)}</div>
          {d.company && <p className="co">{d.company}</p>}
        </div>
      </div>
    ),
  },
  {
    id: 'cobalt',
    name: 'Full-bleed Cobalt',
    vibe: 'One bold colour, edge to edge',
    Front: ({ d }) => (
      <div className="vc vc-cobalt">
        <div className="vc-stack">
          <div>
            <h3>{d.name}</h3>
            <p className="role">{d.title}</p>
          </div>
          <Contact d={d} />
        </div>
      </div>
    ),
    Back: ({ d }) => (
      <div className="vc vc-cobalt">
        <div className="vc-stack">
          <p className="web">{d.website}</p>
          <h3 className="big">{d.company || d.name}</h3>
        </div>
      </div>
    ),
  },
  {
    id: 'letter',
    name: 'Letter Pattern',
    vibe: 'Your initial as the artwork',
    Front: ({ d }) => (
      <div className="vc vc-letter">
        <span className="giant">{initials(d.name)[0]}</span>
        <div className="vc-stack">
          <div>
            <h3>{d.name}</h3>
            <p className="role">{d.title}</p>
            {d.company && <p className="co">{d.company}</p>}
          </div>
          <Contact d={d} />
        </div>
      </div>
    ),
    Back: ({ d }) => (
      <div className="vc vc-letter-back">
        <div className="pattern" aria-hidden>
          {Array.from({ length: 66 }, (_, i) => (
            <span key={i}>{initials(d.name)[0]}</span>
          ))}
        </div>
        <div className="vc-center">
          <div className="plate">
            <h3>{d.company || d.name}</h3>
            {d.website && <p>{d.website}</p>}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'terminal',
    name: 'Developer Terminal',
    vibe: 'Your details as code',
    Front: ({ d }) => {
      const rows = [
        ['name', d.name], ['role', d.title], ['company', d.company], ['phone', d.phone],
        ['email', d.email], ['web', d.website], ['addr', d.address],
      ].filter(([, v]) => v)
      return (
        <div className="vc vc-term">
          <div className="dots"><i /><i /><i /></div>
          <div className="code">
            <div><span className="k">const</span> card = {'{'}</div>
            {rows.map(([k, v]) => (
              <div key={k} className="row-i">
                <span className="p">{k}</span>: <span className="s">&quot;{v}&quot;</span>,
              </div>
            ))}
            <div>{'};'}</div>
          </div>
        </div>
      )
    },
    Back: ({ d }) => (
      <div className="vc vc-term">
        <div className="vc-center">
          <p className="tag">&lt;{(d.company || d.name).replace(/\s+/g, '')} /&gt;</p>
          {d.website && <p className="cm">{'// '}{d.website}</p>}
          <p className="prompt">$ <span className="cursor" /></p>
        </div>
      </div>
    ),
  },
  {
    id: 'sage',
    name: 'Sage Botanical',
    vibe: 'Soft greens and serif type',
    Front: ({ d }) => (
      <div className="vc vc-sage">
        <span className="c1" /><span className="c2" />
        <div className="vc-stack">
          <div>
            <h3>{d.name}</h3>
            <p className="role">{d.title}</p>
            {d.company && <p className="co">{d.company}</p>}
          </div>
          <Contact d={d} labels={false} />
        </div>
      </div>
    ),
    Back: ({ d }) => (
      <div className="vc vc-sage-back">
        <span className="c1" /><span className="c2" />
        <div className="vc-center">
          <h3>{d.company || d.name}</h3>
          {d.website && <p>{d.website}</p>}
        </div>
      </div>
    ),
  },
  {
    id: 'bold',
    name: 'Bold Yellow',
    vibe: 'Big name, impossible to miss',
    Front: ({ d }) => (
      <div className="vc vc-bold">
        <div className="vc-stack">
          <div>
            <h3>{d.name}</h3>
            <p className="role">{d.title}</p>
          </div>
          <Contact d={d} labels={false} />
        </div>
      </div>
    ),
    Back: ({ d }) => (
      <div className="vc vc-bold-back">
        <p className="co">{d.company}</p>
        <p className="mono">{mark(d)}</p>
      </div>
    ),
  },
  {
    id: 'geometric',
    name: 'Geometric',
    vibe: 'Playful overlapping circles',
    Front: ({ d }) => (
      <div className="vc vc-geo">
        <span className="g1" /><span className="g2" /><span className="g3" />
        <div className="vc-stack">
          <div className="top">
            <h3>{d.name}</h3>
            <p className="role">{d.title}</p>
          </div>
          <Contact d={d} />
        </div>
      </div>
    ),
    Back: ({ d }) => (
      <div className="vc vc-geo-back">
        <span className="g1" /><span className="g2" /><span className="g3" />
        <div className="vc-stack">
          <span />
          <div>
            <h3>{d.company || d.name}</h3>
            {d.website && <p>{d.website}</p>}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'burgundy',
    name: 'Elegant Serif',
    vibe: 'Burgundy, cream and a double border',
    Front: ({ d }) => (
      <div className="vc vc-burg">
        <div className="frame" />
        <div className="vc-center">
          {d.company && <p className="co">{d.company}</p>}
          <h3>{d.name}</h3>
          <p className="role">{d.title}</p>
          <p className="orn">✦</p>
          <Contact d={d} labels={false} className="inline" />
        </div>
      </div>
    ),
    Back: ({ d }) => (
      <div className="vc vc-burg-back">
        <div className="frame" />
        <div className="vc-center">
          <h3>{d.company || d.name}</h3>
          {d.website && <p>{d.website}</p>}
        </div>
      </div>
    ),
  },
  {
    id: 'neon',
    name: 'Neon Night',
    vibe: 'Dark with a glow',
    Front: ({ d }) => (
      <div className="vc vc-neon">
        <span className="line" />
        <div className="vc-stack">
          <div>
            <h3>{d.name}</h3>
            <p className="role">{d.title}</p>
          </div>
          <Contact d={d} />
        </div>
      </div>
    ),
    Back: ({ d }) => (
      <div className="vc vc-neon">
        <div className="vc-center">
          <p className="mono">{mark(d)}</p>
          {d.company && <p className="co">{d.company}</p>}
        </div>
      </div>
    ),
  },
  {
    id: 'swiss',
    name: 'Swiss Red',
    vibe: 'Grid, Helvetica and a red block',
    Front: ({ d }) => (
      <div className="vc vc-swiss">
        <div className="block"><span>{initials(d.name)}</span></div>
        <div className="vc-stack">
          <div>
            <h3>{d.name}</h3>
            <p className="role">{d.title}</p>
          </div>
          <Contact d={d} />
        </div>
      </div>
    ),
    Back: ({ d }) => (
      <div className="vc vc-swiss-back">
        <div className="vc-stack">
          <p className="web">{d.website}</p>
          <div>
            <span className="rule" />
            <h3>{d.company || d.name}</h3>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'sunset',
    name: 'Sunset Gradient',
    vibe: 'Warm gradient on the back',
    Front: ({ d }) => (
      <div className="vc vc-sunset">
        <span className="bar" />
        <div className="vc-stack">
          <div>
            <h3>{d.name}</h3>
            <p className="role">{d.title}</p>
            {d.company && <p className="co">{d.company}</p>}
          </div>
          <Contact d={d} />
        </div>
      </div>
    ),
    Back: ({ d }) => (
      <div className="vc vc-sunset-back">
        <div className="vc-center">
          <h3>{d.company || d.name}</h3>
          {d.website && <p>{d.website}</p>}
        </div>
      </div>
    ),
  },
  {
    id: 'split',
    name: 'Corporate Split',
    vibe: 'Two-tone, made for business',
    Front: ({ d }) => (
      <div className="vc vc-split">
        <div className="side">
          <div className="seal">{mark(d)}</div>
          {d.company && <p className="co">{d.company}</p>}
        </div>
        <div className="vc-stack">
          <div>
            <h3>{d.name}</h3>
            <p className="role">{d.title}</p>
          </div>
          <Contact d={d} />
        </div>
      </div>
    ),
    Back: ({ d }) => (
      <div className="vc vc-split-back">
        <span className="stripe" />
        <div className="vc-center">
          <h3>{d.company || d.name}</h3>
          {d.website && <p>{d.website}</p>}
        </div>
      </div>
    ),
  },
]
