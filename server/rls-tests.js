// Tests RLS par rôle en utilisant la clé anon via login
require('dotenv').config()
const { createClient } = require('@supabase/supabase-js')

const url = process.env.SUPABASE_URL
const anon = process.env.SUPABASE_ANON_KEY
if (!url || !anon) {
  console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in .env')
  process.exit(1)
}

function client() {
  return createClient(url, anon)
}

async function signIn(email, password) {
  const sb = client()
  const { data, error } = await sb.auth.signInWithPassword({ email, password })
  if (error) throw error
  return sb
}

async function testAdmin() {
  const sb = await signIn('admin@example.com', 'Admin#1234')
  const { data: profiles, error } = await sb.from('profiles').select('*').limit(5)
  if (error) throw error
  console.log('Admin can see profiles count:', profiles.length)
}

async function testClub() {
  const sb = await signIn('club@example.com', 'Club#1234')
  const { data: me, error: meErr } = await sb.from('profiles').select('*').eq('role', 'club').limit(1)
  if (meErr) throw meErr
  const clubId = me?.[0]?.club_id

  const { data: adherents, error: adhErr } = await sb.from('adherents').select('*')
  if (adhErr) throw adhErr
  console.log('Club can see adherents count:', adherents.length)

  const { data: commissions, error: comErr } = await sb.from('commissions').select('*')
  if (comErr) throw comErr
  console.log('Club can see commissions count:', commissions.length)
}

async function testPartner() {
  const sb = await signIn('partner@example.com', 'Partner#1234')
  const { data: txns, error } = await sb.from('transactions').select('*')
  if (error) throw error
  console.log('Partner can see transactions count:', txns.length)
}

async function testAdherent() {
  const sb = await signIn('adherent@example.com', 'Adherent#1234')
  const { data: myProfile, error: pErr } = await sb.from('profiles').select('*').eq('role', 'adherent').limit(1)
  if (pErr) throw pErr
  const userId = myProfile?.[0]?.id

  const { data: cb, error: cbErr } = await sb.from('cashback').select('*')
  if (cbErr) throw cbErr
  console.log('Adherent can see cashback count:', cb.length)
}

async function main() {
  try {
    await testAdmin()
    await testClub()
    await testPartner()
    await testAdherent()
    console.log('RLS role tests finished.')
  } catch (e) {
    console.error('RLS tests error:', e)
    process.exit(1)
  }
}

main()
