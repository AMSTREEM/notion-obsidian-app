import '../styles/cloud-auth.css'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { createClient } from '@supabase/supabase-js'
import type { Session, User } from '@supabase/supabase-js'
import App from './App'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null
const STORAGE_KEYS = [
  'forma.profile','forma.tasks','forma.projects','forma.goals','forma.habits','forma.notes','forma.v2.entries','forma.v2.notes','forma.v2.review','forma.v2.learning','forma.v2.projects',
  'forma.pages','forma.databases','forma.student','forma.money.entries','forma.money.budget',
  'forma.v3.tasks','forma.v3.goals','forma.v3.habits','forma.v3.notes','forma.v3.resources','forma.v3.study','forma.v3.courses','forma.v3.classes','forma.v3.study-sessions','forma.v3.course-targets','forma.v3.exam-prep','forma.v3.semester','forma.v3.assignments','forma.v3.projects','forma.v3.money','forma.v3.review','forma.v3.review-records',
  'forma.v3.deen','forma.v3.bad-habits','forma.v3.challenges','forma.v3.skills','forma.v3.focus-sessions','forma.v3.focus-timer','forma.v3.budgets','forma.v3.reference-systems','forma.v3.travel-cycles','forma.v3.brain-views','forma.v3.outputs','forma.v3.output-blocks',
  'forma.work.clients','forma.work.deliverables','forma.work.content','forma.knowledge.sources',
  'forma.appearance.preset','forma.appearance.dark','forma.appearance.density','forma.calendar.layout','forma.walkthrough.completed','forma.force.memory','knightfall.studentos.recall.v1','knightfall.lifeos.private.v1'
] as const
// These records were introduced after the first cloud-sync version. Preserve existing
// browser copies once when upgrading an older cloud snapshot that has no matching key.
const LEGACY_LOCAL_KEYS = [
  'knightfall.studentos.recall.v1','knightfall.lifeos.private.v1',
  'forma.v3.review-records','forma.v3.deen',
  'forma.money.entries','forma.money.budget','forma.work.clients','forma.work.deliverables',
  'forma.v3.bad-habits','forma.v3.challenges','forma.v3.skills','forma.v3.focus-sessions','forma.v3.focus-timer','forma.v3.budgets','forma.v3.reference-systems','forma.v3.travel-cycles','forma.v3.brain-views','forma.v3.outputs','forma.v3.output-blocks',
  'forma.work.content','forma.knowledge.sources','forma.appearance.preset','forma.appearance.dark','forma.appearance.density','forma.force.memory',
  'forma.calendar.layout','forma.walkthrough.completed'
] as const

