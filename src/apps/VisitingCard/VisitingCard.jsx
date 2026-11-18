import { useRef, useState } from 'react'
import { designs, sample } from './designs'
import './VisitingCard.css'

// Required: what every guide agrees a card needs. Optional: common extras.
// maxLength keeps text inside the fixed 3.5in x 2in card.
const fields = [
  { name: 'name', label: 'Full name', required: true, maxLength: 30, autoComplete: 'name', pattern: '.*\\S.*' },
  { name: 'title', label: 'Job title', required: true, maxLength: 40, autoComplete: 'organization-title', pattern: '.*\\S.*' },
  { name: 'phone', label: 'Phone', required: true, type: 'tel', maxLength: 20, autoComplete: 'tel',
    pattern: '\\+?[0-9][0-9 \\(\\)\\-]{5,18}', hint: 'Digits, spaces, +, ( ) and - only' },
  { name: 'email', label: 'Email', required: true, type: 'email', maxLength: 40, autoComplete: 'email' },
  { name: 'company', label: 'Company', maxLength: 30, autoComplete: 'organization' },
  { name: 'website', label: 'Website', maxLength: 36, placeholder: 'example.com', autoComplete: 'url' },
  { name: 'address', label: 'Address', maxLength: 60, autoComplete: 'street-address' },
]
const empty = Object.fromEntries(fields.map((f) => [f.name, '']))
const placeholders = { name: 'Your Name', title: 'Your Job Title', phone: '+91 00000 00000', email: 'you@example.com' }
const stepLabels = { choose: 'Choose a design', fill: 'Add your details', result: 'Get your card' }

