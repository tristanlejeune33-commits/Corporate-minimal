# README - Configuration Supabase pour le projet

Ce document décrit comment mettre en place Supabase pour ton site (tables, RLS, policies, seed, front-end).

## 1) Appliquer le schéma SQL

1. Ouvre Supabase -> SQL Editor
2. Crée une nouvelle requête et colle le contenu de `sql/schema.sql`
3. Exécute la requête
4. Vérifie que les tables et indexes sont créés

## 2) Configurer l'auth

1. Dans Supabase -> Authentication -> Settings
   - Définit l'URL du site (ex: http://localhost:5173)
   - Ajoute les URLs de redirection nécessaires

2. Si tu veux OAuth (Google), configure les providers

## 3) RLS & Policies

- Le SQL fourni active RLS et crée des policies de base
- Va dans chaque table -> Policies dans Supabase pour vérifier/ajuster
- Utilise l'outil de test de policies de Supabase pour simuler les rôles

## 4) Seed des données (optionnel, côté serveur)

1. Dans le dossier `server/` :
   - Copie `.env.example` en `.env` et remplis `SUPABASE_SERVICE_ROLE_KEY` (clé `service_role`)
   - Installe les dépendances: `npm install @supabase/supabase-js dotenv`
   - Lance le seed: `node seed.js`

> Attention: ne commite jamais la clé `service_role` dans le repo

## 5) Intégration front-end

1. Mets l'URL et la clé `anon` dans `assets/js/custom/supabase-config.js` (déjà mis si tu m'as fourni la clé anon)
2. Les utilitaires sont dans `assets/js/custom/roles.js`
3. Ajoute les scripts de dashboards dans les pages correspondantes (par ex. `pages/adhérent.html` inclura `assets/js/custom/dashboards/adhérent.js`)

## 6) Tests rapides

- Crée un compte via `sign-up` (ou via Supabase Auth)
- Vérifie que le profile est créé (table `profiles`)
- Teste l'accès aux pages avec `rolesUtils.requireRole(['club'])`

## 7) Sujets avancés (prochaine étape)

- Gestion des paiements / cashback automatisé
- Automatisme pour calculer et répartir la commission (trigger SQL ou fonction serverless)
- Gestion des notifications (email) quand cashback attribué
- Dashboard Analytics

## 8) Support

Dis-moi si tu veux que j'exécute l'un des éléments suivants pour toi :
- Appliquer le SQL (je peux te fournir une version prête à coller)
- Seed complet des données
- Ajouter les scripts dans des pages HTML spécifiques
- Écrire les policies RLS plus strictes selon cas d'usage

Je peux aussi t'accompagner pas-à-pas en direct pour l'appliquer sur Supabase.