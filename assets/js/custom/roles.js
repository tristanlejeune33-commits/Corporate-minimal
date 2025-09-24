// Utilitaires pour gérer les rôles et l'accès côté client

async function getCurrentProfile() {
  try {
    const { data, error } = await supabase.auth.getUser()
    if (error) throw error

    if (!data.user) return null

    // Récupérer le profile dans la table profiles
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single()

    if (profileError) {
      // Peut être que le profile n'existe pas encore
      return { id: data.user.id, email: data.user.email, role: data.user.user_metadata?.role || 'adherent' }
    }

    return profileData
  } catch (err) {
    console.error('Erreur getCurrentProfile:', err)
    return null
  }
}

async function requireRole(roles = []) {
  const profile = await getCurrentProfile()
  if (!profile) {
    window.location.href = '/auth/layouts/corporate/sign-in.html'
    return false
  }

  if (!roles.includes(profile.role)) {
    alert('Accès refusé: rôle requis: ' + roles.join(', '))
    return false
  }
  return true
}

function showForRoles(selector, roles = []) {
  getCurrentProfile().then(profile => {
    const els = document.querySelectorAll(selector)
    els.forEach(el => {
      if (!profile) {
        el.style.display = 'none'
        return
      }
      if (roles.includes(profile.role)) {
        el.style.display = ''
      } else {
        el.style.display = 'none'
      }
    })
  })
}

// Exemples d'utilisation
// showForRoles('.admin-only', ['admin'])
// requireRole(['admin']).then(ok => { if (ok) { /* charger la page */ }})

window.rolesUtils = { getCurrentProfile, requireRole, showForRoles }