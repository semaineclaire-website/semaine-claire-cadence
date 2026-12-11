# Semaine Claire · Cadence

> **« Ta semaine, enfin en clair. »**
> Dix minutes le dimanche pour vider ta tête, choisir tes priorités et reprendre le contrôle de ta semaine.

**Site en ligne :** <https://semaineclaire-website.github.io/semaine-claire-cadence/>

**Semaine Claire · Cadence** réunit, dans un site statique sobre et respectueux de la vie privée, trois outils complémentaires d'**organisation hebdomadaire** :

1. **L'application web (`/app/`)** — application de planning hebdomadaire sans compte : navigation ISO entre les semaines, objectif, suivi énergie/sommeil/stress, trois priorités avec micro-étape de deux minutes, grille des 7 jours (Matin, Après-midi, Soir), Pomodoro 25/5 avec alternance automatique, parking à distractions, *brain dump* (8 min), bilan, sauvegarde locale, import/export JSON validé et impression A4.
2. **Le kit PDF interactif (`documents/semaine-claire-kit-interactif-a4.pdf`)** — 10 pages A4 remplissables, avec champs de formulaire et navigation interne.
3. **Le carnet imprimable (`documents/semaine-claire-carnet-imprimable-a4.pdf`)** — 35 pages A4 pour quatre semaines, à imprimer à 100 % de l'échelle réelle.

Aucun compte, aucun paiement, aucun formulaire, aucune publicité, aucun script tiers. Contact public : <semaineclaire@gmail.com>.

---

## Structure du dépôt

```text
.
├── index.html                        # Accueil
├── methode/index.html                # La méthode de planification
├── app/index.html                    # Application de planning hebdomadaire
├── carnets/index.html                # Galeries des pages, liseuse PDF, téléchargements
├── faq/index.html                    # Questions fréquentes
├── mentions-legales/index.html       # Mentions légales
├── confidentialite/index.html        # Politique de confidentialité
├── cookies/index.html                # Cookies et traceurs (audit du code)
├── conditions-utilisation/index.html # Conditions d'utilisation et licence
├── 404.html                          # Page 404 personnalisée (noindex)
├── sitemap.xml                       # Plan du site (9 URL canoniques)
├── robots.txt                        # Règles d'exploration + sitemap absolu
├── documents/                        # Les 2 PDF officiels
├── assets/
│   ├── css/styles.css                # Design system responsive + espace juridique + impression A4
│   ├── js/site.js                    # Navigation, onglets, visionneuse, FAQ, Service Worker
│   ├── js/app.js                     # Moteur de l'application (localStorage "semaineclaire.v1")
│   ├── fonts/                        # Plus Jakarta Sans (.woff2) + licence SIL OFL 1.1
│   └── img/                          # Favicon, icônes PWA, Open Graph, aperçus WebP 160 DPI
├── sw.js                             # Service Worker hors ligne (cache semaine-claire-v2)
├── manifest.webmanifest              # Manifeste PWA
├── .nojekyll                         # Désactive Jekyll sur GitHub Pages
└── .github/workflows/deploy-pages.yml# Déploiement GitHub Pages (source : GitHub Actions)
```

---

## Confidentialité : formulation exacte

Le site est **sans compte et sans serveur applicatif** :

- **Données de planification** : objectifs, priorités, notes et bilans sont conservés dans `localStorage["semaineclaire.v1"]` du navigateur. Ils ne sont **pas envoyés automatiquement** à un serveur de Semaine Claire. Les exports JSON et les PDF téléchargés restent sur l'appareil.
- **Stockage navigateur** : `localStorage` (données) et `Cache Storage` du Service Worker (pages et ressources pour le mode hors ligne). Aucun cookie, aucun `sessionStorage`, aucun `indexedDB`, aucun script tiers, aucun outil d'analyse, aucun pixel.
- **Requêtes HTTP** : le chargement des pages, polices et PDF passe par **GitHub Pages**. L'hébergeur reçoit des données techniques (adresse IP, navigateur, horodatage, URL) et peut conserver des journaux d'accès pour la sécurité et le fonctionnement de son service, sous sa propre responsabilité. Le site ne prétend donc pas qu'aucune donnée n'est traitée : les données de planification restent locales, les journaux techniques relèvent de l'hébergeur.
- **Un seul traitement RGPD** sous la responsabilité de l'éditeur : les courriels adressés volontairement à <semaineclaire@gmail.com> (finalité, base légale, destinataires, durée de trois ans, droits et CNIL détaillés dans la [politique de confidentialité](/confidentialite/)). Les données de planification, elles, ne quittent jamais le navigateur.

