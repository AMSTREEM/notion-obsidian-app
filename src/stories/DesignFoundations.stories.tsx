import type { Meta, StoryObj } from '@storybook/react'

function DesignFoundations() {
  return (
    <main style={{ padding: 'clamp(24px, 5vw, 72px)', maxWidth: 1100, margin: '0 auto' }}>
      <p className="eyebrow">FORMA / DESIGN SYSTEM / 001</p>
      <h1 style={{ fontSize: 'clamp(48px, 9vw, 112px)', lineHeight: .92, letterSpacing: '-.075em', fontWeight: 500 }}>
        Quietly <em>distinctive.</em>
      </h1>
      <p style={{ maxWidth: 560, lineHeight: 1.7 }}>
        A component workbench for refining FORMA's existing visual language without replacing its identity.
      </p>
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 40 }}>
        {[
          ['Paper', 'var(--paper)'],
          ['Ink', 'var(--ink)'],
          ['Muted', 'var(--muted)'],
          ['Accent', 'var(--accent)'],
        ].map(([name, token]) => (
          <article key={name} style={{ border: '1px solid var(--line)', padding: 18 }}>
            <div style={{ height: 72, background: token, border: '1px solid var(--line)', marginBottom: 14 }} />
            <strong>{name}</strong>
            <p style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted)' }}>{token}</p>
          </article>
        ))}
      </section>
    </main>
  )
}

const meta = {
  title: 'FORMA/Foundations',
  component: DesignFoundations,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DesignFoundations>

export default meta
type Story = StoryObj<typeof meta>

export const ColourAndType: Story = {}
