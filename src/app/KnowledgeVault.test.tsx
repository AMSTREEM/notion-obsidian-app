import { createElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import KnowledgeVault from './KnowledgeVault'

const baseProps={
  notes:[{id:'n1',title:'Market thesis',body:'A differentiated market insight.',space:'Resources',updated:'2026-12-07',capturedAt:'2026-12-06',topic:'Strategy',relatedNoteIds:['n2'],executiveThesis:'Focus on durable customer value.',distillationLevel:'Synthesized' as const}],
  resources:[{id:'r1',title:'Industry report',url:'https://example.com/report',kind:'Article',note:'Reference source',saved:'2026-12-07'}],
  projects:[{id:'p1',title:'Launch project',context:'Build the first release',next:'Ship the prototype',status:'Active' as const,targetDate:'2027-01-15'}],
  today:'2026-12-07',
  onUpdateNote:vi.fn(),onUpdateProject:vi.fn(),onConnect:vi.fn(),onOpenProject:vi.fn(),onArchiveResource:vi.fn()
}

describe('KnowledgeVault',()=>{
  it('renders PARA telemetry, the knowledge index and reference assets',()=>{
    const html=renderToStaticMarkup(createElement(KnowledgeVault,baseProps))
    expect(html).toContain('Knowledge Vault')
    expect(html).toContain('PARA DISTRIBUTION')
    expect(html).toContain('Market thesis')
    expect(html).toContain('Industry report')
    expect(html).toContain('Launch project')
    const donut=html.match(/class=\"kv-donut\" style=\"background:conic-gradient\\(([^\"]+)\\)\"/)?.[1]||''
    expect(donut).not.toContain('200%')
  })
  it('renders the executive distillation editor for a selected note',()=>{
    const html=renderToStaticMarkup(createElement(KnowledgeVault,baseProps))
    expect(html).toContain('EXECUTIVE THESIS')
    expect(html).toContain('KEY SIGNALS')
    expect(html).toContain('FULL SOURCE MATERIAL')
    expect(html).toContain('Synthesized')
  })
})
