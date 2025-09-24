// Protection des pages et gestion des sessions utilisateur

// Forcer le thème clair dès le chargement de ce script (le plus tôt possible)
;(function enforceLightThemeEarly(){
    try {
        // Nettoyer les modes précédents
        document.documentElement.removeAttribute('data-bs-theme-mode')
        localStorage.removeItem('data-bs-theme-mode')
        // Persister et appliquer le thème clair
        localStorage.setItem('data-bs-theme', 'light')
        document.documentElement.setAttribute('data-bs-theme', 'light')
    } catch (_) { /* no-op */ }
})();

// Définir un traducteur global EN->FR (si non déjà défini)
;(function defineFrenchTranslator(){
    if (window.translatePageToFrench) return
    const dict = {
        // Header & menu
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
        // Common UI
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
        // Placeholders/messages (short)
        'Type here...':'Tapez ici…',
        'Search...':'Rechercher…',
    }
    const dictLower = {}
    Object.keys(dict).forEach(k=>{ dictLower[k.toLowerCase()] = dict[k] })

    function replaceText(text) {
        if (!text) return text
        let t = text
        // Remplacement exact (case-insensitive)
        const trimmed = t.trim().toLowerCase()
        if (dictLower[trimmed] && t.trim().length === t.length) return dictLower[trimmed]
        // Remplacement par segments (attention aux mots courts)
        for (const [en, fr] of Object.entries(dict)) {
            if (!en || en.length < 3) continue
            const re = new RegExp(escapeRegExp(en), 'gi')
            t = t.replace(re, (m)=> preserveCase(m, fr))
        }
        return t
    }

    function escapeRegExp(s){ return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }
    function preserveCase(src, repl){
        if (src.toUpperCase() === src) return repl.toUpperCase()
        if (src[0] === src[0].toUpperCase()) return repl.charAt(0).toUpperCase()+repl.slice(1)
        return repl
    }

    function walkAndTranslate(root){
        try {
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
                acceptNode: (node) => {
                    if (!node.nodeValue) return NodeFilter.FILTER_REJECT
                    const v = node.nodeValue.trim()
                    if (!v) return NodeFilter.FILTER_REJECT
                    // ignorer textes dans scripts/styles
                    if (node.parentElement && (node.parentElement.tagName === 'SCRIPT' || node.parentElement.tagName === 'STYLE')) return NodeFilter.FILTER_REJECT
                    return NodeFilter.FILTER_ACCEPT
                }
            })
            const nodes = []
            while (walker.nextNode()) nodes.push(walker.currentNode)
            nodes.forEach(n=>{ n.nodeValue = replaceText(n.nodeValue) })
        } catch(_) {}
    }

    function translateAttributes(){
        const attrNames = ['placeholder','title','aria-label']
        attrNames.forEach(attr=>{
            document.querySelectorAll(`[${attr}]`).forEach(el=>{
                const val = el.getAttribute(attr)
                const newVal = replaceText(val)
                if (newVal !== val) el.setAttribute(attr, newVal)
            })
        })
        // Valeur des boutons input[type=button|submit]
        document.querySelectorAll('input[type="button"], input[type="submit"], input[type="reset"]').forEach(el=>{
            const val = el.value
            const newVal = replaceText(val)
            if (newVal !== val) el.value = newVal
        })
    }

    window.translatePageToFrench = function translatePageToFrench(){
        try { document.documentElement.setAttribute('lang','fr') } catch(_){}
        try { if (document && document.title) { document.title = replaceText(document.title) } } catch(_){}
        walkAndTranslate(document.body || document)
        translateAttributes()
    }
})();