function Steps({ step }) {
  return (
    <ol className="vc-steps">
      {Object.entries(stepLabels).map(([id, label], i) => (
        <li key={id} className={id === step ? 'on' : ''} aria-current={id === step ? 'step' : undefined}>
          <span className="n">{i + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  )
}

function DesignTile({ design, onChoose }) {
  const [flipped, setFlipped] = useState(false)
  const { name, vibe, Front, Back } = design
  return (
    <div className="vc-tile">
      <div className={`vc-flip ${flipped ? 'is-flipped' : ''}`}>
        <div className="inner3d">
          <div className="face" aria-hidden={flipped}><Front d={sample} /></div>
          <div className="face back" aria-hidden={!flipped}><Back d={sample} /></div>
        </div>
      </div>
      <h3>{name}</h3>
      <p>{vibe}</p>
      <div className="vc-row">
        <button type="button" className="vc-btn sm" onClick={() => onChoose(design.id)}>
          Use this design
        </button>
        <button type="button" className="vc-btn ghost sm" onClick={() => setFlipped(!flipped)} aria-pressed={flipped}>
          {flipped ? 'Show front' : 'Show back'}
        </button>
      </div>
    </div>
  )
}

export default function VisitingCard() {
  const [step, setStep] = useState('choose')
  const [designId, setDesignId] = useState(designs[0].id)
  const [data, setData] = useState(empty)
  const [images, setImages] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const frontRef = useRef(null)
  const backRef = useRef(null)

  const design = designs.find((d) => d.id === designId)
  const clean = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.trim()]))
  const preview = { ...clean }
  for (const [k, v] of Object.entries(placeholders)) if (!preview[k]) preview[k] = v
  const fileBase = `${clean.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'my'}-visiting-card`

  const go = (next) => {
    setStep(next)
    window.scrollTo(0, 0)
  }

  const generate = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      // Heavy libraries load only when a card is generated, not when the app opens.
      const { default: html2canvas } = await import('html2canvas')
      // Print version: square corners, no drop shadow, 4x resolution (~384dpi).
      const shot = async (el) =>
        (await html2canvas(el, {
          scale: 4,
          onclone: (doc) => doc.querySelectorAll('.vc').forEach((c) => {
            c.style.borderRadius = '0'
            c.style.boxShadow = 'none'
          }),
        })).toDataURL('image/png')
      setImages({ front: await shot(frontRef.current), back: await shot(backRef.current) })
      go('result')
    } catch {
      setError('Could not generate the card. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const downloadPdf = async () => {
    const { jsPDF } = await import('jspdf')
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'in', format: [3.5, 2] })
    pdf.addImage(images.front, 'PNG', 0, 0, 3.5, 2)
    pdf.addPage([3.5, 2], 'landscape')
    pdf.addImage(images.back, 'PNG', 0, 0, 3.5, 2)
    pdf.save(`${fileBase}.pdf`)
  }

  return (
    <div className="vc-app">
      <div className="inner">
        <Steps step={step} />

        {step === 'choose' && (
          <section aria-labelledby="vc-choose">
            <h2 id="vc-choose" className="vc-title">Choose a card design</h2>
            <p className="vc-lead">{designs.length} designs, each with a front and a back. Previews use sample details.</p>
            <div className="vc-gallery">
              {designs.map((d) => (
                <DesignTile key={d.id} design={d} onChoose={(id) => { setDesignId(id); go('fill') }} />
              ))}
            </div>
          </section>
        )}

        {step === 'fill' && (
          <section className="vc-fill" aria-labelledby="vc-fill">
            <form className="vc-form" onSubmit={generate}>
              <h2 id="vc-fill" className="vc-title">Your details</h2>
              <p className="vc-lead">
                Design: <strong>{design.name}</strong>{' '}
                <button type="button" className="vc-link" onClick={() => go('choose')}>
                  Change
                </button>
              </p>
              {fields.map((f) => (
                <div className="vc-field" key={f.name}>
                  <label htmlFor={`vc-${f.name}`}>
                    {f.label}
                    {f.required ? <span className="req" aria-hidden> *</span> : <span className="opt"> (optional)</span>}
                  </label>
                  <input
                    id={`vc-${f.name}`}
                    name={f.name}
                    type={f.type || 'text'}
                    value={data[f.name]}
                    onChange={(e) => setData({ ...data, [f.name]: e.target.value })}
                    required={f.required}
                    maxLength={f.maxLength}
                    pattern={f.pattern}
                    title={f.hint}
                    placeholder={f.placeholder}
                    autoComplete={f.autoComplete}
                  />
                </div>
              ))}
              {error && <p className="vc-error" role="alert">{error}</p>}
              <button type="submit" className="vc-btn lg" disabled={busy}>
                {busy ? 'Generating…' : 'Generate card'}
              </button>
            </form>

            <div className="vc-preview">
              <p className="vc-side-label">Front · live preview</p>
              <div ref={frontRef} className="vc-capture"><design.Front d={preview} /></div>
              <p className="vc-side-label">Back</p>
              <div ref={backRef} className="vc-capture"><design.Back d={preview} /></div>
            </div>
          </section>
        )}

        {step === 'result' && images && (
          <section aria-labelledby="vc-result">
            <h2 id="vc-result" className="vc-title">Your visiting card is ready</h2>
            <p className="vc-lead">Standard 3.5 × 2 in size, print resolution.</p>
            <div className="vc-result">
              <figure>
                <img src={images.front} alt={`Front of ${clean.name}'s visiting card`} />
                <figcaption>Front</figcaption>
              </figure>
              <figure>
                <img src={images.back} alt={`Back of ${clean.name}'s visiting card`} />
                <figcaption>Back</figcaption>
              </figure>
            </div>
            <div className="vc-row wrap">
              <button type="button" className="vc-btn" onClick={downloadPdf}>Download PDF (front + back)</button>
              <a className="vc-btn ghost" href={images.front} download={`${fileBase}-front.png`}>Front PNG</a>
              <a className="vc-btn ghost" href={images.back} download={`${fileBase}-back.png`}>Back PNG</a>
              <button type="button" className="vc-link" onClick={() => go('fill')}>Edit details</button>
              <button type="button" className="vc-link" onClick={() => go('choose')}>Try another design</button>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
