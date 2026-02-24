import { useState, useMemo } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import './App.css';

// type pour un objectif sportif avec ses bornes de proteines
type Goal = {
  id: string;
  label: string;
  min: number;
  max: number;
};

// liste des objectifs disponibles avec les valeurs en g/kg/jour
const GOALS: Goal[] = [
  { id: 'sedentaire', label: 'Sédentaire', min: 0.8, max: 1.0 },
  { id: 'endurance', label: 'Endurance', min: 1.2, max: 1.6 },
  { id: 'maintien', label: 'Conservation musculaire', min: 1.6, max: 1.8 },
  { id: 'masse', label: 'Prise de masse', min: 1.8, max: 2.2 },
];

function App() {
  // les etats pour les parametres de l'utilisateur
  const [minWeight, setMinWeight] = useState<number>(50);
  const [maxWeight, setMaxWeight] = useState<number>(100);
  const [rows, setRows] = useState<number>(6);
  const [selectedGoals, setSelectedGoals] = useState<string[]>(['sedentaire']);

  // on verifie que les valeurs sont cohérantes (poids positifs, min < max, etc)
  const isValid = useMemo(() => {
    return minWeight > 0 && maxWeight > 0 && rows > 1 && maxWeight > minWeight;
  }, [minWeight, maxWeight, rows]);

  // generation dynamique des données du tableau a partir des parametres
  // on calcul le pas entre chaque ligne puis on fait la boucle
  const tableData = useMemo(() => {
    if (!isValid) return [];
    const data = [];
    const step = (maxWeight - minWeight) / (rows - 1);
    for (let i = 0; i < rows; i++) {
      const weight = Math.round(minWeight + i * step);
      data.push({
        weight,
        // pour chaque poids on calcule les besoins selon les objectifs selectionés
        needs: GOALS.filter((g) => selectedGoals.includes(g.id)).map((goal) => ({
          goalId: goal.id,
          label: goal.label,
          minProt: Math.round(weight * goal.min),
          maxProt: Math.round(weight * goal.max),
        })),
      });
    }
    return data;
  }, [minWeight, maxWeight, rows, selectedGoals, isValid]);

  // on filtre les objectifs actifs pour les utiliser dans le tableau et les exports
  const activeGoals = GOALS.filter((g) => selectedGoals.includes(g.id));

  // fonction pour gerer la selection/deselection d'un objectif
  const handleGoalChange = (id: string) => {
    setSelectedGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  // exporte le tableau en format CSV (separateur point-virgule)
  // on crée un blob et on simule un clic sur un lien pour telecharger
  const handleExportCSV = () => {
    if (!tableData.length) return;
    const headers = ['Poids (kg)', ...activeGoals.map((g) => g.label)];
    const csvContent = [
      headers.join(';'),
      ...tableData.map((row) =>
        [row.weight, ...row.needs.map((n) => `${n.minProt} - ${n.maxProt} g`)].join(';')
      ),
    ].join('\n');

    // on crée le fichier et on le telecharge automatiquement
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'besoins_proteines.csv';
    link.click();
  };

  // exporte le tableau en format PDF avec jsPDF et le plugin autoTable
  const handleExportPDF = () => {
    if (!tableData.length) return;

    // on crée un nouveau document PDF
    const doc = new jsPDF();

    // on ajoute le titre du document en haut
    doc.setFontSize(18);
    doc.setTextColor(63, 48, 40);
    doc.text('Besoins journaliers en proteines', 14, 22);

    // le sous-titre avec les parametres choisis par l'utilisateur
    doc.setFontSize(10);
    doc.setTextColor(125, 102, 80);
    doc.text(
      `Plage de poids : ${minWeight} - ${maxWeight} kg  |  Objectifs : ${activeGoals.map((g) => g.label).join(', ')}`,
      14,
      30
    );

    // on prepare les en-tetes et le corps du tableau
    const headers = ['Poids (kg)', ...activeGoals.map((g) => g.label)];
    const body = tableData.map((row) => [
      `${row.weight} kg`,
      ...row.needs.map((n) => `${n.minProt} - ${n.maxProt} g/jour`),
    ]);

    // on genere le tableau dans le PDF avec le plugin autoTable
    autoTable(doc, {
      startY: 38,
      head: [headers],
      body: body,
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 9,
        cellPadding: 5,
        textColor: [42, 31, 26],
      },
      // style pour l'en-tete du tableau (fond marron bois)
      headStyles: {
        fillColor: [184, 118, 62],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9,
      },
      // une ligne sur deux en couleur beige pour la lisibilité
      alternateRowStyles: {
        fillColor: [250, 246, 241],
      },
      // la premiere colone (poids) en gras
      columnStyles: {
        0: { fontStyle: 'bold', textColor: [143, 90, 45] },
      },
    });

    // on ajoute un petit footer en bas de page
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFontSize(8);
    doc.setTextColor(184, 164, 142);
    doc.text('Genere par Calculateur de Proteines', 14, pageHeight - 10);

    // sauvegarde et telechargement du PDF
    doc.save('besoins_proteines.pdf');
  };

  return (
    <div className="App">
      {/* en-tete de la page avec le titre et la description */}
      <header className="app-header">
        <h1>
          Calculateur de <span className="accent">Protéines</span>
        </h1>
        <p className="subtitle">
          Estimez vos besoins journaliers en protéines selon votre poids et vos objectifs
        </p>
        <div className="divider" />
      </header>

      {/* carte contenant tout les parametres (poids, lignes, objectifs) */}
      <div className="card">
        <div className="card-title">
          <span className="dot" />
          Paramètres
        </div>

        {/* les 3 champs de saisie pour le poids min, max et nombre de lignes */}
        <div className="controls">
          <div className="control-group">
            <label htmlFor="minWeight">Poids minimum (kg)</label>
            <input
              id="minWeight"
              type="number"
              value={minWeight}
              onChange={(e) => setMinWeight(Number(e.target.value))}
            />
          </div>
          <div className="control-group">
            <label htmlFor="maxWeight">Poids maximum (kg)</label>
            <input
              id="maxWeight"
              type="number"
              value={maxWeight}
              onChange={(e) => setMaxWeight(Number(e.target.value))}
            />
          </div>
          <div className="control-group">
            <label htmlFor="rows">Nombre de lignes</label>
            <input
              id="rows"
              type="number"
              value={rows}
              onChange={(e) => setRows(Number(e.target.value))}
            />
          </div>
        </div>

        {/* section des objectifs avec les checkboxes customisées */}
        <div className="goals-section">
          <p className="goals-label">Objectifs</p>
          <div className="checkbox-group">
            {/* on boucle sur tout les objectifs pour afficher les cartes */}
            {GOALS.map((goal) => (
              <div key={goal.id} className="checkbox-item">
                <input
                  type="checkbox"
                  id={goal.id}
                  checked={selectedGoals.includes(goal.id)}
                  onChange={() => handleGoalChange(goal.id)}
                />
                <label htmlFor={goal.id} className="goal-card">
                  <span className="goal-check">
                    {selectedGoals.includes(goal.id) && '✓'}
                  </span>
                  <span className="goal-info">
                    <span className="goal-name">{goal.label}</span>
                    <span className="goal-range">
                      {goal.min} – {goal.max} g/kg/jour
                    </span>
                  </span>
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* message d'erreur si les valeurs sont pas valides */}
        {!isValid && (
          <p className="error-msg">
            ⚠ Veuillez vérifier que les poids sont positifs et que le minimum est inférieur au
            maximum.
          </p>
        )}
      </div>

      {/* affichage conditionel du tableau des resultats */}
      {isValid && tableData.length > 0 && activeGoals.length > 0 && (
        <div className="table-section">
          <div className="table-header">
            <h2 className="table-title">Résultats</h2>
            {/* petit badge qui affiche le nombre de lignes et d'objectifs */}
            <span className="table-badge">
              {rows} lignes · {activeGoals.length} objectif{activeGoals.length > 1 ? 's' : ''}
            </span>
          </div>

          {/* le tableau generé dynamiquement */}
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Poids</th>
                  {/* colonnes dynamiques selon les objectifs selectionnés */}
                  {activeGoals.map((goal) => (
                    <th key={goal.id}>{goal.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* chaque ligne correspond a un poids calculé */}
                {tableData.map((row) => (
                  <tr key={row.weight}>
                    <td className="weight-cell">{row.weight} kg</td>
                    {/* on affiche les besoin en proteines pour chaque objectif */}
                    {row.needs.map((need) => (
                      <td key={need.goalId} className="protein-cell">
                        <span className="value">
                          {need.minProt} – {need.maxProt}
                        </span>
                        <span className="unit"> g/jour</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* barres de resumé avec les stats principales */}
          <div className="summary-bar">
            <div className="summary-card">
              <div className="summary-value">{activeGoals.length}</div>
              <div className="summary-label">Objectifs</div>
            </div>
            <div className="summary-card">
              <div className="summary-value">{rows}</div>
              <div className="summary-label">Lignes</div>
            </div>
            <div className="summary-card">
              <div className="summary-value">
                {minWeight}–{maxWeight}
              </div>
              <div className="summary-label">Plage de poids (kg)</div>
            </div>
          </div>

          {/* boutons pour exporter les données en PDF ou CSV */}
          <div className="actions">
            <button className="btn btn-primary" onClick={handleExportPDF}>
              📄 Exporter en PDF
            </button>
            <button className="btn btn-outline" onClick={handleExportCSV}>
              📊 Exporter en CSV
            </button>
          </div>
        </div>
      )}

      {/* pied de page */}
      <footer className="app-footer">
        Calculateur de Protéines — Projet React
      </footer>
    </div>
  );
}

export default App;
