import { useState, useMemo } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import './App.css';

// type pour definir un objectif sportif
type Goal = {
  id: string;
  label: string;
  min: number;
  max: number;
};

// les differents objectifs avec les valeurs en g/kg/jour
const GOALS: Goal[] = [
  { id: 'sedentaire', label: 'Sédentaire', min: 0.8, max: 1.0 },
  { id: 'endurance', label: 'Endurance', min: 1.2, max: 1.6 },
  { id: 'maintien', label: 'Conservation musculaire', min: 1.6, max: 1.8 },
  { id: 'masse', label: 'Prise de masse', min: 1.8, max: 2.2 },
];

function App() {
  // etats pour stoquer les parametres utilisateur
  const [minWeight, setMinWeight] = useState<number>(50);
  const [maxWeight, setMaxWeight] = useState<number>(100);
  const [rows, setRows] = useState<number>(6);
  const [selectedGoals, setSelectedGoals] = useState<string[]>(['sedentaire']);

  // verif que les valeurs sont coherantes
  const isValid = useMemo(() => {
    return minWeight > 0 && maxWeight > 0 && rows > 1 && maxWeight > minWeight;
  }, [minWeight, maxWeight, rows]);

  // calcul des données du tableau en fontion des parametres
  const tableData = useMemo(() => {
    if (!isValid) return [];
    const data = [];
    const step = (maxWeight - minWeight) / (rows - 1);
    for (let i = 0; i < rows; i++) {
      const weight = Math.round(minWeight + i * step);
      data.push({
        weight,
        // on recupere les besoins pour chaque objectif coché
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

  // filtre les objectifs actifs
  const activeGoals = GOALS.filter((g) => selectedGoals.includes(g.id));

  // gere quand on coche/decoche un objectif
  const handleGoalChange = (id: string) => {
    setSelectedGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  // export CSV avec separateur point-virgule
  const handleExportCSV = () => {
    if (!tableData.length) return;
    const headers = ['Poids (kg)', ...activeGoals.map((g) => g.label)];
    const csvContent = [
      headers.join(';'),
      ...tableData.map((row) =>
        [row.weight, ...row.needs.map((n) => `${n.minProt} - ${n.maxProt} g`)].join(';')
      ),
    ].join('\n');

    // on crée un blob pour simuler le telechargement
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'besoins_proteines.csv';
    link.click();
  };

  // export en PDF avec jsPDF
  const handleExportPDF = () => {
    if (!tableData.length) return;

    const doc = new jsPDF();

    // titre du document
    doc.setFontSize(18);
    doc.setTextColor(63, 48, 40);
    doc.text('Besoins journaliers en proteines', 14, 22);

    // sous-titre avec les params
    doc.setFontSize(10);
    doc.setTextColor(125, 102, 80);
    doc.text(
      `Plage de poids : ${minWeight} - ${maxWeight} kg  |  Objectifs : ${activeGoals.map((g) => g.label).join(', ')}`,
      14,
      30
    );

    const headers = ['Poids (kg)', ...activeGoals.map((g) => g.label)];
    const body = tableData.map((row) => [
      `${row.weight} kg`,
      ...row.needs.map((n) => `${n.minProt} - ${n.maxProt} g/jour`),
    ]);

    // generation du tableau dans le pdf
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
      headStyles: {
        fillColor: [184, 118, 62],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9,
      },
      // alternance de couleur pour la lisibilité
      alternateRowStyles: {
        fillColor: [250, 246, 241],
      },
      columnStyles: {
        0: { fontStyle: 'bold', textColor: [143, 90, 45] },
      },
    });

    // petit footer en bas
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFontSize(8);
    doc.setTextColor(184, 164, 142);
    doc.text('Genere par Calculateur de Proteines', 14, pageHeight - 10);

    doc.save('besoins_proteines.pdf');
  };

  return (
    <div className="App">
      {/* header de la page */}
      <header className="app-header">
        <h1>
          Calculateur de <span className="accent">Protéines</span>
        </h1>
        <p className="subtitle">
          Estimez vos besoins journaliers en protéines selon votre poids et vos objectifs
        </p>
        <div className="divider" />
      </header>

      {/* carte des parametres */}
      <div className="card">
        <div className="card-title">
          <span className="dot" />
          Paramètres
        </div>

        {/* inputs pour poids min/max et nb de lignes */}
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

        {/* checkboxes pour les objectifs */}
        <div className="goals-section">
          <p className="goals-label">Objectifs</p>
          <div className="checkbox-group">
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

        {/* erreur si les valeurs sont pas bonnes */}
        {!isValid && (
          <p className="error-msg">
            ⚠ Veuillez vérifier que les poids sont positifs et que le minimum est inférieur au
            maximum.
          </p>
        )}
      </div>

      {/* tableau des resultats */}
      {isValid && tableData.length > 0 && activeGoals.length > 0 && (
        <div className="table-section">
          <div className="table-header">
            <h2 className="table-title">Résultats</h2>
            <span className="table-badge">
              {rows} lignes · {activeGoals.length} objectif{activeGoals.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Poids</th>
                  {activeGoals.map((goal) => (
                    <th key={goal.id}>{goal.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableData.map((row) => (
                  <tr key={row.weight}>
                    <td className="weight-cell">{row.weight} kg</td>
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

          {/* resume en bas du tableau */}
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

          {/* boutons d'export */}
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

      <footer className="app-footer">
        Calculateur de Protéines — Projet React
      </footer>
    </div>
  );
}

export default App;