Voir aussi : [cookies et traceurs](/cookies/) · [conditions d'utilisation](/conditions-utilisation/).

---

## Espace juridique

Quatre pages structurées, accessibles depuis le pied de page **et** le menu de navigation mobile sur toutes les pages :

| Page | Contenu |
|---|---|
| `/mentions-legales/` | Éditeur, hébergeur GitHub, propriété intellectuelle, responsabilité, régime LCEN |
| `/confidentialite/` | Données locales, requêtes HTTP, journaux de l'hébergeur, transparence RGPD |
| `/cookies/` | Audit réel du code, distinction cookies / stockage local / cache, absence de bannière justifiée |
| `/conditions-utilisation/` | Usage personnel, impression illimitée, interdictions, licence SIL OFL 1.1 |

**Le site ne propose aucune vente en ligne** : aucune page de conditions générales de vente n'a donc été créée.

**Statut juridique : arrêté, sans point en attente.**

L'éditeur est une **personne physique éditrice à titre non professionnel** : ni vente, ni publicité, ni service payant, ni collecte organisée de données. Le régime retenu est celui de l'**article 1-1, II de la LCEN** (anonymat des éditeurs non professionnels) :

- **Publié** : nom, adresse et contact de l'hébergeur GitHub ; nature du service ; adresse de contact du public <semaineclaire@gmail.com>.
- **Non publié** : nom et prénoms de l'éditeur, domicile, téléphone personnel, nom du directeur de publication — communiqués à l'hébergeur, tenu au secret professionnel, et accessibles à l'autorité judiciaire.
- **Aucun numéro SIREN, SIRET ou TVA** : ce régime ne le requiert pas, l'éditeur n'étant pas immatriculé.
- **Aucun numéro de téléphone** publié, ni pour l'éditeur ni pour l'hébergeur (GitHub n'en diffuse pas ; l'article 1-1, II ne l'exige pas).

En cas de passage à une activité professionnelle, ce régime devra être abandonné et les mentions légales complétées avant toute activité commerciale.

---

## Référencement technique

- URL canonique absolue `rel="canonical"` sur les 9 pages indexables ; `og:url` cohérente ; `404.html` en `noindex, follow`.
- Open Graph complètes avec image absolue (`assets/img/og-image.png`, 1200 × 630), Twitter Cards `summary_large_image`, `og:site_name` = **Semaine Claire · Cadence**.
- Données structurées JSON-LD sobres : `WebSite` sur l'accueil, `SoftwareApplication` sur `/app/`, `WebPage` sur les autres pages. Aucune information d'organisation inventée.
- Titres et meta descriptions uniques, hiérarchie H1/H2/H3 respectée, textes alternatifs sur les images, maillage interne depuis le pied de page et le sommaire des pages juridiques.
- `sitemap.xml` (9 URL) et `robots.txt` avec sitemap absolu. URL stables avec slash final, aucune redirection artificielle.

---

## Domaine personnalisé

Étude de disponibilité effectuée le 10 décembre 2026 par interrogation RDAP officielle (AFNIC pour `.fr`, registre Google pour `.app`) :

| Nom | Résultat |
|---|---|
| `semaineclaire.fr` | **Enregistré** (fiche RDAP existante, création le 5 octobre 2026) → indisponible |
| `semaine-claire.fr` | Aucune fiche RDAP (HTTP 404) et aucune résolution DNS observée → **non enregistré à la date du contrôle**, à confirmer auprès d'un registrar avant toute démarche |
| `semaineclaire.app` | Aucune fiche RDAP (HTTP 404) et aucune résolution DNS observée → **non enregistré à la date du contrôle**, à confirmer auprès d'un registrar |

Aucun domaine n'a été acheté, aucune configuration DNS ni `CNAME` n'a été modifiée. Tant qu'un domaine personnalisé n'est pas possédé et vérifié, l'URL GitHub Pages reste l'**unique URL canonique**.

---

## Maintenance & développement local

Aucun outil de compilation, aucun bundler, aucune base de données.

```bash
python3 -m http.server 8080
# http://localhost:8080/
```

Pour tester avec le sous-répertoire GitHub Pages, servir le dépôt sous `/semaine-claire-cadence/`.

**Mises à jour :**

1. Modifier les fichiers HTML, CSS ou JavaScript.
2. Si une ressource mise en cache évolue, incrémenter `CACHE_NAME` dans `sw.js` (`semaine-claire-v2` actuellement). Le Service Worker sert désormais les pages HTML **depuis le réseau en priorité**, ce qui évite qu'une ancienne version reste affichée après publication ; les ressources statiques restent en cache avec rafraîchissement en arrière-plan.
3. Valider et pousser sur `main` : le workflow `deploy-pages.yml` déploie automatiquement.

```bash
git add .
git commit -m "Mise à jour du contenu"
git push origin main
```

---

## Licence & droits d'utilisation

- **Application et contenus Semaine Claire** : usage personnel ; aucune revente, redistribution ou modification à visée commerciale sans accord.
- **Carnets PDF** : usage personnel, impression personnelle sans limite, remplissage personnel illimité ; revente, redistribution et modification destinée à une commercialisation non autorisées (mentions reprises telles quelles des carnets).
- **Typographie** : *Plus Jakarta Sans*, [SIL Open Font License 1.1](assets/fonts/OFL-LICENSE.txt). Aucune revendication sur les éléments appartenant à des tiers.

---