type WorkspacePayload = Record<string, unknown>
const pendingKey = (workspaceId: string) => `forma.pending-sync.${workspaceId}`
const baseKey = (workspaceId: string) => `forma.sync-base.${workspaceId}`
const versionKey = (workspaceId: string) => `forma.cloud-version.${workspaceId}`
const workspaceCacheKey = (userId: string) => `forma.workspace-id.${userId}`
import { mergeThreeWay, same } from './workspaceMerge'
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
function restoreAccountBackup(userId: string, workspaceId: string): boolean {
  try {
    const raw = localStorage.getItem('forma.account-backup.' + userId)
    if (!raw) return false
    const backup = JSON.parse(raw) as { userId?: string; workspaceId?: string | null; payload?: WorkspacePayload }
    if (backup.userId !== userId || backup.workspaceId !== workspaceId || !backup.payload || typeof backup.payload !== 'object') return false
    applyPayload(backup.payload)
    return true
  } catch {
    return false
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
    let authEventObserved = false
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
      authEventObserved = true
      // Token refreshes and tab-focus session checks must not unload an already-open workspace.
      applySession(nextSession)
    })
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active || authEventObserved) return
      if (error) setMessage(error.message)
      applySession(data.session)
    })
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function prepareWorkspace(user: User) {
      if (!supabase || cancelled || sessionUserId.current !== user.id) return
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
        // Keep the previous workspace's pending marker: its account backup and
        // queued-sync state must remain recoverable if the user signs back in.
        for (const key of STORAGE_KEYS) localStorage.removeItem(key)
      }
      localStorage.setItem('forma.active-user', user.id)
      const cachedId = localStorage.getItem(workspaceCacheKey(user.id))
      const { data: existing, error: lookupError } = await supabase.from('workspaces').select('id').eq('owner_id', user.id).limit(1).maybeSingle()
      if (cancelled || sessionUserId.current !== user.id) return
      if (lookupError) {
        if (!navigator.onLine && cachedId) {
          if (cancelled || sessionUserId.current !== user.id) return
          restoreAccountBackup(user.id, cachedId)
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
        if (cancelled || sessionUserId.current !== user.id) return
        if (error) { if (!cancelled) setMessage(error.message); return }
        id = created.id
      }
      let { data: cloudState, error: stateError } = await supabase.from('workspace_state').select('payload,version').eq('workspace_id', id).maybeSingle()
      if (cancelled || sessionUserId.current !== user.id) return
      if (stateError) {
        if (!navigator.onLine && cachedId) {
          if (cancelled || sessionUserId.current !== user.id) return
          restoreAccountBackup(user.id, cachedId)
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
        if (cancelled || sessionUserId.current !== user.id) return
        if (insertError && insertError.code !== '23505') { if (!cancelled) setMessage(insertError.message); return }
        if (inserted) cloudState = inserted
        else {
          const retry = await supabase.from('workspace_state').select('payload,version').eq('workspace_id', id).maybeSingle()
          if (cancelled || sessionUserId.current !== user.id) return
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
      let hasPendingLocalChanges = localStorage.getItem(pendingKey(id)) === '1'
      if (hasPendingLocalChanges) {
        const restored = restoreAccountBackup(user.id, id)
        // If an old pending marker survived but neither local data nor its
        // account backup exists, prefer the authoritative cloud copy over
        // syncing an empty workspace.
        if (!restored && Object.keys(readLocal()).length === 0) {
          applyPayload(cloudState.payload as WorkspacePayload)
          localStorage.removeItem(pendingKey(id))
          hasPendingLocalChanges = false
        }
      }
      if (!hasPendingLocalChanges) {
        const cloudPayload = cloudState.payload as WorkspacePayload
        const localPayload = readLocal()
        const upgradedPayload: WorkspacePayload = { ...cloudPayload }
        // Older releases did not include these modules in cloud snapshots. If the
        // current account still has a browser copy, retain it instead of deleting it.
        for (const key of LEGACY_LOCAL_KEYS) {
          if (!Object.prototype.hasOwnProperty.call(cloudPayload, key) && Object.prototype.hasOwnProperty.call(localPayload, key)) {
            upgradedPayload[key] = localPayload[key]
          }
        }
        applyPayload(upgradedPayload)
      } else setSyncState(navigator.onLine ? 'saving' : 'offline')
      if (!cancelled && id) { setWorkspaceId(id); setWorkspaceReady(true); setMessage('') }
    }
    if (session?.user) void prepareWorkspace(session.user)
    return () => { cancelled = true }
  }, [session?.user?.id])

  const syncWorkspace = useCallback(async () => {
    if (!supabase || !session?.user || sessionUserId.current !== session.user.id || !workspaceId || !workspaceReady || conflictRef.current) return
    if (!navigator.onLine) { setSyncState('offline'); return }
    if (syncInFlight.current) { syncRequested.current = true; return }
    syncInFlight.current = true
    const syncUserId = session.user.id
    const syncWorkspaceId = workspaceId
    const isCurrentSync = () => sessionUserId.current === syncUserId && workspaceId === syncWorkspaceId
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
        if (!isCurrentSync()) break
        if (error) {
          setSyncState(navigator.onLine ? 'error' : 'offline')
          setMessage(error.message)
          break
        }
        if (!data) {
          const latest = await supabase.from('workspace_state').select('payload,version').eq('workspace_id', workspaceId).maybeSingle()
          if (!isCurrentSync()) break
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
          if (!isCurrentSync()) break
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
      const accountChangedDuringSync = sessionUserId.current !== syncUserId
      const retryQueuedForNextAccount = accountChangedDuringSync && syncRequested.current
      if (accountChangedDuringSync) syncRequested.current = false
      syncInFlight.current = false
      // A new account may have queued its pending snapshot while the previous
      // account's request was still in flight. Wake the new workspace listener.
      if (retryQueuedForNextAccount && navigator.onLine) window.dispatchEvent(new Event('online'))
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
    const requestedUserId = session.user.id
    const requestedWorkspaceId = workspaceId
    const { data, error } = await supabase.from('workspace_state').select('payload,version').eq('workspace_id', requestedWorkspaceId).maybeSingle()
    if (sessionUserId.current !== requestedUserId) return
    if (error || !data) { setMessage(error?.message || 'Could not retrieve the latest cloud version.'); return }
    const localBackup = {
      format: 'forma-conflict-backup',
      exportedAt: new Date().toISOString(),
      workspaceId: requestedWorkspaceId,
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
    <div className="cloud-brand">FORMA <span>POWER UNDER CONTROL</span></div>
    <div className="cloud-auth-layout">
      <div className="cloud-auth-copy"><div className="cloud-eyebrow">YOUR SPACE, IN SYNC</div><h1>{mode === 'signup' ? <>Start with<br/><em>your own space.</em></> : <>Good to have<br/><em>you back.</em></>}</h1><p>{mode === 'signup' ? 'Create your private FORMA account and keep your workspace with you.' : 'Sign in to pick up where you left off.'}</p><div className="cloud-auth-note"><span>01</span><div><b>Six pillars, one private system</b><small>Your faith, strength, knowledge, work, wealth and character.</small></div></div><div className="cloud-auth-note"><span>02</span><div><b>Private by default</b><small>Your workspace belongs to you.</small></div></div></div>
      <div className="cloud-auth-form-wrap"><div className="cloud-form-heading"><span>{mode === 'signup' ? 'CREATE ACCOUNT' : 'ACCOUNT ACCESS'}</span><small>EMAIL & PASSWORD</small></div>
        <form onSubmit={submitAuth}><label htmlFor="forma-email">Email address</label><input id="forma-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com"/><label htmlFor="forma-password">Password</label><input id="forma-password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={mode === 'signup' ? 8 : undefined} required value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === 'signup' ? 'At least 8 characters' : 'Enter your password'}/><button className="cloud-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'} <span>↗</span></button></form>
        {message && <div className="cloud-message" role="status">{message}</div>}
        <div className="cloud-switch-row"><span>{mode === 'signup' ? 'Already have an account?' : 'New to FORMA?'}</span><button className="cloud-switch" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setMessage('') }}>{mode === 'signup' ? 'Sign in' : 'Create an account'}</button></div>
      </div>
    </div><div className="cloud-private">PRIVATE BY DEFAULT <i/> BUILT AROUND YOUR LIFE</div>
  </section></div>
  if (!workspaceReady) return <div className="cloud-loading">FORMA <span>{message || 'Preparing your private workspace…'}</span></div>
  return <App accountEmail={session.user.email ?? ''} accessToken={session.access_token} syncState={syncState} hasConflict={hasConflict} onReloadCloud={reloadCloudVersion} onDownloadLocalCopy={downloadLocalCopy} onSignOut={() => { void supabase.auth.signOut() }} />
}
