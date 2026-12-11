# Semaine Claire · Cadence

> **« Ta semaine, enfin en clair. »**
> Dix minutes le dimanche pour vider ta tête, choisir tes priorités et reprendre le contrôle de ta semaine.

**Site en ligne :** <https://semaineclaire-website.github.io/semaine-claire-cadence/>

**Semaine Claire · Cadence** réunit, dans un site statique sobre et respectueux de la vie privée, trois outils complémentaires d'**organisation hebdomadaire** :

1. **L'application web (`/app/`)** — application de planning hebdomadaire sans compte : navigation ISO entre les semaines, objectif, suivi énergie/sommeil/stress, trois priorités avec micro-étape de deux minutes, grille des 7 jours (Matin, Après-midi, Soir), Pomodoro 25/5 avec alternance automatique, parking à distractions, *brain dump* (8 min), bilan, sauvegarde locale, import/export JSON validé et impression A4.
2. **Le kit PDF interactif (`documents/semaine-claire-kit-interactif-a4.pdf`)** — 10 pages A4 remplissables, avec champs de formulaire et navigation interne.
3. **Le carnet imprimable (`documents/semaine-claire-carnet-imprimable-a4.pdf`)** — 35 pages A4 pour quatre semaines, à imprimer à 100 % de l'échelle réelle.

Aucun compte, aucun paiement, aucun formulaire, aucune publicité, aucun script tiers.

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
- **Aucun traitement RGPD sous la responsabilité de l'éditeur** à ce jour. La [politique de confidentialité](/confidentialite/) détaille ce point, les droits des personnes et les coordonnées de la CNIL.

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

> ⚠️ **Les mentions légales ne sont pas juridiquement finalisées.** L'identité, le statut (professionnel / non professionnel), le directeur de publication et les coordonnées de l'éditeur n'ont pas été transmis : ils sont signalés « À confirmer » dans la page, sans aucune donnée inventée. La liste précise figure en section 7 de `/mentions-legales/` et dans le rapport d'audit. Le régime d'anonymat de l'article **1-1, II** de la LCEN (anciennement article 6-III, avant la loi n° 2024-449 du 21 mai 2024) n'est applicable que si l'éditeur agit à titre non professionnel **et** a communiqué ses éléments d'identification à l'hébergeur.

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

## Informations restant à confirmer par l'éditeur

1. Identité de l'éditeur (personne physique ou morale) et immatriculation éventuelle.
2. Statut : édition à titre professionnel ou non professionnel.
3. Nom du directeur de la publication.
4. Adresse et numéro de téléphone de l'éditeur (ou choix motivé du régime d'anonymat).
5. Moyen de contact réel, si l'éditeur souhaite en publier un.
6. Numéro de téléphone de l'hébergeur (requis en régime de droit commun).
7. En cas d'anonymat : preuve de la communication des éléments d'identification à GitHub.
8. Identité du responsable de traitement à publier si un traitement RGPD est introduit à l'avenir.

Ces éléments n'ont pas été inventés et aucune coordonnée privée n'a été publiée.

*Dernière mise à jour : 10 décembre 2026.*
