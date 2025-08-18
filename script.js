/************ Helpers ************/
function getTableData(tableId) {
  const rows = document.querySelectorAll(`#${tableId} tr`);
  const data = [];
  rows.forEach(row => {
    const tds = row.querySelectorAll('td');
    if (tds.length > 0) {
      const rowData = [];
      tds.forEach(td => {
        const input = td.querySelector('input, textarea, select');
        rowData.push(input ? input.value : td.textContent.trim());
      });
      // Ignore lignes vides
      if (rowData.some(v => String(v).trim() !== '')) data.push(rowData);
    }
  });
  return data;
}

function getFormData() {
  return {
    infosGenerales: {
      date: document.getElementById('date').value,
      lieu: document.getElementById('lieu').value,
      numFRJ: document.getElementById('numFRJ').value,
    },
    responsables: {
      chargeProjet: document.getElementById('chargeProjet').value,
      contact: document.getElementById('contact').value,
      planDoc: document.getElementById('planDoc').value,
    },
    moyensHumains: {
      chefChantier: document.getElementById('chefChantier').value,
      technicien: document.getElementById('technicien').value,
      manoeuvre: document.getElementById('manoeuvre').value
    },
    personnel: getTableData('personnelTable'),
    avancement: getTableData('workProgressTable'),
    materialsPlanned: getTableData('materialsPlannedTable'),
    deliveries: getTableData('deliveriesTable'),
    stock: getTableData('stockTable'),
    forecasts: Array.from(document.querySelectorAll('#forecastsList input')).map(i => i.value).filter(v => v.trim() !== ''),
    incidents: document.getElementById('incidents').value,
    observations: document.getElementById('observations').value,
    difficulties: document.getElementById('difficulties').value,
    otherInfo: document.getElementById('otherInfo').value,
    signatures: {
      entreprise: {
        nom: document.getElementById('signature_entreprise').value,
        qualite: document.getElementById('qualite_entreprise').value,
        date: document.getElementById('signature_date_entreprise').value,
        visa: document.getElementById('visa_entreprise').value
      },
      assistance: {
        nom: document.getElementById('signature_assistance').value,
        qualite: document.getElementById('qualite_assistance').value,
        date: document.getElementById('signature_date_assistance').value,
        visa: document.getElementById('visa_assistance').value
      },
      controle: {
        nom: document.getElementById('signature_controle').value,
        qualite: document.getElementById('qualite_controle').value,
        date: document.getElementById('date_controle').value,
        visa: document.getElementById('visa_controle').value
      }
    }
  };
}

