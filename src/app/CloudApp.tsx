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
const pendingKey = (workspaceId: string) => `forma.pending-sync.${workspaceId}`
const baseKey = (workspaceId: string) => `forma.sync-base.${workspaceId}`
const versionKey = (workspaceId: string) => `forma.cloud-version.${workspaceId}`
const workspaceCacheKey = (userId: string) => `forma.workspace-id.${userId}`
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
function mergeThreeWay(base: unknown, local: unknown, remote: unknown, path = 'workspace'): { value: unknown; conflicts: string[] } {
  const missing = Symbol('missing')
  const merge = (b: any, l: any, r: any, p: string): { value: any; conflicts: string[] } => {
    if (same(l, r)) return { value: l, conflicts: [] }
    if (same(l, b)) return { value: r, conflicts: [] }
    if (same(r, b)) return { value: l, conflicts: [] }
    const isObject = (v: any) => v !== null && typeof v === 'object' && !Array.isArray(v)
    if (isObject(l) && isObject(r) && (isObject(b) || b === missing)) {
      const out: Record<string, unknown> = {}
      const conflicts: string[] = []
      const keys = new Set([...Object.keys(b === missing ? {} : b), ...Object.keys(l), ...Object.keys(r)])
      for (const key of keys) {
        const bv = b !== missing && Object.prototype.hasOwnProperty.call(b, key) ? b[key] : missing
        const lv = Object.prototype.hasOwnProperty.call(l, key) ? l[key] : missing
        const rv = Object.prototype.hasOwnProperty.call(r, key) ? r[key] : missing
        const result = merge(bv, lv, rv, `${p}.${key}`)
        if (result.value !== missing) out[key] = result.value
        conflicts.push(...result.conflicts)
      }
      return { value: out, conflicts }
    }
    const isEntityArray = (v: any) => Array.isArray(v) && v.every(item => isObject(item) && typeof item.id === 'string')
    if (isEntityArray(l) && isEntityArray(r) && (b === missing || isEntityArray(b))) {
      const bm = new Map((b === missing ? [] : b).map((item: any) => [item.id, item]))
      const lm = new Map(l.map((item: any) => [item.id, item]))
      const rm = new Map(r.map((item: any) => [item.id, item]))
      const ids = new Set([...bm.keys(), ...lm.keys(), ...rm.keys()])
      const out: any[] = []; const conflicts: string[] = []
      for (const id of ids) {
        const result = merge(bm.has(id) ? bm.get(id) : missing, lm.has(id) ? lm.get(id) : missing, rm.has(id) ? rm.get(id) : missing, `${p}[${id}]`)
        if (result.value !== missing) out.push(result.value)
        conflicts.push(...result.conflicts)
      }
      return { value: out, conflicts }
    }
    return { value: l, conflicts: [p] }
  }
  const result = merge(base === undefined ? missing : base, local === undefined ? missing : local, remote === undefined ? missing : remote, path)
  return { value: result.value === missing ? {} : result.value, conflicts: result.conflicts }
}
function readLocal(): WorkspacePayload {
  return Object.fromEntries(STORAGE_KEYS.flatMap(key => {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    try { return [[key, JSON.parse(raw)]] } catch { return [] }
  }))
}
function applyPayload(payload: WorkspacePayload) {
  // A cloud snapshot is a complete workspace snapshot: remove absent keys so
  // data from another account or an older snapshot cannot remain in the UI.
  for (const key of STORAGE_KEYS) localStorage.removeItem(key)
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
  const [syncState, setSyncState] = useState<'saved'|'saving'|'offline'|'error'|'conflict'>('saved')
  const [hasConflict, setHasConflict] = useState(false)
  const cloudVersion = useRef<number | null>(null)
  const conflictRef = useRef(false)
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
        cloudVersion.current = null
        conflictRef.current = false
        setHasConflict(false)
        setSyncState('saved')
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
      const previousUserId = localStorage.getItem('forma.active-user')
      if (previousUserId && previousUserId !== user.id) {
        const previousWorkspaceId = localStorage.getItem(workspaceCacheKey(previousUserId))
        const previousPayload = readLocal()
        // Preserve the previous account's unsynced browser data separately,
        // then clear the shared app keys before loading the next account.
        localStorage.setItem('forma.account-backup.' + previousUserId, JSON.stringify({
          format: 'forma-account-switch-backup',
          exportedAt: new Date().toISOString(),
          userId: previousUserId,
          workspaceId: previousWorkspaceId,
          payload: previousPayload
        }))
        if (previousWorkspaceId) localStorage.removeItem(pendingKey(previousWorkspaceId))
        for (const key of STORAGE_KEYS) localStorage.removeItem(key)
      }
      localStorage.setItem('forma.active-user', user.id)
      const cachedId = localStorage.getItem(workspaceCacheKey(user.id))
      const { data: existing, error: lookupError } = await supabase.from('workspaces').select('id').eq('owner_id', user.id).limit(1).maybeSingle()
      if (lookupError) {
        if (!navigator.onLine && cachedId) {
          const cachedVersion = Number(localStorage.getItem(versionKey(cachedId)) || 0)
          cloudVersion.current = cachedVersion || null
          setWorkspaceId(cachedId); setWorkspaceReady(true); setSyncState('offline')
          setMessage('Offline mode — your saved workspace is available on this device.')
          return
        }
        if (!cancelled) setMessage(lookupError.message); return
      }
      let id = existing?.id as string | undefined
      if (!id) {
        const { data: created, error } = await supabase.from('workspaces').insert({ owner_id: user.id, name: 'My FORMA' }).select('id').single()
        if (error) { if (!cancelled) setMessage(error.message); return }
        id = created.id
      }
      let { data: cloudState, error: stateError } = await supabase.from('workspace_state').select('payload,version').eq('workspace_id', id).maybeSingle()
      if (stateError) {
        if (!navigator.onLine && cachedId) {
          const cachedVersion = Number(localStorage.getItem(versionKey(cachedId)) || 0)
          cloudVersion.current = cachedVersion || null
          setWorkspaceId(cachedId); setWorkspaceReady(true); setSyncState('offline')
          setMessage('Offline mode — your saved workspace is available on this device.')
          return
        }
        if (!cancelled) setMessage(stateError.message); return
      }
      if (!cloudState) {
        const initial = readLocal()
        const { data: inserted, error: insertError } = await supabase.from('workspace_state').insert({
          workspace_id: id, owner_id: user.id, payload: initial, version: 1, updated_at: new Date().toISOString()
        }).select('payload,version').single()
        if (insertError && insertError.code !== '23505') { if (!cancelled) setMessage(insertError.message); return }
        if (inserted) cloudState = inserted
        else {
          const retry = await supabase.from('workspace_state').select('payload,version').eq('workspace_id', id).maybeSingle()
          if (retry.error || !retry.data) { if (!cancelled) setMessage(retry.error?.message || 'Could not load your cloud workspace.'); return }
          cloudState = retry.data
        }
      }
      if (cancelled) return
      if (!id) { if (!cancelled) setMessage('Could not identify your workspace.'); return }
      cloudVersion.current = Number(cloudState.version)
      localStorage.setItem(workspaceCacheKey(user.id), id)
      localStorage.setItem(versionKey(id), String(cloudState.version))
      localStorage.setItem(baseKey(id), JSON.stringify(cloudState.payload))
      // A pending local snapshot must survive reloads; never replace it with cloud data on startup.
      const hasPendingLocalChanges = localStorage.getItem(pendingKey(id)) === '1'
      if (!hasPendingLocalChanges) applyPayload(cloudState.payload as WorkspacePayload)
      else setSyncState(navigator.onLine ? 'saving' : 'offline')
      if (!cancelled && id) { setWorkspaceId(id); setWorkspaceReady(true); setMessage('') }
    }
    if (session?.user) void prepareWorkspace(session.user)
    return () => { cancelled = true }
  }, [session?.user?.id])

  const syncWorkspace = useCallback(async () => {
    if (!supabase || !session?.user || !workspaceId || !workspaceReady || conflictRef.current) return
    if (!navigator.onLine) { setSyncState('offline'); return }
    if (syncInFlight.current) { syncRequested.current = true; return }
    syncInFlight.current = true
    try {
      do {
        syncRequested.current = false
        if (conflictRef.current) break
        setSyncState('saving')
        const expectedVersion = cloudVersion.current
        if (expectedVersion === null) { setSyncState('error'); setMessage('Cloud version is unavailable. Please reload before editing.'); break }
        const payload = readLocal()
        const { data, error } = await supabase.from('workspace_state')
          .update({ payload, version: expectedVersion + 1, updated_at: new Date().toISOString() })
          .eq('workspace_id', workspaceId)
          .eq('version', expectedVersion)
          .select('version')
          .maybeSingle()
        if (error) {
          setSyncState(navigator.onLine ? 'error' : 'offline')
          setMessage(error.message)
          break
        }
        if (!data) {
          const latest = await supabase.from('workspace_state').select('payload,version').eq('workspace_id', workspaceId).maybeSingle()
          if (latest.error || !latest.data) {
            setSyncState('error'); setMessage(latest.error?.message || 'Could not retrieve the latest cloud version.'); break
          }
          const baseRaw = localStorage.getItem(baseKey(workspaceId))
          if (!baseRaw) {
            conflictRef.current = true; setHasConflict(true); setSyncState('conflict')
            setMessage('A newer cloud version exists, but this device has no merge base. Your local work is preserved.')
            break
          }
          const merged = mergeThreeWay(JSON.parse(baseRaw), payload, latest.data.payload, 'workspace')
          if (merged.conflicts.length) {
            conflictRef.current = true; syncRequested.current = false; setHasConflict(true); setSyncState('conflict')
            setMessage('Some items changed in both places. Your local work is safe; review the conflict before continuing.')
            break
          }
          const remoteVersion = Number(latest.data.version)
          const mergeWrite = await supabase.from('workspace_state')
            .update({ payload: merged.value, version: remoteVersion + 1, updated_at: new Date().toISOString() })
            .eq('workspace_id', workspaceId).eq('version', remoteVersion).select('version').maybeSingle()
          if (mergeWrite.error) { setSyncState('error'); setMessage(mergeWrite.error.message); break }
          if (!mergeWrite.data) {
            conflictRef.current = true; setHasConflict(true); setSyncState('conflict')
            setMessage('The cloud changed again during merging. Your local work is preserved; retry after reviewing the latest version.')
            break
          }
          // Reconcile edits that arrived while the merge write was in flight.
          // Then reload from the reconciled local snapshot so React state also
          // receives remote-only additions instead of leaving them storage-only.
          const latestLocal = readLocal()
          const reconciled = mergeThreeWay(payload, latestLocal, merged.value, 'workspace')
          if (reconciled.conflicts.length) {
            cloudVersion.current = Number(mergeWrite.data.version)
            localStorage.setItem(baseKey(workspaceId), JSON.stringify(merged.value))
            localStorage.setItem(versionKey(workspaceId), String(mergeWrite.data.version))
            conflictRef.current = true; setHasConflict(true); setSyncState('conflict')
            setMessage('An item changed again while the workspace was merging. Your local edits are preserved for review.')
            break
          }
          applyPayload(reconciled.value as WorkspacePayload)
          cloudVersion.current = Number(mergeWrite.data.version)
          localStorage.setItem(baseKey(workspaceId), JSON.stringify(merged.value))
          localStorage.setItem(versionKey(workspaceId), String(mergeWrite.data.version))
          if (same(reconciled.value, merged.value)) localStorage.removeItem(pendingKey(workspaceId))
          else localStorage.setItem(pendingKey(workspaceId), '1')
          syncRequested.current = false
          setSyncState(same(reconciled.value, merged.value) ? 'saved' : 'saving')
          setMessage('')
          window.location.reload()
          break
        }
        cloudVersion.current = Number(data.version)
        localStorage.setItem(baseKey(workspaceId), JSON.stringify(payload))
        localStorage.setItem(versionKey(workspaceId), String(data.version))
        if (!syncRequested.current) localStorage.removeItem(pendingKey(workspaceId))
        setSyncState(syncRequested.current ? 'saving' : 'saved')
        setMessage('')
      } while (syncRequested.current && navigator.onLine && !conflictRef.current)
    } finally {
      syncInFlight.current = false
    }
  }, [session?.user?.id, workspaceId, workspaceReady])

  const downloadLocalCopy = useCallback(() => {
    const backup = {
      format: 'forma-conflict-backup',
      exportedAt: new Date().toISOString(),
      workspaceId,
      reason: 'Unsynced local workspace preserved after a cloud version conflict',
      payload: readLocal()
    }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `forma-local-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
  }, [workspaceId])

  const reloadCloudVersion = useCallback(async () => {
    if (!supabase || !workspaceId || !session?.user) return
    const { data, error } = await supabase.from('workspace_state').select('payload,version').eq('workspace_id', workspaceId).maybeSingle()
    if (error || !data) { setMessage(error?.message || 'Could not retrieve the latest cloud version.'); return }
    const localBackup = {
      format: 'forma-conflict-backup',
      exportedAt: new Date().toISOString(),
      workspaceId,
      reason: 'Automatic safety copy created before loading the latest cloud version',
      payload: readLocal()
    }
    localStorage.setItem('forma.conflict-backup', JSON.stringify(localBackup))
    localStorage.removeItem(pendingKey(workspaceId))
    applyPayload(data.payload as WorkspacePayload)
    cloudVersion.current = Number(data.version)
    localStorage.setItem(baseKey(workspaceId), JSON.stringify(data.payload))
    localStorage.setItem(versionKey(workspaceId), String(data.version))
    conflictRef.current = false
    setHasConflict(false)
    setSyncState('saved')
    window.location.reload()
  }, [session?.user?.id, workspaceId])

  useLayoutEffect(() => {
    if (!workspaceReady) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const handleChange = () => {
      if (conflictRef.current) return
      localStorage.setItem(pendingKey(workspaceId!), '1')
      if (timer) clearTimeout(timer)
      setSyncState(navigator.onLine ? 'saving' : 'offline')
      timer = setTimeout(() => { void syncWorkspace() }, 700)
    }
    const handleOnline = () => { if (!conflictRef.current) { setSyncState('saving'); void syncWorkspace() } }
    const handleOffline = () => setSyncState('offline')
    window.addEventListener('forma:local-change', handleChange)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    if (localStorage.getItem(pendingKey(workspaceId!)) === '1' && navigator.onLine) void syncWorkspace()
    return () => {
      window.removeEventListener('forma:local-change', handleChange)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      if (timer) clearTimeout(timer)
    }
  }, [workspaceReady, workspaceId, syncWorkspace])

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
  return <App accountEmail={session.user.email ?? ''} syncState={syncState} hasConflict={hasConflict} onReloadCloud={reloadCloudVersion} onDownloadLocalCopy={downloadLocalCopy} onSignOut={() => { void supabase.auth.signOut() }} />
}
