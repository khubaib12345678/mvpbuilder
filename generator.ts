import { useState, useRef, useEffect, useCallback } from 'react'
import Image from 'next/image'

// ─── Types ───────────────────────────────────────────────────────────────────
type StepStatus = 'idle' | 'running' | 'done' | 'error'
type Step = { id: string; label: string; icon: string; status: StepStatus; log: string }
type ChatMessage = { role: 'user' | 'ai'; content: string; ts: number }
type RecentItem = { id: string; idea: string; appName: string; ts: number; files: Record<string, string>; plan: any }

const INIT_STEPS: Step[] = [
  { id: 'planner', label: 'Planner',  icon: '🧠', status: 'idle', log: 'Scopes idea into a structured plan' },
  { id: 'critic',  label: 'Critic',   icon: '🔍', status: 'idle', log: 'Trims scope to true MVP size'       },
  { id: 'builder', label: 'Builder',  icon: '⚙️', status: 'idle', log: 'Generates production-ready code'   },
  { id: 'preview', label: 'Preview',  icon: '👁',  status: 'idle', log: 'Builds live preview'               },
]

const EXAMPLES = [
  { emoji: '🧾', text: 'Invoice tracker for freelancers' },
  { emoji: '📋', text: 'Kanban board with AI task suggestions' },
  { emoji: '✍️', text: 'AI blog post generator with SEO preview' },
  { emoji: '📦', text: 'Simple inventory management system' },
]

// ─── Sidebar Nav ─────────────────────────────────────────────────────────────
function Sidebar({ active, setActive }: { active: string; setActive: (s: string) => void }) {
  const nav = [
    { id: 'generate', icon: '✨', label: 'Generate' },
    { id: 'recent',   icon: '🕐', label: 'Recent'   },
    { id: 'settings', icon: '⚙️', label: 'Settings'  },
  ]
  return (
    <aside style={{
      width: 220, flexShrink: 0, background: 'var(--bg2)',
      borderRight: '1px solid var(--border)', display: 'flex',
      flexDirection: 'column', height: '100vh', position: 'sticky', top: 0
    }}>
      {/* Logo */}
      <div style={{ padding: '1.25rem 1rem 1rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, overflow: 'hidden', flexShrink: 0, background: '#000', border: '1px solid var(--border2)' }}>
          <img src="/logo.png" alt="Workiway" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <div>
          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15, color: 'var(--text)', letterSpacing: '-0.02em' }}>Workiway</div>
          <div style={{ fontSize: 10, color: 'var(--text3)', letterSpacing: '.04em', textTransform: 'uppercase' }}>MVP Builder</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '1rem .75rem', flex: 1 }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 8, paddingLeft: 8 }}>Menu</div>
        {nav.map(item => (
          <button key={item.id} onClick={() => setActive(item.id)} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
            padding: '9px 12px', borderRadius: 10, border: 'none', cursor: 'pointer',
            marginBottom: 2, textAlign: 'left', transition: 'all .15s',
            background: active === item.id ? 'var(--surface2)' : 'transparent',
            color: active === item.id ? 'var(--text)' : 'var(--text2)',
          }}>
            <span style={{ fontSize: 15 }}>{item.icon}</span>
            <span style={{ fontSize: 13, fontWeight: active === item.id ? 500 : 400 }}>{item.label}</span>
            {active === item.id && (
              <span style={{ marginLeft: 'auto', width: 4, height: 4, borderRadius: '50%', background: 'var(--green)' }} />
            )}
          </button>
        ))}
      </nav>

      {/* Plan badge */}
      <div style={{ padding: '.75rem', borderTop: '1px solid var(--border)' }}>
        <div style={{
          background: 'var(--grad-soft)', border: '1px solid var(--border2)',
          borderRadius: 10, padding: '10px 12px'
        }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--green)', marginBottom: 2 }}>Free Plan</div>
          <div style={{ fontSize: 11, color: 'var(--text2)', lineHeight: 1.5 }}>3 generations/day</div>
          <button style={{
            marginTop: 8, width: '100%', padding: '6px', borderRadius: 7,
            background: 'var(--grad)', border: 'none', cursor: 'pointer',
            fontSize: 11, fontWeight: 600, color: '#000', letterSpacing: '.02em'
          }}>Upgrade · $10/mo</button>
        </div>
      </div>
    </aside>
  )
}

