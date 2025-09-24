# Corporate Minimal - Thème Metronic

Ce projet contient une version allégée du thème Metronic avec seulement les fonctionnalités nécessaires pour un site d'association corporate.

## Pourquoi isoler ce dossier ?

- Plus simple à déployer: c'est un site 100% statique (HTML/CSS/JS) autonome.
- Plus léger: pas besoin de tout le build Metronic si vous ne modifiez pas le SCSS/JS source.
- Plus clair: vous pouvez cacher/supprimer les pages non utiles sans impacter le template complet.

Si un jour vous souhaitez recompiler les styles JS/SCSS depuis les sources, utilisez le dossier `tools/` à la racine du template (build webpack), mais ce n'est pas nécessaire pour commencer.

## Lancer en local

Dans ce dossier `corporate-minimal` :

```powershell
npm install
npm run dev
```

Puis ouvrez: http://localhost:5173/

Astuce: `npm run preview` lance sur le port 8080.

## Fonctionnalités incluses

### Pages d'authentification (Corporate Layout)
- `auth/layouts/corporate/sign-in.html` - Connexion
- `auth/layouts/corporate/sign-up.html` - Inscription
- `auth/layouts/corporate/reset-password.html` - Réinitialisation du mot de passe
- `auth/layouts/corporate/new-password.html` - Nouveau mot de passe
- `auth/layouts/corporate/two-factor.html` - Authentification à deux facteurs

### Pages publiques
- `index.html` - Page d'accueil/overview
- `pages/team.html` - Équipe
- `pages/blog/home.html` - Blog
- `pages/blog/post.html` - Article de blog
- `pages/contact.html` - Contact
- `pages/about.html` - À propos
- `pages/licenses.html` - Licences/mentions légales

### Administration
- `admin/user-management/` - Gestion des utilisateurs
- `admin/contacts/` - Gestion des contacts
- `admin/calendar.html` - Calendrier

### Assets
- `assets/` - Tous les fichiers CSS, JS, images et icônes nécessaires

## Structure

```
corporate-minimal/
├── assets/          # CSS, JS, images
├── auth/            # Pages d'authentification
├── admin/           # Pages d'administration
├── pages/           # Pages publiques
├── index.html       # Page d'accueil
└── README.md        # Ce fichier
```

## Personnalisation

- Les fichiers peuvent être modifiés selon vos besoins. Les chemins des assets sont relatifs et fonctionnent avec le serveur local.
- Pour éviter des liens cassés, retirez du menu les entrées pointant vers `../../demo1/dist/...` que vous n'utilisez pas.
- Pour changer le logo/couleurs, modifiez `assets/css/style.bundle.css` ou ajoutez un nouveau fichier CSS que vous chargez après.

## Menu latéral simplifié (override global)

Le menu de la barre latérale est reconstruit globalement pour toutes les pages afin de n'afficher que les sections utiles en français.

- Implémentation: le script est injecté dans `assets/js/scripts.bundle.js` (événement `DOMContentLoaded`).
- Portée: comme tous les fichiers HTML incluent ce bundle, l'override s'applique automatiquement à l'arrivée sur chaque page (même en navigation directe).
- Comportement:
	- Reconstruit le contenu du menu (Accueil, Pages, Compte, Admin)
	- Corrige les liens du logo (sidebar + header mobile) vers `index.html`
	- Masque le footer de la sidebar (bouton Docs)

Pour modifier le menu, éditez le bloc "Custom override" tout en bas de `assets/js/scripts.bundle.js`. Les liens utilisent des chemins absolus (ex: `/pages/about.html`) afin de fonctionner depuis n'importe quel sous-dossier.

Pour désactiver l'override: supprimez ou commentez ce bloc et, si besoin, remettez un menu statique dans vos fichiers HTML.
 
## Backend Supabase (scripts serveur)

Des utilitaires Node se trouvent dans `corporate-minimal/server`:

- `.env` avec `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`
- `seed.js` pour créer des clubs/partenaires exemples
- `create-test-users.js` pour créer des utilisateurs de test (admin/club/adherent/partner) et une transaction
- `smoke-test.js` pour vérifier des compteurs de lignes
- `rls-tests.js` pour tester les accès RLS par rôle (via la clé anon)

Scripts npm (à exécuter dans `corporate-minimal/server`):

- `npm run seed`
- `npm run create:test`
- `npm run smoke`
- `npm run test:rls`

Si vous voyez une erreur d'« infinite recursion » sur les policies de `profiles`, exécutez le correctif SQL `sql/policy-fix-profiles.sql` dans l'éditeur SQL Supabase pour remplacer les policies par des règles non récursives (owner-only).

### Donner l'accès total à l'admin

Pour que l'admin ait accès complet à toutes les tables protégées sans recursion, exécutez également `sql/admin-full-access.sql` dans l'éditeur SQL Supabase. Cela crée une fonction `public.is_admin(uid)` en SECURITY DEFINER et des policies `*_admin_all` sur `profiles`, `adherents`, `transactions`, `cashback`, `commissions`.