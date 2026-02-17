# Déployer sur Vercel — Méthode Lafay PWA

## Option 1 : Via le site Vercel (le plus simple)

1. Va sur **https://vercel.com** et connecte-toi (ou crée un compte gratuit)
2. Clique sur **"Add New..." → "Project"**
3. Clique sur **"Upload"** (en bas, sous "Import Git Repository")
4. Glisse-dépose le dossier `methode-lafay-app` entier
5. Vercel détecte automatiquement Vite — clique **"Deploy"**
6. En ~30 secondes, ton app est en ligne !

## Option 2 : Via le terminal

```bash
cd methode-lafay-app
npx vercel login          # connecte-toi
npx vercel --prod         # déploie en production
```

## Option 3 : Via GitHub

1. Crée un repo GitHub et push le code
2. Sur Vercel, importe le repo
3. Chaque push déclenchera un redéploiement automatique

## Après le déploiement

- Ouvre l'URL sur ton iPhone
- Clique sur "Partager" → "Sur l'écran d'accueil"
- L'app s'installe comme une app native !
- Elle fonctionne 100% hors-ligne grâce au service worker