// ─── Step Indicator ───────────────────────────────────────────────────────────
function PipelineSteps({ steps }: { steps: Step[] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {steps.map((step) => (
        <div key={step.id} style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '10px 14px', borderRadius: 10,
          background: step.status === 'done' ? 'rgba(57,232,122,0.06)' :
                      step.status === 'running' ? 'rgba(59,130,246,0.08)' :
                      step.status === 'error' ? 'rgba(239,68,68,0.08)' : 'var(--surface)',
          border: `1px solid ${step.status === 'done' ? 'rgba(57,232,122,0.2)' :
                               step.status === 'running' ? 'rgba(59,130,246,0.25)' :
                               step.status === 'error' ? 'rgba(239,68,68,0.25)' : 'var(--border)'}`,
          transition: 'all .3s'
        }}>
          <div style={{ fontSize: 16, width: 24, textAlign: 'center' }}>
            {step.status === 'done' ? '✅' : step.status === 'running' ? '🔄' : step.status === 'error' ? '❌' : step.icon}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: step.status === 'done' ? 'var(--green)' : step.status === 'running' ? '#60a5fa' : 'var(--text2)' }}>
              {step.label}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 1 }}>{step.log}</div>
          </div>
          {step.status === 'running' && (
            <div style={{ width: 12, height: 12, borderRadius: '50%', border: '2px solid #3b82f6', borderTopColor: 'transparent', animation: 'spin-slow 0.8s linear infinite' }} />
          )}
        </div>
      ))}
    </div>
  )
}

