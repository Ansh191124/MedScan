/**
 * api.js — MedScan × Ollama (local LLM)
 *
 * Calls your locally running Ollama instance directly from the browser.
 * Ollama must be running on your machine with a vision model pulled.
 *
 * Setup:
 *   1. Install Ollama → https://ollama.com/download
 *   2. Pull a vision model:
 *        ollama pull llava          (recommended)
 *        ollama pull moondream      (lightweight alternative)
 *   3. Start Ollama:
 *        ollama serve
 *   4. Set model name in .env:
 *        VITE_OLLAMA_MODEL=llava
 *        VITE_OLLAMA_URL=http://localhost:11434
 */

const OLLAMA_URL   = import.meta.env.VITE_OLLAMA_URL  || 'http://localhost:11434'
const OLLAMA_MODEL = import.meta.env.VITE_OLLAMA_MODEL || 'llava'

/* ─── Prompt ─────────────────────────────────────────────── */
const SYSTEM_PROMPT = `You are a pharmaceutical AI assistant. Analyse the medicine in the image and respond ONLY with a valid JSON object — no markdown, no code fences, no explanation outside the JSON.

If no medicine is clearly visible, return:
{"error": "No medicine detected. Please take a clearer photo of the medicine label or packaging."}

Otherwise return exactly this structure (all values in English):
{
  "name": "Full medicine name with strength (e.g. Paracetamol 500mg)",
  "uses": ["use 1", "use 2", "use 3"],
  "dosage": "Dosage instructions as a single string",
  "timing": "When and how often to take it",
  "side_effects": ["side effect 1", "side effect 2", "side effect 3"],
  "warnings": ["warning 1", "warning 2", "warning 3"],
  "interactions": ["drug/substance interaction 1", "interaction 2"]
}

Rules:
- All array fields must have at least 2 items
- Be specific and medically accurate
- Do NOT wrap the JSON in backticks or any other formatting
- Respond with raw JSON only`

/* ─── Helper: File → base64 ──────────────────────────────── */
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload  = () => resolve(reader.result.split(',')[1]) // strip data:...;base64, prefix
    reader.onerror = () => reject(new Error('Failed to read image file.'))
    reader.readAsDataURL(file)
  })
}

/* ─── Main export ────────────────────────────────────────── */

/**
 * scanMedicine
 * Sends the image to Ollama's local vision model and returns
 * structured medicine info as JSON.
 *
 * @param {File} imageFile — captured or uploaded image
 * @returns {Promise<object>} — { name, uses, dosage, timing, side_effects, warnings, interactions }
 */
export async function scanMedicine(imageFile) {
  /* Convert image to base64 (Ollama expects raw base64, no prefix) */
  const base64Image = await fileToBase64(imageFile)

  /* Build Ollama /api/generate payload */
  const payload = {
    model:  OLLAMA_MODEL,
    prompt: SYSTEM_PROMPT,
    images: [base64Image],  // Ollama vision API accepts array of base64 strings
    stream: false,          // wait for full response
    options: {
      temperature: 0.2,     // low temp = more factual, consistent output
      num_predict: 1024,    // max tokens in response
    },
  }

  /* Call Ollama */
  let response
  try {
    response = await fetch(`${OLLAMA_URL}/api/generate`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    })
  } catch {
    throw new Error(
      `Could not reach Ollama at ${OLLAMA_URL}. ` +
      'Make sure Ollama is running ("ollama serve") and CORS is allowed. ' +
      'See README for CORS setup.'
    )
  }

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}))
    const msg = errBody?.error || `Ollama error (HTTP ${response.status})`
    throw new Error(msg)
  }

  const data = await response.json()

  /* Ollama returns the text in data.response */
  const rawText = data?.response

  if (!rawText) {
    throw new Error('Ollama returned an empty response. Please try again.')
  }

  /* Parse JSON — strip any accidental code fences the model might add */
  let parsed
  try {
    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/,      '')
      .replace(/```\s*$/,      '')
      .trim()

    parsed = JSON.parse(cleaned)
  } catch {
    throw new Error(
      'Could not parse model response as JSON. ' +
      'Try a different vision model (e.g. llava:13b) or a clearer image.'
    )
  }

  /* Model signalled no medicine found */
  if (parsed?.error) {
    throw new Error(parsed.error)
  }

  /* Validate minimum required field */
  if (!parsed?.name) {
    throw new Error('No medicine detected. Please try again with a clearer photo of the label.')
  }

  return parsed
}
