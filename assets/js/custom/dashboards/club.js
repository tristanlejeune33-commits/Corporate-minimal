// Exemple de script pour l'espace club
// Montre les commissions reçues et les adhérents

document.addEventListener('DOMContentLoaded', async () => {
  await rolesUtils.requireRole(['club'])

  const profile = await rolesUtils.getCurrentProfile()
  if (!profile) return

  const clubId = profile.club_id
  if (!clubId) return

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