
import { searchMedicineByName, cacheAIMedicineResponse, saveScanResult } from './supabase.js'

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''
const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent'

const AI_BACKEND = import.meta.env.VITE_AI_BACKEND || 'gemini' 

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
 * First tries to find the medicine in Supabase database.
 * If not found, sends to AI (Gemini or Ollama) for analysis.
 * 
 * @param {File} imageFile — captured or uploaded image
 * @param {string} language — 'en' or 'hi' (defaults to localStorage language preference)
 * @returns {Promise<object>} — { name, uses, dosage, timing, side_effects, warnings, interactions, source }
 */
export async function scanMedicine(imageFile, language) {
  // Get language from parameter, or from localStorage, or default to 'en'
  const lang = language || localStorage.getItem('language') || 'en'
  
  // Step 1: Try to detect medicine name from AI (quick pass)
  let medicineName
  try {
    console.log('🔍 Detecting medicine name from image...')
    const quickDetection = await detectMedicineNameQuick(imageFile, lang)
    medicineName = quickDetection
  } catch (err) {
    console.warn('⚠️ Could not detect medicine name:', err.message)
  }

  // Step 2: Search database for the medicine
  if (medicineName) {
    console.log(`🗄️ Searching database for: "${medicineName}" (${lang})`)
    const dbResult = await searchMedicineByName(medicineName, lang)
    
    if (dbResult) {
      console.log('✅ Found complete data in database!')
      return dbResult
    }
  }

  // Step 3: If not found in database, use full AI analysis
  console.log('🤖 Medicine not in database, analyzing with AI...')
  if (AI_BACKEND === 'gemini') {
    return scanMedicineGemini(imageFile, lang)
  } else {
    return scanMedicineOllama(imageFile, lang)
  }
}

/**
 * detectMedicineNameQuick
 * Quick AI pass to extract just the medicine name from the image
 * Used for database lookup before full analysis
 * 
 * @param {File} imageFile — the medicine image
 * @param {string} language — 'en' or 'hi'
 * @returns {Promise<string|null>} — Medicine name or null
 */
async function detectMedicineNameQuick(imageFile, language = 'en') {
  if (AI_BACKEND !== 'gemini') {
    return null // Quick detection only works with Gemini
  }

  if (!GEMINI_API_KEY) {
    return null
  }

  try {
    const base64Image = await fileToBase64(imageFile)
    
    const quickPrompt = language === 'hi'
      ? 'Image mein jo medicine dikha hai, sirf usko "Medicine name with strength" format mein likhkar bhejo. Bas naam, kuch explanation nahi.'
      : 'What is the name of the medicine in this image? Respond with ONLY the medicine name and strength (e.g., "Paracetamol 500mg"). Nothing else.'

    const payload = {
      contents: [{
        parts: [
          { text: quickPrompt },
          {
            inline_data: {
              mime_type: 'image/jpeg',
              data: base64Image,
            },
          },
        ],
      }],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 200,
      },
    }

    const response = await fetch(`${GEMINI_ENDPOINT}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      return null
    }

    const data = await response.json()
    const medicineName = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
    
    if (medicineName && medicineName.toLowerCase() !== 'i cannot' && medicineName.length > 0) {
      return medicineName
    }

    return null
  } catch (err) {
    console.warn('⚠️ Error in quick detection:', err.message)
    return null
  }
}

/**
 * getMedicineInfoByName
 * Get medicine information from text name using AI (fallback for search)
 * Also caches the response for future lookups
 * 
 * @param {string} medicineName - Medicine name to look up
 * @param {string} language - 'en' or 'hi'
 * @returns {Promise<object>} - Medicine data from AI
 */
export async function getMedicineInfoByName(medicineName, language = 'en') {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key not set. Cannot fetch medicine information.')
  }

  try {
    const prompt = language === 'hi'
      ? `"${medicineName}" medicine ke baare mein complete information do. Respond ONLY with valid JSON (no markdown, no backticks). Structure: {"name": "...", "uses": [...], "dosage": "...", "timing": "...", "side_effects": [...], "warnings": [...], "interactions": [...]}`
      : `Provide complete information about the medicine "${medicineName}". Respond ONLY with a valid JSON object (no markdown, no backticks). Use this structure: {"name": "...", "uses": [...], "dosage": "...", "timing": "...", "side_effects": [...], "warnings": [...], "interactions": [...]}`

    const payload = {
      contents: [{
        parts: [
          { text: prompt },
        ],
      }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 1024,
      },
    }

    const response = await fetch(`${GEMINI_ENDPOINT}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData?.error?.message || `Gemini error (HTTP ${response.status})`)
    }

    const data = await response.json()
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text

    if (!rawText) {
      throw new Error('Empty response from AI')
    }

    let parsed
    try {
      // Try to extract JSON from the response
      let cleaned = rawText.trim()
      
      // Remove markdown code blocks
      cleaned = cleaned
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/, '')
        .replace(/```\s*$/, '')
        .trim()
      
      // If the response contains text before JSON, try to extract just the JSON
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        cleaned = jsonMatch[0]
      }

      parsed = JSON.parse(cleaned)
    } catch (err) {
      console.error('JSON Parse Error:', err, 'Raw text:', rawText)
      throw new Error('Could not parse medicine information as JSON')
    }

    if (parsed?.error) {
      throw new Error(parsed.error)
    }

    if (!parsed?.name) {
      throw new Error(`Could not find information for medicine: ${medicineName}`)
    }

    console.log('🤖 Got medicine info from AI:', parsed)
    
    // Cache the response for future lookups
    await cacheAIMedicineResponse(medicineName, parsed)
    
    return parsed
  } catch (err) {
    console.error('❌ Error in getMedicineInfoByName:', err.message)
    throw err
  }
}/* ─── Gemini Implementation ──────────────────────────────── */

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

  // Cache the result for future lookups
  await cacheAIMedicineResponse(parsed.name, parsed)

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
