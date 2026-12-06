import { useEffect, useMemo, useState } from 'react'

const pillars = [
  { key: 'deen', label: 'Deen' },
  { key: 'physique', label: 'Physique' },
  { key: 'intellect', label: 'Intellect' },
  { key: 'agency', label: 'Agency' },
  { key: 'wealth', label: 'Wealth' },
  { key: 'character', label: 'Character' },
] as const

type Ratings = Record<(typeof pillars)[number]['key'], number | null>
const empty: Ratings = { deen: null, physique: null, intellect: null, agency: null, wealth: null, character: null }
const storageKey = 'forma.v3.life-field-ratings'

export default function LifeField() {
  const [ratings, setRatings] = useState<Ratings>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
      return saved && typeof saved === 'object' ? { ...empty, ...saved } : empty
    } catch { return empty }
  })
  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify(ratings)) }, [ratings])

  const points = useMemo(() => pillars.map((pillar, index) => {
    const angle = (Math.PI * 2 * index / 6) - Math.PI / 2
    const radius = 88 * ((ratings[pillar.key] ?? 0) / 10)
    return { x: 112 + Math.cos(angle) * radius, y: 112 + Math.sin(angle) * radius }
  }), [ratings])
  const assessed = pillars.filter(p => ratings[p.key] !== null).length
  const complete = assessed === pillars.length
  const average = complete ? (pillars.reduce((sum, p) => sum + (ratings[p.key] || 0), 0) / 6).toFixed(1) : null

  return <section className="fh-life-field" aria-labelledby="fh-life-field-title">
    <div className="fh-life-field-intro">
      <span className="fh-eyebrow">YOUR LIFE / SIX DIMENSIONS</span>
      <h2 id="fh-life-field-title">The Life Field</h2>
      <p>A private self-assessment. Set each dimension honestly; this is a reflection tool, not a score of your worth.</p>
      <div className="fh-life-field-stat"><strong>{average ?? '—'}</strong><span>{complete ? 'MEAN SELF-RATING / 10' : 'ASSESS EACH DIMENSION'}</span></div>
      <small className="fh-life-field-note">Your ratings stay in this browser. They are reflection prompts, not measured activity or a judgement of your worth.</small>
    </div>
    <div className="fh-life-field-visual" aria-label={complete ? 'Six-dimension self-assessment radar chart' : 'Radar chart awaiting all six self-assessments'}>
      <svg viewBox="0 0 224 224" role="img" aria-hidden="true">
        {[.25,.5,.75,1].map(scale => <polygon key={scale} points={pillars.map((_,i) => { const a=Math.PI*2*i/6-Math.PI/2; return `${112+Math.cos(a)*88*scale},${112+Math.sin(a)*88*scale}` }).join(' ')} />)}
        {pillars.map((p,i) => { const a=Math.PI*2*i/6-Math.PI/2; return <line key={p.key} x1="112" y1="112" x2={112+Math.cos(a)*88} y2={112+Math.sin(a)*88} /> })}
        {assessed > 0 && <polygon className="fh-life-field-area" points={points.map(p=>`${p.x},${p.y}`).join(' ')} />}
        {points.map((p,i) => <g key={pillars[i].key}><circle cx={p.x} cy={p.y} r="7" className="fh-life-field-point-halo"/><circle cx={p.x} cy={p.y} r="3.5" className={ratings[pillars[i].key] === null ? 'is-unrated' : 'is-rated'} /></g>)}
      </svg>
      <div className="fh-life-field-center"><b>{complete ? '6 / 6' : `${assessed} / 6`}</b><small>ASSESSED</small></div>
    </div>
    <div className="fh-life-field-controls">
      {pillars.map(p => <label key={p.key} className="fh-life-rating">
        <span>{p.label}</span><input type="range" min="0" max="10" step="1" value={ratings[p.key] ?? 0} aria-label={`${p.label} self-rating from 0 to 10`} onChange={e => setRatings(current => ({ ...current, [p.key]: Number(e.target.value) }))} />
        <output>{ratings[p.key] === null ? '—' : ratings[p.key]}</output>
      </label>)}
      <button type="button" className="fh-life-reset" onClick={() => setRatings(empty)}>Reset assessment</button>
    </div>
  </section>
}
