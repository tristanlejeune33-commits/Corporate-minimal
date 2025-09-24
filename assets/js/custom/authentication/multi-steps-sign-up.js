;(function(){
  function waitForSupabase(){
    return new Promise(res=>{ const t=()=> (window.getSupabase && window.getSupabase()) ? res() : setTimeout(t,100); t() })
  }
  function $(sel){ return document.querySelector(sel) }
  function qsel(arr){ for(const s of arr){ const el=$(s); if(el) return el } return null }
  function val(arr){ const el=qsel(arr); return el && 'value' in el ? String(el.value).trim() : '' }
  function setLoading(btn, on){ if(!btn) return; try{ on? (btn.setAttribute('data-kt-indicator','on'), btn.disabled=true) : (btn.removeAttribute('data-kt-indicator'), btn.disabled=false) }catch(_){} }
  function toast(msg, type){ try{ if(window.toastr){ toastr[type||'info'](msg); } else { alert(msg) } }catch(_){ alert(msg) } }

  async function handleSubmit(){
    const submitBtn = qsel(['[data-kt-stepper-action="submit"]','#kt_create_account_submit'])
    setLoading(submitBtn, true)
    try{
      // Collect basic fields present in the wizard
      const email = val(['input[name="email"]','#email'])
      const password = val(['input[name="password"]','#password'])
      const confirm = val(['input[name="confirm-password"]','#confirm-password'])
      const fullName = val(['input[name="full_name"]','input[name="fullname"]','input[name="name"]','#full_name'])
      const phone = val(['input[name="phone"]','#phone'])
      const clubId = val(['select[name="club_id"]','#club_id'])
      // Selected account type (adherent | club | partner)
      const accountType = val(['input[name="account_type"]:checked']) || 'adherent'
      const role = accountType
      // Gather role-specific metadata
      function nn(v){ return v ? v : null }
      let roleMeta = {}
      if(role === 'adherent'){
        roleMeta = {
          name: nn(val(['input[name="name"]'])),
          type: nn(val(['input[name="type"]'])),
          address: nn(val(['input[name="address"]'])),
          city: nn(val(['input[name="city"]'])),
          postal_code: nn(val(['input[name="postal_code"]'])),
          contact_email: nn(val(['input[name="contact_email"]'])),
          contact_phone: nn(val(['input[name="contact_phone"]'])),
          birth_date: nn(val(['input[name="birth_date"]']))
        }
      } else if(role === 'club'){
        roleMeta = {
          club_name: nn(val(['input[name="club_name"]'])),
          club_type: nn(val(['input[name="club_type"]'])),
          club_address: nn(val(['input[name="club_address"]'])),
          club_city: nn(val(['input[name="club_city"]'])),
          club_postal_code: nn(val(['input[name="club_postal_code"]'])),
          club_contact_email: nn(val(['input[name="club_contact_email"]'])),
          club_contact_phone: nn(val(['input[name="club_contact_phone"]'])),
          club_description: nn(val(['textarea[name="club_description"]']))
        }
      } else if(role === 'partner'){
        roleMeta = {
          partner_name: nn(val(['input[name="partner_name"]'])),
          partner_activity: nn(val(['input[name="partner_activity"]'])),
          partner_address: nn(val(['input[name="partner_address"]'])),
          partner_city: nn(val(['input[name="partner_city"]'])),
          partner_postal_code: nn(val(['input[name="partner_postal_code"]'])),
          partner_contact_email: nn(val(['input[name="partner_contact_email"]'])),
          partner_contact_phone: nn(val(['input[name="partner_contact_phone"]']))
        }
      }

      if(!email) throw new Error('Veuillez saisir un e‑mail.')
      if(!password || password.length<6) throw new Error('Mot de passe trop court (min 6).')
      if(confirm && confirm!==password) throw new Error('Les mots de passe ne correspondent pas.')
      // Minimal per-role required field check (matches UI labels)
      if(role==='adherent' && !roleMeta.name) throw new Error('Veuillez saisir votre nom complet.')
      if(role==='club' && !roleMeta.club_name) throw new Error('Veuillez saisir le nom du club.')
      if(role==='partner' && !roleMeta.partner_name) throw new Error('Veuillez saisir le nom du commerce.')

      await waitForSupabase()
      const supabase = window.getSupabase()
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: Object.assign({
            full_name: fullName || null,
            phone: phone || null,
            role: role,
            club_id: clubId || null,
            account_type: accountType
          }, roleMeta),
          emailRedirectTo: (window.location.origin||'') + '/auth/layouts/corporate/sign-in.html'
        }
      })
      if(error) throw error

      toast('Compte créé. Vérifiez votre e‑mail pour confirmer votre adresse.', 'success')

      // Navigate to sign-in or a verify page
      const verifyUrl = 'auth/general/verify-email.html'
      const signInUrl = 'auth/layouts/corporate/sign-in.html'
      try{ fetch(verifyUrl,{method:'HEAD'}).then(r=>{ window.location.href = r.ok? verifyUrl : signInUrl }) }catch(_){ window.location.href = signInUrl }
    }catch(err){
      console.error(err)
      toast(err.message||'Erreur lors de l’inscription.','error')
    }finally{
      setLoading(qsel(['[data-kt-stepper-action="submit"]','#kt_create_account_submit']), false)
    }
  }

  function wire(){
    // Metronic stepper submit button
    const submitBtn = qsel(['[data-kt-stepper-action="submit"]'])
    if(submitBtn){ submitBtn.addEventListener('click', (e)=>{ e.preventDefault(); handleSubmit() }) }
    // Stepper next button: on first step, redirect to fancy sign-up by selected type
    const nextBtn = qsel(['[data-kt-stepper-action="next"]'])
    if(nextBtn){
      // No special redirection; let the stepper proceed normally for all roles
    }
    // Also intercept form submit if any
    const form = qsel(['#kt_create_account_form','form'])
    if(form){ form.addEventListener('submit', (e)=>{ e.preventDefault(); handleSubmit() }) }

    // Load clubs for adherent searchable dropdown (if select exists)
    async function populateClubs(){
      const select = qsel(['select[name="club_id"]','#club_id'])
      if(!select) return
      try{
        await waitForSupabase()
        const supabase = window.getSupabase()
        // Adjust table/column names to your schema: assuming table 'clubs' with columns id, name
        const { data, error } = await supabase.from('clubs').select('id,name').order('name')
        if(error) throw error
        // Clear existing dynamic options (keep the first empty option if present)
        const keepFirstEmpty = select.options.length && !select.options[0].value
        while(select.options.length > (keepFirstEmpty?1:0)) select.remove(select.options.length-1)
        // Append options
        for(const c of (data||[])){
          const opt = document.createElement('option')
          opt.value = String(c.id)
          opt.textContent = c.name
          select.appendChild(opt)
        }
        // Initialize Select2 if available
        try{
          if(window.jQuery && window.jQuery(select).select2){
            window.jQuery(select).select2({
              minimumInputLength: 0,
              width: '100%'
            })
          } else if(window.KTUtil && window.KTUtil.onDOMContentLoaded){
            // Metronic might auto-init via data-control="select2"; nothing to do
          }
        }catch(_){/* ignore */}
      }catch(err){ console.error('Failed to load clubs', err) }
    }
    populateClubs()
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded', wire)
  } else { wire() }
})()
