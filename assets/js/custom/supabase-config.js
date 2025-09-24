// Configuration Supabase
// IMPORTANT : Remplace ces valeurs par tes propres clés Supabase
const SUPABASE_URL = 'https://wblipxohmtccectjkyrt.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndibGlweG9obXRjY2VjdGpreXJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg2MzI4NjAsImV4cCI6MjA3NDIwODg2MH0.BkrOU9TCGXIApM3Q9hyUJ_E_I_DPeXmnBZXb-J71z74'

// S'assure que la librairie Supabase est chargée (CDN) et expose un client global
(function ensureSupabaseClient() {
    const CDN_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js'
    const ready = () => typeof window.supabase !== 'undefined' && typeof window.supabase.createClient === 'function'
    const create = () => {
        if (!window.__supabaseClient) {
            try {
                window.__supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
            } catch (e) {
                console.error('Supabase client init error:', e)
            }
        }
        return window.__supabaseClient
    }

    if (ready()) {
        create()
    } else {
        const script = document.createElement('script')
        script.src = CDN_URL
        script.async = true
        script.onload = () => create()
        document.head.appendChild(script)
    }

    // Helper global sécurisé
    window.getSupabase = function getSupabase() {
        return window.__supabaseClient || null
    }
})()

// Gestionnaire d'authentification
class AuthManager {
    constructor() {
        this.currentUser = null
        this.initAuthStateListener()
    }

    // Écouter les changements d'état d'authentification
    initAuthStateListener() {
        const client = window.getSupabase && window.getSupabase()
        if (!client) return
        client.auth.onAuthStateChange((event, session) => {
            this.currentUser = session?.user || null
            
            if (event === 'SIGNED_IN') {
                console.log('Utilisateur connecté:', this.currentUser)
                this.redirectToDashboard()
            } else if (event === 'SIGNED_OUT') {
                console.log('Utilisateur déconnecté')
                this.currentUser = null
            }
        })
    }

    // Connexion avec email/mot de passe
    async signIn(email, password) {
        try {
            const client = window.getSupabase()
            const { data, error } = await client.auth.signInWithPassword({
                email: email,
                password: password
            })

            if (error) {
                throw error
            }

            return { success: true, data }
        } catch (error) {
            console.error('Erreur de connexion:', error.message)
            return { success: false, error: error.message }
        }
    }

