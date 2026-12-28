import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || ''
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.warn('⚠️ Supabase credentials not configured.')
}

// createClient throws on an empty URL, which would stop the whole app from loading.
export const supabase = SUPABASE_URL && SUPABASE_ANON_KEY
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null

export async function searchMedicineByName(medicineName, language = 'en') {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.log('ℹ️ Supabase not configured, skipping database lookup')
    return null
  }

  try {
    const searchQuery = medicineName.toLowerCase().trim()
    const isHindi = language === 'hi'

    const { data: results, error: searchError } = await supabase
      .from('medicine_search_view')
      .select('*')
      .or(
        isHindi 
          ? `name_hi.ilike.%${searchQuery}%`
          : `name.ilike.%${searchQuery}%`
      )
      .limit(1)

    if (searchError) {
      console.error('❌ Error searching medicines:', searchError)
      return null
    }

    if (!results || results.length === 0) {
      console.log(`ℹ️ No medicine found for: "${medicineName}"`)
      return null
    }

    const result = results[0]
    console.log(`✅ Found in ${result.source}: ${result.name}`)

    const formattedResult = {
      name: isHindi ? result.name_hi : result.name,
      uses: isHindi ? result.uses_hi : result.uses,
      dosage: isHindi ? result.dosage_hi : result.dosage,
      timing: isHindi ? result.timing_hi : result.timing,
      side_effects: isHindi ? result.side_effects_hi : result.side_effects,
      warnings: isHindi ? result.warnings_hi : result.warnings,
      interactions: isHindi ? result.interactions_hi : result.interactions,
      source: result.source === 'ai' ? 'ai_cache' : 'database',
    }

    console.log('📦 Database result:', formattedResult)
    return formattedResult
  } catch (err) {
    console.error('❌ Error in searchMedicineByName:', err)
    return null
  }
}

export async function cacheAIMedicineResponse(queryName, medicineData) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.log('ℹ️ Supabase not configured, skipping cache')
    return false
  }

  try {
    const cachePayload = {
      name: medicineData.name,
      name_hi: medicineData.name,
      uses: medicineData.uses || [],
      uses_hi: medicineData.uses || [],
      dosage: medicineData.dosage,
      dosage_hi: medicineData.dosage,
      timing: medicineData.timing,
      timing_hi: medicineData.timing,
      side_effects: medicineData.side_effects || [],
      side_effects_hi: medicineData.side_effects || [],
      warnings: medicineData.warnings || [],
      warnings_hi: medicineData.warnings || [],
      interactions: medicineData.interactions || [],
      interactions_hi: medicineData.interactions || [],
    }

    const { data, error } = await supabase
      .rpc('upsert_ai_medicine_cache', {
        p_query_name: queryName,
        p_ai_response: cachePayload,
      })

    if (error) {
      console.error('❌ Error caching AI response:', error)
      return false
    }

    console.log('✅ AI response cached with ID:', data)
    return true
  } catch (err) {
    console.error('❌ Error in cacheAIMedicineResponse:', err)
    return false
  }
}

export async function saveScanResult(scanData, userId = null, imagePath = null) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.log('ℹ️ Supabase not configured, skipping save')
    return null
  }

  try {
    console.log('📝 Scan logged:', { 
      medicine: scanData.name, 
      source: scanData.source, 
      timestamp: new Date() 
    })
    return true
  } catch (err) {
    console.error('❌ Error in saveScanResult:', err)
    return null
  }
}
