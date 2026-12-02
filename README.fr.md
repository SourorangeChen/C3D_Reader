<p align="center">
  <img src="docs/media/logo.png" alt="Logo de C3D Reader" width="160">
</p>

<h1 align="center">C3D Reader</h1>

<p align="center"><strong>Explorez le mouvement. Inspectez vos données.</strong></p>

<p align="center"><a href="README.md">简体中文</a> · <a href="README.zh-TW.md">繁體中文</a> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · Français · <a href="README.de.md">Deutsch</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.ru.md">Русский</a></p>

<p align="center">
  <a href="https://github.com/SourorangeChen/C3D_Reader/stargazers"><img alt="stars" src="https://img.shields.io/github/stars/SourorangeChen/C3D_Reader?style=flat&label=stars&color=007ec6"></a>
  <a href="https://github.com/SourorangeChen/C3D_Reader/releases/latest"><img alt="version" src="https://img.shields.io/github/v/release/SourorangeChen/C3D_Reader?style=flat&label=version&color=007ec6"></a>
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/github/license/SourorangeChen/C3D_Reader?style=flat&label=license&color=007ec6"></a>
  <img alt="platform" src="https://img.shields.io/badge/platform-macOS%20%7C%20browser-e05d44?style=flat">
</p>

![Vue d'ensemble de C3D Reader : un espace de travail local pour le mouvement C3D, avec marqueurs 3D, signaux et événements synchronisés, et export CSV à pleine fréquence](docs/media/overview.en.png)

Visualiseur local de capture du mouvement au format C3D, inspiré de [Mokka](https://biomechanical-toolkit.github.io/mokka/), conçu pour inspecter des enregistrements Vicon, des acquisitions d'analyse de la marche et des données biomécaniques. Ouvrez des acquisitions, inspectez les marqueurs 3D et les signaux synchronisés, naviguez entre les événements de marche et exportez les données en CSV à pleine résolution. Une application de bureau macOS et une version locale dans le navigateur sont disponibles. L'interface est disponible en chinois simplifié et en anglais.

[Télécharger pour macOS](https://github.com/SourorangeChen/C3D_Reader/releases/latest) · [Prise en main](#prise-en-main) · [Développement](#développement-et-tests)

## Démo

Enregistrée depuis l'interface réelle, uniquement à partir de l'exemple de marche synthétique généré : lecture 3D → vues et trajectoires des marqueurs → signaux de force et d'EMG synthétiques → navigation entre les événements de marche → export CSV → réglages du thème et de la langue → redimensionnement des panneaux.

L'exemple est généré par `backend/demo.py` : un corps entier aux proportions d'un adulte et à la temporalité d'une marche ordinaire, avec 39 marqueurs de type Plug-in Gait, qui se tient debout, se met en marche, parcourt environ 5,5 m au sol puis ralentit jusqu'à l'arrêt ; les courbes de position progressent donc par paliers au lieu de se répéter comme une onde périodique. Chaque pied en appui reste là où il s'est posé, sans glisser. Le bassin s'élève, oscille et pivote au-dessus de chaque jambe d'appui ; les pieds passent de l'attaque du talon (heel strike) au pied à plat, puis au décollement du talon et à la propulsion ; les genoux fléchissent d'environ 60° en phase oscillante ; les bras se balancent en opposition aux jambes. Les deux côtés ne sont pas symétriques : longueur de pas, garde au sol, balancement des bras et cadence varient légèrement à chaque foulée, et la trajectoire n'est ni parfaitement droite ni parfaitement régulière. Chaque pied porte environ la moitié du poids du corps en position debout, et la mise en charge comme l'EMG diffèrent à chaque pas. L'exemple compte 800 images à 100 Hz, avec quatre voies analogiques à 1000 Hz. Mouvement, forces, EMG, COM et événements sont des données générées à titre d'illustration, et non des mesures réalisées sur une personne ; elles n'ont aucune valeur clinique. Les liaisons 3D sont des aides à l'affichage déduites des libellés des marqueurs.

![Démo de C3D Reader montrant la lecture 3D, la sélection de voies, la navigation entre événements et l'export CSV](docs/media/demo.gif)

[Voir la version MP4, plus nette](https://github.com/SourorangeChen/C3D_Reader/raw/refs/heads/main/docs/media/demo.mp4). La démo utilise la version navigateur ; l'application de bureau partage le même espace de travail. Les médias actuels ne contiennent que l'exemple synthétique : aucun mouvement de participant, aucune courbe mesurée, aucune vidéo source ni aucun fichier d'acquisition.

## Fonctionnalités

- Lecture 3D des marqueurs, rotation orbitale, panoramique, zoom, vues de face / de profil / de dessus, et bascule entre Z vers le haut et Y vers le haut.
- Sélection, visibilité et libellés des marqueurs, avec une trajectoire montrant les 1,5 secondes précédentes du marqueur sélectionné.
- Liaisons déduites des libellés Plug-in Gait courants ; masquage facultatif des points de coordonnées du modèle Vicon.
- Courbes XYZ, sorties de modèle telles que angles articulaires / forces / moments / puissances, et signaux analogiques, y compris les voies EMG / IMU.
- Chronologie synchronisée, numéros d'image d'origine, lecture de 0,1× à 2×, lecture en boucle, navigation entre événements et intervalles d'observation.
- Marquage manuel des attaques du talon et des décollements des orteils (toe off) gauche / droite (touches 1 à 4), enregistrés dans `<trial>.events.json` à côté du fichier C3D sans modifier l'enregistrement, avec export CSV des événements.
- Vidéos locales et séquences d'images numérotées aux côtés de Vicon, avec appariement automatique du mouvement sous macOS, ancres manuelles, JSON d'alignement COM, références d'horodatage et recherche par corrélation sur des signaux vidéo existants.
- Inspecteur des paramètres C3D avec groupes, dimensions et valeurs brutes ; contours des plateformes de force dans la vue 3D.
- Par défaut, l'export CSV inclut tous les points du fichier courant, y compris les sorties de modèle et le COM source. Possibilité de choisir le COM / ses projections au sol, une voie sélectionnée ou toutes les voies analogiques, sur l'enregistrement complet ou l'intervalle d'images courant.
- Export CSV de tout un dossier, avec toutes les voies de points / de modèle et analogiques à pleine résolution, suivi de progression, annulation et liste des échecs.
- Réglages du thème sombre / clair / système et de la langue chinois / anglais, enregistrés automatiquement.
- Info-bulles : le survol d'un bouton ou d'une option affiche son nom, son rôle et son raccourci, ainsi que la raison pour laquelle une commande désactivée est indisponible. Elles s'affichent aussi au focus clavier.
- **Auto trim** (rognage automatique) : ignore les images du début et de la fin où des marqueurs manquent et ne lit que la partie intermédiaire.
- Zone 3D plus grande par défaut et séparateurs déplaçables pour les deux panneaux latéraux et pour le partage 3D / signaux, avec mémorisation des tailles.
- Prise en charge des paramètres Vicon de libellés, unités, échelles et décalages répartis, pour les acquisitions de plus de 255 voies.
- Lecture par projection en mémoire et transfert par blocs de 500 images pour les acquisitions de plusieurs centaines de Mo.
- Démo de marche synthétique reproductible : aucun enregistrement expérimental n'est nécessaire pour essayer l'application.

## Prise en main

### Application de bureau macOS (recommandée)

Téléchargez `C3D-Reader-0.4.6-macOS-arm64.dmg` depuis les [Releases](https://github.com/SourorangeChen/C3D_Reader/releases). Double-cliquez sur l'image disque, faites glisser **C3D Reader.app** sur le raccourci **Applications**, puis lancez l'application depuis le dossier Applications. Éjectez l'image disque après l'installation. Une archive ZIP est également proposée. La version actuelle nécessite **Apple Silicon (M1 / M2 / M3 / M4 et ultérieurs) et macOS 14+**. Aucune version pour Mac Intel n'est disponible.

L'application de bureau embarque Python, le moteur de lecture, Chromium et les ressources de l'interface. Inutile d'installer Python ou Node.js, de vous connecter à Internet ou de démarrer vous-même un service web.

- Déposez un fichier `.c3d` dans la fenêtre de l'application pour l'ouvrir. Les enregistrements sont lus sur place, sans être téléversés ni copiés.
- Cliquez sur **打开 C3D (Open C3D)** ou appuyez sur **⌘O** pour choisir un fichier avec la boîte de dialogue native de macOS.
- Ouvrez des fichiers via **Open With** (Ouvrir avec) dans le Finder, déposez-les sur l'icône du Dock ou ouvrez un enregistrement avant que l'application ne soit lancée. Si l'application n'apparaît pas encore dans la liste, choisissez **Open With → Other…** (Ouvrir avec → Autre…) et sélectionnez C3D Reader.
- Cliquez sur **打开文件夹 (Open folder)** ou appuyez sur **⌘⇧O** pour parcourir un dossier d'enregistrements.
- Cliquez sur **Settings** en bas à gauche ou appuyez sur **⌘,** pour choisir le thème et la langue de l'interface.
- Faites glisser le bord droit du panneau des fichiers, le bord gauche de l'inspecteur ou le séparateur entre la 3D et les signaux. Double-cliquez sur un séparateur pour le réinitialiser. Placez le focus sur un séparateur et utilisez les flèches pour redimensionner, ou Entrée pour réinitialiser ; les réglages permettent de réinitialiser toute la disposition.
- Cliquez sur **Batch export CSV → Start export**, puis téléchargez le ZIP. La progression par image de la conversion des points / voies analogiques, la progression du ZIP et le temps écoulé s'actualisent pendant le traitement des gros fichiers. Fermez ou rechargez l'interface puis rouvrez la boîte de dialogue pour retrouver la tâche en cours.
- Quitter l'application ou fermer sa dernière fenêtre arrête automatiquement le service de lecture local.

La version actuelle est **signée ad hoc ; elle n'est ni signée avec un Apple Developer ID ni notarisée**. Les copies compilées localement s'exécutent directement, mais Gatekeeper peut bloquer une copie téléchargée sur un autre Mac. Si vous faites confiance au projet, autorisez-la avec **Open Anyway** (Ouvrir quand même) dans **Privacy & Security** (Confidentialité et sécurité) de macOS. Ne désactivez pas les contrôles de sécurité du système.

![Application de bureau C3D Reader sous macOS avec l'exemple de marche synthétique](docs/desktop.jpg)

### Lancer la version navigateur depuis les sources

Nécessite **Python 3.9+** et **Node.js 22.12+ ou 24+** pour la première compilation de l'interface. L'installation des dépendances requiert une connexion Internet. Une fois la compilation faite, les polices, l'interface et le traitement des données fonctionnent en local, sans CDN.

```sh
git clone https://github.com/SourorangeChen/C3D_Reader.git
cd C3D_Reader
python3 run.py
```

Créez d'abord l'environnement Conda `c3d-reader` comme indiqué dans la section développement ci-dessous. Le lanceur utilise cet environnement, installe les dépendances Python manquantes, compile l'interface et ouvre [http://127.0.0.1:8000](http://127.0.0.1:8000). Cliquez sur **打开文件夹 (Open folder)** et collez le chemin d'un dossier contenant des fichiers `.c3d`. Sous macOS, sélectionnez un dossier dans le Finder et appuyez sur **⌥⌘C** pour copier son chemin.

Depuis une copie des sources sous macOS, vous pouvez aussi double-cliquer sur `Start C3D Reader.command`. Sous Windows, lancez `start.bat` après avoir installé Python et Node.js.

Options supplémentaires du lanceur :

```sh
python3 run.py --data "/path/to/Vicon"
python3 run.py --port 8001 --no-browser
python3 run.py --rebuild
```

Appuyez sur **Ctrl+C** dans le terminal qui exécute le programme pour arrêter le service. Par défaut, il n'écoute que sur `127.0.0.1`. Gardez les disques externes connectés pendant la lecture de leurs enregistrements.

## Commandes

| Action                                | Méthode                                                                                                                                         |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Rotation / panoramique / zoom         | Glisser avec le bouton gauche / glisser avec le bouton droit / molette                                                                          |
| Sélectionner une voie                 | Onglets marqueurs, modèle ou analogique à gauche, ou clic sur un marqueur 3D                                                                    |
| Lecture / pause                       | Espace                                                                                                                                          |
| Avancer image par image               | ← / → ; maintenir Maj pour sauter de 10 images                                                                                                  |
| Aller aux bornes de l'intervalle      | Home / End                                                                                                                                      |
| Aller à un échantillon                | Clic sur une courbe ou un marqueur d'événement, ou saisie d'un numéro d'image d'origine                                                         |
| Marquer les événements de marche      | 1 / 2 pour l'attaque du talon gauche / droite, 3 / 4 pour le décollement des orteils gauche / droit ; appuyer à nouveau pour supprimer, ⌘Z pour annuler |
| Exporter le fichier courant           | Cliquer sur **Export CSV** ; tous les points et l'enregistrement complet sont sélectionnés par défaut. Choisir l'intervalle d'images courant si besoin |

### Synchroniser vidéos et séquences d'images (0.4.0 et versions ultérieures)

1. Ouvrez un fichier C3D, cliquez sur **Video sync** et importez une vidéo ou les images numérotées d'un même enregistrement. Le glisser-déposer fonctionne aussi. La prise en charge des formats MP4 / MOV / WebM dépend des codecs du navigateur ; les images JPG / PNG / WebP / BMP sont prises en charge.
2. Les noms des images doivent se terminer par leur numéro d'image d'origine, par exemple `frame_000123.jpg`. Saisissez la FPS de l'enregistrement et indiquez si les noms de fichiers sont numérotés à partir de zéro ou de un. Pour une fréquence d'images variable, importez un CSV `frame,video_pts_s` ; sa colonne frame utilise toujours des images source numérotées à partir de zéro. Les images manquantes restent des trous.
3. **À partir de la 0.4.1, l'application macOS reconnaît automatiquement le mouvement après l'import, l'apparie à l'intervalle d'observation Vicon courant et applique un décalage fiable** (**Automatic alignment**). Les images nécessitent d'abord une FPS ou des PTS. La progression s'affiche sous **Determine lag from one trial** pour les vidéos et sous **Automatic motion alignment** pour les images. Les appariements faibles ou ambigus ne sont pas appliqués ; l'application ne considère pas par défaut un décalage nul comme aligné. Ajustez l'intervalle d'observation ou la position du sujet puis réessayez, ou passez en **Manual alignment** : placez-vous sur l'image C3D dans la chronologie, trouvez le même instant dans le média, puis cliquez sur **Apply manual alignment**. Utilisez **Adjust alignment** pour le modifier ensuite. Lisez, ralentissez, bouclez et avancez image par image sur la zone de recouvrement avec la chronologie existante.
4. Dépliez **More alignment options** et cliquez sur **Import result / time offset** pour ouvrir **Time alignment**, qui prend en charge les décalages manuels, les horodatages d'enregistrement avec fuseau horaire, les résultats d'alignement COM et l'estimation du retard à partir de CSV de signaux vidéo calculés. Le COM utilise `overall_lag_s` plus le `timestamp_only_start_s` de l'essai sélectionné ; en l'absence de retard partagé, seuls les essais `accepted` contribuent, par leur correction médiane.
5. **Save current alignment** télécharge un JSON contenant les informations d'acquisition et de média, la temporisation et les éléments de la recherche sur les signaux. À partir de la 0.4.5, chaque import vidéo sous macOS détermine le retard à partir du seul essai de référence sélectionné et de son intervalle d'observation. Les autres essais partagent directement ce retard, sans reconnaissance ni appariement individuels. Changer d'essai conserve l'enregistrement et le retard. Sélectionnez un autre essai et utilisez **Recalculate lag using this trial** pour remplacer le retard partagé ; une référence peu fiable laisse tous les essais non alignés. Les essais capturés séparément recommencent chacun leur numérotation d'images : le début de capture indiqué dans le fichier `.xcp` situé à côté de chaque C3D est donc lu, et le décalage de chaque essai est corrigé de la différence. Lorsqu'une vidéo contient plusieurs mouvements similaires et que l'appariement de la référence n'est pas unique, jusqu'à deux autres essais sont appariés à l'endroit prédit par chaque candidat, et un candidat n'est retenu que si tous concordent nettement. Les essais sans `.xcp` sont traités comme découpés dans une même capture continue ; lorsque seuls certains essais en sont dépourvus, ceux-ci ne partagent pas le retard. Après un redémarrage de l'application, sélectionnez le média d'origine et les réglages FPS / PTS des images avant d'importer le JSON enregistré.

La convention est `video PTS = timestamp baseline + shared offset + relative C3D time` ; un décalage positif sélectionne des images vidéo plus tardives. Le temps de présentation de la vidéo pilote Vicon sans supposer de FPS fixe. L'appariement automatique s'appuie sur des observations Apple Vision locales et sur un ajustement de projection articulaire inspiré de l'alignement COM, pour une synchronisation d'appoint dans le visualiseur ; ce n'est pas une validation formelle COM/PCT. Il nécessite les voies épaule/hanche/genou/cheville et un intervalle d'observation de 2 à 60 secondes. Occlusions, gestes répétitifs et présence de plusieurs personnes peuvent empêcher un appariement fiable ; une vérification visuelle reste nécessaire. Aucune correction de dérive d'horloge n'est appliquée. Le mode navigateur conserve l'alignement manuel, par JSON COM et par CSV. Les médias restent en local. Voir les [détails de la synchronisation](docs/media-sync.md). La 0.4.5 est la première version publiée avec synchronisation vidéo : les méthodes manuelle, JSON COM et CSV sont apparues en 0.4.0, l'appariement automatique du mouvement sous macOS en 0.4.1, et depuis la 0.4.5, un essai de référence détermine le retard partagé par les autres essais. Les versions 0.3.4 et antérieures n'ont pas de synchronisation vidéo.

### Exporter tous les points et le COM d'un fichier

Cliquez sur **Export CSV** dans l'espace de travail principal. Par défaut, l'export porte sur **tous les points et l'enregistrement complet** (**All points**, **Full recording**) : inutile d'exporter les marqueurs un par un. Chaque CSV de points comporte une ligne par image et des colonnes X / Y / Z / résidu, avec les libellés d'origine, les unités, les numéros d'image et le temps relatif. La recherche de voies, les marqueurs masqués et le sous-échantillonnage des courbes ne limitent pas l'export.

**Export contents** propose aussi **COM and floor projections only**, **Selected channel** et **All analog channels**. **Export range** peut être restreint à l'intervalle d'images courant.

Le COM est lu tel quel dans les voies du C3D source nommées `CentreOfMass`, `CenterOfMass`, `COM` ou leurs variantes `Floor`, en tolérant les préfixes de sujet, les différences de casse, les espaces et les tirets bas. Le COM 3D et sa projection au sol restent distincts ; voir le [guide de référence Vicon Plug-in Gait](https://help.vicon.com/download/attachments/406490967/Plug-in%20Gait%20Reference%20Guide.pdf) pour les conventions de projection. Le lecteur ne recalcule pas le COM et ne le remplace pas par une moyenne de marqueurs. L'absence de COM est signalée explicitement. Les voies aux noms personnalisés restent incluses dans **All points**, même lorsqu'elles ne sont pas reconnues comme COM.

### Structure de l'export CSV par lot

L'export inclut tous les fichiers `.c3d` / `.C3D` du dossier courant, indépendamment de la recherche de fichiers, de la voie sélectionnée ou de l'intervalle d'images. Les sous-dossiers ne sont pas parcourus. Chaque enregistrement traité avec succès dispose de son propre dossier numéroté dans le ZIP :

- `points.csv` : X / Y / Z / résidu pour tous les marqueurs et sorties de modèle, avec les numéros d'image d'origine et les temps relatifs.
- `analog.csv` : tous les échantillons de toutes les voies analogiques ; absent pour les enregistrements sans voie analogique.
- `manifest.json` à la racine : noms des fichiers source, intervalles d'images, unités des voies, fréquences d'échantillonnage et fichiers en échec. Un enregistrement invalide ou illisible n'interrompt pas le traitement des autres fichiers.

Un seul lot s'exécute à la fois. Les CSV et ZIP temporaires restent dans le dossier temporaire local. Les ZIP terminés sont supprimés après 30 minutes sans téléchargement, au lancement d'un autre lot ou à la fermeture de l'application. La création de l'archive nécessite de l'espace disque temporaire disponible. Les noms de fichiers exportés et les libellés des voies reprennent les données source ; l'export n'anonymise pas les enregistrements.

## Conventions des données et périmètre

- **Le temps est relatif à la première image et commence à 0 seconde.** Les numéros d'image conservent la numérotation source. Les événements sont convertis du temps d'acquisition C3D en numéros d'image d'origine. Les bornes des intervalles sont incluses, dans l'interface comme dans les exports CSV.
- Les coordonnées des points conservent les unités déclarées dans le fichier. Seul le rendu 3D convertit `mm` / `cm` / `m` en mètres de scène. Les sorties de modèle utilisent leurs paramètres respectifs `ANGLE_UNITS`, `FORCE_UNITS`, etc.
- Les valeurs analogiques sont calculées par `(raw − OFFSET) × SCALE × GEN_SCALE`. Cette conversion s'applique aussi aux fichiers en virgule flottante.
- Les marqueurs manquants sont omis de la vue 3D et interrompent les courbes. Dans le CSV, les coordonnées sont vides et le résidu vaut −1.
- Les courbes utilisent un sous-échantillonnage d'affichage qui préserve les extrema, ainsi que l'horodatage réel de chaque échantillon affiché. Les exports CSV conservent tous les échantillons. L'info-bulle de survol des courbes utilise l'échantillon affiché le plus proche et indique séparément le temps du curseur et le temps réel de l'échantillon de chaque courbe ; les échantillons manquants restent manquants.
- Les liaisons entre marqueurs sont des aides visuelles fondées sur les libellés courants, et non un modèle squelettique ajusté. Les plateformes de force n'affichent pour l'instant que leur contour ; les voies brutes de force et de moment peuvent être inspectées dans les courbes analogiques. **Les calculs de COP / GRF ne sont pas implémentés.**
- Prise en charge du stockage en virgule flottante et en entiers, aux formats Intel / IEEE petit-boutiste et MIPS gros-boutiste. Les fichiers DEC / VAX produisent une erreur explicite de format non pris en charge. La validation expérimentale locale porte sur des fichiers Intel en virgule flottante ; des tests de régression synthétiques couvrent les fichiers en entiers. Le format MIPS n'a pas encore été validé sur des enregistrements réels.
- L'édition ou la réécriture de fichiers C3D, l'import de modèles VSK / VST, la fusion d'acquisitions, le traitement du signal général et l'interprétation clinique ne sont pas inclus. L'objectif est un outil de lecture et d'inspection extensible ; il ne remplace pas encore entièrement Mokka.

## Confidentialité

Aucun téléversement d'enregistrements, aucune télémétrie, aucune analyse à distance. La version navigateur enregistre son dossier dans `~/.config/c3d-reader/settings.json` et les préférences d'interface dans le stockage local du navigateur. Pour l'application de bureau, les réglages de dossier, les préférences d'interface (`preferences.json`) et les journaux de démarrage sont stockés dans `~/Library/Application Support/c3d-reader/` ; macOS gère l'historique des fichiers récents. Définissez `C3D_READER_CONFIG_DIR` pour changer le dossier des réglages. Les enregistrements expérimentaux ne sont pas copiés dans le dépôt. Le `.gitignore` par défaut exclut les enregistrements C3D, les fichiers de calibration / de modèle Vicon, les exports CSV, la configuration, les artefacts de compilation et les sorties de tests locaux.

Les statistiques de validation publiées et l'exemple intégré utilisent des données synthétiques générées par `backend/demo.py`. Toutes les captures d'écran, le GIF et le MP4 actuels du README utilisent l'exemple synthétique ; les enregistrements, vidéos et fichiers de calibration source ne sont pas distribués. Par défaut, l'outil d'enregistrement n'ouvre que l'exemple synthétique intégré. Pour montrer un enregistrement réel, celui-ci doit être désigné explicitement ; l'outil l'ouvre alors via une copie renommée dont le nom du sujet a été retiré, et vérifie avant chaque capture que la page n'affiche ni le nom de fichier d'origine, ni le nom du sujet, ni le nom du dossier source. Avant la signature, les compilations de bureau suppriment les traces d'installation des dépendances et les métadonnées d'origine locale, puis analysent les fichiers, le contenu compressé et les modules Python figés à la recherche des chemins source/personnels de la machine de compilation, des formats d'identifiants courants et des fichiers non distribuables. Ce contrôle ne remplace pas une relecture manuelle de la confidentialité. Remplacer les fichiers actuels n'efface pas les médias ni les statistiques de validation des commits Git antérieurs.

N'utilisez le service local que sur votre propre appareil de confiance. Il n'a pas d'authentification multi-utilisateur et n'est pas destiné à être déployé sur l'Internet public.

## Développement et tests

```sh
conda create -n c3d-reader python=3.9 pip
conda activate c3d-reader
pip install -r requirements-dev.txt
npm ci
python -m pytest -q
npm run build
npx playwright install chromium
npm test
```

Pour le développement, lancez le backend et le frontend dans deux terminaux distincts :

```sh
python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
npm run dev
```

Ouvrez l'adresse locale affichée par Vite. Vite redirige `/api` vers le service Python. Les tests navigateur utilisent des réglages isolés et le port 8011, sans lire les réglages de dossier personnels.

Structure du projet : `backend/acquisition.py` gère les données C3D et leur mise à l'échelle, tandis que `backend/app.py` expose l'API locale. `frontend/src/Viewer.tsx` implémente la scène Three.js, `SignalPlot.tsx` trace les signaux et `App.tsx` coordonne la sélection, la lecture et les intervalles. Voir [Architecture et validation](docs/architecture.md) et [Références et attribution](docs/references.md).

### Compiler l'application de bureau

Compilez sur un Mac Apple Silicon équipé de Python, Node.js et des Xcode Command Line Tools :

```sh
conda create -n c3d-reader python=3.9 pip
conda activate c3d-reader
python -m pip install -r requirements-desktop.txt -r requirements-dev.txt
npm ci
npm run desktop:build
npm run test:desktop
C3D_TEST_APP="$PWD/release/mac-arm64/C3D Reader.app/Contents/MacOS/C3D Reader" npm run test:desktop
```

L'application est générée dans `release/mac-arm64/C3D Reader.app`. Le DMG, le ZIP et les sommes de contrôle SHA-256 se trouvent aussi dans `release/`. L'interface obtient les chemins de fichiers natifs via le preload isolé d'Electron, et PyInstaller empaquette le moteur Python. Le point d'accès d'ouverture de fichiers propre à l'application de bureau utilise un jeton privé généré à chaque lancement, et le service écoute sur un port de bouclage aléatoire. Voir [Implémentation et vérification de l'application de bureau](docs/desktop.md) pour le périmètre de compilation et les résultats des tests.

Deux tests de recette de l'alignement automatique de la suite de bureau sont ignorés par défaut, car ils nécessitent des enregistrements réels conservés hors du dépôt. Pour les exécuter, définissez des chemins locaux : `C3D_SYNC_C3D` (un fichier C3D) plus `C3D_SYNC_VIDEO` (une vidéo) ou `C3D_SYNC_IMAGES` (un dossier d'images numérotées).

## Licence

[MIT](LICENSE). Implémentation indépendante, sans lien avec les projets Mokka ou Biomechanical ToolKit.
