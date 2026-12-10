# Semaine Claire · Cadence

> **« Ta semaine, enfin en clair. »**  
> Dix minutes le dimanche pour vider ta tête, choisir tes priorités et reprendre le contrôle de ta semaine.

**Site en ligne :** [`https://semaineclaire-website.github.io/semaine-claire-cadence/`](https://semaineclaire-website.github.io/semaine-claire-cadence/)

**Semaine Claire · Cadence** réunit au sein d'un écosystème web statique, sobre, rapide et respectueux de la vie privée les trois outils complémentaires de la méthode **Semaine Claire** :

1. **L'application web interactive (`/app/`)** — Planification hebdomadaire complète dans le navigateur : navigation ISO entre les semaines, objectif hebdomadaire, suivi de l'énergie, du sommeil et du stress, trois priorités avec micro-étape de deux minutes, grille des 7 jours (Matin, Après-midi, Soir), chronomètre Pomodoro 25/5 avec alternance automatique et signal sonore discret, parking à distractions, tiroir optionnel de *brain dump* (8 min), bilan hebdomadaire, sauvegarde locale, import/export JSON validé et impression A4.
2. **Le kit PDF interactif (`documents/semaine-claire-kit-interactif-a4.pdf`)** — 10 pages A4 remplissables sur ordinateur ou tablette, dotées de champs de formulaire interactifs et d'onglets de navigation interne.
3. **Le carnet imprimable (`documents/semaine-claire-carnet-imprimable-a4.pdf`)** — 35 pages A4 prêtes à imprimer à 100 % d'échelle réelle pour quatre semaines complètes sur papier.

---

## Structure du dépôt

```text
.
├── index.html                        # Page d'accueil (aperçu réel à 3 onglets, 4 gestes, 3 ressources)
├── methode/
│   └── index.html                    # Présentation illustrée de la méthode (10 min, J-7/J-3/J-1, Pomodoro, relance)
├── app/
│   └── index.html                    # Application web interactive dédiée (/app/)
├── carnets/
│   └── index.html                    # Galeries haute définition des pages, liseuse PDF intégrée et téléchargements
├── faq/
│   └── index.html                    # Questions fréquentes avec recherche instantanée et filtres thématiques
├── documents/
│   ├── semaine-claire-kit-interactif-a4.pdf
│   └── semaine-claire-carnet-imprimable-a4.pdf
├── assets/
│   ├── css/styles.css                # Système de design responsive + feuille d'impression A4 (@media print)
│   ├── js/site.js                    # Navigation mobile, onglets, visionneuse PDF, filtres FAQ & Service Worker
│   ├── js/app.js                     # Moteur de l'application (rétrocompatible localStorage "semaineclaire.v1")
│   ├── fonts/                        # Police Plus Jakarta Sans auto-hébergée (.woff2, licence SIL OFL 1.1)
│   └── img/                          # Logo/favicon SVG, icônes PWA, Open Graph et aperçus WebP des pages A4
├── sw.js                             # Service Worker hors-ligne compatible sous-répertoire GitHub Pages
├── manifest.webmanifest              # Manifeste d'application web (PWA)
├── 404.html                          # Page d'erreur 404 adaptée aux dépôts GitHub Pages
├── .nojekyll                         # Désactivation du moteur Jekyll pour servir les fichiers statiques tels quels
└── .github/workflows/deploy-pages.yml # Workflow officiel de déploiement automatique GitHub Pages
```

---

## Confidentialité & Fonctionnement local

- **Aucun compte, aucun traceur, aucune publicité :** aucune donnée de planification saisie dans l'application n'est transmise sur Internet.
- **Stockage local maîtrisé :** les données sont conservées dans le navigateur (`localStorage`, clé `semaineclaire.v1`) et restent exportables/importables à tout moment en JSON.
- **Zéro dépendance externe :** la police d'écriture *Plus Jakarta Sans* est hébergée localement dans le dépôt afin de ne déclencher aucune requête vers un service tiers. *(Comme pour tout hébergement statique public, GitHub Pages conserve uniquement ses journaux techniques standards d'accès HTTP lors du chargement initial des pages).*

---

## Maintenance & Développement local

Le site ne requiert aucun outil de compilation (ni Node.js, ni bundler, ni base de données).

### Tester en local

```bash
python3 -m http.server 8080
```

Ouvrez ensuite `http://localhost:8080/` dans un navigateur moderne.

### Mettre à jour le site en ligne

1. Modifiez les fichiers HTML, CSS ou JavaScript souhaités.
2. Si vous modifiez des ressources mises en cache hors-ligne (`styles.css`, `app.js`, `site.js`), incrémentez la constante `CACHE_NAME` (ex. `"semaine-claire-v2"`) en première ligne de `sw.js` afin que les navigateurs actualisent immédiatement leur cache local.
3. Validez et poussez sur la branche `main` :

```bash
git add .
git commit -m "Mise à jour du contenu"
git push origin main
```

GitHub Pages déploie automatiquement la nouvelle version en moins d'une minute.

---

## Licence & Droits d'utilisation

- **Carnets PDF & contenus Semaine Claire** : destinés à un **usage personnel** (impression et remplissage personnels illimités ; revente, redistribution ou modification à visée commerciale non autorisées, conformément aux mentions figurant dans les carnets).
- **Typographie** : *Plus Jakarta Sans*, distribuée sous licence libre [SIL Open Font License 1.1](assets/fonts/OFL-LICENSE.txt).
