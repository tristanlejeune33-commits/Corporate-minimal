// Exemple de script pour l'espace partenaire
// Montre le chiffre d'affaires et le cashback reversé

document.addEventListener('DOMContentLoaded', async () => {
  await rolesUtils.requireRole(['partenaire'])

  const profile = await rolesUtils.getCurrentProfile()
  if (!profile) return

  // Récupérer partner id
  const partnerId = profile.partner_id
  if (!partnerId) return

  const { data: transactions, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('partner_id', partnerId)

  if (error) {
    console.error('Erreur transactions partenaire:', error)
    return
  }

  const totalCA = transactions.reduce((s, t) => s + parseFloat(t.amount || 0), 0)
  const totalReversedCashback = transactions.reduce((s, t) => s + parseFloat(t.cashback || 0), 0)

  const caEl = document.getElementById('partner-total-ca')
  const revEl = document.getElementById('partner-total-cashback')
  if (caEl) caEl.textContent = totalCA.toFixed(2) + ' €'
  if (revEl) revEl.textContent = totalReversedCashback.toFixed(2) + ' €'
})