// Correctifs globaux du menu latéral (initialisation Metronic + renommages)
;(function fixSidebarMenuAndRename(){
    // Mode debug pour inspecter le menu: activer via ?debugMenu=1 (désactiver avec ?debugMenu=0) ou localStorage.setItem('debugMenu','1')
    const debugMenu = (function(){
        try {
            const url = new URL(window.location.href)
            if (url.searchParams.get('debugMenu') === '1') {
                localStorage.setItem('debugMenu','1')
                return true
            }
            if (url.searchParams.get('debugMenu') === '0') {
                localStorage.removeItem('debugMenu')
                return false
            }
            return localStorage.getItem('debugMenu') === '1'
        } catch (_) { return localStorage.getItem('debugMenu') === '1' }
    })()

    function ensureMenuInitialized() {
        try {
            // 1) Corriger un id invalide "#kt_app_sidebar_menu" s'il est présent dans le DOM
            //    Certains fichiers ont défini id="#kt_app_sidebar_menu" au lieu de id="kt_app_sidebar_menu".
            //    On le corrige ici pour que les sélecteurs (ex: data-kt-scroll-wrappers="#kt_app_sidebar_menu") fonctionnent.
            const wrongIdEl = document.querySelector('[id="#kt_app_sidebar_menu"]')
            if (wrongIdEl) {
                wrongIdEl.setAttribute('id', 'kt_app_sidebar_menu')
            }

            // 2) Récupérer le conteneur du menu
            const menuRoot = document.getElementById('kt_app_sidebar_menu')
                || document.querySelector('.app-sidebar-menu .menu[data-kt-menu], .app-sidebar-menu .menu.menu-column')

            if (!menuRoot) return

            // 3) S'assurer que le conteneur est bien un menu KTMenu
            if (!menuRoot.hasAttribute('data-kt-menu')) {
                menuRoot.setAttribute('data-kt-menu', 'true')
            }

            // 4) Pour chaque sous-menu, garantir la structure accordéon + flèche
            menuRoot.querySelectorAll(':scope .menu-sub').forEach(sub => {
                const parent = sub.closest('.menu-item')
                if (!parent) return
                parent.classList.add('menu-accordion')
                if (!parent.hasAttribute('data-kt-menu-trigger')) {
                    parent.setAttribute('data-kt-menu-trigger', 'click')
                }
                const link = parent.querySelector(':scope > .menu-link, :scope > .menu-toggle') || parent.firstElementChild
                if (link && !link.querySelector('.menu-arrow')) {
                    const arrow = document.createElement('span')
                    arrow.className = 'menu-arrow'
                    link.appendChild(arrow)
                }
            })

            // 5) Renommer les libellés du menu et éléments courants
            const renameMap = new Map([
                ['Contacts', 'Adhérents (contact)'],
                ['Contact', 'Adhérents (contact)'],
                ['Customers', 'Partenaires'],
                ['Customerzs', 'Partenaires'],
                ['customerzs', 'Partenaires']
            ])

            const candidates = document.querySelectorAll('.menu .menu-title, .menu .menu-link .menu-title, .breadcrumb .breadcrumb-item, [data-page-title], h1, h2, h3')
            candidates.forEach(el => {
                const txt = (el.textContent || '').trim()
                if (!txt) return
                for (const [from, to] of renameMap.entries()) {
                    if (txt.toLowerCase() === from.toLowerCase()) {
                        el.textContent = to
                        break
                    }
                }
            })

            // 6) Réinitialiser KTMenu pour prendre en compte les changements
            try {
                if (window.KTMenu && typeof window.KTMenu.createInstances === 'function') {
                    window.KTMenu.createInstances()
                }
            } catch (_) { /* no-op */ }

            // 7) Mode debug: journaliser la structure et forcer l'expansion visuelle
            if (debugMenu) {
                try {
                    // Injecter un style de debug pour mieux voir les blocs
                    if (!document.getElementById('menu-debug-style')) {
                        const st = document.createElement('style')
                        st.id = 'menu-debug-style'
                        st.textContent = `
                            .app-sidebar-menu .menu { outline: 2px dashed #6c5ce7; outline-offset: -2px; }
                            .app-sidebar-menu .menu-item { outline: 1px dotted rgba(108,92,231,.5); }
                            .app-sidebar-menu .menu-item.menu-accordion.here > .menu-sub { display: block !important; }
                        `
                        document.head.appendChild(st)
                    }
                    const items = Array.from(menuRoot.querySelectorAll(':scope > .menu-item'))
                    console.groupCollapsed('[MenuDebug] Structure principale')
                    console.log('KTMenu présent:', !!window.KTMenu)
                    console.log('Nb éléments racine:', items.length)
                    items.forEach((it, idx) => {
                        const title = (it.querySelector(':scope > .menu-link .menu-title, :scope > .menu-toggle .menu-title')?.textContent || '').trim()
                        const hasSub = !!it.querySelector(':scope > .menu-sub')
                        console.log(`#${idx+1}`, { title, hasSub, classes: it.className })
                        // Forcer l'expansion pour inspection
                        if (hasSub) {
                            it.classList.add('here','show')
                            const sub = it.querySelector(':scope > .menu-sub')
                            sub && sub.classList.add('show')
                        }
                    })
                    console.groupEnd()
                } catch (_) { /* no-op */ }
            }
        } catch (_) { /* no-op */ }
    }

    // Exécuter au chargement initial puis à chaque navigation Ajax potentielle
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', ensureMenuInitialized)
    } else {
        ensureMenuInitialized()
    }
    // En cas d'injections tardives (démos Metronic), revalider après un court délai
    setTimeout(ensureMenuInitialized, 200)
    setTimeout(ensureMenuInitialized, 600)
})();

class SessionManager {
    constructor() {
        // Forcer immédiatement le thème clair pour éviter d'être bloqué en dark
        this.forceLightMode()
        // État d'usurpation (impersonation) pour prévisualiser sans compte
        this.impersonation = this.getImpersonation()
        // Traduire la page en français au plus tôt
        try { window.translatePageToFrench && window.translatePageToFrench() } catch(_){}
        // Observer les mutations pour retraduire les éléments insérés tardivement
        try {
            const obs = new MutationObserver(() => {
                setTimeout(() => window.translatePageToFrench && window.translatePageToFrench(), 50)
            })
            obs.observe(document.body || document.documentElement, { childList: true, subtree: true })
        } catch(_) {}
        this.initializeUserInterface()
    }

