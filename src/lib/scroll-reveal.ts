const revealSelector = [
  '.v3-content > section',
  '.v3-content > article',
  '.v3-page-head > *',
  '.ref-home > section',
  '.ref-planner > section',
  '.ref-growth > section',
  '.ref-student > section',
  '.ref-brain > section',
  '.ref-workroom > section',
  '.ref-finance > section',
  '.ref-insights > section',
  '.v3-panel',
  '.v3-record',
  '.v3-note',
  '.v3-task',
  '.v3-week-strip',
  '.home-command-grid > *',
  '.finance-category-card',
  '.finance-month-card',
  '.ref-project-card',
  '.ref-cover-copy > *',
  '.ref-cover-art',
].join(',')

const observed = new WeakSet<Element>()
let observer: IntersectionObserver | undefined
let mutationObserver: MutationObserver | undefined

function revealOrder(element: Element) {
  let order = 0
  let sibling = element.previousElementSibling
  while (sibling && order < 6) {
    if (sibling.matches(revealSelector)) order += 1
    sibling = sibling.previousElementSibling
  }
  return order
}

function scan(root: ParentNode = document) {
  const workspace = document.querySelector('.forma-v3')
  if (!workspace) return
  workspace.classList.add('forma-scroll-reveal-enabled')

  const candidates = Array.from(root.querySelectorAll(revealSelector))
  if (root instanceof Element && root.matches(revealSelector)) candidates.unshift(root)
  candidates.forEach((element) => {
    if (observed.has(element)) return
    observed.add(element)
    element.classList.add('forma-scroll-reveal')
    element.setAttribute('data-forma-reveal', 'pending')
    ;(element as HTMLElement).style.setProperty('--forma-reveal-order', String(revealOrder(element)))
    if (!observer) {
      element.classList.add('is-in-view')
      element.setAttribute('data-forma-reveal', 'shown')
      return
    }
    observer.observe(element)
  })
}

function startScrollReveals() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (!('IntersectionObserver' in window)) return

  observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      const element = entry.target as HTMLElement
      element.classList.add('is-in-view')
      element.setAttribute('data-forma-reveal', 'shown')
      observer?.unobserve(element)
    })
  }, {
    root: null,
    rootMargin: '0px 0px -7% 0px',
    threshold: 0.08,
  })

  scan()
  const appRoot = document.getElementById('root')
  if (appRoot) {
    mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) scan(node)
        })
      })
    })
    mutationObserver.observe(appRoot, { childList: true, subtree: true })
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startScrollReveals, { once: true })
} else {
  startScrollReveals()
}
