# M3·PARADOXE — Manifeste & Laboratoire Material You 3 Expressive

Site éditorial interactif consacré à **Material You 3 Expressive (M3 Expressive)** de Google : son manifeste originel (*« l'émotion est une ergonomie »*), sa typographie variable paradoxale (**M3·PARADOXE**), sa physique de ressorts (*Spatial* vs *Effects*) et ses **35 formes organiques morphables**.

## Structure du projet

```text
my3-expressive/
├── index.html                 # Architecture sémantique & manifeste éditorial français
├── README.md                  # Documentation du projet et des modules
├── styles/
│   ├── tokens.css             # Tokens Material You (couleurs dynamiques, échelle 30 styles, rayons, élévation)
│   └── main.css               # Mise en page asymétrique, composants expressifs & responsive
└── scripts/
    ├── physics.js             # Moteur physique de ressorts amortis (Spatial / Effects, Euler semi-implicite sous-échantillonné)
    ├── shapes.js              # Générateur mathématique des formes M3 Expressive & morphing SVG uniforme
    ├── typography.js          # Moteur typographique cinétique (Fraunces WONK/SOFT + Roboto Flex + Bricolage Grotesque)
    └── app.js                 # Orchestrateur interactif : laboratoire de ressorts, fonderie, comparateur & palette
```

## Piliers de Google Material 3 Expressive mis en scène

1. **Recherche empirique (46 études, 18 000+ participants)** : comparateur temps réel démontrant comment l'audace visuelle réduit la charge cognitive et accélère la détection d'actions clés jusqu'à **4×**.
2. **Typographie Paradoxale & Échelle 30 Styles** : 15 styles *Baseline* + 15 styles *Emphasized*, animés par les axes variables `wght`, `wdth`, `opsz`, `GRAD`, `SOFT`, `WONK` et `slnt`.
3. **Physique de Ressorts (MotionScheme)** : distinction rigoureuse entre **Spatial Tokens** (dépassement naturel / *overshoot*) et **Effects Tokens** (amortissement critique sans rebond) sur 3 vitesses (*Fast*, *Default*, *Slow*).
4. **Formes & Morphing (`MaterialShapes`)** : bibliothèque interactive de géométries organiques (`SoftBurst`, `Cookie9Sided`, `Clover4Leaf`, `Pill`, `Flower`, `Heart`, `Arch`, `Puffy`, etc.) avec interpolation fluide en direct.
5. **Couleur Dynamique Material You** : 4 thèmes éditoriaux + générateur de teinte mère (*Seed Hue*) recalculant la hiérarchie tonale complète en direct.

## Lancement

Ouvrez simplement `index.html` dans un navigateur moderne (fonctionne aussi bien en `file://` qu'en serveur HTTP local sur `localhost:3000` ou `5173`).
