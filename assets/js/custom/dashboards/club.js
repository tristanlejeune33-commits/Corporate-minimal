// Exemple de script pour l'espace club
// Montre les commissions reçues et les adhérents

document.addEventListener('DOMContentLoaded', async () => {
  await rolesUtils.requireRole(['club'])

  const profile = await rolesUtils.getCurrentProfile()
  if (!profile) return

  const clubId = profile.club_id
  if (!clubId) return

  // Charger profil club et remplir le formulaire
  try {
    const { data: club, error: cErr } = await supabase
      .from('clubs')
      .select('*')
      .eq('id', clubId)
      .single()
    if (cErr) throw cErr
    const form = document.getElementById('club-profile-form')
    if (form && club) {
      ;['name','type','description','address','city','postal_code','contact_email','contact_phone'].forEach(f=>{
        if (form.elements[f]) form.elements[f].value = club[f] || ''
      })
      if (form.elements['id']) form.elements['id'].value = club.id || ''
      if (form.elements['created_at']) form.elements['created_at'].value = club.created_at ? new Date(club.created_at).toLocaleString() : ''
      form.addEventListener('submit', async (e) => {
        e.preventDefault()
        const payload = {}
        ;['name','type','description','address','city','postal_code','contact_email','contact_phone'].forEach(f=>{
          payload[f] = form.elements[f]?.value || null
        })
        const { error: upErr } = await supabase.from('clubs').update(payload).eq('id', clubId)
        const msg = document.getElementById('club-messages')
        if (upErr) {
          console.error('Maj club:', upErr)
          if (msg) msg.innerHTML = '<div class="alert alert-danger">Erreur lors de l\'enregistrement.</div>'
        } else {
          if (msg) msg.innerHTML = '<div class="alert alert-success">Enregistré.</div>'
        }
      })
    }
  } catch (e) { console.error('Club profile load/update error', e) }

  // Récupérer commissions
  const { data: commissions, error } = await supabase
    .from('commissions')
    .select('*')
    .eq('club_id', clubId)

  if (error) {
    console.error('Erreur commissions:', error)
    return
  }

  const totalCom = commissions.reduce((s, c) => s + parseFloat(c.amount || 0), 0)
  const el = document.getElementById('club-total-commission')
  if (el) el.textContent = totalCom.toFixed(2) + ' €'

  // Récupérer adhérents
  const { data: adherents, error: aErr } = await supabase
    .from('adherents')
    .select('*')
    .eq('club_id', clubId)

  if (aErr) {
    console.error('Erreur adherents:', aErr)
    return
  }

  const tbody = document.getElementById('club-adherents-tbody')
  if (tbody) {
    adherents.forEach(ad => {
      const tr = document.createElement('tr')
      tr.innerHTML = `<td>${ad.id}</td><td>${ad.user_id}</td><td>${new Date(ad.created_at).toLocaleDateString()}</td>`
      tbody.appendChild(tr)
    })
  }
})