const rippleSelector = [
  '.forma-v3 button',
  '.forma-v3 [role="button"]',
  '.forma-v3 .v3-nav',
].join(',')

const railSelector = [
  '.forma-v3 .v3-week-strip',
  '.forma-v3 .ref-week-columns',
].join(',')

let progressBar: HTMLDivElement | undefined
let progressFrame = 0

function updateScrollProgress() {
  if (!progressBar) return
  const root = document.documentElement
  const range = root.scrollHeight - window.innerHeight
  const progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0
  progressBar.style.transform = `scaleX(${progress})`
  progressFrame = 0
}

function scheduleScrollProgress() {
  if (progressFrame) return
  progressFrame = window.requestAnimationFrame(updateScrollProgress)
}

function installScrollProgress() {
  if (progressBar || !document.body) return
  progressBar = document.createElement('div')
  progressBar.className = 'forma-reading-progress'
  progressBar.setAttribute('aria-hidden', 'true')
  document.body.append(progressBar)
  updateScrollProgress()
  window.addEventListener('scroll', scheduleScrollProgress, { passive: true })
  window.addEventListener('resize', scheduleScrollProgress, { passive: true })
}

function installButtonFeedback() {
  document.addEventListener('click', (event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    const control = target.closest<HTMLElement>(rippleSelector)
    if (!control || control.matches(':disabled,[aria-disabled="true"]')) return

    const bounds = control.getBoundingClientRect()
    const ripple = document.createElement('span')
    const size = Math.max(bounds.width, bounds.height) * 1.35
    const x = event instanceof MouseEvent ? event.clientX - bounds.left : bounds.width / 2
    const y = event instanceof MouseEvent ? event.clientY - bounds.top : bounds.height / 2

    ripple.className = 'forma-control-ripple'
    ripple.style.width = `${size}px`
    ripple.style.height = `${size}px`
    ripple.style.left = `${x - size / 2}px`
    ripple.style.top = `${y - size / 2}px`
    control.append(ripple)
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true })
  }, true)
}

function markScrollRails(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>(railSelector).forEach((rail) => {
    if (rail.dataset.formaRailReady) return
    rail.dataset.formaRailReady = 'true'
    rail.classList.add('forma-scroll-rail')
    rail.setAttribute('tabindex', rail.hasAttribute('tabindex') ? rail.getAttribute('tabindex')! : '0')
    rail.setAttribute('aria-label', rail.getAttribute('aria-label') || 'Horizontally scrollable content')
  })
}

type TouchDrag = {
  item: HTMLElement
  kind: 'task' | 'project'
  id: string
  startX: number
  startY: number
  timer: number
  active: boolean
  target?: HTMLElement
}

let touchDrag: TouchDrag | null = null

function resetTouchDrag() {
  if (!touchDrag) return
  window.clearTimeout(touchDrag.timer)
  touchDrag.item.classList.remove('forma-touch-dragging')
  touchDrag.item.removeAttribute('aria-grabbed')
  touchDrag.target?.classList.remove('forma-drop-preview')
  document.body.classList.remove('forma-has-touch-drag')
  touchDrag = null
}

function installTouchDrag() {
  document.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch' || !(event.target instanceof Element)) return
    const item = event.target.closest<HTMLElement>('[data-forma-task-drag],[data-forma-project-drag]')
    if (!item) return
    const taskId = item.dataset.formaTaskDrag
    const projectId = item.dataset.formaProjectDrag
    if (!taskId && !projectId) return

    resetTouchDrag()
    const drag: TouchDrag = {
      item,
      kind: taskId ? 'task' : 'project',
      id: taskId || projectId || '',
      startX: event.clientX,
      startY: event.clientY,
      timer: 0,
      active: false,
    }
    drag.timer = window.setTimeout(() => {
      drag.active = true
      item.classList.add('forma-touch-dragging')
      item.setAttribute('aria-grabbed', 'true')
      document.body.classList.add('forma-has-touch-drag')
    }, 430)
    touchDrag = drag
  }, { passive: true })

  document.addEventListener('pointermove', (event) => {
    const drag = touchDrag
    if (!drag || event.pointerType !== 'touch') return
    if (!drag.active) {
      if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 12) resetTouchDrag()
      return
    }
    event.preventDefault()
    const hovered = document.elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>('[data-forma-drop-date],[data-forma-drop-status]') || undefined
    if (hovered !== drag.target) {
      drag.target?.classList.remove('forma-drop-preview')
      drag.target = hovered
      drag.target?.classList.add('forma-drop-preview')
    }
  }, { passive: false })

  document.addEventListener('pointerup', (event) => {
    const drag = touchDrag
    if (!drag || event.pointerType !== 'touch') return
    if (drag.active) {
      const target = document.elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>('[data-forma-drop-date],[data-forma-drop-status]')
      if (drag.kind === 'task' && target?.dataset.formaDropDate) {
        window.dispatchEvent(new CustomEvent('forma:drop-task', {
          detail: { taskId: drag.id, date: target.dataset.formaDropDate },
        }))
      }
      if (drag.kind === 'project' && target?.dataset.formaDropStatus) {
        window.dispatchEvent(new CustomEvent('forma:drop-project', {
          detail: { projectId: drag.id, status: target.dataset.formaDropStatus },
        }))
      }
    }
    resetTouchDrag()
  }, { passive: true })

  document.addEventListener('pointercancel', resetTouchDrag, { passive: true })
}

function startInteractionLayer() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    installTouchDrag()
    installScrollProgress()
    markScrollRails()
    return
  }

  installScrollProgress()
  installButtonFeedback()
  installTouchDrag()
  markScrollRails()

  const appRoot = document.getElementById('root')
  if (!appRoot) return

  const observer = new MutationObserver((records) => {
    records.forEach((record) => {
      record.addedNodes.forEach((node) => {
        if (node instanceof HTMLElement) {
          markScrollRails(node)
          if (node.matches(railSelector)) markScrollRails(node.parentElement ?? node)
        }
      })
    })
  })
  observer.observe(appRoot, { childList: true, subtree: true })
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startInteractionLayer, { once: true })
} else {
  startInteractionLayer()
}
