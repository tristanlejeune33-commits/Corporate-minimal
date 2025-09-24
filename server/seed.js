// Exemple de script de seed pour Supabase (Node.js)
// Utilise la clé service_role côté serveur uniquement

require('dotenv').config()
const { createClient } = require('@supabase/supabase-js')

const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Veuillez définir SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY dans .env')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

async function seed() {
  try {
    console.log('Création de clubs...')
    const clubs = [
      { id: undefined, name: 'Club A', description: 'Club A description' },
      { id: undefined, name: 'Club B', description: 'Club B description' }
    ]

    for (const c of clubs) {
      const { data, error } = await supabase
        .from('clubs')
        .insert([{ name: c.name, description: c.description }])
        .select()
      if (error) throw error
      console.log('Club créé:', data[0])
    }

    console.log('Création de partenaires...')
    const partners = [
      { name: 'Partenaire 1' },
      { name: 'Partenaire 2' }
    ]

    for (const p of partners) {
      const { data, error } = await supabase
        .from('partners')
        .insert([{ name: p.name }])
        .select()
      if (error) throw error
      console.log('Partner créé:', data[0])
    }

    console.log('Seed terminé')
  } catch (err) {
    console.error('Erreur seed:', err)
  }
}

seed()