    // Inscription avec email/mot de passe
    async signUp(email, password, metadata = {}) {
        try {
            const client = window.getSupabase()
            const { data, error } = await client.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: metadata
                }
            })

            if (error) {
                throw error
            }

            return { success: true, data }
        } catch (error) {
            console.error('Erreur d\'inscription:', error.message)
            return { success: false, error: error.message }
        }
    }

    // Déconnexion
    async signOut() {
        try {
            const client = window.getSupabase()
            const { error } = await client.auth.signOut()
            if (error) {
                throw error
            }
            
            // Rediriger vers la page de connexion
            window.location.href = 'auth/layouts/corporate/sign-in.html'
            return { success: true }
        } catch (error) {
            console.error('Erreur de déconnexion:', error.message)
            return { success: false, error: error.message }
        }
    }

    // Réinitialisation du mot de passe
    async resetPassword(email) {
        try {
            const client = window.getSupabase()
            const { data, error } = await client.auth.resetPasswordForEmail(email, {
                redirectTo: window.location.origin + '/auth/layouts/corporate/new-password.html'
            })

            if (error) {
                throw error
            }

            return { success: true, data }
        } catch (error) {
            console.error('Erreur de réinitialisation:', error.message)
            return { success: false, error: error.message }
        }
    }

    // Connexion avec Google
    async signInWithGoogle() {
        try {
            const client = window.getSupabase()
            const { data, error } = await client.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: window.location.origin + '/index.html'
                }
            })

            if (error) {
                throw error
            }

            return { success: true, data }
        } catch (error) {
            console.error('Erreur de connexion Google:', error.message)
            return { success: false, error: error.message }
        }
    }

    // Vérifier si l'utilisateur est connecté
    isAuthenticated() {
        return this.currentUser !== null
    }

    // Obtenir l'utilisateur actuel
    getCurrentUser() {
        return this.currentUser
    }

    // Redirection vers le bon tableau de bord selon le rôle
    async redirectToDashboard() {
        const client = window.getSupabase()
        const toRoot = (rel) => {
            try {
                const p = window.location.pathname
                const marker = '/corporate-minimal/'
                const i = p.indexOf(marker)
                if (i >= 0) {
                    const base = p.slice(0, i + marker.length)
                    return base + rel
                }
            } catch (_) {}
            return '/' + rel.replace(/^\/+/, '')
        }

        try {
            // Récupérer le rôle depuis la table profiles si possible, sinon user_metadata
            const { data: userData } = await client.auth.getUser()
            const user = userData?.user
            let role = 'adherent'
            if (user) {
                // Essayer profil
                const { data: profile } = await client
                    .from('profiles')
                    .select('role')
                    .eq('id', user.id)
                    .maybeSingle()
                role = profile?.role || user.user_metadata?.role || 'adherent'
            }

            // Normaliser quelques alias FR/EN
            const r = String(role || '').toLowerCase()
            let target = 'index.html'
            if (r === 'admin') target = 'pages/admin-dashboard.html'
            else if (r === 'club') target = 'pages/club-dashboard.html'
            else if (r === 'partner' || r === 'partenaire') target = 'pages/partner-dashboard.html'
            else if (r === 'adherent' || r === 'member') target = 'pages/member-dashboard.html'
            else target = 'index.html'

            window.location.href = toRoot(target)
        } catch (e) {
            console.warn('Redirection par rôle échouée, retour à l\'accueil:', e)
            window.location.href = '/index.html'
        }
    }

    // Protéger une page (appeler dans les pages privées)
    async protectPage() {
        const imp = (localStorage.getItem('impersonate') || sessionStorage.getItem('impersonate') || '').toLowerCase()
        if (['admin','club','member','partner','adherent','super','all'].includes(imp)) {
            return true
        }
        const client = window.getSupabase()
        const session = await client.auth.getSession()
        
        if (!session.data.session) {
            // Rediriger vers la page de connexion si non authentifié
            window.location.href = '/auth/layouts/corporate/sign-in.html'
            return false
        }
        
        return true
    }
}

// Instance globale du gestionnaire d'authentification (après disponibilité du client)
;(function initAuthWhenReady(){
    const tryInit = () => {
        const client = window.getSupabase && window.getSupabase()
        if (client) {
            window.authManager = new AuthManager()
        } else {
            setTimeout(tryInit, 100)
        }
    }
    tryInit()
})()