    // Initialiser l'interface utilisateur selon l'état de connexion
    async initializeUserInterface() {
        // Simplifier immédiatement l'UI (avant Supabase) pour éviter tout clignotement
        this.injectGlobalTopbarSimplification()
        this.simplifyHeaderToolbar()
    this.observeHeaderToolbar()
        setTimeout(() => this.simplifyHeaderToolbar(), 200)

        // Attendre que Supabase soit chargé (si on n'usurpe pas)
        if (!this.impersonation) {
            await this.waitForSupabase()
        }

        // Repasser une seconde fois une fois Supabase disponible
        this.injectGlobalTopbarSimplification()
        this.simplifyHeaderToolbar()
        setTimeout(() => this.simplifyHeaderToolbar(), 400)
        
        // Vérifier l'état de la session
        // Déterminer l'utilisateur (réel via Supabase ou simulé via usurpation)
        let user = null
        if (this.impersonation) {
            user = this.buildFakeUser(this.impersonation)
        } else {
            const client = window.getSupabase && window.getSupabase()
            const session = client ? await client.auth.getSession() : { data: { session: null } }
            user = session.data.session?.user || null
        }
        
        if (user) {
            this.updateUIForAuthenticatedUser(user)
        } else {
            this.updateUIForAnonymousUser()
        }
    }

    // Forcer le thème en mode clair et persister le choix
    forceLightMode() {
        try {
            // Retirer un éventuel attribut de mode qui prendrait le dessus
            document.documentElement.removeAttribute('data-bs-theme-mode')
            // Persister en localStorage pour les prochains chargements
            localStorage.setItem('data-bs-theme', 'light')
            // Appliquer immédiatement pour la page actuelle
            document.documentElement.setAttribute('data-bs-theme', 'light')
        } catch (_) { /* no-op */ }
    }

    // Attendre que Supabase soit disponible
    waitForSupabase() {
        return new Promise((resolve) => {
            const checkSupabase = () => {
                if (window.supabase && window.authManager) {
                    resolve()
                } else {
                    setTimeout(checkSupabase, 100)
                }
            }
            checkSupabase()
        })
    }

    // Mettre à jour l'interface pour un utilisateur connecté
    updateUIForAuthenticatedUser(user) {
        // Trouver et modifier le menu de la sidebar
        this.updateSidebarForAuthenticatedUser(user)
        
        // Mettre à jour le menu utilisateur dans le header
        this.updateUserMenuInHeader(user)
        
        // Masquer les liens de connexion/inscription
        this.hideAuthLinksInMenu()
    }

    // Mettre à jour l'interface pour un utilisateur non connecté
    updateUIForAnonymousUser() {
        // Afficher les liens de connexion/inscription
        this.showAuthLinksInMenu()
        
        // Masquer les sections admin si elles existent
        this.hideAdminSections()

        // Proposer un menu utilisateur minimal avec connexion + thèmes
        this.updateAnonymousUserMenuInHeader()
    }

