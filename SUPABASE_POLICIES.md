# Policies RLS pour le projet

Ce document explique les policies RLS proposées et comment les ajuster.

## Principes
- Chaque utilisateur est représenté dans `auth.users` (géré par Supabase Auth)
- Nous stockons des métadonnées dans la table `profiles` (id = auth.users.id)
- Les rôles possibles: `admin`, `club`, `adherent`, `partenaire`

## Tables protégées
- `profiles`, `adherents`, `transactions`, `cashback`, `commissions`
- Activer RLS sur ces tables puis ajouter des policies.

## Exemples de policies
- `profiles`: l'utilisateur peut lire/mettre à jour son profil; `admin` peut tout faire.
- `adherents`: visibilité si l'utilisateur est l'adhérent, ou si l'utilisateur est `club` et appartient au même club, ou `admin`.
- `transactions`: visible par admin; par partner si la transaction appartient au partner; par club si la transaction appartient à un adhérent du club; par adhérent si c'est leur transaction.
- `cashback` et `commissions`: policies analogues.

## Tester et ajuster
1. Colle le SQL de `sql/schema.sql` dans Supabase SQL Editor
2. Vérifie que RLS est activé
3. Utilise les tests de policies (Supabase) pour s'assurer que les rôles voient/voient pas
4. Ajuste les policies selon règles métiers (par ex. commission split)

## Note
Les policies dans le SQL fourni sont des exemples et peuvent nécessiter des ajustements selon ta logique métier exacte. Toujours tester en 2 environnements (dev + prod).