// ─── Chat Panel ───────────────────────────────────────────────────────────────
function ChatPanel({ onGenerate }: { onGenerate: (idea: string) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'ai', content: "Hi! I'm Workiway AI. Tell me your SaaS idea and I'll help you build it. You can ask me anything — I'll guide you through.", ts: Date.now() }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = async () => {
    if (!input.trim() || loading) return
    const userMsg = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMsg, ts: Date.now() }])
    setLoading(true)

    try {
      const apiKey = (window as any).__GEMINI_KEY__ || ''
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.NEXT_PUBLIC_GEMINI_KEY || ''}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: `You are Workiway AI, a helpful SaaS MVP building assistant. Keep responses short and actionable. If user describes an idea, encourage them and ask if they want to generate the MVP. If they say yes or confirm, end your response with exactly: [GENERATE: <their idea in one sentence>]` }] },
          contents: messages.concat({ role: 'user', content: userMsg, ts: Date.now() }).map(m => ({
            role: m.role === 'ai' ? 'model' : 'user',
            parts: [{ text: m.content }]
          })),
          generationConfig: { maxOutputTokens: 300, temperature: 0.7 }
        })
      })
      const data = await res.json()
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "I couldn't process that. Please try again."

      const match = text.match(/\[GENERATE:\s*(.+?)\]/)
      if (match) {
        const cleanText = text.replace(/\[GENERATE:.+?\]/, '').trim()
        setMessages(prev => [...prev, { role: 'ai', content: cleanText + '\n\n✨ Starting generation now...', ts: Date.now() }])
        setTimeout(() => onGenerate(match[1]), 800)
      } else {
        setMessages(prev => [...prev, { role: 'ai', content: text, ts: Date.now() }])
      }
    } catch {
      setMessages(prev => [...prev, { role: 'ai', content: "Connection issue. Please check your API key in settings.", ts: Date.now() }])
    }
    setLoading(false)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)' }} />
        <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text2)' }}>Workiway AI</span>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{
              maxWidth: '85%', padding: '9px 13px', borderRadius: m.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
              background: m.role === 'user' ? 'var(--grad)' : 'var(--surface2)',
              color: m.role === 'user' ? '#000' : 'var(--text)',
              fontSize: 12, lineHeight: 1.6, fontWeight: m.role === 'user' ? 500 : 400,
              border: m.role === 'ai' ? '1px solid var(--border)' : 'none',
              whiteSpace: 'pre-wrap'
            }}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: 4, padding: '8px 12px' }}>
            {[0,1,2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text3)', animation: `blink 1.2s ${i*0.2}s infinite` }} />)}
          </div>
        )}
        <div ref={endRef} />
      </div>
      <div style={{ padding: '10px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
        <input
          value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Ask Workiway AI..."
          style={{
            flex: 1, background: 'var(--surface2)', border: '1px solid var(--border)',
            borderRadius: 8, padding: '8px 12px', fontSize: 12, color: 'var(--text)',
            fontFamily: 'inherit', outline: 'none'
          }}
        />
        <button onClick={send} disabled={!input.trim() || loading} style={{
          width: 34, height: 34, borderRadius: 8, border: 'none', cursor: 'pointer',
          background: input.trim() ? 'var(--grad)' : 'var(--surface3)',
          fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>↑</button>
      </div>
    </div>
  )
}

// ─── Live Preview Panel ────────────────────────────────────────────────────────
function PreviewPanel({ prompt, featureType, result, generating }: {
  prompt: string; featureType: string; result: string; generating: boolean
}) {
  const [activeTab, setActiveTab] = useState<'formatted'|'seo'|'edit'>('formatted')
  const [editVal, setEditVal] = useState('')
  useEffect(() => { if (result) setEditVal(result) }, [result])

  const seoVersion = result ? `<title>${prompt.slice(0,60)}</title>\n<meta name="description" content="${result.slice(0,150)}...">\n<meta name="keywords" content="${prompt.split(' ').slice(0,5).join(', ')}">` : ''

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {generating ? (
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6', animation: 'pulse-ring 1s infinite' }} />
          ) : result ? (
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)' }} />
          ) : (
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--text3)' }} />
          )}
          <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text2)' }}>
            {generating ? 'Generating...' : result ? 'Live Preview' : 'Waiting for input'}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {(['formatted','seo','edit'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: '4px 10px', borderRadius: 6, border: '1px solid var(--border)',
              background: activeTab === tab ? 'var(--surface2)' : 'transparent',
              color: activeTab === tab ? 'var(--text)' : 'var(--text3)',
              fontSize: 11, cursor: 'pointer', fontFamily: 'inherit'
            }}>{tab === 'formatted' ? '✨ Output' : tab === 'seo' ? '🔍 SEO' : '✏️ Edit'}</button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, padding: '1.25rem', overflowY: 'auto' }}>
        {!result && !generating && (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: 0.5 }}>
            <div style={{ fontSize: 32 }}>👁</div>
            <div style={{ fontSize: 13, color: 'var(--text3)', textAlign: 'center' }}>Preview updates instantly as you generate</div>
          </div>
        )}
        {generating && !result && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[1,0.7,0.5,0.3].map((op,i) => (
              <div key={i} style={{ height: 16, borderRadius: 6, background: 'var(--surface2)', opacity: op, animation: 'shimmer 1.5s infinite', backgroundImage: 'linear-gradient(90deg, var(--surface2) 0%, var(--surface3) 50%, var(--surface2) 100%)', backgroundSize: '200% 100%' }} />
            ))}
          </div>
        )}
        {result && activeTab === 'formatted' && (
          <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{result}</div>
        )}
        {result && activeTab === 'seo' && (
          <div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '.06em' }}>SEO Meta Tags</div>
            <pre style={{ fontFamily: 'monospace', fontSize: 12, color: '#a5d6ff', background: '#0d1117', borderRadius: 8, padding: '1rem', lineHeight: 1.7, overflowX: 'auto' }}>{seoVersion}</pre>
          </div>
        )}
        {result && activeTab === 'edit' && (
          <textarea value={editVal} onChange={e => setEditVal(e.target.value)} style={{
            width: '100%', height: '100%', minHeight: 200,
            background: 'var(--surface2)', border: '1px solid var(--border)',
            borderRadius: 8, padding: '10px 12px', fontSize: 12,
            color: 'var(--text)', fontFamily: 'DM Sans, sans-serif',
            lineHeight: 1.7, resize: 'none', outline: 'none'
          }} />
        )}
      </div>
    </div>
  )
}

