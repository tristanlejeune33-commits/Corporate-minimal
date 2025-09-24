# Se place dans le dossier du projet
Set-Location "C:\Users\trist\PROJET_CODE\PROJET SITE ASSO\metronic_html_v8.2.0_demo1\corporate-minimal"

# Nom de la branche
$branch = "main"

# Ajoute tous les fichiers
git add -A

# Commit avec la date/heure pour éviter d'écrire un message à chaque fois
$stamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
git commit -m "Auto commit $stamp"

# Push vers GitHub
git push origin $branch