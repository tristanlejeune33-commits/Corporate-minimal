// Exemple de script pour l'espace admin
// Montre chiffres globaux

document.addEventListener('DOMContentLoaded', async () => {
  await rolesUtils.requireRole(['admin'])

  const { data: transactions, error: tErr } = await supabase
    .from('transactions')
    .select('*')

  if (tErr) return console.error(tErr)

  const totalCA = transactions.reduce((s, t) => s + parseFloat(t.amount || 0), 0)
  document.getElementById('admin-total-ca').textContent = totalCA.toFixed(2) + ' €'

  const { data: users, error: uErr } = await supabase.from('profiles').select('*')
  if (!uErr) document.getElementById('admin-total-users').textContent = users.length
})