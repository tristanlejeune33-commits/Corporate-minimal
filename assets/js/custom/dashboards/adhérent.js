// Exemple de script pour l'espace adhérent
// Montre l'historique des transactions et le cashback

document.addEventListener('DOMContentLoaded', async () => {
  await rolesUtils.requireRole(['adherent'])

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