// Charge une image en DataURL (base64) pour jsPDF
async function toDataURL(url) {
  try {
    const res = await fetch(url, { mode: 'cors' });
    const blob = await res.blob();
    return await new Promise(resolve => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    console.warn("Logo non chargé (CORS).", e);
    return null; // on continue sans logo
  }
}

// Titre de section (centré, bleu, majuscule)
function addSectionTitle(doc, title, yPos) {
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(0, 102, 204);
  doc.text(title.toUpperCase(), doc.internal.pageSize.getWidth() / 2, yPos, { align: 'center' });
  return yPos + 18;
}

// Ajout d’un tableau (avec en-têtes bleus + alternance)
function addTable(doc, title, headers, rows, yRef) {
  yRef = addSectionTitle(doc, title, yRef);
  doc.autoTable({
    startY: yRef,
    head: [headers],
    body: rows,
    theme: 'grid',
    margin: { left: 40, right: 40 },
    styles: { fontSize: 10, cellPadding: 4 },
    headStyles: { fillColor: [0, 102, 204], textColor: 255, halign: 'center' },
    columnStyles: {}, // au besoin
    alternateRowStyles: { fillColor: [245, 249, 255] },
  });
  return doc.lastAutoTable.finalY + 16;
}

/************ IMPORTANT : supprime tout code Apps Script ************/
// ➜ Enlève le bloc qui contient google.script.run...

/************ Génération PDF ************/
/************ Génération PDF ************/
document.getElementById('saveBtn').addEventListener('click', async function () {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const data = getFormData();
  let y = 40;

  // === Logo centré ===
  const logo = "B2EI_logo_rapport.png";
  const logoDataUrl = await toDataURL(logo);
  if (logoDataUrl) {
    try { 
      doc.addImage(logoDataUrl, 'PNG', 250, y, 100, 50); // centré en haut
    } catch (e) { console.warn("addImage a échoué:", e); }
  }
  y += 70;

  // === Bandeau titre bleu ===
  doc.setFillColor(0, 102, 204);
  doc.rect(40, y, 515, 30, "F"); 
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.text("RAPPORT DE CHANTIER JOURNALIER - B2EI", 300, y + 20, { align: "center" });
  y += 60;

  // === Informations générales ===
  y = addSectionTitle(doc, "INFORMATIONS GÉNÉRALES", y, false);
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text(`Date: ${data.infosGenerales.date || '-'}`, 40, y); y += 14;
  doc.text(`Lieu: ${data.infosGenerales.lieu || '-'}`, 40, y); y += 14;
  doc.text(`N°FRJ: ${data.infosGenerales.numFRJ || '-'}`, 40, y); y += 20;

  // === Responsables ===
  y = addSectionTitle(doc, "RESPONSABLES", y, false);
  doc.setFontSize(12); doc.setTextColor(0, 0, 0);
  doc.text(`Chargé de Projet: ${data.responsables.chargeProjet || '-'}`, 40, y); y += 14;
  doc.text(`Contact: ${data.responsables.contact || '-'}`, 40, y); y += 14;
  doc.text(`Plan/Doc n°: ${data.responsables.planDoc || '-'}`, 40, y); y += 20;

  // === Moyens humains ===
  y = addSectionTitle(doc, "MOYENS HUMAINS", y, false);
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0); // noir
  doc.text(`Chef chantier: ${data.moyensHumains.chefChantier || '0'}`, 40, y); y += 14;
  doc.text(`Technicien: ${data.moyensHumains.technicien || '0'}`, 40, y); y += 14;
  doc.text(`Manœuvre: ${data.moyensHumains.manoeuvre || '0'}`, 40, y); y += 20;

  // === Tableaux stylisés ===
  if (data.personnel.length) y = addTable(doc, "PERSONNELS", ["Prénoms & Nom", "Qualité", "Contact"], data.personnel, y);
  if (data.avancement.length) y = addTable(doc, "AVANCEMENT DES TRAVAUX",
    ["Désignation", "Total", "Cumul Ant.", "Jour", "Cumul Actuel", "Reste", "Réalisé (%)"], data.avancement, y);
  if (data.materialsPlanned.length) y = addTable(doc, "MATÉRIAUX PRÉVUS", ["Désignation", "Unité", "Qté"], data.materialsPlanned, y);
  if (data.deliveries.length) y = addTable(doc, "LIVRAISONS DU JOUR", ["Désignation", "Unité", "Qté"], data.deliveries, y);
  if (data.stock.length) y = addTable(doc, "RESTE EN STOCK", ["Désignation", "Unité", "Qté"], data.stock, y);

  if (data.forecasts.length) {
    const rows = data.forecasts.map((f, i) => [i + 1, f]);
    y = addTable(doc, "PRÉVISIONS DES TRAVAUX", ["N°", "Prévision"], rows, y);
  }

  // === Signatures ===
  const sigRows = [
    ["Entreprise", data.signatures.entreprise.nom || '-', data.signatures.entreprise.qualite || '-', data.signatures.entreprise.date || '-', data.signatures.entreprise.visa || '-'],
    ["Assistance Technique", data.signatures.assistance.nom || '-', data.signatures.assistance.qualite || '-', data.signatures.assistance.date || '-', data.signatures.assistance.visa || '-'],
    ["Contrôle", data.signatures.controle.nom || '-', data.signatures.controle.qualite || '-', data.signatures.controle.date || '-', data.signatures.controle.visa || '-']
  ];
  y = addTable(doc, "SIGNATURES", ["Rôle", "Nom", "Qualité", "Date", "Visa"], sigRows, y);

  // === Métadonnées ===
  doc.setProperties({
    title: "Rapport Chantier",
    subject: "Rapport journalier de chantier B2EI",
    creator: "B2EI - Généré par jsPDF"
  });

  // === Pied de page avec pagination ===
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.text(`B2EI - Rapport de Chantier | Page ${i} / ${pageCount}`, 300, 820, { align: "center" });
  }

  // === Téléchargement ===
  const fileName = `Rapport_Chantier_${data.infosGenerales.date || ''}.pdf`;
  doc.save(fileName);

  if (confirm("✅ PDF téléchargé avec succès !\nVoulez-vous entrer une nouvelle donnée ?")) {
    location.reload();
  }
});


/************ Helpers ************/
function addSectionTitle(doc, title, y, withLine = false) {
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(0, 102, 204);
  doc.text(title, 40, y);

  // Ligne optionnelle (désactivée pour RESPONSABLES & MOYENS HUMAINS)
  if (withLine) {
    doc.setDrawColor(200, 200, 200);
    doc.line(40, y + 3, 555, y + 3);
  }

  return y + 20;
}

function addTable(doc, title, headers, rows, y) {
  doc.setFontSize(13);
  doc.setTextColor(0, 102, 204);
  doc.text(title, 40, y);

  doc.autoTable({
    startY: y + 10,
    head: [headers],
    body: rows,
    theme: "grid",
    styles: { fontSize: 10, halign: "center", valign: "middle", cellPadding: 4 },
    headStyles: { fillColor: [0, 102, 204], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [245, 245, 245] },
    margin: { left: 40, right: 40 }
  });

  return doc.lastAutoTable.finalY + 25;
}

// Convert logo en Base64
function toDataURL(url) {
  return fetch(url)
    .then(res => res.blob())
    .then(blob => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    }))
    .catch(() => null);
}
