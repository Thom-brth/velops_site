# Brignais Cycle : site vitrine + module « Vélos à vendre »

Site statique de l'atelier vélo **Brignais Cycle** (Thomas BERTHILLOT EI, Brignais 69530) et sélection quotidienne de vélos du partenaire **BikeStocks** (bikestocks.es).

- **Aucun cookie, aucun traceur, aucun formulaire** : contact par `tel:`, `sms:` et `mailto:` uniquement.
- **Contenus modifiables sans toucher au code** : tout est dans `data/*.json` et `config/bikestocks.json`.
- **Module vélos livré désactivé** (`"SHOW_BIKES": false` dans `data/site.json`).

## Sommaire

1. [Choix techniques](#choix-techniques)
2. [Installation locale](#installation-locale)
3. [Arborescence](#arborescence)
4. [Modifier les contenus](#modifier-les-contenus) (tarifs, créneaux, coordonnées, FAQ)
5. [Déploiement pas à pas](#déploiement-pas-à-pas)
6. [Module « Vélos à vendre »](#module--vélos-à-vendre-) (activer, épingler, bannir, régler la sélection)
7. [Que faire si la collecte casse](#que-faire-si-la-collecte-casse)
8. [Design](#design)
9. [À compléter avant la mise en ligne](#à-compléter-avant-la-mise-en-ligne)

## Choix techniques

| Choix | Pourquoi |
|---|---|
| **Eleventy 3 + Nunjucks** | Génère du HTML pur, sans JavaScript côté client (sauf le menu mobile, la carte au clic et les filtres vélos, quelques lignes). Lit `data/*.json` directement. Gère le Markdown (pages légales). Une seule dépendance de build. |
| **GitHub Pages** | Gratuit, HTTPS, domaine personnalisé possible. Surtout, la collecte quotidienne tourne déjà dans GitHub Actions : un seul workflow collecte, commite `bikes.json`, construit et déploie, sur une seule plateforme. Netlify ou Cloudflare Pages conviendraient aussi, mais demanderaient un 2ᵉ compte et un déclencheur entre les deux. |
| **Collecteur en Node.js** (pas Python) | Même environnement que le build : un seul `npm ci`. `fetch` et l'exécuteur de tests `node:test` sont intégrés. Seule dépendance : `cheerio`, pour appliquer les sélecteurs CSS de la config. |

Node.js ≥ 22 requis (24 en CI).

## Installation locale

```bash
npm install
npm run dev          # http://localhost:8080, rechargement automatique
npm test             # tests du collecteur et des données
npm run build        # génère _site/
npm run check        # contrôles du site généré + liste des [À COMPLÉTER]
npm run collect:dry  # collecte BikeStocks sans rien écrire (voir plus bas)
```

## Arborescence

```
data/
  site.json          coordonnées, créneaux, paiements, zone, SHOW_BIKES, textes « À propos »…
  tarifs.json        grille tarifaire par catégorie, prestations non proposées
  faq.json           questions / réponses
  bikes.json         sélection BikeStocks (GÉNÉRÉ par la collecte, ne pas éditer à la main)
config/
  bikestocks.json    tout le réglage de la collecte : catégories, exclusions, poids, sélecteurs…
  corrections_termes.json  corrections des traductions automatiques et casse des marques et groupes
src/
  _includes/         gabarits : base.njk (en-tête, pied), page-tete.njk, bande-rdv.njk,
                     tarifs.njk (lignes de prix), velo.njk (carte vélo), plan-velo.svg, icones.njk
  *.njk              pages
  mentions-legales.md, cgv.md, confidentialite.md   pages juridiques (Markdown)
  assets/            CSS, JS, favicon, image de partage Facebook (og.png)
scripts/
  collect.mjs        collecte BikeStocks -> data/bikes.json
  lib/               http (politesse, robots.txt), source-html, source-flux, selection
  check-site.mjs     contrôles après build
tests/               node:test + pages BikeStocks enregistrées (fixtures/)
.github/workflows/site.yml   tests, collecte quotidienne, build, déploiement
```

## Modifier les contenus

Tout se fait dans `data/`, puis commit et push : le site se redéploie tout seul en 1 à 2 minutes. Vérification locale possible avec `npm run dev`.

| Je veux changer… | Fichier | Clé |
|---|---|---|
| Un tarif, ajouter une prestation | `data/tarifs.json` | `categories[].prestations[]` : `{ "nom", "detail", "prix", "phare" }`. `prix` est un nombre (40, 7.5). `"phare": true` l'affiche sur l'accueil. |
| La main-d'œuvre | `data/tarifs.json` | `main_oeuvre` |
| Les créneaux | `data/site.json` | `creneaux[]`. Pense à `jsonld` (horaires lus par Google). |
| Téléphone, e-mail, assureur, SIREN… | `data/site.json` | `telephone`, `email`, `assureur`, `siren`… |
| La FAQ | `data/faq.json` | `questions[]`. `{site.cle}` est remplacé par la valeur de `site.json`. |
| L'accroche de l'accueil | `data/site.json` | `accroche` (passage surligné entre `*étoiles*`) |
| Les légendes du dessin de l'accueil | `data/tarifs.json` | `"repere"` : `cadre`, `cassette`, `roue` ou `disque` |
| Une photo « À propos » | `src/a-propos.njk` | remplacer le bloc `photo-cadre` par une balise `<img>` |
| Les textes juridiques | `src/mentions-legales.md`, `src/cgv.md`, `src/confidentialite.md` | Markdown. **À relire avant mise en ligne.** |

Les prix s'affichent toujours en net, sans « HT/TTC » (TVA non applicable, art. 293 B du CGI).

## Déploiement pas à pas

1. Crée un dépôt GitHub (il peut être privé avec un compte payant ; en gratuit, GitHub Pages exige un dépôt **public**), puis pousse ce dossier :
   ```bash
   git add -A && git commit -m "Site Brignais Cycle"
   git remote add origin https://github.com/<ton-compte>/brignais-cycle.git
   git push -u origin main
   ```
2. Sur GitHub : **Settings > Pages > Build and deployment > Source : GitHub Actions**.
3. Le workflow **Site** se lance à chaque push (onglet **Actions**). À la fin, l'URL s'affiche dans le job `deploy`.
4. **Domaine personnalisé** (recommandé, ex. `brignais-cycle.fr`) :
   - Settings > Pages > Custom domain, puis cocher **Enforce HTTPS** ;
   - chez le registrar, un enregistrement `CNAME www -> <ton-compte>.github.io` (ou les 4 IP A de GitHub Pages pour l'apex) ;
   - renseigner `url` dans `data/site.json`, **sans** slash final : `"https://www.brignais-cycle.fr"`.
   Sans domaine, l'URL est `https://<ton-compte>.github.io/brignais-cycle` : mets-la dans `url`. Le préfixe `/brignais-cycle/` des liens est géré automatiquement (`PATH_PREFIX`).
5. Déclare le site dans **Google Search Console** (sitemap : `/sitemap.xml`) et dans ta fiche **Google Business Profile**. C'est elle qui fait l'essentiel du SEO local sur Google Maps.

> Le workflow planifié (cron) est suspendu par GitHub après 60 jours sans activité sur le dépôt. Les commits quotidiens de `bikes.json` suffisent à le garder actif quand le module est activé. Sinon : onglet Actions > Site > Enable workflow.

## Module « Vélos à vendre »

### Fonctionnement

Chaque nuit, `.github/workflows/site.yml` lance `npm run collect`, sur les serveurs de GitHub, jamais dans le navigateur du visiteur :

1. **Liste** : lecture des 7 catégories de `config/bikestocks.json > categories`, page par page (lien `rel=next`, plafonné par `max_pages_par_categorie`). Pour chaque produit : id, nom, prix, prix barré, tailles **réellement en stock** (`data-quantity > 0`), lien, image.
2. **Filtres** (`raisonRejet`) : banni, sans prix, hors stock, électrique (mots-clés, motifs, specs), catégorie exclue, hors gamme de prix.
3. **Pré-sélection** des `max_fiches` meilleurs candidats (même algorithme que la sélection finale).
4. **Contrôle de chaque fiche** : le JSON-LD `schema.org/Product` fait foi pour le prix et le stock. Le fil d'Ariane, la description et le tableau de specs servent à détecter un vélo électrique **mal rangé** (lignes « motor », « bateria », capacité en Wh, moteur Bosch, Shimano EP…). On y lit aussi le matériau du cadre et le dérailleur. **Nom, transmission et matériau sont repris de la fiche espagnole** (texte d'origine, alors que le site en français est traduit automatiquement), trouvée par le lien `hreflang="es-es"` de la fiche française ; si elle est illisible, on garde la française. Le lien « Voir sur BikeStocks » reste la fiche française.
5. **Année** : cherchée dans le nom espagnol, le nom français puis la description (entre `annee_min` et l'année prochaine). Avec `exiger_annee: true`, les vélos sans année sont exclus et listés dans la sortie de la collecte.
6. **Sélection finale** : 24 vélos maximum (`max_velos`), puis **validation du schéma**, puis écriture atomique de `data/bikes.json`.

**Politesse** : une requête à la fois, 2 s minimum entre deux requêtes (`delai_ms`), user-agent `BrignaisCycleBot/1.0 (+e-mail)`, `robots.txt` lu en premier et respecté (si son serveur est en erreur, la collecte s'arrête), 200 requêtes maximum (`max_requetes`). Une collecte complète (listes, 60 fiches françaises et leurs 60 fiches espagnoles) dure 6 à 7 minutes (mesuré le 22/11/2026 : 6 min 03).

> Les microdonnées des pages listes de BikeStocks sont fausses (prix « 95 », faux avis « asd/rty ») : elles ne sont pas utilisées.

### Activer le module

1. Renseigner `config/bikestocks.json > user_agent` avec ton e-mail : `"BrignaisCycleBot/1.0 (+contact@exemple.fr)"`. Sans ça, la collecte refuse de démarrer.
2. Lancer une collecte : onglet Actions > **Site** > **Run workflow** (ou `npm run collect` en local, puis commit de `data/bikes.json`).
3. Dans `data/site.json` : `"SHOW_BIKES": true`, puis commit et push.

L'onglet du menu, la page `/velos-a-vendre/`, l'aperçu de 3 vélos sur l'accueil et le paragraphe « photos BikeStocks » de la politique de confidentialité apparaissent. Avec `false`, tout disparaît (la page n'est même pas générée) et la collecte nocturne ne tourne plus.

### Forcer ou retirer un vélo à la main

L'identifiant est le nombre à la fin de l'URL de la fiche : `…/velo-merida-silex-400-2026-50324.html` → `50324`.

```json
"selection": {
  "epingles": ["50324"],
  "bannis": ["49200", "51585"]
}
```

- **Épinglé** : affiché en tête, même hors gamme de prix, à condition d'être trouvé dans les catégories suivies, en stock et non électrique.
- **Banni** : jamais affiché.

Après modification : commit, puis Actions > Site > Run workflow (ou attendre la nuit suivante).

### Régler les critères de sélection

Tout est dans `config/bikestocks.json > selection` :

| Clé | Rôle | Défaut |
|---|---|---|
| `max_velos` | nombre de vélos affichés | 24 |
| `prix_min`, `prix_max` | gamme de prix ; hors gamme = exclu (sauf épinglé) | 0 / 100 000 € (tous les prix) |
| `poids.remise_par_point` | points par % d'écart avec le prix conseillé fabricant (poids fort) | 3 |
| `poids.par_taille_dispo` × `max_tailles_comptees` | points par taille en stock, plafonnés | 5 × 4 max |
| `poids.marque_reconnue` + `marques_bonus` | bonus si la marque est dans la liste | 15 |
| `quotas` | minimum par famille si disponible | 6 route/gravel, 6 VTT |
| `exiger_annee` | `true` : vélo sans année identifiable exclu. `false` : gardé, « Année non précisée » sur la carte | `true` |
| `annee_min` | plus ancienne année acceptée | 2018 |
| `malus_sans_annee` | points retirés au score d'un vélo sans année (si `exiger_annee: false`) | 20 |

**Score** = écart avec le prix conseillé (%) × 3 + min(tailles en stock, 4) × 5 + 15 si marque mise en avant (− 20 sans année, si `exiger_annee: false`).
Exemple : 25 % sous le prix conseillé, 3 tailles, Orbea → 75 + 15 + 15 = **105 points**. Le détail est écrit dans `bikes.json` (`score_detail`) pour chaque vélo.

Une seule variante par modèle : le nom est ramené à une « clé modèle » (sans année, taille ni couleur, voir `variantes_regex`) et seule la mieux notée est gardée.

Pour tester un réglage sans rien publier : `npm run collect:dry`. Le détail des exclusions et du score de chaque vélo s'affiche.

Autres réglages de `config/bikestocks.json` :

- `categories` : URL des listes et type (`route` / `gravel` / `vtt`) ;
- `categories_exclues` : identifiants de catégories interdites (électriques…), comparés au fil d'Ariane de chaque fiche ;
- `mots_electriques`, `regex_electriques`, `specs_electriques` : détection des vélos électriques ;
- `marques` : reconnaissance de la marque dans le nom ;
- `materiaux` : libellé du cadre ;
- `selecteurs` : sélecteurs CSS ;
- `flux` : plan A.

### Prix affichés : prix conseillé, jamais « réduction »

Brignais Cycle n'est pas le vendeur, et le prix barré de BikeStocks est le **prix public conseillé du fabricant**, pas un ancien prix pratiqué. Les cartes affichent donc « Prix conseillé fabricant : X € » et un badge « -X % vs prix conseillé », jamais « au lieu de », « promo », « soldes » ou « réduction » (`npm run check` le vérifie sur l'accueil et la page vélos). Sans prix conseillé, ou s'il est inférieur ou égal au prix de vente : ni prix conseillé ni badge. La mention « Prix et disponibilités indicatifs… Seul le prix affiché sur BikeStocks fait foi » reste en haut de page.

`config/bikestocks.json > afficher_badge_remise` : `false` retire le badge (le prix conseillé reste affiché). Pris en compte au build suivant, sans nouvelle collecte.

### Corriger les noms et les transmissions

- `config/corrections_termes.json` : corrections mot à mot, appliquées au nom et à la transmission, insensibles à la casse et **sur des mots entiers** (« forcer » → « Force » ne touche pas « Forcement ») : `termes` (ex. « Hard-Ace » → « Dura-Ace », « haches » → « AXS », « Bichi » → « Bianchi »), `casse` (graphie de Shimano, SRAM, Dura-Ace, GRX, AXS…) et `mots_connus`. À chaque collecte, les mots de transmission absents de ce fichier sont listés (« Termes de transmission non reconnus ») : les ajouter à `termes` s'ils sont mal traduits, sinon à `mots_connus`.
- `config/bikestocks.json > corrections_noms` : motifs (expressions régulières) qui retirent le préfixe « Bicicleta » et la taille en fin de nom (« T.55 », « T.L et XL », « T.53 y 57 »). Un nom tout en capitales est remis en casse normale.

L'année est affichée sous le nom du modèle (« Année 2025 ») et retirée du nom lui-même.

Lien de suivi : `data/site.json > velos.utm` (par défaut `utm_source=brignaiscycle&utm_medium=referral`) est ajouté à chaque lien « Voir sur BikeStocks ».

### Plan A : un flux fourni par BikeStocks (préférable au scraping)

BikeStocks tourne sous PrestaShop. Le plus simple et le plus fiable est de lui demander l'URL de son **flux Google Shopping / Merchant** (XML). Les modules PrestaShop de flux le génèrent : c'est 1 requête par jour au lieu de 70, sans dépendre de la mise en page. Ensuite :

```json
"source": "flux",
"flux": { "url": "https://www.bikestocks.es/…/flux.xml", "types": [ … ] }
```

`flux.types` associe le rayon (`g:product_type`) à route / gravel / vtt. Les variantes sont regroupées par `g:item_group_id`, les tailles viennent de `g:size` en `in_stock`. Le filtre électrique s'applique au titre, au rayon et à la description. Testé avec `tests/fixtures/flux-google.xml` (fichier synthétique : à remplacer par un extrait du vrai flux dès qu'il existe).

**API Webservice PrestaShop** (clé en lecture seule) : non implémentée. Elle demande de croiser 3 ressources (`products` en prix HT, `specific_prices` pour les promos, `stock_availables`). Pour l'ajouter : un fichier `scripts/lib/source-webservice.mjs` qui exporte `{ lister(cfg, http, log) }` et renvoie le même format d'objets que `lireFluxGoogle`, à déclarer dans `SOURCES` de `scripts/collect.mjs`. Le `robots.txt` de BikeStocks interdit `/webservice/` aux robots : à n'utiliser qu'avec leur clé et leur accord, via `http.texte(url, { robots: false })`.

## Que faire si la collecte casse

**Ce qui se passe automatiquement** : si la collecte échoue (site en panne, structure HTML changée, 0 vélo, JSON invalide), `data/bikes.json` n'est **pas** modifié. Le job s'arrête en rouge **avant** le déploiement : le site garde la dernière sélection valide, avec sa date. GitHub t'envoie un e-mail d'échec.

1. **Lire l'erreur** : onglet Actions > dernier run « Site » > étape « Collecte BikeStocks ».
2. Selon le message :
   - `HTTP 5xx`, `timeout`, `robots.txt inaccessible` : panne passagère chez BikeStocks. Rien à faire, ça repassera la nuit suivante (ou Run workflow plus tard).
   - `interdit par robots.txt` : BikeStocks a changé son `robots.txt`. Ne pas contourner : leur demander le flux (plan A).
   - `ErreurStructure … sélecteurs « liste » à revoir` ou `pas de JSON-LD` : la mise en page a changé. Voir l'étape 3.
   - `plafond de 200 requêtes atteint` : le catalogue a grossi. Augmenter `max_requetes` (ou baisser `max_pages_par_categorie`).
   - `JSON invalide : … vélo électrique` : un électrique a passé les filtres de la liste mais a été bloqué par la validation finale. Ajouter le mot ou le motif fautif dans `mots_electriques` / `regex_electriques`.
3. **Réparer les sélecteurs** :
   1. Enregistrer une page catégorie et une fiche actuelles dans `tests/fixtures/` (voir l'en-tête des fixtures existantes).
   2. Lancer `npm test` : les tests « Parsing des pages BikeStocks enregistrées » disent ce qui ne colle plus.
   3. Corriger `config/bikestocks.json > selecteurs` (inspecteur du navigateur), relancer `npm test`, puis `npm run collect:dry`.
4. **En urgence**, pour masquer le module le temps de réparer : `"SHOW_BIKES": false`, commit, push.

## Design

Direction artistique **« fiche d'atelier »** : un plan technique et un ticket de réparation plutôt qu'un modèle de site générique. Toutes les règles sont dans `src/assets/style.css`, variables en tête de fichier.

| Élément | Choix |
|---|---|
| Couleurs | papier `#f3efe7`, encre `#141518`, un seul signal orange `#ff5a1f`. L'orange n'est **jamais** une couleur de texte sur fond clair (contraste insuffisant) : il sert de fond (texte encre dessus, 6,4:1), de trait ou de point. |
| Mode sombre | Automatique, selon le réglage de l'ordinateur ou du téléphone (`prefers-color-scheme`), sans bouton ni mémorisation. Les couleurs sombres sont dans le bloc `@media (prefers-color-scheme: dark)` en haut de `style.css` : papier et encre s'inversent, le texte reste foncé sur l'orange. |
| Titres | **Archivo** condensée (axe de largeur variable), en capitales serrées |
| Étiquettes, prix, boutons | **Martian Mono** |
| Polices | Auto-hébergées, aucun appel à Google Fonts. Copiées depuis les paquets npm `@fontsource-variable/*` au build (`eleventy.config.js`), environ 110 Ko au total. |
| Signature | Dessin technique du vélo sur l'accueil (`src/_includes/plan-velo.svg`, généré par script) : il se trace à l'ouverture, avec de vrais tarifs en légende. Grille tarifaire avec points de conduite, ticket main-d'œuvre, bande orange « rendez-vous », très grand nom en contour en pied de page. |
| Mouvement | Tracé du vélo, bandeau défilant, blocs qui glissent en place au défilement, pédalier qui tourne avec la page (CSS natif, sans bibliothèque). Tout est coupé si le visiteur a demandé à réduire les animations, et le contenu reste visible sans JavaScript. |
| Typographie française | Espaces fines insécables avant `: ; ! ?` et dans les guillemets, apostrophes courbes. Ajoutées automatiquement au build (transformation `typo-fr`). |

Mesures Lighthouse (18/11/2026, 6 pages principales, mobile et bureau, site servi en gzip comme sur GitHub Pages) : **100** en performance, accessibilité, bonnes pratiques et SEO. Le SEO n'atteint 100 que parce que les balises canoniques sont masquées tant que `url` n'est pas renseignée. Elles réapparaissent dès qu'elle l'est.

**Modifier l'accroche** : `data/site.json > accroche`. Le passage entre `*étoiles*` est surligné en orange.

**Modifier les légendes du dessin** : clé `"repere"` dans `data/tarifs.json`, avec les valeurs `cadre`, `cassette`, `roue` ou `disque` (une prestation par repère). Le prix affiché suit la grille. La position des étiquettes se règle dans `src/index.njk` (`positions`).

Logo : pédalier + nom en texte (`src/_includes/icones.njk`, `src/assets/favicon.svg`). Image de partage Facebook : `src/assets/og.png` (1200×630), à remplacer par une vraie photo de l'atelier si possible.

## À compléter avant la mise en ligne

`npm run build && npm run check` liste ceux qui restent dans les pages publiées. Liste complète, regroupée par page :

| Page / fichier | À compléter |
|---|---|
| **Toutes les pages** (en-tête, pied, barre d'appel) — `data/site.json` | `telephone`, `email`, `url` (nom de domaine), note des soirs « une semaine sur deux » (semaines paires/impaires ou calendrier) |
| **Accueil** | idem (téléphone, e-mail, créneaux) |
| **Prestations & tarifs** — `data/tarifs.json` | reste de la grille : changement de pneu, réglage des freins, réglage du dérailleur, changement de chaîne, câbles et gaines ; `velos.prix_montage` (montage BikeStocks) |
| **Vélos à vendre** — `data/site.json` | `velos.prix_montage` |
| **Comment ça marche** | note des créneaux de semaine |
| **À propos** — `data/site.json` | `a_propos` (3-5 lignes), `a_propos_pourquoi`, `assureur`, photo (`src/a-propos.njk`) |
| **Contact** | téléphone, e-mail, créneaux |
| **FAQ** — `data/site.json` | `pieces_client` (pièces du client acceptées ou non), `garantie_reparations`, `assureur`, `velos.prix_montage` |
| **Mentions légales** — `data/site.json` | `adresse_legale` (ou domiciliation), `siren`, `assureur`, `mediateur` (nom, adresse, site), `hebergeur.telephone` |
| **CGV atelier** | `pieces_client`, `velo_non_recupere` (politique ; cf. loi du 31 décembre 1903 sur les objets abandonnés chez les artisans), encadré officiel de garantie légale de conformité (décret n° 2022-946), `garantie_reparations`, `assureur`, médiateur |
| **Confidentialité** — `src/confidentialite.md` | durée de conservation des échanges, fournisseur de messagerie |
| **Collecte** — `config/bikestocks.json` | `user_agent` (e-mail de contact) ; à confirmer : `prix_min`/`prix_max` (600–3 500 € de l'exemple), `marques_bonus` (BH, Orbea, Scott, Cannondale de l'exemple), catégories exclues en plus des électriques (enfants, urbains, pliants de l'exemple) |
| **Ton du site** | **vouvoiement** partout depuis la revue du 19/11/2026 (demande de clientèle exigeante). Les pages juridiques restent à la 3ᵉ personne (« le client »). |

Les trois pages juridiques **doivent être relues par l'exploitant** (idéalement par un juriste ou la CMA) avant la mise en ligne. Un commentaire le rappelle en tête de chaque fichier.
