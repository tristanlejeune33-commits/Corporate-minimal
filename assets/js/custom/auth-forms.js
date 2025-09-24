// Gestion des formulaires d'authentification avec Supabase

// Fonction pour afficher les messages d'erreur
function showError(elementId, message) {
    const element = document.getElementById(elementId)
    if (element) {
        element.innerHTML = `<div class="alert alert-danger">${message}</div>`
        element.style.display = 'block'
    }
}

// Fonction pour afficher les messages de succès
function showSuccess(elementId, message) {
    const element = document.getElementById(elementId)
    if (element) {
        element.innerHTML = `<div class="alert alert-success">${message}</div>`
        element.style.display = 'block'
    }
}

// Fonction pour cacher les messages
function hideMessages(elementId) {
    const element = document.getElementById(elementId)
    if (element) {
        element.style.display = 'none'
    }
}

// Validation d'email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
}

// Gestion du formulaire de connexion
function initSignInForm() {
    const form = document.getElementById('kt_sign_in_form')
    const submitButton = document.getElementById('kt_sign_in_submit')
    
    if (!form || !submitButton) return

    // Créer une zone pour les messages d'erreur
    const messageContainer = document.createElement('div')
    messageContainer.id = 'auth-messages'
    messageContainer.style.display = 'none'
    form.insertBefore(messageContainer, form.firstChild)

    form.addEventListener('submit', async (e) => {
        e.preventDefault()
        
        // Désactiver le bouton et afficher le spinner
        submitButton.disabled = true
        submitButton.querySelector('.indicator-label').style.display = 'none'
        submitButton.querySelector('.indicator-progress').style.display = 'inline-block'

        // Récupérer les valeurs du formulaire
        const email = form.querySelector('input[name="email"]').value.trim()
        const password = form.querySelector('input[name="password"]').value

        // Validation basique
        if (!email || !password) {
            showError('auth-messages', 'Veuillez remplir tous les champs.')
            resetSubmitButton(submitButton)
            return
        }

        if (!isValidEmail(email)) {
            showError('auth-messages', 'Veuillez entrer une adresse email valide.')
            resetSubmitButton(submitButton)
            return
        }

        try {
            // Tenter la connexion
            const result = await window.authManager.signIn(email, password)
            
            if (result.success) {
                showSuccess('auth-messages', 'Connexion réussie ! Redirection en cours...')
                // La redirection sera gérée par l'AuthManager
            } else {
                showError('auth-messages', result.error || 'Erreur de connexion.')
            }
        } catch (error) {
            showError('auth-messages', 'Une erreur inattendue s\'est produite.')
            console.error('Erreur:', error)
        }

        resetSubmitButton(submitButton)
    })

    // Gestion des boutons de connexion sociale
    const googleBtn = document.querySelector('a[href="#"]:has(img[src*="google"])')
    if (googleBtn) {
        googleBtn.addEventListener('click', async (e) => {
            e.preventDefault()
            try {
                await window.authManager.signInWithGoogle()
            } catch (error) {
                showError('auth-messages', 'Erreur de connexion avec Google.')
            }
        })
    }
}

// Gestion du formulaire d'inscription
function initSignUpForm() {
    const form = document.getElementById('kt_sign_up_form')
    const submitButton = document.getElementById('kt_sign_up_submit')
    
    if (!form || !submitButton) return

    // Créer une zone pour les messages
    const messageContainer = document.createElement('div')
    messageContainer.id = 'auth-messages'
    messageContainer.style.display = 'none'
    form.insertBefore(messageContainer, form.firstChild)

    form.addEventListener('submit', async (e) => {
        e.preventDefault()
        
        submitButton.disabled = true
        submitButton.querySelector('.indicator-label').style.display = 'none'
        submitButton.querySelector('.indicator-progress').style.display = 'inline-block'

        // Récupérer les valeurs
        const firstName = form.querySelector('input[name="first-name"]')?.value?.trim() || ''
        const lastName = form.querySelector('input[name="last-name"]')?.value?.trim() || ''
        const email = form.querySelector('input[name="email"]').value.trim()
        const password = form.querySelector('input[name="password"]').value
        const confirmPassword = form.querySelector('input[name="confirm-password"]')?.value

        // Validations
        if (!email || !password) {
            showError('auth-messages', 'Email et mot de passe sont requis.')
            resetSubmitButton(submitButton)
            return
        }

        if (!isValidEmail(email)) {
            showError('auth-messages', 'Veuillez entrer une adresse email valide.')
            resetSubmitButton(submitButton)
            return
        }

        if (password.length < 6) {
            showError('auth-messages', 'Le mot de passe doit contenir au moins 6 caractères.')
            resetSubmitButton(submitButton)
            return
        }

        if (confirmPassword && password !== confirmPassword) {
            showError('auth-messages', 'Les mots de passe ne correspondent pas.')
            resetSubmitButton(submitButton)
            return
        }

        try {
            // Métadonnées utilisateur
            const metadata = {}
            if (firstName) metadata.first_name = firstName
            if (lastName) metadata.last_name = lastName
            // Rôle provenant de la page (club, adherent, partner, member...)
            const rawRole = form.querySelector('input[name="role"]')?.value?.trim().toLowerCase()
            if (rawRole) {
                // Normaliser quelques alias éventuels
                const roleMap = { adherent: 'adherent', membre: 'adherent', member: 'adherent', club: 'club', partenaire: 'partner', partner: 'partner' }
                metadata.role = roleMap[rawRole] || rawRole
            }

            const result = await window.authManager.signUp(email, password, metadata)
            
            if (result.success) {
                showSuccess('auth-messages', 'Inscription réussie ! Vérifiez votre email pour confirmer votre compte.')
            } else {
                showError('auth-messages', result.error || 'Erreur lors de l\'inscription.')
            }
        } catch (error) {
            showError('auth-messages', 'Une erreur inattendue s\'est produite.')
            console.error('Erreur:', error)
        }

        resetSubmitButton(submitButton)
    })
}

