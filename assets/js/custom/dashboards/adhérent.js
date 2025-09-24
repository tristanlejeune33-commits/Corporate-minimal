// Exemple de script pour l'espace adhérent
// Montre l'historique des transactions et le cashback

document.addEventListener('DOMContentLoaded', async () => {
  await rolesUtils.requireRole(['adherent','member'])

  const profile = await rolesUtils.getCurrentProfile()
  if (!profile) return

  // Récupérer l'adhérent
  const { data: adherent, error: aErr } = await supabase
    .from('adherents')
    .select('*')
    .eq('user_id', profile.id)
    .single()

  if (aErr) {
    console.error('Aucun adhérent:', aErr)
    return
  }

  // Remplir formulaire profil adhérent
  try {
    const form = document.getElementById('adh-profile-form')
    if (form && adherent) {
      ;['full_name','email','phone','birth_date','status'].forEach(f=>{
        if (form.elements[f]) form.elements[f].value = adherent[f] || ''
      })
      if (form.elements['id']) form.elements['id'].value = adherent.id || ''
      if (form.elements['created_at']) form.elements['created_at'].value = adherent.created_at ? new Date(adherent.created_at).toLocaleString() : ''
      form.addEventListener('submit', async (e)=>{
        e.preventDefault()
        const payload = {}
        ;['full_name','email','phone','birth_date'].forEach(f=>{
          payload[f] = form.elements[f]?.value || null
        })
        const { error: upErr } = await supabase.from('adherents').update(payload).eq('id', adherent.id)
        const msg = document.getElementById('adh-messages')
        if (upErr) {
          console.error('Maj adherent:', upErr)
          if (msg) msg.innerHTML = '<div class="alert alert-danger">Erreur lors de l\'enregistrement.</div>'
        } else {
          if (msg) msg.innerHTML = '<div class="alert alert-success">Enregistré.</div>'
        }
      })
    }
  } catch(e) { console.error('Adherent profile load/update error', e) }

  // Récupérer transactions
  const { data: transactions, error: tErr } = await supabase
    .from('transactions')
    .select('*')
    .eq('adherent_id', adherent.id)

  if (tErr) {
    console.error('Erreur transactions:', tErr)
    return
  }

  // Afficher résumé
  const totalCashback = transactions.reduce((s, t) => s + parseFloat(t.cashback || 0), 0)
  document.getElementById('adh-total-cashback').textContent = totalCashback.toFixed(2) + ' €'

  // Remplir tableau (si présent)
  const tbody = document.getElementById('adh-transactions-tbody')
  if (tbody) {
    transactions.forEach(tr => {
      const trEl = document.createElement('tr')
      trEl.innerHTML = `
        <td>${tr.id}</td>
        <td>${tr.amount}</td>
        <td>${tr.cashback}</td>
        <td>${new Date(tr.created_at).toLocaleString()}</td>
      `
      tbody.appendChild(trEl)
    })
  }
})