// ─── Generate Screen ──────────────────────────────────────────────────────────
function GenerateScreen({ onComplete }: { onComplete: (item: RecentItem) => void }) {
  const [idea, setIdea] = useState('')
  const [featureType, setFeatureType] = useState('crud')
  const [complexity, setComplexity] = useState('micro')
  const [steps, setSteps] = useState<Step[]>(INIT_STEPS)
  const [generating, setGenerating] = useState(false)
  const [done, setDone] = useState(false)
  const [files, setFiles] = useState<Record<string, string>>({})
  const [plan, setPlan] = useState<any>(null)
  const [error, setError] = useState('')
  const [activeFile, setActiveFile] = useState('')
  const [activeTab, setActiveTab] = useState<'preview'|'code'|'structure'>('preview')
  const [aiResult, setAiResult] = useState('')
  const [downloading, setDownloading] = useState(false)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [inputMode, setInputMode] = useState<'type'|'paste'>('type')
  const [pastedContent, setPastedContent] = useState('')

  const updateStep = (id: string, update: Partial<Step>) =>
    setSteps(prev => prev.map(s => s.id === id ? { ...s, ...update } : s))

  const generate = useCallback(async (overrideIdea?: string) => {
    const finalIdea = overrideIdea || idea
    if (!finalIdea.trim()) return
    if (overrideIdea) setIdea(overrideIdea)
    setGenerating(true); setDone(false); setError(''); setFiles({}); setPlan(null); setAiResult('')
    setSteps(INIT_STEPS)

    try {
      const res = await fetch('/api/generate-mvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea: finalIdea, featureType, complexity })
      })
      if (!res.body) throw new Error('No stream')
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let raw = ''

      while (true) {
        const { done: sd, value } = await reader.read()
        if (sd) break
        raw += decoder.decode(value, { stream: true })
        const chunks = raw.split('\n\n')
        raw = chunks.pop() ?? ''
        for (const chunk of chunks) {
          const evtLine  = chunk.split('\n').find(l => l.startsWith('event:'))
          const dataLine = chunk.split('\n').find(l => l.startsWith('data:'))
          if (!evtLine || !dataLine) continue
          const evt = evtLine.slice(6).trim()
          try {
            const d = JSON.parse(dataLine.slice(5).trim())
            if (evt === 'step') updateStep(d.step, { status: d.status, log: d.log })
            else if (evt === 'plan' || evt === 'criticPlan') setPlan(d)
            else if (evt === 'complete') {
              setPlan(d.plan); setFiles(d.files)
              setActiveFile(Object.keys(d.files)[0] || '')
              setDone(true)
              setAiResult(d.plan?.description || '')
              buildPreview(d.plan, iframeRef)
              onComplete({ id: Date.now().toString(), idea: finalIdea, appName: d.plan?.appName || 'App', ts: Date.now(), files: d.files, plan: d.plan })
            } else if (evt === 'error') setError(d.message)
          } catch {}
        }
      }
    } catch (e: any) { setError(e.message) }
    setGenerating(false)
  }, [idea, featureType, complexity, onComplete])

  const highlight = (code: string) =>
    code.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/\b(import|export|default|from|const|let|var|async|await|return|if|else|function|type|interface|true|false|null|void)\b/g,'<span style="color:#ff7b72">$1</span>')
      .replace(/('[^']*'|"[^"]*"|`[^`]*`)/g,'<span style="color:#a5d6ff">$1</span>')
      .replace(/(\/\/[^\n]*)/g,'<span style="color:#8b949e">$1</span>')

  const downloadZip = async () => {
    setDownloading(true)
    const res = await fetch('/api/download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ files, appName: plan?.appName || 'workiway-mvp' })
    })
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `${plan?.appName || 'workiway-mvp'}.zip`; a.click()
    URL.revokeObjectURL(url); setDownloading(false)
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>

      {/* ── LEFT: Input + Pipeline ── */}
      <div style={{ width: 340, flexShrink: 0, borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Header */}
        <div style={{ padding: '1.25rem 1.25rem .75rem', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, color: 'var(--text)', marginBottom: 2 }}>Generate MVP</div>
          <div style={{ fontSize: 12, color: 'var(--text3)' }}>Describe your idea or paste content</div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
          {/* Mode toggle */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 12, background: 'var(--surface)', borderRadius: 8, padding: 3, border: '1px solid var(--border)' }}>
            {[{ id: 'type', icon: '✨', label: 'Generate' }, { id: 'paste', icon: '📄', label: 'Paste Input' }].map(m => (
              <button key={m.id} onClick={() => setInputMode(m.id as any)} style={{
                flex: 1, padding: '6px 8px', borderRadius: 6, border: 'none', cursor: 'pointer',
                background: inputMode === m.id ? 'var(--surface2)' : 'transparent',
                color: inputMode === m.id ? 'var(--text)' : 'var(--text3)',
                fontSize: 12, fontFamily: 'inherit', fontWeight: inputMode === m.id ? 500 : 400,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5
              }}>
                <span>{m.icon}</span><span>{m.label}</span>
              </button>
            ))}
          </div>

          {inputMode === 'type' ? (
            <>
              <label style={{ fontSize: 11, fontWeight: 500, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', marginBottom: 6 }}>Your idea</label>
              <textarea value={idea} onChange={e => setIdea(e.target.value)}
                placeholder="e.g. A tool for freelancers to track invoices"
                style={{
                  width: '100%', height: 80, resize: 'none',
                  background: 'var(--surface)', border: '1px solid var(--border2)',
                  borderRadius: 10, padding: '10px 12px', fontSize: 13,
                  color: 'var(--text)', fontFamily: 'DM Sans, sans-serif', lineHeight: 1.5, outline: 'none'
                }}
              />
              {/* Examples */}
              <div style={{ marginTop: 8, marginBottom: 14 }}>
                <div style={{ fontSize: 10, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>Quick examples</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {EXAMPLES.map(ex => (
                    <button key={ex.text} onClick={() => setIdea(ex.text)} style={{
                      textAlign: 'left', padding: '7px 10px', borderRadius: 8, border: '1px solid var(--border)',
                      background: 'transparent', color: 'var(--text2)', fontSize: 12, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 8, transition: 'all .15s'
                    }}>
                      <span>{ex.emoji}</span><span>{ex.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              <label style={{ fontSize: 11, fontWeight: 500, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', marginBottom: 6 }}>Paste content</label>
              <textarea value={pastedContent} onChange={e => { setPastedContent(e.target.value); setIdea(e.target.value.slice(0,200)) }}
                placeholder="Paste any text, brief, or requirements here..."
                style={{
                  width: '100%', height: 120, resize: 'none',
                  background: 'var(--surface)', border: '1px solid var(--border2)',
                  borderRadius: 10, padding: '10px 12px', fontSize: 12,
                  color: 'var(--text)', fontFamily: 'DM Sans, sans-serif', lineHeight: 1.5, outline: 'none',
                  marginBottom: 12
                }}
              />
            </>
          )}

          {/* Options */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
            {[
              { label: 'Feature', key: 'featureType', val: featureType, set: setFeatureType, opts: [['crud','CRUD'], ['ai','AI Tool'], ['both','Both']] },
              { label: 'Size', key: 'complexity', val: complexity, set: setComplexity, opts: [['micro','Micro'], ['standard','Standard']] },
            ].map(({ label, val, set, opts }) => (
              <div key={label}>
                <label style={{ fontSize: 10, fontWeight: 500, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', marginBottom: 5 }}>{label}</label>
                <select value={val} onChange={e => set(e.target.value)} style={{
                  width: '100%', background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 7, padding: '7px 9px', fontSize: 12, color: 'var(--text)', fontFamily: 'DM Sans, sans-serif'
                }}>
                  {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
            ))}
          </div>

          {/* Generate button */}
          <button onClick={() => generate()} disabled={!idea.trim() || generating} style={{
            width: '100%', padding: '12px', borderRadius: 10, border: 'none',
            background: idea.trim() && !generating ? 'var(--grad)' : 'var(--surface2)',
            color: idea.trim() && !generating ? '#000' : 'var(--text3)',
            fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14,
            cursor: idea.trim() && !generating ? 'pointer' : 'not-allowed',
            letterSpacing: '-0.01em', marginBottom: 16
          }}>
            {generating ? '⚙️ Generating...' : '✨ Generate MVP'}
          </button>

          {/* Import Link (future) */}
          <button style={{
            width: '100%', padding: '10px', borderRadius: 10,
            border: '1px dashed var(--border2)', background: 'transparent',
            color: 'var(--text3)', fontSize: 12, cursor: 'not-allowed', display: 'flex',
            alignItems: 'center', justifyContent: 'center', gap: 6
          }}>
            🔗 <span>Import from URL</span> <span style={{ fontSize: 10, background: 'var(--surface2)', padding: '1px 6px', borderRadius: 4 }}>soon</span>
          </button>

          {/* Pipeline */}
          {(generating || done) && (
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 8 }}>Pipeline</div>
              <PipelineSteps steps={steps} />
            </div>
          )}

          {/* Critic notes */}
          {plan?.criticNotes && (
            <div style={{ marginTop: 12, padding: '10px 12px', background: 'rgba(234,179,8,0.06)', border: '1px solid rgba(234,179,8,0.2)', borderRadius: 8, fontSize: 11, color: '#ca8a04', lineHeight: 1.6 }}>
              🔍 {plan.criticNotes}
            </div>
          )}

          {error && (
            <div style={{ marginTop: 12, padding: '10px 12px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, fontSize: 12, color: '#f87171' }}>
              ⚠️ {error}
            </div>
          )}
        </div>

        {/* Download actions */}
        {done && (
          <div style={{ padding: '10px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <button onClick={downloadZip} disabled={downloading} style={{
              width: '100%', padding: '11px', borderRadius: 10, border: 'none',
              background: 'var(--grad)', color: '#000', fontFamily: 'Syne, sans-serif',
              fontWeight: 700, fontSize: 13, cursor: 'pointer'
            }}>
              {downloading ? 'Zipping...' : '📦 Download ZIP'}
            </button>
            <button onClick={() => { setDone(false); setGenerating(false); setFiles({}); setPlan(null); setSteps(INIT_STEPS); setAiResult('') }} style={{
              width: '100%', padding: '8px', borderRadius: 10, border: '1px solid var(--border)',
              background: 'transparent', color: 'var(--text2)', fontSize: 12, cursor: 'pointer'
            }}>Start over</button>
          </div>
        )}
      </div>

      {/* ── MIDDLE: Output ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {done ? (
          <>
            {/* Tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', padding: '0 1rem' }}>
              {(['preview','code','structure'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} style={{
                  padding: '12px 16px', fontSize: 12, fontWeight: 500, border: 'none', background: 'transparent', cursor: 'pointer',
                  color: activeTab === tab ? 'var(--text)' : 'var(--text3)',
                  borderBottom: activeTab === tab ? '2px solid var(--green)' : '2px solid transparent',
                  marginBottom: -1, fontFamily: 'DM Sans, sans-serif'
                }}>
                  {tab === 'preview' ? '👁 Preview' : tab === 'code' ? '💻 Code' : '🗂 Structure'}
                </button>
              ))}
              {plan && <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--green)' }}>✓ {plan.appName} · {Object.keys(files).length} files</div>}
            </div>

            <div style={{ flex: 1, overflow: 'auto' }}>
              {activeTab === 'preview' && (
                <iframe ref={iframeRef} style={{ width: '100%', height: '100%', border: 'none', background: '#fff' }} title="Preview" />
              )}
              {activeTab === 'code' && (
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
                    {Object.keys(files).map(fname => (
                      <button key={fname} onClick={() => setActiveFile(fname)} style={{
                        fontSize: 11, padding: '3px 9px', borderRadius: 20,
                        border: `1px solid ${activeFile === fname ? 'rgba(57,232,122,0.4)' : 'var(--border)'}`,
                        background: activeFile === fname ? 'rgba(57,232,122,0.08)' : 'transparent',
                        color: activeFile === fname ? 'var(--green)' : 'var(--text3)', cursor: 'pointer'
                      }}>{fname.split('/').pop()}</button>
                    ))}
                  </div>
                  <div style={{ flex: 1, overflow: 'auto', background: '#0d1117', padding: '1rem' }}>
                    <div style={{ fontSize: 10, color: '#8b949e', marginBottom: 8 }}>{activeFile}</div>
                    <pre style={{ fontFamily: 'monospace', fontSize: 12, lineHeight: 1.75, color: '#e6edf3', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                      dangerouslySetInnerHTML={{ __html: highlight(files[activeFile] || '') }} />
                  </div>
                </div>
              )}
              {activeTab === 'structure' && plan && (
                <div style={{ padding: '1.25rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {[
                    { title: '📄 Pages', items: plan.pages || [] },
                    { title: '🗄 Tables', items: Object.keys(plan.dataModel || {}) },
                    { title: '🔌 API Routes', items: plan.apiRoutes || [] },
                    { title: '📁 Files', items: Object.keys(files) },
                  ].map(({ title, items }) => (
                    <div key={title} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '1rem' }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text2)', marginBottom: 10 }}>{title}</div>
                      {items.map((item: string) => (
                        <div key={item} style={{ fontSize: 12, color: 'var(--text3)', padding: '4px 0', borderBottom: '1px solid var(--border)', fontFamily: item.includes('/') ? 'monospace' : 'inherit' }}>{item}</div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          /* Welcome / idle state */
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center' }}>
            <img src="/logo.png" alt="Workiway" style={{ width: 72, height: 72, borderRadius: 18, marginBottom: 20, objectFit: 'cover' }} />
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 10 }}>
              <span className="grad-text">Build your MVP</span><br />in 60 seconds.
            </h1>
            <p style={{ fontSize: 14, color: 'var(--text2)', maxWidth: 400, lineHeight: 1.7, marginBottom: 24 }}>
              Describe your SaaS idea on the left. Workiway's 3-agent AI pipeline — Planner, Critic, Builder — generates clean Next.js + Supabase code you own forever.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              {['No lock-in', 'Download ZIP', 'Gemini AI', 'Free to start'].map(tag => (
                <span key={tag} style={{ fontSize: 12, padding: '5px 12px', borderRadius: 20, background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text2)' }}>{tag}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── RIGHT: Split Preview Panel ── */}
      <div style={{ width: 320, flexShrink: 0, borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
        {/* Top half: AI Chat */}
        <div style={{ flex: 1, borderBottom: '1px solid var(--border)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <ChatPanel onGenerate={(ideaText) => { setIdea(ideaText); generate(ideaText) }} />
        </div>
        {/* Bottom half: Live Preview */}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <PreviewPanel prompt={idea} featureType={featureType} result={aiResult} generating={generating} />
        </div>
      </div>

    </div>
  )
}

// ─── Recent Screen ─────────────────────────────────────────────────────────────
function RecentScreen({ items, onOpen }: { items: RecentItem[]; onOpen: (item: RecentItem) => void }) {
  return (
    <div style={{ padding: '1.5rem', maxWidth: 900 }}>
      <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20, marginBottom: 4 }}>Recent Work</div>
      <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 1.5 + 'rem' }}>Your last generated MVPs — click to reopen</div>
      {items.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', background: 'var(--surface)', borderRadius: 14, border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>🕐</div>
          <div style={{ fontSize: 14, color: 'var(--text2)' }}>No generations yet. Go generate your first MVP!</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {items.map(item => (
            <div key={item.id} onClick={() => onOpen(item)} style={{
              background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14,
              padding: '1.25rem', cursor: 'pointer', transition: 'all .2s'
            }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border2)')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 9, background: 'var(--grad-soft)', border: '1px solid var(--border2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>✨</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', fontFamily: 'Syne, sans-serif' }}>{item.appName}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{Object.keys(item.files).length} files</div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5, marginBottom: 10 }}>{item.idea}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: 'var(--text3)' }}>{new Date(item.ts).toLocaleDateString()}</span>
                <span style={{ fontSize: 11, color: 'var(--green)', background: 'rgba(57,232,122,0.08)', padding: '2px 8px', borderRadius: 20, border: '1px solid rgba(57,232,122,0.2)' }}>Reopen →</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Settings Screen ───────────────────────────────────────────────────────────
function SettingsScreen() {
  return (
    <div style={{ padding: '1.5rem', maxWidth: 560 }}>
      <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20, marginBottom: 4 }}>Settings</div>
      <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: '1.5rem' }}>Configure your Workiway workspace</div>
      {[
        { label: 'Gemini API Key', placeholder: 'AIza...', type: 'password', hint: 'Get free at aistudio.google.com' },
        { label: 'Supabase URL', placeholder: 'https://xxx.supabase.co', type: 'text', hint: 'Your Supabase project URL' },
      ].map(field => (
        <div key={field.label} style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text2)', display: 'block', marginBottom: 6 }}>{field.label}</label>
          <input type={field.type} placeholder={field.placeholder} style={{
            width: '100%', background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 8, padding: '9px 12px', fontSize: 13, color: 'var(--text)',
            fontFamily: 'DM Sans, sans-serif', outline: 'none', marginBottom: 4
          }} />
          <div style={{ fontSize: 11, color: 'var(--text3)' }}>{field.hint}</div>
        </div>
      ))}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--grad-soft)', border: '1px solid var(--border2)', borderRadius: 12 }}>
        <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Upgrade to Pro · $10/month</div>
        <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 12 }}>Unlimited generations · GitHub push · Priority support · Early features</div>
        <button style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: 'var(--grad)', color: '#000', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>Upgrade Now</button>
      </div>
    </div>
  )
}

// ─── Preview builder helper ────────────────────────────────────────────────────
function buildPreview(plan: any, iframeRef: React.RefObject<HTMLIFrameElement>) {
  const n = plan?.appName || 'App'
  const tables = plan?.dataModel || {}
  const firstTable = Object.keys(tables)[0] || 'items'
  const fields = (tables[firstTable] || ['name:text']).map((f: string) => f.split(':')[0])
  const feat = plan?.featureType || 'crud'
  const html = `<!DOCTYPE html><html><head><style>
*{box-sizing:border-box;margin:0;padding:0;font-family:system-ui,sans-serif;}
body{background:#f8fafc;display:flex;min-height:100vh;}
.sb{width:180px;background:#0f172a;padding:1.25rem 1rem;flex-shrink:0;}
.logo{color:#f8fafc;font-size:13px;font-weight:700;margin-bottom:1.5rem;}
.nav{padding:6px 10px;border-radius:5px;font-size:12px;color:#94a3b8;cursor:pointer;margin-bottom:2px;}
.nav.a{background:#1e293b;color:#f1f5f9;}
.main{flex:1;}
.bar{background:#fff;border-bottom:1px solid #e2e8f0;padding:.75rem 1.25rem;display:flex;justify-content:space-between;align-items:center;}
.bar-t{font-size:14px;font-weight:700;color:#0f172a;}
.btn{padding:5px 12px;background:#0f172a;color:white;border:none;border-radius:5px;font-size:11px;cursor:pointer;}
.content{padding:1.25rem;}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:1.25rem;}
.stat{background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:.75rem;}
.sl{font-size:10px;color:#64748b;text-transform:uppercase;letter-spacing:.04em;margin-bottom:2px;}
.sv{font-size:18px;font-weight:700;color:#0f172a;}
.tbl{background:#fff;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;}
th{text-align:left;padding:7px 12px;font-size:10px;color:#6b7280;font-weight:500;border-bottom:1px solid #e2e8f0;background:#f8fafc;}
td{padding:8px 12px;font-size:11px;color:#374151;border-bottom:1px solid #f1f5f9;}
.badge{display:inline-block;padding:1px 7px;border-radius:20px;font-size:9px;font-weight:600;}
.bg{background:#dcfce7;color:#166534;}.by{background:#fef9c3;color:#854d0e;}
</style></head><body>
<div class="sb">
  <div class="logo">${n}</div>
  <div class="nav a">Dashboard</div>
  ${feat !== 'crud' ? '<div class="nav">AI Tool</div>' : ''}
  <div class="nav">${firstTable}</div>
  <div class="nav">Settings</div>
</div>
<div class="main">
  <div class="bar"><span class="bar-t">Dashboard</span><button class="btn">+ Add new</button></div>
  <div class="content">
    <div class="stats">
      <div class="stat"><div class="sl">Total</div><div class="sv">24</div></div>
      <div class="stat"><div class="sl">Active</div><div class="sv">18</div></div>
      <div class="stat"><div class="sl">This week</div><div class="sv">6</div></div>
    </div>
    <div class="tbl"><table><thead><tr>${fields.map((f:string)=>`<th>${f}</th>`).join('')}<th>Status</th></tr></thead>
    <tbody>
      <tr>${fields.map(()=>'<td>Sample value</td>').join('')}<td><span class="badge bg">Active</span></td></tr>
      <tr>${fields.map(()=>'<td>Sample value</td>').join('')}<td><span class="badge by">Pending</span></td></tr>
    </tbody></table></div>
  </div>
</div></body></html>`
  setTimeout(() => {
    if (iframeRef.current) {
      const blob = new Blob([html], { type: 'text/html' })
      iframeRef.current.src = URL.createObjectURL(blob)
    }
  }, 400)
}

// ─── ROOT ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [activeNav, setActiveNav] = useState('generate')
  const [recent, setRecent] = useState<RecentItem[]>([])

  const handleComplete = useCallback((item: RecentItem) => {
    setRecent(prev => [item, ...prev.slice(0, 9)])
  }, [])

  const handleOpenRecent = (item: RecentItem) => {
    setActiveNav('generate')
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar active={activeNav} setActive={setActiveNav} />
      <main style={{ flex: 1, overflow: 'hidden' }}>
        {activeNav === 'generate' && <GenerateScreen onComplete={handleComplete} />}
        {activeNav === 'recent'   && <RecentScreen items={recent} onOpen={handleOpenRecent} />}
        {activeNav === 'settings' && <SettingsScreen />}
      </main>
    </div>
  )
}
