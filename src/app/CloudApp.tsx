import '../styles/cloud-auth.css'
import { useCallback, useEffect, useState } from 'react'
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
  const [mode, setMode] = useState<'signin'|'signup'>('signup')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [syncState, setSyncState] = useState<'saved'|'saving'|'offline'|'error'>('saved')

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setAuthReady(true) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setWorkspaceReady(false)
      setWorkspaceId(null)
    })
    return () => listener.subscription.unsubscribe()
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
    setSyncState('saving')
    const payload = readLocal()
    const { error } = await supabase.from('workspace_state').upsert({
      workspace_id: workspaceId, owner_id: session.user.id, payload,
      updated_at: new Date().toISOString()
    })
    setSyncState(error ? 'error' : 'saved')
  }, [session?.user?.id, workspaceId, workspaceReady])

  useEffect(() => {
    if (!workspaceReady) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const handleChange = () => {
      if (timer) clearTimeout(timer)
      setSyncState('saving')
      timer = setTimeout(() => { void syncWorkspace() }, 900)
    }
    window.addEventListener('forma:local-change', handleChange)
    return () => { window.removeEventListener('forma:local-change', handleChange); if (timer) clearTimeout(timer) }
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
  if (!session) return <div className="cloud-auth-shell"><section className="cloud-auth-card"><div className="cloud-brand">FORMA <span>/ YOUR SPACE</span></div><div className="cloud-eyebrow">A PERSONAL SYSTEM, READY WHEN YOU ARE</div><h1>{mode === 'signup' ? 'Make this space' : 'Welcome'}<br/><em>{mode === 'signup' ? 'your own.' : 'back.'}</em></h1><p>{mode === 'signup' ? 'Create an account to keep your workspace with you, across devices.' : 'Sign in to continue where you left off.'}</p><form onSubmit={submitAuth}><label>Email address</label><input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/><label>Password</label><input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={8} required value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters"/><button className="cloud-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'} <span>↗</span></button></form>{message && <div className="cloud-message">{message}</div>}<button className="cloud-switch" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setMessage('') }}>{mode === 'signup' ? 'Already have an account? Sign in' : 'New to FORMA? Create an account'}</button><div className="cloud-private">PRIVATE BY DEFAULT · YOUR WORKSPACE IS YOURS</div></section></div>
  if (!workspaceReady) return <div className="cloud-loading">FORMA <span>{message || 'Preparing your private workspace…'}</span></div>
  return <><div className="cloud-account"><span className="cloud-dot"/> {syncState === 'saving' ? 'SAVING' : syncState === 'error' ? 'SYNC ISSUE' : 'CLOUD SAVED'} <span className="cloud-email">{session.user.email}</span><button onClick={() => supabase.auth.signOut()}>Sign out</button></div><App /></>
}
