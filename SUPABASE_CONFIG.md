# Configuration Supabase pour votre site

## 🚀 Étapes de configuration

### 1. Créer un projet Supabase

1. Allez sur [supabase.com](https://supabase.com) et créez un compte
2. Créez un nouveau projet
3. Notez votre **URL du projet** et votre **clé API publique (anon key)**

### 2. Configurer l'authentification

Dans votre tableau de bord Supabase :

1. Allez dans **Authentication** > **Settings**
2. Configurez l'**URL du site** : `http://localhost:5173` (pour le développement)
3. Ajoutez les **URLs de redirection autorisées** :
   - `http://localhost:5173/index.html`
   - `http://localhost:5173/auth/layouts/corporate/sign-in.html`
   - Votre domaine de production quand vous le déployez

### 3. Configurer les providers OAuth (optionnel)

Pour Google Sign-In :
1. Dans **Authentication** > **Providers**
2. Activez **Google**
3. Ajoutez vos **Client ID** et **Client Secret** de Google Cloud Console

### 4. Mettre à jour la configuration

Ouvrez le fichier `assets/js/custom/supabase-config.js` et remplacez :

```javascript
const SUPABASE_URL = 'YOUR_SUPABASE_URL_HERE'
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY_HERE'
```

Par vos vraies valeurs :

```javascript
const SUPABASE_URL = 'https://votre-projet.supabase.co'
const SUPABASE_ANON_KEY = 'votre-clé-anon-key-ici'
```

## 🔧 Utilisation

### Démarrer le serveur de développement

```bash
npm run dev
```

Le site sera accessible sur `http://localhost:5173`

### Fonctionnalités intégrées

✅ **Connexion avec email/mot de passe**
- Page : `auth/layouts/corporate/sign-in.html`
- Validation automatique
- Gestion des erreurs

✅ **Inscription**
- Page : `auth/layouts/corporate/sign-up.html`
- Validation du mot de passe
- Confirmation par email

✅ **Réinitialisation du mot de passe**
- Page : `auth/layouts/corporate/reset-password.html`
- Email de réinitialisation automatique

✅ **Connexion Google** (si configuré)
- Bouton intégré dans les pages de connexion/inscription

✅ **Gestion des sessions**
- Persistance automatique
- Interface utilisateur adaptative
- Bouton de déconnexion

✅ **Protection des pages admin**
- Redirection automatique si non connecté
- Exemple sur `admin/calendar.html`

## 📁 Structure des fichiers

```
assets/js/custom/
├── supabase-config.js      # Configuration principale Supabase
├── auth-forms.js           # Gestion des formulaires d'authentification
└── session-manager.js      # Gestion des sessions et interface utilisateur
```

## 🔒 Pages protégées

Pour protéger une page admin, ajoutez ce script :

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="assets/js/custom/supabase-config.js"></script>
<script src="assets/js/custom/auth-forms.js"></script>
<script src="assets/js/custom/session-manager.js"></script>
<script>
document.addEventListener('DOMContentLoaded', async () => {
    await new Promise(resolve => {
        const checkSupabase = () => {
            if (window.supabase && window.authManager) {
                resolve()
            } else {
                setTimeout(checkSupabase, 100)
            }
        }
        checkSupabase()
    })
    
    const session = await supabase.auth.getSession()
    if (!session.data.session) {
        alert('Vous devez être connecté pour accéder à cette page.')
        window.location.href = '../auth/layouts/corporate/sign-in.html'
        return
    }
})
</script>
```

## 🎨 Personnalisation

### Modifier l'interface utilisateur

- **Menu de navigation** : Modifié automatiquement selon l'état de connexion
- **Informations utilisateur** : Affichage du nom et email dans le header/sidebar
- **Messages d'erreur** : Personnalisables dans `auth-forms.js`

### Ajouter des métadonnées utilisateur

Lors de l'inscription, vous pouvez ajouter des informations supplémentaires :

```javascript
const metadata = {
    first_name: 'Prénom',
    last_name: 'Nom',
    role: 'user'
}
```

## 🚀 Déploiement

1. **Mettre à jour les URLs** dans Supabase pour votre domaine de production
2. **Configurer HTTPS** (requis pour l'authentification)
3. **Tester toutes les fonctionnalités** sur l'environnement de production

## 📞 Support

Si vous rencontrez des problèmes :

1. Vérifiez que vos clés Supabase sont correctes
2. Consultez la console du navigateur pour les erreurs
3. Vérifiez que les URLs de redirection sont configurées dans Supabase
4. Assurez-vous que l'authentification par email est activée dans Supabase

## 🔧 Prochaines étapes

Vous pouvez maintenant :
- Personnaliser le design des pages d'authentification
- Ajouter des rôles utilisateur plus complexes
- Intégrer d'autres providers OAuth (Apple, GitHub, etc.)
- Ajouter une base de données pour vos contenus
- Configurer des règles de sécurité (RLS) dans Supabase