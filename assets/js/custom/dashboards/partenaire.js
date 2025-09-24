// Exemple de script pour l'espace partenaire
// Montre le chiffre d'affaires et le cashback reversé

document.addEventListener('DOMContentLoaded', async () => {
  await rolesUtils.requireRole(['partenaire','partner'])

  const profile = await rolesUtils.getCurrentProfile()
  if (!profile) return

  // Récupérer partner id
  const partnerId = profile.partner_id
  if (!partnerId) return

  // Charger profil partenaire et remplir formulaire
  try {
    const { data: partner, error: pErr } = await supabase
      .from('partners')
      .select('*')
      .eq('id', partnerId)
      .single()
    if (pErr) throw pErr
    const form = document.getElementById('partner-profile-form')
    if (form && partner) {
      ;['name','category','description','address','city','postal_code','contact_email','contact_phone','default_cashback_mode','default_cashback_value','default_club_commission','iban'].forEach(f=>{
        if (form.elements[f]) form.elements[f].value = partner[f] ?? ''
      })
      if (form.elements['id']) form.elements['id'].value = partner.id || ''
      if (form.elements['created_at']) form.elements['created_at'].value = partner.created_at ? new Date(partner.created_at).toLocaleString() : ''
      form.addEventListener('submit', async (e)=>{
        e.preventDefault()
        const payload = {}
        ;['name','category','description','address','city','postal_code','contact_email','contact_phone','default_cashback_mode','default_cashback_value','default_club_commission','iban'].forEach(f=>{
          let v = form.elements[f]?.value
          if (['default_cashback_value','default_club_commission'].includes(f)) v = v === '' ? null : Number(v)
          payload[f] = v === '' ? null : v
        })
        const { error: upErr } = await supabase.from('partners').update(payload).eq('id', partnerId)
        const msg = document.getElementById('partner-messages')
        if (upErr) {
          console.error('Maj partenaire:', upErr)
          if (msg) msg.innerHTML = '<div class="alert alert-danger">Erreur lors de l\'enregistrement.</div>'
        } else {
          if (msg) msg.innerHTML = '<div class="alert alert-success">Enregistré.</div>'
        }
      })
    }
  } catch(e) { console.error('Partner profile load/update error', e) }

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