// Gestion du formulaire de réinitialisation
function initResetPasswordForm() {
    const form = document.getElementById('kt_password_reset_form')
    const submitButton = document.getElementById('kt_password_reset_submit')
    
    if (!form || !submitButton) return

    const messageContainer = document.createElement('div')
    messageContainer.id = 'auth-messages'
    messageContainer.style.display = 'none'
    form.insertBefore(messageContainer, form.firstChild)

    form.addEventListener('submit', async (e) => {
        e.preventDefault()
        
        submitButton.disabled = true
        submitButton.querySelector('.indicator-label').style.display = 'none'
        submitButton.querySelector('.indicator-progress').style.display = 'inline-block'

        const email = form.querySelector('input[name="email"]').value.trim()

        if (!email) {
            showError('auth-messages', 'Veuillez entrer votre adresse email.')
            resetSubmitButton(submitButton)
            return
        }

        if (!isValidEmail(email)) {
            showError('auth-messages', 'Veuillez entrer une adresse email valide.')
            resetSubmitButton(submitButton)
            return
        }

        try {
            const result = await window.authManager.resetPassword(email)
            
            if (result.success) {
                showSuccess('auth-messages', 'Email de réinitialisation envoyé ! Vérifiez votre boîte mail.')
            } else {
                showError('auth-messages', result.error || 'Erreur lors de l\'envoi.')
            }
        } catch (error) {
            showError('auth-messages', 'Une erreur inattendue s\'est produite.')
            console.error('Erreur:', error)
        }

        resetSubmitButton(submitButton)
    })
}

// Fonction pour remettre le bouton dans son état initial
function resetSubmitButton(button) {
    button.disabled = false
    button.querySelector('.indicator-label').style.display = 'inline-block'
    button.querySelector('.indicator-progress').style.display = 'none'
}

// Fonction pour ajouter un bouton de déconnexion
function addLogoutButton() {
    // Rechercher un endroit approprié pour ajouter le bouton (par exemple dans le header)
    const userMenu = document.querySelector('[data-kt-menu-trigger="click"]')
    
    if (userMenu && window.authManager.isAuthenticated()) {
        const logoutBtn = document.createElement('a')
        logoutBtn.href = '#'
        logoutBtn.className = 'btn btn-sm btn-light-primary'
        logoutBtn.innerHTML = 'Déconnexion'
        
        logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault()
            await window.authManager.signOut()
        })
        
        // Trouver un endroit approprié pour l'insérer
        const container = userMenu.closest('.d-flex') || userMenu.parentElement
        if (container) {
            container.appendChild(logoutBtn)
        }
    }
}

// Initialisation automatique selon la page
document.addEventListener('DOMContentLoaded', () => {
    // Attendre que Supabase soit chargé
    setTimeout(() => {
        // Identifier la page actuelle et initialiser les bons formulaires
        if (window.location.pathname.includes('sign-in')) {
            initSignInForm()
        } else if (window.location.pathname.includes('sign-up')) {
            initSignUpForm()
        } else if (window.location.pathname.includes('reset-password')) {
            initResetPasswordForm()
        } else {
            // Page principale - ajouter bouton de déconnexion si connecté
            addLogoutButton()
        }
    }, 100)
})