    // Mettre à jour la sidebar pour un utilisateur connecté
    updateSidebarForAuthenticatedUser(user) {
        const menu = document.querySelector('.app-sidebar-menu .menu.menu-column.menu-rounded.menu-sub-indention.fw-semibold.fs-6')
        if (!menu) return

        // Ajouter une section profil utilisateur en haut
        const userSection = `
            <div class="menu-item">
                <div class="menu-content d-flex align-items-center px-3">
                    <div class="symbol symbol-50px me-5">
                        <img src="assets/media/avatars/300-1.jpg" alt="${user.email}" />
                    </div>
                    <div class="d-flex flex-column">
                        <div class="fw-bold d-flex align-items-center fs-5">
                            ${user.user_metadata?.first_name || 'Utilisateur'}
                            <span class="badge badge-light-success fw-bold fs-8 px-2 py-1 ms-2">Pro</span>
                        </div>
                        <a href="#" class="fw-semibold text-muted text-hover-primary fs-7">${user.email}</a>
                    </div>
                </div>
            </div>
            <div class="separator my-2"></div>
        `

        // Ajouter le bouton de déconnexion
        const logoutSection = `
            <div class="menu-item pt-5">
                <div class="menu-content"><span class="menu-heading fw-bold text-uppercase fs-7">Compte</span></div>
            </div>
            <div class="menu-item">
                <a class="menu-link" href="#" id="logout-btn">
                    <span class="menu-bullet"><span class="bullet bullet-dot"></span></span>
                    <span class="menu-title">Déconnexion</span>
                </a>
            </div>
        `

        // Insérer la section utilisateur au début
        menu.insertAdjacentHTML('afterbegin', userSection)
        
        // Ajouter un bloc Administration pour les admins
        if (this.isAdmin(user) && !menu.querySelector('[data-copilot-admin-menu="true"]')) {
            const adminDashboardUrl = this.computeAppUrl('pages/admin-dashboard.html')
            const permissionsUrl = this.computeAppUrl('pages/permissions.html')
            const rolesUrl = this.computeAppUrl('pages/roles/list.html')

            const adminSection = `
                <div class="menu-item pt-5" data-copilot-admin-menu="true">
                    <div class="menu-content"><span class="menu-heading fw-bold text-uppercase fs-7">Administration</span></div>
                </div>
                <div class="menu-item" data-copilot-admin-menu="true">
                    <a class="menu-link" href="${adminDashboardUrl}">
                        <span class="menu-bullet"><span class="bullet bullet-dot"></span></span>
                        <span class="menu-title">Tableau de bord admin</span>
                    </a>
                </div>
                <div class="menu-item" data-copilot-admin-menu="true">
                    <a class="menu-link" href="${permissionsUrl}">
                        <span class="menu-bullet"><span class="bullet bullet-dot"></span></span>
                        <span class="menu-title">Permissions</span>
                    </a>
                </div>
                <div class="menu-item" data-copilot-admin-menu="true">
                    <a class="menu-link" href="${rolesUrl}">
                        <span class="menu-bullet"><span class="bullet bullet-dot"></span></span>
                        <span class="menu-title">Rôles</span>
                    </a>
                </div>
            `
            // Insérer le bloc admin juste avant le bloc déconnexion (que l'on ajoute ensuite)
            menu.insertAdjacentHTML('beforeend', adminSection)
        }

        // Ajouter la section déconnexion à la fin
        menu.insertAdjacentHTML('beforeend', logoutSection)

        // Ajouter l'écouteur pour la déconnexion
        const logoutBtn = document.getElementById('logout-btn')
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async (e) => {
                e.preventDefault()
                await this.handleLogout()
            })
        }
    }

    // Mettre à jour le menu utilisateur dans le header
    updateUserMenuInHeader(user) {
        // Essayer d'utiliser le menu utilisateur existant si présent
        const userMenuContainer = document.querySelector('#kt_header_user_menu_toggle .menu[data-kt-menu="true"]')
        if (userMenuContainer) {
            // Injecter un menu minimaliste dans le conteneur existant
            userMenuContainer.innerHTML = `
                <div class="menu-item px-3">
                    <div class="menu-content d-flex align-items-center px-3">
                        <div class="symbol symbol-50px me-5">
                            <img alt="${user.email}" src="assets/media/avatars/300-1.jpg" />
                        </div>
                        <div class="d-flex flex-column">
                            <div class="fw-bold d-flex align-items-center fs-5">
                                ${user.user_metadata?.first_name || 'Utilisateur'}
                            </div>
                            <a href="#" class="fw-semibold text-muted text-hover-primary fs-7">${user.email}</a>
                        </div>
                    </div>
                </div>
                <div class="separator my-2"></div>
                <div class="menu-item px-5">
                    <a href="pages/settings.html" class="menu-link px-5" id="header-settings-link">Paramètres</a>
                </div>
                <div class="menu-item px-5">
                    <div class="menu-content px-5">
                        <div class="fs-7 text-muted mb-2">Mode d’affichage</div>
                        <div class="btn-group" role="group" aria-label="Theme mode">
                            <button type="button" class="btn btn-sm btn-light" id="theme-mode-light">Clair</button>
                            <button type="button" class="btn btn-sm btn-light" id="theme-mode-dark">Sombre</button>
                            <button type="button" class="btn btn-sm btn-light" id="theme-mode-system">Système</button>
                        </div>
                    </div>
                </div>
                <div class="separator my-2"></div>
                <div class="menu-item px-5">
                    <a href="#" class="menu-link px-5" id="header-logout-btn">Déconnexion</a>
                </div>
            `

            // Lier les actions (settings, thèmes, déconnexion)
            this.ensureHeaderMenuInitialized()
            this.wireHeaderMenuActions()
            return
        }

        // Sinon, fallback: créer un bloc menu utilisateur minimal
        const headerToolbar = document.querySelector('#kt_app_header_wrapper .app-navbar')
        if (!headerToolbar) return

        if (headerToolbar.querySelector('[data-copilot-user-menu="true"]')) return

        const userInfo = document.createElement('div')
        userInfo.className = 'app-navbar-item ms-1 ms-md-4 d-flex align-items-center'
        userInfo.setAttribute('data-copilot-user-menu', 'true')
        userInfo.innerHTML = `
            <div class="cursor-pointer symbol symbol-35px" data-kt-menu-trigger="click" data-kt-menu-attach="parent" data-kt-menu-placement="bottom-end">
                <img src="assets/media/avatars/300-1.jpg" class="rounded-3" alt="${user.email}" />
            </div>
            <div class="menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-800 menu-state-bg menu-state-color fw-semibold py-4 fs-6 w-300px" data-kt-menu="true">
                <div class="menu-item px-3">
                    <div class="menu-content d-flex align-items-center px-3">
                        <div class="symbol symbol-50px me-5">
                            <img alt="${user.email}" src="assets/media/avatars/300-1.jpg" />
                        </div>
                        <div class="d-flex flex-column">
                            <div class="fw-bold d-flex align-items-center fs-5">
                                ${user.user_metadata?.first_name || 'Utilisateur'}
                            </div>
                            <a href="#" class="fw-semibold text-muted text-hover-primary fs-7">${user.email}</a>
                        </div>
                    </div>
                </div>
                <div class="separator my-2"></div>
                <div class="menu-item px-5">
                    <a href="pages/settings.html" class="menu-link px-5" id="header-settings-link">Paramètres</a>
                </div>
                <div class="menu-item px-5">
                    <div class="menu-content px-5">
                        <div class="fs-7 text-muted mb-2">Mode d’affichage</div>
                        <div class="btn-group" role="group" aria-label="Theme mode">
                            <button type="button" class="btn btn-sm btn-light" id="theme-mode-light">Clair</button>
                            <button type="button" class="btn btn-sm btn-light" id="theme-mode-dark">Sombre</button>
                            <button type="button" class="btn btn-sm btn-light" id="theme-mode-system">Système</button>
                        </div>
                    </div>
                </div>
                <div class="separator my-2"></div>
                <div class="menu-item px-5">
                    <a href="#" class="menu-link px-5" id="header-logout-btn">Déconnexion</a>
                </div>
            </div>
        `

        headerToolbar.appendChild(userInfo)
        this.ensureHeaderMenuInitialized()
        this.wireHeaderMenuActions()
    }

    // Brancher actions du menu (Settings URL, Thème, Sign out)
    wireHeaderMenuActions() {
        // Fixer le lien vers Settings selon le chemin courant
        const settingsLink = document.getElementById('header-settings-link')
        if (settingsLink) settingsLink.setAttribute('href', this.computeSettingsUrl())

        // Thème: helpers
        const applyTheme = (mode) => {
            try {
                localStorage.setItem('data-bs-theme', mode)
                let applied = mode
                if (mode === 'system') {
                    applied = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
                }
                document.documentElement.setAttribute('data-bs-theme', applied)
            } catch (_) {}
        }

        const lightBtn = document.getElementById('theme-mode-light')
        const darkBtn = document.getElementById('theme-mode-dark')
        const systemBtn = document.getElementById('theme-mode-system')

        if (lightBtn) lightBtn.addEventListener('click', () => applyTheme('light'))
        if (darkBtn) darkBtn.addEventListener('click', () => applyTheme('dark'))
        if (systemBtn) systemBtn.addEventListener('click', () => applyTheme('system'))

        // Déconnexion
        const headerLogoutBtn = document.getElementById('header-logout-btn')
        if (headerLogoutBtn) {
            headerLogoutBtn.addEventListener('click', async (e) => {
                e.preventDefault()
                await this.handleLogout()
            })
        }
    }

    // Construire une URL robuste vers la page Settings quel que soit l'endroit
    computeSettingsUrl() {
        try {
            const path = window.location.pathname.replace(/\\\\/g, '/');
            const marker = '/corporate-minimal/'
            const ix = path.indexOf(marker)
            if (ix !== -1) {
                const root = window.location.origin ? `${window.location.origin}${path.substring(0, ix + marker.length)}` : path.substring(0, ix + marker.length)
                // Si origin est vide (file://), construire un chemin relatif depuis le dossier corporate-minimal
                if (!window.location.origin) {
                    // Compter la profondeur après corporate-minimal
                    const after = path.substring(ix + marker.length)
                    const depth = (after.match(/\//g) || []).length - 1 // nombre de sous-dossiers après 'pages/...'
                    // Revenir au dossier corporate-minimal
                    const up = '../'.repeat(Math.max(0, depth))
                    return up + 'pages/settings.html'
                }
                return root + 'pages/settings.html'
            }
        } catch (_) {}
        // Fallbacks
        if (window.location.pathname.includes('/pages/')) return 'settings.html'
        return 'pages/settings.html'
    }

    // Construire une URL robuste vers un chemin applicatif sous corporate-minimal (ex: pages/xxx.html)
    computeAppUrl(relPath) {
        try {
            const path = window.location.pathname.replace(/\\\\/g, '/');
            const marker = '/corporate-minimal/'
            const ix = path.indexOf(marker)
            if (ix !== -1) {
                const root = window.location.origin ? `${window.location.origin}${path.substring(0, ix + marker.length)}` : path.substring(0, ix + marker.length)
                if (!window.location.origin) {
                    const after = path.substring(ix + marker.length)
                    const depth = (after.match(/\//g) || []).length - 1
                    const up = '../'.repeat(Math.max(0, depth))
                    return up + relPath
                }
                return root + relPath
            }
        } catch (_) {}
        // Fallback relatif si on est déjà dans corporate-minimal
        return relPath
    }

    // Construire une URL robuste vers les pages d'auth
    computeAuthUrl(page) {
        try {
            const path = window.location.pathname.replace(/\\\\/g, '/');
            const marker = '/corporate-minimal/'
            const ix = path.indexOf(marker)
            if (ix !== -1) {
                const root = window.location.origin ? `${window.location.origin}${path.substring(0, ix + marker.length)}` : path.substring(0, ix + marker.length)
                if (!window.location.origin) {
                    const after = path.substring(ix + marker.length)
                    const depth = (after.match(/\//g) || []).length - 1
                    const up = '../'.repeat(Math.max(0, depth))
                    return up + `auth/layouts/corporate/${page}`
                }
                return root + `auth/layouts/corporate/${page}`
            }
        } catch (_) {}
        if (window.location.pathname.includes('/auth/')) return `layouts/corporate/${page}`
        return `auth/layouts/corporate/${page}`
    }

    // Ajouter des styles globaux pour masquer recherche, activités et chat
    injectGlobalTopbarSimplification() {
        if (document.querySelector('style[data-copilot-ui-trim="true"]')) return
        const css = `
            /* Recherche */
            #kt_header_search,
            #kt_header_search_toggle,
            .header-search,
            [data-kt-search-element],
            /* Activités */
            #kt_activities_toggle,
            #kt_activities,
            [data-kt-drawer-toggle="#kt_activities_toggle"],
            .app-navbar [data-kt-drawer-toggle*="activities"],
            .app-navbar [data-kt-drawer-name="activities"],
            /* Chat */
            #kt_drawer_chat_toggle,
            #kt_drawer_chat,
            [data-kt-drawer-name="chat"],
            .app-navbar [data-kt-drawer-toggle*="chat"],
            [data-kt-drawer-name="activities"],
            /* Autres menus non souhaités (ex: bouton WOW, etc.) */
            #kt_menu_item_wow,
            /* Icône "My Apps" (grid) - on masque l'icône pour neutraliser le bouton */
            .app-navbar .ki-grid-2,
            .app-navbar .ki-outline.ki-grid-2,
            .app-navbar .ki-solid.ki-grid-2,
            /* Icônes génériques */
            .app-navbar .ki-magnifier,
            .app-navbar .ki-notification-bing,
            .app-navbar .ki-message-text-2,
            /* Modale de recherche globale */
            #kt_modal_users_search_handler { display: none !important; }
        `
        const style = document.createElement('style')
        style.type = 'text/css'
        style.setAttribute('data-copilot-ui-trim', 'true')
        style.appendChild(document.createTextNode(css))
        document.head.appendChild(style)
    }

    // Supprimer/vraiment cacher tous les items de la toolbar sauf le menu utilisateur (avatar)
    simplifyHeaderToolbar() {
        try {
            const headerToolbar = document.querySelector('#kt_app_header_wrapper .app-navbar')
            if (!headerToolbar) return

            // Supprimer explicitement les éléments connus s'ils existent
            ;['#kt_header_search', '#kt_activities_toggle', '#kt_drawer_chat_toggle', '#kt_menu_item_wow']
                .forEach(sel => {
                    const el = headerToolbar.querySelector(sel)
                    if (el) {
                        const container = el.closest('.app-navbar-item') || el.closest('.header-search') || el
                        if (container && container.parentElement) container.remove()
                    }
                })

            // Retirer aussi les drawers s'ils sont dans le DOM
            ;['#kt_activities', '#kt_drawer_chat']
                .forEach(sel => {
                    const el = document.querySelector(sel)
                    if (el && el.parentElement) el.remove()
                })

            // Parcourir chaque item de la navbar: garder uniquement celui qui affiche un avatar (img)
            const items = Array.from(headerToolbar.children)
            items.forEach(item => {
                // Conserver si c'est explicitement le menu utilisateur s'il a un id connu
                if (item.querySelector('#kt_header_user_menu_toggle')) return

                // Conserver si l'item contient un avatar/image (le menu utilisateur)
                const hasAvatarImg = !!item.querySelector('img')
                if (hasAvatarImg) return

                // Sinon, supprimer l'item (covers: recherche, activités, chat, my apps, etc.)
                if (item.parentElement) item.remove()
            })
            this.ensureHeaderMenuInitialized()
        } catch (_) { /* no-op */ }
    }

    // Menu utilisateur minimal pour les visiteurs (non connectés)
    updateAnonymousUserMenuInHeader() {
        const headerToolbar = document.querySelector('#kt_app_header_wrapper .app-navbar')
        if (!headerToolbar) return

        // Si un menu déjà injecté par nous existe, ne pas dupliquer
        if (headerToolbar.querySelector('[data-copilot-user-menu="true"]')) return

        // Si le conteneur utilisateur natif existe, le simplifier
        const existingMenuContainer = document.querySelector('#kt_header_user_menu_toggle .menu[data-kt-menu="true"]')
        if (existingMenuContainer) {
            existingMenuContainer.innerHTML = `
                <div class="menu-item px-5">
                    <a href="${this.computeAuthUrl('sign-in.html')}" class="menu-link px-5" id="header-signin-link">Se connecter</a>
                </div>
                <div class="menu-item px-5">
                    <a href="${this.computeAuthUrl('sign-up.html')}" class="menu-link px-5" id="header-signup-link">S’inscrire</a>
                </div>
                <div class="menu-item px-5">
                    <div class="menu-content px-5">
                        <div class="fs-7 text-muted mb-2">Mode d’affichage</div>
                        <div class="btn-group" role="group" aria-label="Theme mode">
                            <button type="button" class="btn btn-sm btn-light" id="theme-mode-light">Clair</button>
                            <button type="button" class="btn btn-sm btn-light" id="theme-mode-dark">Sombre</button>
                            <button type="button" class="btn btn-sm btn-light" id="theme-mode-system">Système</button>
                        </div>
                    </div>
                </div>
            `
            this.ensureHeaderMenuInitialized()
            this.wireHeaderMenuActionsAnonymous()
            return
        }

        // Fallback: on insère notre propre item avatar + menu
        const wrapper = document.createElement('div')
        wrapper.className = 'app-navbar-item ms-1 ms-md-4 d-flex align-items-center'
        wrapper.setAttribute('data-copilot-user-menu', 'true')
        wrapper.innerHTML = `
            <div class="cursor-pointer symbol symbol-35px" data-kt-menu-trigger="click" data-kt-menu-attach="parent" data-kt-menu-placement="bottom-end">
                <img src="assets/media/avatars/300-1.jpg" class="rounded-3" alt="user" />
            </div>
            <div class="menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-800 menu-state-bg menu-state-color fw-semibold py-4 fs-6 w-250px" data-kt-menu="true">
                <div class="menu-item px-5">
                    <a href="${this.computeAuthUrl('sign-in.html')}" class="menu-link px-5" id="header-signin-link">Se connecter</a>
                </div>
                <div class="menu-item px-5">
                    <a href="${this.computeAuthUrl('sign-up.html')}" class="menu-link px-5" id="header-signup-link">S’inscrire</a>
                </div>
                <div class="menu-item px-5">
                    <div class="menu-content px-5">
                        <div class="fs-7 text-muted mb-2">Mode d’affichage</div>
                        <div class="btn-group" role="group" aria-label="Theme mode">
                            <button type="button" class="btn btn-sm btn-light" id="theme-mode-light">Clair</button>
                            <button type="button" class="btn btn-sm btn-light" id="theme-mode-dark">Sombre</button>
                            <button type="button" class="btn btn-sm btn-light" id="theme-mode-system">Système</button>
                        </div>
                    </div>
                </div>
            </div>
        `
        headerToolbar.appendChild(wrapper)
        this.ensureHeaderMenuInitialized()
        this.wireHeaderMenuActionsAnonymous()
    }

    // Brancher actions du menu pour visiteurs (thèmes uniquement, lien de connexion)
    wireHeaderMenuActionsAnonymous() {
        const applyTheme = (mode) => {
            try {
                localStorage.setItem('data-bs-theme', mode)
                let applied = mode
                if (mode === 'system') {
                    applied = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
                }
                document.documentElement.setAttribute('data-bs-theme', applied)
            } catch (_) {}
        }

        const lightBtn = document.getElementById('theme-mode-light')
        const darkBtn = document.getElementById('theme-mode-dark')
        const systemBtn = document.getElementById('theme-mode-system')
        if (lightBtn) lightBtn.addEventListener('click', () => applyTheme('light'))
        if (darkBtn) darkBtn.addEventListener('click', () => applyTheme('dark'))
        if (systemBtn) systemBtn.addEventListener('click', () => applyTheme('system'))

        const signinLink = document.getElementById('header-signin-link')
        if (signinLink) signinLink.setAttribute('href', this.computeAuthUrl('sign-in.html'))
    }

    // S'assurer que le menu utilisateur est bien initialisé (Metronic KTMenu)
    ensureHeaderMenuInitialized() {
        try {
            if (window.KTMenu && typeof window.KTMenu.createInstances === 'function') {
                window.KTMenu.createInstances()
            }
        } catch (_) { /* no-op */ }
    }

    // Observer la toolbar pour re-simplifier si Metronic réinsère des éléments
    observeHeaderToolbar() {
        const headerToolbar = document.querySelector('#kt_app_header_wrapper .app-navbar')
        if (!headerToolbar || headerToolbar.getAttribute('data-copilot-observe') === 'true') return
        headerToolbar.setAttribute('data-copilot-observe', 'true')
        let debounce
        const observer = new MutationObserver(() => {
            clearTimeout(debounce)
            debounce = setTimeout(() => this.simplifyHeaderToolbar(), 50)
        })
        observer.observe(headerToolbar, { childList: true, subtree: true })
    }

    // Masquer les liens d'authentification dans le menu
    hideAuthLinksInMenu() {
        const authLinks = document.querySelectorAll('a[href*="sign-in"], a[href*="sign-up"], a[href*="reset-password"]')
        authLinks.forEach(link => {
            const menuItem = link.closest('.menu-item')
            if (menuItem) {
                menuItem.style.display = 'none'
            }
        })
    }

    // Afficher les liens d'authentification dans le menu
    showAuthLinksInMenu() {
        const authLinks = document.querySelectorAll('a[href*="sign-in"], a[href*="sign-up"], a[href*="reset-password"]')
        authLinks.forEach(link => {
            const menuItem = link.closest('.menu-item')
            if (menuItem) {
                menuItem.style.display = 'block'
            }
        })
    }

    // Masquer les sections admin pour les utilisateurs non connectés
    hideAdminSections() {
        // Rechercher et masquer les sections admin (y compris celles injectées)
        try {
            document.querySelectorAll('[data-copilot-admin-menu="true"]').forEach(el => {
                el.style.display = 'none'
            })
            // Masquer aussi les headings contenant "Admin" ou "Administration"
            document.querySelectorAll('.menu-heading').forEach(head => {
                const t = (head.textContent||'').toLowerCase()
                if (t.includes('admin')) {
                    const item = head.closest('.menu-item')
                    if (item) item.style.display = 'none'
                }
            })
        } catch (_) { /* no-op */ }
    }

    // Déterminer si l'utilisateur est admin (métadonnées ou usurpation)
    isAdmin(user) {
        try {
            const imp = (this.impersonation || '').toLowerCase()
            if (imp === 'admin' || imp === 'super') return true
            const role = (user && (user.user_metadata?.role || user.app_metadata?.role || '')).toLowerCase()
            return role === 'admin' || role === 'super'
        } catch (_) { return false }
    }

    // Gérer la déconnexion
    async handleLogout() {
        try {
            // Nettoyer l'usurpation si active
            try { localStorage.removeItem('impersonate'); sessionStorage.removeItem('impersonate'); } catch (_) {}
            await window.authManager.signOut()
            // La redirection sera gérée par l'AuthManager
        } catch (error) {
            console.error('Erreur lors de la déconnexion:', error)
            // En cas d'erreur, rediriger quand même
            window.location.href = 'auth/layouts/corporate/sign-in.html'
        }
    }

    // Protéger une page (pour les pages admin)
    static async protectPage() {
        try {
            const value = (localStorage.getItem('impersonate') || sessionStorage.getItem('impersonate') || '').toLowerCase()
            if (['admin','club','member','partner','adherent','super','all'].includes(value)) {
                return true
            }
        } catch(_) {}
        const client = window.getSupabase && window.getSupabase()
        const session = client ? await client.auth.getSession() : { data: { session: null } }
        
        if (!session.data.session) {
            // Rediriger vers la page de connexion
            window.location.href = '/auth/layouts/corporate/sign-in.html'
            return false
        }
        
        return true
    }
}

// Initialiser le gestionnaire de sessions au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    // Attendre un peu pour que tous les scripts soient chargés
    setTimeout(() => {
        new SessionManager()
    }, 200)
})

// Helpers d'usurpation (impersonation) - prévisualiser comme connecté sans compte
SessionManager.prototype.getImpersonation = function() {
    try {
        const params = new URLSearchParams(window.location.search)
        const fromUrl = params.get('impersonate')
        const stored = localStorage.getItem('impersonate') || sessionStorage.getItem('impersonate')
        const value = (fromUrl || stored || '').toLowerCase()
        if (['admin','club','member','partner','adherent','super','all'].includes(value)) {
            // Persister le choix si présent dans l'URL
            if (fromUrl) localStorage.setItem('impersonate', value)
            if (value === 'adherent') return 'member'
            if (value === 'all') return 'super'
            return value
        }
    } catch(_) {}
    return null
}

SessionManager.prototype.buildFakeUser = function(role) {
    const email = `${role}@example.com`
    if (role === 'super') {
        return {
            id: 'fake-super-id',
            email,
            user_metadata: {
                first_name: 'Super',
                role: 'super'
            },
            app_metadata: {
                role: 'super',
                roles: ['admin','club','member','partner'],
                permissions: ['*']
            }
        }
    }
    return {
        id: `fake-${role}-id`,
        email,
        user_metadata: {
            first_name: role.charAt(0).toUpperCase() + role.slice(1),
            role
        },
        app_metadata: { role }
    }
}