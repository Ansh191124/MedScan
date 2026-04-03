/**
 * api.js — MedScan × Ollama (local LLM) & Google Generative AI (Gemini)
 *
 * Supports two AI backends:
 *   1. Ollama (local, requires setup)
 *   2. Google Generative AI / Gemini (cloud, requires API key)
 *
 * Setup for Ollama:
 *   1. Install Ollama → https://ollama.com/download
 *   2. Pull a vision model:
 *        ollama pull llava          (recommended)
 *        ollama pull moondream      (lightweight alternative)
 *   3. Start Ollama:
 *        ollama serve
 *   4. Set in .env:
 *        VITE_OLLAMA_MODEL=llava
 *        VITE_OLLAMA_URL=http://localhost:11434
 *
 * Setup for Google Generative AI:
 *   1. Get API key from https://ai.google.dev
 *   2. Set in .env:
 *        VITE_GEMINI_API_KEY=your_api_key_here
 *        VITE_AI_BACKEND=gemini  (or 'ollama' for Ollama)
 */

const OLLAMA_URL   = import.meta.env.VITE_OLLAMA_URL  || 'http://localhost:11434'
const OLLAMA_MODEL = import.meta.env.VITE_OLLAMA_MODEL || 'llava'

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''
const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent'

const AI_BACKEND = import.meta.env.VITE_AI_BACKEND || 'gemini' // 'gemini' or 'ollama'

/* ─── Prompts (English & Hinglish) ──────────────────────– */
const SYSTEM_PROMPTS = {
  en: `You are a pharmaceutical AI assistant. Analyse the medicine in the image and respond ONLY with a valid JSON object — no markdown, no code fences, no explanation outside the JSON.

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
- Respond with raw JSON only`,

  hi: `You are a pharmaceutical AI assistant. Image mein medicine ko analyse karo aur ONLY ek valid JSON object respond karo — no markdown, no code fences, no explanation outside JSON.

Agar medicine clearly visible na ho, to return karo:
{"error": "Koi medicine detected nahi. Medicine label ya packaging ka clearer photo lo please."}

Otherwise exactly yeh structure return karo (mix of Hindi-English - Hinglish):
{
  "name": "Medicine ka full name with strength (e.g. Paracetamol 500mg)",
  "uses": ["is dawa ka use 1", "use 2", "use 3"],
  "dosage": "Kitna lete ho aur kaise - dosage instructions",
  "timing": "Subah/shaam - kab aur kitni baar lena hai",
  "side_effects": ["side effect 1", "side effect 2", "koi aur side effect"],
  "warnings": ["important warning 1", "warning 2", "precaution"],
  "interactions": ["agar ye dawa li to wo dawa mat lo", "interaction 2"]
}

Rules:
- Hinglish mein likhna - casual English-Hindi mix like friendly conversation
- Array fields mein at least 2 items hone chahiye
- Medically accurate aur helpful rahnaa
- JSON mein backticks ya koi formatting mat dena
- Sirf raw JSON return karo, kuch explanation nahi`
}

const SYSTEM_PROMPT = SYSTEM_PROMPTS.en // default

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
 * Routes to either Ollama or Gemini based on VITE_AI_BACKEND env var.
 * 
 * @param {File} imageFile — captured or uploaded image
 * @param {string} language — 'en' or 'hi' (defaults to localStorage language preference)
 * @returns {Promise<object>} — { name, uses, dosage, timing, side_effects, warnings, interactions }
 */
export async function scanMedicine(imageFile, language) {
  // Get language from parameter, or from localStorage, or default to 'en'
  const lang = language || localStorage.getItem('language') || 'en'
  
  if (AI_BACKEND === 'gemini') {
    return scanMedicineGemini(imageFile, lang)
  } else {
    return scanMedicineOllama(imageFile, lang)
  }
}

/* ─── Gemini Implementation ──────────────────────────────── */

/**
 * scanMedicineGemini
 * Uses Google Generative AI (Gemini) to analyze medicine images.
 * 
 * @param {File} imageFile — the medicine image
 * @param {string} language — 'en' or 'hi' for response language
 */
async function scanMedicineGemini(imageFile, language = 'en') {
  if (!GEMINI_API_KEY) {
    throw new Error(
      'Gemini API key not set. Set VITE_GEMINI_API_KEY in your .env file. ' +
      'Get one from https://ai.google.dev'
    )
  }

  const base64Image = await fileToBase64(imageFile)
  const systemPrompt = SYSTEM_PROMPTS[language] || SYSTEM_PROMPTS.en

  const payload = {
    contents: [{
      parts: [
        {
          text: systemPrompt,
        },
        {
          inline_data: {
            mime_type: 'image/jpeg',
            data: base64Image,
          },
        },
      ],
    }],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 1024,
    },
  }

  let response
  try {
    response = await fetch(`${GEMINI_ENDPOINT}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch (err) {
    throw new Error(
      `Could not reach Google Generative AI API. Check your internet connection and API key. Error: ${err.message}`
    )
  }

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}))
    const msg = errBody?.error?.message || `Gemini error (HTTP ${response.status})`
    throw new Error(msg)
  }

  const data = await response.json()

  // Gemini returns text in candidates[0].content.parts[0].text
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text

  if (!rawText) {
    throw new Error('Gemini returned an empty response. Please try again.')
  }

  let parsed
  try {
    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/, '')
      .replace(/```\s*$/, '')
      .trim()

    parsed = JSON.parse(cleaned)
    console.log('Parsed Gemini response:', parsed)
    console.log('LOL:', cleaned)
  } catch {
    throw new Error(
      'Could not parse Gemini response as JSON. ' +
      'Try uploading a clearer image of the medicine label.'
    )
  }

  if (parsed?.error) {
    throw new Error(parsed.error)
  }

  if (!parsed?.name) {
    throw new Error('No medicine detected. Please try again with a clearer photo of the label.')
  }

  return parsed
}

/* ─── Ollama Implementation ──────────────────────────────– */

/**
 * scanMedicineOllama
 * Uses local Ollama instance to analyze medicine images.
 * 
 * @param {File} imageFile — the medicine image
 * @param {string} language — 'en' or 'hi' for response language
 */
async function scanMedicineOllama(imageFile, language = 'en') {
  /* Convert image to base64 (Ollama expects raw base64, no prefix) */
  const base64Image = await fileToBase64(imageFile)
  const systemPrompt = SYSTEM_PROMPTS[language] || SYSTEM_PROMPTS.en

  /* Build Ollama /api/generate payload */
  const payload = {
    model:  OLLAMA_MODEL,
    prompt: systemPrompt,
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
