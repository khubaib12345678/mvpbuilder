import type { NextApiRequest, NextApiResponse } from 'next'

const GEMINI_API = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

async function callGemini(system: string, user: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set')

  const res = await fetch(`${GEMINI_API}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 1024 }
    })
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error?.message ?? 'Gemini API error')
  }

  const data = await res.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
}

function parseJSON(raw: string): any {
  try {
    return JSON.parse(raw.replace(/```json|```/g, '').trim())
  } catch {
    const m = raw.match(/\{[\s\S]*\}/)
    if (m) try { return JSON.parse(m[0]) } catch {}
    return null
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()

  const { idea, featureType, complexity } = req.body
  if (!idea) return res.status(400).json({ error: 'idea is required' })

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  const send = (event: string, data: any) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
  }

  try {
    // STEP 1: PLANNER
    send('step', { step: 'planner', status: 'running', log: 'Analyzing your idea...' })

    const plannerSystem = `You are a precise MVP planner. Return ONLY valid JSON — no markdown, no explanation.
Rules: max 8 files for micro, 12 for standard. One core feature only for micro.
Return exactly this structure:
{
  "appName": "ShortCamelName",
  "description": "one sentence description",
  "pages": ["list of page names"],
  "dataModel": { "tableName": ["fieldName:type"] },
  "apiRoutes": ["/api/route"],
  "featureType": "${featureType}",
  "complexity": "${complexity}"
}`

    const planRaw = await callGemini(plannerSystem, `Idea: ${idea}\nFeature type: ${featureType}\nComplexity: ${complexity}`)
    const plan = parseJSON(planRaw)
    if (!plan) throw new Error('Planner returned invalid JSON')

    send('step', { step: 'planner', status: 'done', log: `Plan ready — ${plan.pages.length} pages, ${Object.keys(plan.dataModel).length} table(s)` })
    send('plan', plan)

    // STEP 2: CRITIC
    send('step', { step: 'critic', status: 'running', log: 'Reviewing scope for MVP fit...' })

    const criticSystem = `You are a strict MVP scope critic. Trim over-engineering. Return same JSON structure + add "criticNotes" field.
Rules:
- Remove: file uploads, webhooks, multi-tenancy, real-time, complex roles
- Keep: auth, 1 CRUD table or 1 AI tool, simple dashboard
- Return ONLY valid JSON`

    const criticRaw = await callGemini(criticSystem, JSON.stringify(plan))
    const criticPlan = parseJSON(criticRaw) ?? plan
    if (!criticPlan.criticNotes) criticPlan.criticNotes = 'Scope looks clean — no changes needed.'

    send('step', { step: 'critic', status: 'done', log: criticPlan.criticNotes })
    send('criticPlan', criticPlan)

    // STEP 3: BUILDER
    send('step', { step: 'builder', status: 'running', log: 'Generating files...' })

    const { buildFiles } = await import('../../lib/generator')
    const files = buildFiles(criticPlan)
    const fileNames = Object.keys(files)

    for (let i = 0; i < fileNames.length; i++) {
      send('file', { name: fileNames[i], index: i, total: fileNames.length })
      await new Promise(r => setTimeout(r, 80))
    }

    send('step', { step: 'builder', status: 'done', log: `${fileNames.length} files generated` })
    send('step', { step: 'preview', status: 'done', log: 'MVP ready to download' })
    send('complete', { plan: criticPlan, files })

  } catch (err: any) {
    send('error', { message: err.message ?? 'Unknown error' })
  } finally {
    res.end()
  }
}
