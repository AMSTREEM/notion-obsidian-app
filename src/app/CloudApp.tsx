import '../styles/cloud-auth.css'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { createClient } from '@supabase/supabase-js'
import type { Session, User } from '@supabase/supabase-js'
import App from './App'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null
const STORAGE_KEYS = ['forma.profile','forma.tasks','forma.projects','forma.goals','forma.habits','forma.notes','forma.pages','forma.databases'] as const

type WorkspacePayload = Record<string, unknown>
function readLocal(): WorkspacePayload {
  return Object.fromEntries(STORAGE_KEYS.flatMap(key => {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    try { return [[key, JSON.parse(raw)]] } catch { return [] }
  }))
}
function applyPayload(payload: WorkspacePayload) {
  for (const key of STORAGE_KEYS) {
    if (Object.prototype.hasOwnProperty.call(payload, key)) localStorage.setItem(key, JSON.stringify(payload[key]))
  }
}

export default function CloudApp() {
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [workspaceId, setWorkspaceId] = useState<string | null>(null)
  const [workspaceReady, setWorkspaceReady] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState<'signin'|'signup'>('signin')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [syncState, setSyncState] = useState<'saved'|'saving'|'offline'|'error'>('saved')
  const syncInFlight = useRef(false)
  const syncRequested = useRef(false)
  const sessionUserId = useRef<string | null>(null)

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return }
    let active = true
    const applySession = (nextSession: Session | null) => {
      const nextUserId = nextSession?.user.id ?? null
      if (sessionUserId.current !== nextUserId) {
        sessionUserId.current = nextUserId
        setWorkspaceReady(false)
        setWorkspaceId(null)
      }
      setSession(nextSession)
      setAuthReady(true)
    }
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      // Token refreshes and tab-focus session checks must not unload an already-open workspace.
      applySession(nextSession)
    })
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) setMessage(error.message)
      applySession(data.session)
    })
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function prepareWorkspace(user: User) {
      if (!supabase) return
      setWorkspaceReady(false)
      const { data: existing, error: lookupError } = await supabase.from('workspaces').select('id').eq('owner_id', user.id).limit(1).maybeSingle()
      if (lookupError) { if (!cancelled) setMessage(lookupError.message); return }
      let id = existing?.id as string | undefined
      if (!id) {
        const { data: created, error } = await supabase.from('workspaces').insert({ owner_id: user.id, name: 'My FORMA' }).select('id').single()
        if (error) { if (!cancelled) setMessage(error.message); return }
        id = created.id
      }
      const { data: cloudState, error: stateError } = await supabase.from('workspace_state').select('payload').eq('workspace_id', id).maybeSingle()
      if (stateError) { if (!cancelled) setMessage(stateError.message); return }
      if (cloudState?.payload && Object.keys(cloudState.payload as object).length) {
        applyPayload(cloudState.payload as WorkspacePayload)
      } else {
        const initial = readLocal()
        const { error: saveError } = await supabase.from('workspace_state').upsert({ workspace_id: id, owner_id: user.id, payload: initial, version: 1, updated_at: new Date().toISOString() })
        if (saveError) { if (!cancelled) setMessage(saveError.message); return }
      }
      if (!cancelled && id) { setWorkspaceId(id); setWorkspaceReady(true); setMessage('') }
    }
    if (session?.user) void prepareWorkspace(session.user)
    return () => { cancelled = true }
  }, [session?.user?.id])

  const syncWorkspace = useCallback(async () => {
    if (!supabase || !session?.user || !workspaceId || !workspaceReady) return
    if (!navigator.onLine) { setSyncState('offline'); return }
    if (syncInFlight.current) { syncRequested.current = true; return }
    syncInFlight.current = true
    try {
      do {
        syncRequested.current = false
        setSyncState('saving')
        const payload = readLocal()
        const { error } = await supabase.from('workspace_state').upsert({
          workspace_id: workspaceId, owner_id: session.user.id, payload,
          updated_at: new Date().toISOString()
        })
        if (error) {
          setSyncState(navigator.onLine ? 'error' : 'offline')
          setMessage(error.message)
          break
        }
        setSyncState('saved')
        setMessage('')
      } while (syncRequested.current && navigator.onLine)
    } finally {
      syncInFlight.current = false
    }
  }, [session?.user?.id, workspaceId, workspaceReady])

  useLayoutEffect(() => {
    if (!workspaceReady) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const handleChange = () => {
      if (timer) clearTimeout(timer)
      setSyncState(navigator.onLine ? 'saving' : 'offline')
      timer = setTimeout(() => { void syncWorkspace() }, 700)
    }
    const handleOnline = () => { setSyncState('saving'); void syncWorkspace() }
    const handleOffline = () => setSyncState('offline')
    window.addEventListener('forma:local-change', handleChange)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('forma:local-change', handleChange)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      if (timer) clearTimeout(timer)
    }
  }, [workspaceReady, syncWorkspace])

  async function submitAuth(event: FormEvent) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true); setMessage('')
    const result = mode === 'signup'
      ? await supabase.auth.signUp({ email: email.trim(), password })
      : await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (result.error) setMessage(result.error.message)
    else if (mode === 'signup' && !result.data.session) setMessage('Check your email for a confirmation link, then return here to sign in.')
    else setMessage('Account ready. Preparing your workspace…')
  }

  if (!authReady) return <div className="cloud-loading">FORMA <span>Preparing your space…</span></div>
  if (!supabase) return <div className="cloud-auth-shell"><section className="cloud-auth-card"><div className="cloud-brand">FORMA <span>/ ACCOUNT</span></div><h1>Cloud setup<br/><em>needs configuration.</em></h1><p>Add the public Supabase project URL and publishable key to the deployment environment.</p></section></div>
  if (!session) return <div className="cloud-auth-shell"><section className="cloud-auth-card">
    <div className="cloud-brand">FORMA <span>PERSONAL SYSTEM</span></div>
    <div className="cloud-auth-layout">
      <div className="cloud-auth-copy"><div className="cloud-eyebrow">YOUR SPACE, IN SYNC</div><h1>{mode === 'signup' ? <>Start with<br/><em>your own space.</em></> : <>Good to have<br/><em>you back.</em></>}</h1><p>{mode === 'signup' ? 'Create your private FORMA account and keep your workspace with you.' : 'Sign in to pick up where you left off.'}</p><div className="cloud-auth-note"><span>01</span><div><b>One space for everything</b><small>Your plans, projects, notes and progress.</small></div></div><div className="cloud-auth-note"><span>02</span><div><b>Private by default</b><small>Your workspace belongs to you.</small></div></div></div>
      <div className="cloud-auth-form-wrap"><div className="cloud-form-heading"><span>{mode === 'signup' ? 'CREATE ACCOUNT' : 'ACCOUNT ACCESS'}</span><small>EMAIL & PASSWORD</small></div>
        <form onSubmit={submitAuth}><label htmlFor="forma-email">Email address</label><input id="forma-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com"/><label htmlFor="forma-password">Password</label><input id="forma-password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={mode === 'signup' ? 8 : undefined} required value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === 'signup' ? 'At least 8 characters' : 'Enter your password'}/><button className="cloud-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'} <span>↗</span></button></form>
        {message && <div className="cloud-message" role="status">{message}</div>}
        <div className="cloud-switch-row"><span>{mode === 'signup' ? 'Already have an account?' : 'New to FORMA?'}</span><button className="cloud-switch" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setMessage('') }}>{mode === 'signup' ? 'Sign in' : 'Create an account'}</button></div>
      </div>
    </div><div className="cloud-private">PRIVATE BY DEFAULT <i/> BUILT AROUND YOUR LIFE</div>
  </section></div>
  if (!workspaceReady) return <div className="cloud-loading">FORMA <span>{message || 'Preparing your private workspace…'}</span></div>
  return <App accountEmail={session.user.email ?? ''} syncState={syncState} onSignOut={() => { void supabase.auth.signOut() }} />
}
