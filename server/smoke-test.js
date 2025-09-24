require('dotenv').config()
const { createClient } = require('@supabase/supabase-js')

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

async function main() {
  try {
    const tables = ['clubs','partners','adherents','transactions','cashback','commissions']
    for (const t of tables) {
      const { count, error } = await supabase.from(t).select('*', { count: 'exact', head: true })
      if (error) throw new Error(`${t}: ${error.message}`)
      console.log(`${t}: ${count} rows`)
    }
  } catch (e) {
    console.error('Smoke test error:', e.message)
    process.exit(1)
  }
}

main()