// Définir un traducteur global EN->FR (également ici pour les pages d'auth)
;(function defineFrenchTranslator(){
    if (window.translatePageToFrench) return
    const dict = {
        'Dashboards':'Tableaux de bord',
        'Default':'Par défaut',
        'Reports & statistics':'Rapports & statistiques',
        'eCommerce':'E‑commerce',
        'Sales reports':'Rapports de ventes',
        'Projects':'Projets',
        'Tasks, graphs & charts':'Tâches, graphiques & courbes',
        'Online Courses':'Cours en ligne',
        'Student progress':'Progression des élèves',
        'Marketing':'Marketing',
        'Campaigns & conversions':'Campagnes & conversions',
        'Bidding':'Enchères',
        'POS System':'Système de caisse',
        'Call Center':'Centre d’appels',
        'More Dashboards':'Plus de tableaux de bord',
        'Explore':'Explorer',
        'Landing Page Template':'Modèle de page d’accueil',
        'Theme mode':'Mode d’affichage',
        'Light':'Clair',
        'Dark':'Sombre',
        'System':'Système',
        'Settings':'Paramètres',
        'Sign out':'Déconnexion',
        'Sign in':'Se connecter',
        'Sign up':'S’inscrire',
        'Search':'Recherche',
        'Notifications':'Notifications',
        'Activities':'Activités',
        'Chat':'Discussion',
        'Account':'Compte',
        'Allowed':'Autorisé',
        'Close':'Fermer',
        'Cancel':'Annuler',
        'Save':'Enregistrer',
        'Save Changes':'Enregistrer les modifications',
        'Create':'Créer',
        'Update':'Mettre à jour',
        'Delete':'Supprimer',
        'Edit':'Modifier',
        'View':'Voir',
        'Details':'Détails',
        'Actions':'Actions',
        'Next':'Suivant',
        'Previous':'Précédent',
        'Submit':'Envoyer',
        'Download':'Télécharger',
        'Upload':'Téléverser',
        'All':'Tous',
        'New':'Nouveau',
        'Home':'Accueil',
        'About':'À propos',
        'Contact':'Contact',
        'Team':'Équipe',
        'Blog':'Blog',
        'Calendar':'Calendrier',
        'Permissions':'Permissions',
        'Users':'Utilisateurs',
        'Roles':'Rôles',
        'Email':'E‑mail',
        'Password':'Mot de passe',
        'Reset Password':'Réinitialiser le mot de passe',
        'Verify Email':'Vérifier l’e‑mail',
        'Welcome':'Bienvenue',
        'Type here...':'Tapez ici…',
        'Search...':'Rechercher…',
    }
    const dictLower = {}; Object.keys(dict).forEach(k=>{ dictLower[k.toLowerCase()] = dict[k] })
    function escapeRegExp(s){ return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }
    function preserveCase(src, repl){ if (src.toUpperCase()===src) return repl.toUpperCase(); if (src[0]===src[0].toUpperCase()) return repl.charAt(0).toUpperCase()+repl.slice(1); return repl }
    function replaceText(text){ if(!text) return text; let t=text; const trimmed=t.trim().toLowerCase(); if(dictLower[trimmed] && t.trim().length===t.length) return dictLower[trimmed]; for (const [en,fr] of Object.entries(dict)){ if(!en||en.length<3) continue; const re=new RegExp(escapeRegExp(en),'gi'); t=t.replace(re,(m)=>preserveCase(m,fr)) } return t }
    function walkAndTranslate(root){ try{ const walker=document.createTreeWalker(root, NodeFilter.SHOW_TEXT,{acceptNode:(node)=>{ if(!node.nodeValue) return NodeFilter.FILTER_REJECT; const v=node.nodeValue.trim(); if(!v) return NodeFilter.FILTER_REJECT; if(node.parentElement && (node.parentElement.tagName==='SCRIPT'||node.parentElement.tagName==='STYLE')) return NodeFilter.FILTER_REJECT; return NodeFilter.FILTER_ACCEPT }}); const nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode); nodes.forEach(n=>{ n.nodeValue=replaceText(n.nodeValue) }) }catch(_){} }
    function translateAttributes(){ const attrNames=['placeholder','title','aria-label']; attrNames.forEach(attr=>{ document.querySelectorAll(`[${attr}]`).forEach(el=>{ const val=el.getAttribute(attr); const newVal=replaceText(val); if(newVal!==val) el.setAttribute(attr,newVal) }) }); document.querySelectorAll('input[type="button"], input[type="submit"], input[type="reset"]').forEach(el=>{ const val=el.value; const newVal=replaceText(val); if(newVal!==val) el.value=newVal }) }
    let lastRun=0
    window.translatePageToFrench = function translatePageToFrench(){ const now=Date.now(); if(now-lastRun<150) return; lastRun=now; try{ document.documentElement.setAttribute('lang','fr') }catch(_){} walkAndTranslate(document.body||document); translateAttributes() }
    // Observer les mutations pour traductions tardives
    document.addEventListener('DOMContentLoaded', ()=>{
        try{
            const obs=new MutationObserver(()=>{ setTimeout(()=>window.translatePageToFrench&&window.translatePageToFrench(), 100) })
            obs.observe(document.body||document.documentElement,{childList:true,subtree:true})
            window.translatePageToFrench && window.translatePageToFrench()
        }catch(_){ window.translatePageToFrench && window.translatePageToFrench() }
    })
})()