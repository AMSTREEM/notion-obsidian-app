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

function startInteractionLayer() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    installScrollProgress()
    markScrollRails()
    return
  }

  installScrollProgress()
  installButtonFeedback()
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
