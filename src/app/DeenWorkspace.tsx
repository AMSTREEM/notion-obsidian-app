import { useEffect, useState } from 'react'

type PrayerName = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha'
type DailyPractice = { prayers: Record<PrayerName, boolean>; tahajjud: boolean; morningDhikr: boolean; eveningDhikr: boolean }
type HifzEntry = { id: string; date: string; surah: string; pages: number; kind: 'New memorisation' | 'Muraja’ah'; note: string }
type DeenData = { daily: Record<string, DailyPractice>; hifz: HifzEntry[] }
const KEY = 'forma.v3.deen'
const prayers: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']
const foundations = [{number:'01',title:'Shahadah',detail:'Tawhid, sincerity and living by the testimony of faith.'},{number:'02',title:'Salah',detail:'Protect the five obligatory prayers.'},{number:'03',title:'Zakat',detail:'Understand its rulings and fulfil the obligation when due.'},{number:'04',title:'Sawm',detail:'Observe Ramadan and learn the guidance around fasting.'},{number:'05',title:'Hajj',detail:'Learn its obligations and fulfil it when able.'}]
const surahs = ['At-Tawbah', 'Al-Anfal', 'Al-A’raf', 'Al-An’am', 'Al-Ma’idah', 'An-Nisa', 'Ali ‘Imran', 'Al-Baqarah', 'Yunus', 'Hud', 'Yusuf', 'Ar-Ra’d', 'Ibrahim', 'Al-Hijr', 'An-Nahl', 'Al-Isra', 'Al-Kahf', 'Maryam', 'Ta-Ha', 'Al-Anbiya', 'Al-Hajj', 'Al-Mu’minun', 'An-Nur', 'Al-Furqan', 'Ash-Shu’ara', 'An-Naml', 'Al-Qasas', 'Al-‘Ankabut', 'Ar-Rum', 'Luqman', 'As-Sajdah', 'Al-Ahzab', 'Saba', 'Fatir', 'Ya-Sin', 'As-Saffat', 'Sad', 'Az-Zumar', 'Ghafir', 'Fussilat', 'Ash-Shura', 'Az-Zukhruf', 'Ad-Dukhan', 'Al-Jathiyah', 'Al-Ahqaf', 'Muhammad', 'Al-Fath', 'Al-Hujurat', 'Qaf', 'Adh-Dhariyat', 'At-Tur', 'An-Najm', 'Al-Qamar', 'Ar-Rahman', 'Al-Waqi’ah', 'Al-Hadid', 'Al-Mujadilah', 'Al-Hashr', 'Al-Mumtahanah', 'As-Saff', 'Al-Jumu’ah', 'Al-Munafiqun', 'At-Taghabun', 'At-Talaq', 'At-Tahrim', 'Al-Mulk', 'Al-Qalam', 'Al-Haqqah', 'Al-Ma’arij', 'Nuh', 'Al-Jinn', 'Al-Muzzammil', 'Al-Muddaththir', 'Al-Qiyamah', 'Al-Insan', 'Al-Mursalat', 'An-Naba', 'An-Nazi’at', 'Abasa', 'At-Takwir', 'Al-Infitar', 'Al-Mutaffifin', 'Al-Inshiqaq', 'Al-Buruj', 'At-Tariq', 'Al-A’la', 'Al-Ghashiyah', 'Al-Fajr', 'Al-Balad', 'Ash-Shams', 'Al-Layl', 'Ad-Duha', 'Ash-Sharh', 'At-Tin', 'Al-Alaq', 'Al-Qadr', 'Al-Bayyinah', 'Az-Zalzalah', 'Al-Adiyat', 'Al-Qari’ah', 'At-Takathur', 'Al-Asr', 'Al-Humazah', 'Al-Fil', 'Quraysh', 'Al-Ma’un', 'Al-Kawthar', 'Al-Kafirun', 'An-Nasr', 'Al-Masad', 'Al-Ikhlas', 'Al-Falaq', 'An-Nas']
const initial: DeenData = { daily: {}, hifz: [] }
const today = () => { const d = new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0') }
function readData(): DeenData { try { const raw = localStorage.getItem(KEY); return raw ? { ...initial, ...JSON.parse(raw) } : initial } catch { return initial } }
const blankPractice = (): DailyPractice => ({ prayers: { Fajr:false, Dhuhr:false, Asr:false, Maghrib:false, Isha:false }, tahajjud:false, morningDhikr:false, eveningDhikr:false })
export default function DeenWorkspace() {
  const [data,setData] = useState<DeenData>(readData)
  const [surah,setSurah] = useState('Al-Ma’idah')
  const [pages,setPages] = useState('1')
  const [kind,setKind] = useState<HifzEntry['kind']>('New memorisation')
  const [note,setNote] = useState('')
  const day = today()
  const practice = data.daily[day] || blankPractice()
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(data)); window.dispatchEvent(new Event('forma:local-change')) }, [data])
  const updatePractice = (patch: Partial<DailyPractice>) => setData(v => ({ ...v, daily: { ...v.daily, [day]: { ...(v.daily[day] || blankPractice()), ...patch } } }))
  const updatePrayer = (name: PrayerName, checked: boolean) => updatePractice({ prayers: { ...practice.prayers, [name]: checked } })
  const saveHifz = (event: React.FormEvent) => {
    event.preventDefault()
    const amount = Math.max(0, Number(pages) || 0)
    if (!amount) return
    setData(v => ({ ...v, hifz: [{ id: crypto.randomUUID(), date: day, surah, pages: amount, kind, note: note.trim() }, ...v.hifz] }))
    setPages('1'); setNote('')
  }
  const memorised = ['At-Tawbah', 'Al-Anfal', 'Al-A’raf', 'Al-An’am']
  const nextSurahs = ['Al-Ma’idah', 'An-Nisa', 'Ali ‘Imran', 'Al-Baqarah']
  const newPagesLogged = data.hifz.filter(item => item.kind === 'New memorisation').reduce((sum, item) => sum + item.pages, 0)
  const murajaahPagesLogged = data.hifz.filter(item => item.kind === 'Muraja’ah').reduce((sum, item) => sum + item.pages, 0)
  const hifzDays = new Set(data.hifz.map(item => item.date)).size
  const latestSession = data.hifz.slice().sort((a,b) => b.date.localeCompare(a.date))[0]
  return <div className="pillar-workspace deen-workspace">
    <header className="pillar-hero">
      <div><span className="pillar-eyebrow">01 / DEEN · THE FOUNDATION</span><h1>Anchored in <em>faith.</em></h1><p>A private space for worship, Qur’an, learning and remembrance. The system supports your practice; it does not measure your worth.</p></div>
      <div className="pillar-hero-mark"><span>DEEN</span><b>01</b></div>
    </header>
    <section className="pillar-practice">
      <div className="pillar-section-heading"><div><span>DAILY PRACTICE</span><h2>Return to what matters.</h2></div><time>{new Date(day+'T12:00:00').toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})}</time></div>
      <div className="deen-prayer-list">{prayers.map(name => <label key={name} className={practice.prayers[name]?'is-checked':''}><input type="checkbox" checked={practice.prayers[name]} onChange={e=>updatePrayer(name,e.target.checked)}/><span className="deen-check" aria-hidden="true">{practice.prayers[name]?'✓':''}</span><b>{name}</b></label>)}</div>
      <div className="deen-voluntary-list">
        <label><input type="checkbox" checked={practice.tahajjud} onChange={e=>updatePractice({tahajjud:e.target.checked})}/><span><b>Tahajjud</b><small>Voluntary night prayer</small></span></label>
        <label><input type="checkbox" checked={practice.morningDhikr} onChange={e=>updatePractice({morningDhikr:e.target.checked})}/><span><b>Morning adhkar</b><small>Remembrance</small></span></label>
        <label><input type="checkbox" checked={practice.eveningDhikr} onChange={e=>updatePractice({eveningDhikr:e.target.checked})}/><span><b>Evening adhkar</b><small>Remembrance</small></span></label>
      </div>
    </section>
    <section className="deen-foundations">
      <div className="pillar-section-heading"><div><span>THE FIVE PILLARS OF ISLAM</span><h2>The foundations remain central.</h2><p>Obligations and understanding come before optional achievements.</p></div></div>
      <div className="deen-foundation-grid">{foundations.map(item=><article key={item.number}><span>{item.number}</span><h3>{item.title}</h3><p>{item.detail}</p></article>)}</div>
    </section>
    <section className="deen-hifz">
      <div className="pillar-section-heading"><div><span>QUR’AN · HIFZ & MURAJA’AH</span><h2>Memorise with care. Retain with consistency.</h2><p>Current pace: around one page of new memorisation when conditions allow. Revision remains part of the work.</p></div><div className="deen-retention"><b>4–6<span>/10</span></b><small>SELF-ASSESSED RETENTION</small></div></div>
      <div className="deen-hifz-ledger" aria-label="Hifz and revision journal summary">
        <article><span>NEW MEMORISATION</span><strong>{newPagesLogged.toLocaleString(undefined,{maximumFractionDigits:2})}<small> pages logged</small></strong><p>Recorded across {data.hifz.filter(item=>item.kind==='New memorisation').length} sessions</p></article>
        <article><span>MURAJA’AH</span><strong>{murajaahPagesLogged.toLocaleString(undefined,{maximumFractionDigits:2})}<small> pages revised</small></strong><p>Revision is part of retaining what you know</p></article>
        <article><span>ACTIVE JOURNAL DAYS</span><strong>{hifzDays.toLocaleString()}</strong><p>Distinct dates with a Hifz session</p></article>
        <article><span>MOST RECENT SESSION</span><strong className="deen-ledger-latest">{latestSession?latestSession.surah:'—'}</strong><p>{latestSession?latestSession.date+' · '+latestSession.kind:'Your first session will appear here'}</p></article>
      </div>
      <div className="deen-hifz-columns">
        <div className="deen-hifz-path"><span className="pillar-overline">ALREADY MEMORISED</span>{memorised.map((name,i)=><div className="deen-surah-row" key={name}><span>0{i+1}</span><b>{name}</b><small>Needs continued Muraja’ah</small></div>)}<div className="deen-path-divider"/><span className="pillar-overline">NEXT · COMPLETE THE FIRST TEN JUZ</span>{nextSurahs.map((name,i)=><div className="deen-surah-row is-next" key={name}><span>0{i+5}</span><b>{name}</b><small>{i===0?'Next in sequence':'Upcoming'}</small></div>)}<div className="deen-path-divider"/><span className="pillar-overline">THEN CONTINUE FROM YUNUS TO AN-NAS</span><p className="deen-path-note">Continue through the remaining surahs, while maintaining revision of what has already been memorised.</p></div>
        <div className="deen-hifz-log"><span className="pillar-overline">HIFZ JOURNAL</span><h3>Record a session</h3><form onSubmit={saveHifz}><label>Surah<select value={surah} onChange={e=>setSurah(e.target.value)}>{surahs.map(name=><option key={name}>{name}</option>)}</select></label><label>Session type<select value={kind} onChange={e=>setKind(e.target.value as HifzEntry['kind'])}><option>New memorisation</option><option>Muraja’ah</option></select></label><label>Pages<input type="number" min="0.25" step="0.25" value={pages} onChange={e=>setPages(e.target.value)}/></label><label>Notes<input value={note} onChange={e=>setNote(e.target.value)} placeholder="Optional: ayah range or correction to revisit"/></label><button type="submit">Save session <span>↗</span></button></form><div className="deen-recent-sessions"><span className="pillar-overline">RECENT SESSIONS</span>{data.hifz.slice(0,7).map(item=><article key={item.id}><time>{item.date}</time><div><b>{item.kind} · {item.surah}</b><small>{item.pages} page{item.pages===1?'':'s'}{item.note?' · '+item.note:''}</small></div></article>)}{!data.hifz.length&&<p>No sessions recorded yet. Your first entry will appear here.</p>}</div></div>
      </div>
    </section>
  </div>
}
