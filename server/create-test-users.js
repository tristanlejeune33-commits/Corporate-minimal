// Crée des utilisateurs et des données de test (admin, club, adherent, partner)
require('dotenv').config()
const { createClient } = require('@supabase/supabase-js')

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

async function ensureUser(email, password) {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true
  })
  if (error && !String(error.message).includes('already registered')) throw error
  // fetch user to get id
  const { data: list, error: listErr } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 })
  if (listErr) throw listErr
  const user = list.users.find(u => u.email === email)
  if (!user) throw new Error(`User not found after creation: ${email}`)
  return user
}

async function upsertProfile(userId, fields) {
  const payload = { id: userId, ...fields }
  const { error } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' })
  if (error) throw error
}

async function main() {
  try {
    // Pick existing club and partner
    const { data: clubRows, error: clubErr } = await supabase.from('clubs').select('*').limit(1)
    if (clubErr) throw clubErr
    if (!clubRows || clubRows.length === 0) throw new Error('No clubs found. Run seed first.')
    const club = clubRows[0]

    const { data: partnerRows, error: partnerErr } = await supabase.from('partners').select('*').limit(1)
    if (partnerErr) throw partnerErr
    if (!partnerRows || partnerRows.length === 0) throw new Error('No partners found. Run seed first.')
    const partner = partnerRows[0]

    // Create users
    const admin = await ensureUser('admin@example.com', 'Admin#1234')
    const clubUser = await ensureUser('club@example.com', 'Club#1234')
    const adherentUser = await ensureUser('adherent@example.com', 'Adherent#1234')
    const partnerUser = await ensureUser('partner@example.com', 'Partner#1234')

    // Profiles
    await upsertProfile(admin.id, { email: admin.email, role: 'admin' })
    await upsertProfile(clubUser.id, { email: clubUser.email, role: 'club', club_id: club.id })
    await upsertProfile(partnerUser.id, { email: partnerUser.email, role: 'partenaire', partner_id: partner.id })
    await upsertProfile(adherentUser.id, { email: adherentUser.email, role: 'adherent' })

    // Adherent link to club
    const { data: adherentRows, error: adhErr } = await supabase
      .from('adherents')
      .insert([{ user_id: adherentUser.id, club_id: club.id }])
      .select()
    if (adhErr) throw adhErr
    const adherent = adherentRows[0]

    // Create one transaction + history rows
    const amount = 100
    const cashback = 5
    const commission = 2

    const { data: txnRows, error: txnErr } = await supabase
      .from('transactions')
      .insert([{ adherent_id: adherent.id, partner_id: partner.id, amount, cashback, club_commission: commission }])
      .select()
    if (txnErr) throw txnErr
    const txn = txnRows[0]

    const { error: cbErr } = await supabase
      .from('cashback')
      .insert([{ transaction_id: txn.id, adherent_id: adherent.id, amount: cashback }])
    if (cbErr) throw cbErr

    const { error: comErr } = await supabase
      .from('commissions')
      .insert([{ transaction_id: txn.id, club_id: club.id, amount: commission }])
    if (comErr) throw comErr

    console.log('Test users and data created successfully.')
  } catch (e) {
    console.error('Create test users error:', e)
    process.exit(1)
  }
}

main()
