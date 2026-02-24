# Calculateur de Proteines - Mini Projet React

## C'est quoi ce projet ?

C'est une application web faite en React + TypeScript qui permet de calculer les besoins journaliers en proteines en fonction du poids de corps et des objectifs sportifs.

En gros vous rentrez un poids min, un poids max, le nombre de lignes que vous voulez et vous selectionnez vos objectifs (sedentaire, endurance, conservation musculaire, prise de masse) et l'app genere automatiquement un tableau avec les besoins en proteines pour chaque poids.

Y'a aussi la possibilité d'exporter les resultats en **PDF** ou en **CSV** pour les garder.

## Les technologies utilisés

- **React 19** avec **TypeScript** pour la logique
- **Vite** comme bundler pour le developpement
- **jsPDF** + **jspdf-autotable** pour generer les PDF
- **CSS vanilla** pour le style (thème bois moderne)

## Comment lancer le projet

### 1. Installer les dependances

Avant tout il faut installer les packages npm. Ouvrez un terminal dans le dossier du projet et tapez :

```bash
npm install
```

Ca va telecharger tout les modules necessaires dans le dossier `node_modules/`.

### 2. Lancer le serveur de developpement

Pour demarrer l'app en mode dev avec le hot reload (ca rafraichit automatiquement quand vous modifiez un fichier) :

```bash
npm run dev
```

Apres vous avez juste a ouvrir votre navigateur sur l'adresse qui s'affiche dans le terminal, normalement c'est :

```
http://localhost:5173/
```



### 3. Previsualiser la version de production

Pour tester la version buildée en local :

```bash
npm run preview
```


```

## Les commandes en resumé

| Commande | Description |
|---|---|
| `npm install` | Installe les dependances du projet |
| `npm run dev` | Lance le serveur de dev (port 5173) |
| `npm run build` | Compile le projet pour la production |
| `npm run preview` | Previsualise la version de production |


## Comment ca marche

### Les parametres

- **Poids minimum (kg)** : le poids le plus bas du tableau
- **Poids maximum (kg)** : le poids le plus haut du tableau
- **Nombre de lignes** : combien de lignes vous voulez dans le tableau (minimum 2)

L'app calcule automatiquement le pas entre chaque ligne pour repartir les poids de facon regulière.

### Les objectifs

Vous pouvez selectioner un ou plusieurs objectifs parmis :

| Objectif | Besoins en proteines |
|---|---|
| Sedentaire | 0.8 - 1.0 g/kg/jour |
| Endurance | 1.2 - 1.6 g/kg/jour |
| Conservation musculaire | 1.6 - 1.8 g/kg/jour |
| Prise de masse | 1.8 - 2.2 g/kg/jour |

### Le tableau

Le tableau se genere automatiquement des que les parametres sont valides. Il affiche pour chaque poids les besoins en proteines (min - max) en g/jour pour chaque objectif selectionné.

### Les exports

- **Exporter en PDF** : genere un document PDF avec le tableau formaté, un titre, les parametres et un footer
- **Exporter en CSV** : telecharge un fichier CSV (compatible Excel/Google Sheets) avec les données du tableau

## Structure du projet

```
mini-project/
├── index.html          <- page HTML principale
├── package.json        <- dependances et scripts
├── vite.config.ts      <- config de Vite
├── tsconfig.json       <- config TypeScript
└── src/
    ├── main.tsx        <- point d'entrée React
    ├── App.tsx         <- composant principal (toute la logique)
    └── App.css         <- tout le style (thème bois moderne)
```

## Fonctionalités bonus

- Validation des champs (poids positifs, min < max, etc.)
- Design responsive (s'adapte aux ecrans mobiles)
- Export PDF et CSV
- Cartes de resumé avec les stats
