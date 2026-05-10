const dropZone = document.getElementById('drop-zone');
const status = document.getElementById('status');

// Gestion du drag & drop visuel
dropZone.ondragover = () => { dropZone.classList.add('hover'); return false; };
dropZone.ondragleave = () => { dropZone.classList.remove('hover'); return false; };

dropZone.ondrop = (e) => {
  e.preventDefault();
  dropZone.classList.remove('hover');
  
  const file = e.dataTransfer.files[0];
  if (file && file.name.endsWith('.csv')) {
    const reader = new FileReader();
    reader.onload = (event) => {
      analyserEtEnvoyer(event.target.result);
    };
    reader.readAsText(file);
  } else {
    status.innerText = "Erreur : Veuillez déposer un fichier .csv";
  }
};

async function analyserEtEnvoyer(csvText) {
  const lignes = csvText.split('\n');
  const maListeDeChamps = [];
  
  lignes.forEach((ligne, index) => {
    if (index === 0 || !ligne.trim()) return; // Saute l'en-tête ou les lignes vides
    const colonnes = ligne.split(','); // Change en ';' si nécessaire
    if (colonnes.length >= 2) {
      maListeDeChamps.push({ id: colonnes[0].trim(), val: colonnes[1].trim() });
    }
  });

  // Envoyer au script de la page
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: autoRemplissage,
    args: [maListeDeChamps]
  });

  status.innerText = `✅ ${maListeDeChamps.length} champs envoyés !`;
}

function autoRemplissage(liste) {
  liste.forEach(champ => {
    const el = document.getElementById(champ.id);
    if (!el) return;

    // --- CAS PARTICULIER : LE SEXE ---
    if (champ.id === 'form_declaration:champ_sexe') {
      const index = (champ.val.toUpperCase() === "M" || champ.val === "H" || champ.val === "0") ? "0" : "1";
      const radio = document.getElementById(`form_declaration:champ_sexe:${index}`);
      if (radio) radio.click();
      return;
    }

    el.value = champ.val;
    
    // 2. Si c'est un sélecteur custom, on doit mettre à jour l'affichage visuel
    if (el.classList.contains('select-custom__select') || el.closest('.select-custom')) {
        
        // On récupère le texte de l'option choisie (ex: "92 - Hauts-de-Seine")
        const texteSelectionne = el.options[el.selectedIndex]?.text;

        // On cherche l'élément de façade qui affiche le texte
        // Généralement, c'est un frère (sibling) ou un enfant du parent
        const container = el.closest('.select-custom');
        const labelVisuel = container.querySelector('.select-custom__label') || 
                            container.querySelector('.select-custom__value') ||
                            container.querySelector('span'); // On tente le span par défaut

        if (labelVisuel && texteSelectionne) {
        labelVisuel.innerText = texteSelectionne;
        // On ajoute souvent une classe pour dire que le champ est "rempli"
        container.classList.add('is-filled'); 
        }
    }

    // 3. Déclenchement des événements standards
    ['input', 'change', 'blur'].forEach(type => {
        el.dispatchEvent(new Event(type, { bubbles: true }));
    });
  });
}