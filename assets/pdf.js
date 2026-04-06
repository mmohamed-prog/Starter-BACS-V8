import { APP_CONFIG } from './app-config.js';

const COLORS = {
  page: [245, 242, 238],
  bg: [246, 243, 239],
  ink: [36, 41, 38],
  muted: [92, 105, 101],
  line: [219, 229, 223],
  brand: [24, 180, 91],
  brandSoft: [232, 246, 238],
  brandSoft2: [240, 250, 244],
  dark: [16, 37, 27],
  dark2: [23, 56, 42],
  blue: [44, 123, 152],
  warnSoft: [255, 246, 232],
  warnInk: [138, 99, 0],
  card: [255, 255, 255],
  shadow: [236, 242, 238]
};

function safe(value) {
  return String(value ?? '').trim();
}

function formatInt(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '-';
  const s = String(Math.round(Math.abs(n)));
  const grouped = s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${n < 0 ? '-' : ''}${grouped}`;
}

function formatDec(value, digits = 1) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '-';
  return n.toFixed(digits).replace('.', ',');
}

function euro(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '-';
  return `${formatInt(n)} €`;
}

function kwh(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '-';
  return `${formatInt(n)} kWh`;
}

function sqm(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '-';
  return `${formatInt(n)} m²`;
}

function co2Tons(valueKg) {
  const n = Number(valueKg);
  if (!Number.isFinite(n)) return '-';
  return `${formatInt(n / 1000)} tCO2/an`;
}

function roi(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 'n/d';
  return `${formatDec(n)} ans`;
}

function reliabilityLabel(score) {
  const s = Number(score || 0);
  if (s >= 80) return 'Fiabilité élevée';
  if (s >= 60) return 'Fiabilité intermédiaire';
  return 'Fiabilité limitée';
}

function priorityLabel(score) {
  const s = Number(score || 0);
  if (s >= 75) return 'Priorité élevée';
  if (s >= 55) return 'Priorité intermédiaire';
  return 'Priorité à confirmer';
}

function displayUsage(value) {
  const v = safe(value).toLowerCase();
  const map = {
    sante: 'santé',
    hotel: 'hôtellerie',
    bureaux: 'bureaux',
    enseignement: 'enseignement',
    commerce: 'commerce',
    mixte: 'mixte',
    autre: 'autre'
  };
  return map[v] || safe(value) || '-';
}

function displaySegment(value) {
  const v = safe(value).toLowerCase();
  const map = {
    tertiaire: 'tertiaire',
    public: 'public',
    industrie: 'industrie'
  };
  return map[v] || safe(value) || '-';
}

function displayGtb(value) {
  const v = safe(value).toLowerCase();
  const map = {
    non: 'non',
    partielle: 'partielle',
    complete: 'complète',
    completee: 'complète',
    oui: 'oui'
  };
  return map[v] || safe(value) || '-';
}

function displayStage(value) {
  const v = safe(value).toLowerCase();
  const map = {
    'socle a structurer': 'socle à structurer',
    'socle partiellement couvert': 'socle partiellement couvert',
    'socle deja avance': 'socle déjà avancé',
    'socle déjà avancé': 'socle déjà avancé'
  };
  return map[v] || safe(value) || '-';
}

function setFont(doc, style = 'normal', size = 10, color = COLORS.ink) {
  doc.setFont('helvetica', style);
  doc.setFontSize(size);
  doc.setTextColor(...color);
}

function split(doc, text, width) {
  return doc.splitTextToSize(String(text ?? ''), width);
}

function textBlock(doc, text, x, y, width, options = {}) {
  const {
    style = 'normal',
    size = 10,
    color = COLORS.ink,
    lineHeight = size * 0.42,
    align = 'left'
  } = options;
  const lines = Array.isArray(text) ? text : split(doc, text, width);
  setFont(doc, style, size, color);
  doc.text(lines, x, y, { align });
  return lines.length * lineHeight;
}

function textHeight(doc, text, width, size = 10, lineHeight = size * 0.42) {
  const lines = Array.isArray(text) ? text : split(doc, text, width);
  return lines.length * lineHeight;
}

function drawRoundedBox(doc, x, y, w, h, options = {}) {
  const {
    fill = COLORS.card,
    stroke = COLORS.line,
    radius = 6,
    lineWidth = 0.4,
    mode = 'FD'
  } = options;
  if (fill) doc.setFillColor(...fill);
  if (stroke) doc.setDrawColor(...stroke);
  doc.setLineWidth(lineWidth);
  doc.roundedRect(x, y, w, h, radius, radius, mode);
}

function drawTopRule(doc, x, y, w, color = COLORS.brand, lineWidth = 1.2) {
  doc.setDrawColor(...color);
  doc.setLineWidth(lineWidth);
  doc.line(x, y, x + w, y);
}

function pageHeader(doc, title, subtitle = '') {
  setFont(doc, 'bold', 18, COLORS.ink);
  doc.text(title, 18, 18);
  if (subtitle) {
    setFont(doc, 'normal', 10.5, COLORS.muted);
    doc.text(subtitle, 18, 24.3);
  }
  drawTopRule(doc, 18, 28, 174, COLORS.line, 0.8);
}

function pageFooter(doc) {
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i += 1) {
    doc.setPage(i);
    doc.setDrawColor(...COLORS.line);
    doc.setLineWidth(0.3);
    doc.line(18, 287, 192, 287);
    setFont(doc, 'normal', 8.8, COLORS.muted);
    doc.text("EcoVertaConsul't - Note de cadrage Décret BACS", 18, 292);
    doc.text(`Page ${i}/${total}`, 192, 292, { align: 'right' });
  }
}

function metricCard(doc, x, y, w, h, label, value, accent = COLORS.brand) {
  drawRoundedBox(doc, x, y, w, h, { fill: COLORS.card, stroke: COLORS.line, radius: 6 });
  drawTopRule(doc, x + 4, y + 5, w - 8, accent, 1.1);
  setFont(doc, 'bold', 8.7, COLORS.muted);
  doc.text(label.toUpperCase(), x + 5, y + 12);
  setFont(doc, 'bold', 14, COLORS.ink);
  const lines = split(doc, value, w - 10);
  doc.text(lines, x + 5, y + 21);
}

function labelPill(doc, x, y, label, options = {}) {
  const fill = options.fill || COLORS.brandSoft;
  const text = options.text || COLORS.dark;
  setFont(doc, 'bold', 8.8, text);
  const width = doc.getTextWidth(label) + 10;
  doc.setFillColor(...fill);
  doc.roundedRect(x, y - 4, width, 8, 4, 4, 'F');
  doc.text(label, x + 5, y + 1.4);
  return width;
}

function bulletList(doc, items, x, y, width, options = {}) {
  const size = options.size || 9.2;
  const color = options.color || COLORS.muted;
  const lineHeight = options.lineHeight || 4.8;
  setFont(doc, 'normal', size, color);
  let cursor = y;
  items.forEach(item => {
    const lines = split(doc, `• ${item}`, width);
    doc.text(lines, x, cursor);
    cursor += lines.length * lineHeight + 0.6;
  });
  return cursor;
}

function infoBox(doc, x, y, w, title, lines, options = {}) {
  const titleColor = options.titleColor || COLORS.ink;
  const textColor = options.textColor || COLORS.muted;
  const bodyHeight = lines.reduce((sum, line) => sum + textHeight(doc, line, w - 10, 9.2, 4.7), 0);
  const h = options.height || Math.max(30, 15 + bodyHeight + 6);
  drawRoundedBox(doc, x, y, w, h, { fill: options.fill || COLORS.card, stroke: options.stroke || COLORS.line, radius: 6 });
  setFont(doc, 'bold', 10.4, titleColor);
  doc.text(title, x + 5, y + 8.4);
  setFont(doc, 'normal', 9.2, textColor);
  let cursor = y + 15;
  lines.forEach(line => {
    const splitLine = split(doc, line, w - 10);
    doc.text(splitLine, x + 5, cursor);
    cursor += splitLine.length * 4.7 + 0.6;
  });
  return h;
}

function actionCardHeight(doc, action, width) {
  const titleLines = split(doc, safe(action.label || 'Action BACS'), width - 10);
  const rationaleLines = split(doc, action.rationale || 'Levier prioritaire au regard du pré-diagnostic.', width - 10);
  const titleH = titleLines.length * 4.8;
  const rationaleH = rationaleLines.length * 4.2;
  return Math.max(48, 24 + titleH + rationaleH + 12);
}

function actionCard(doc, x, y, w, action, h) {
  drawRoundedBox(doc, x, y, w, h, { fill: COLORS.card, stroke: COLORS.line, radius: 6 });
  labelPill(doc, x + 5, y + 9, action.priority === 'quick-win' ? 'Quick win' : 'Action structurante', {
    fill: action.priority === 'quick-win' ? COLORS.brandSoft : [237, 244, 248],
    text: action.priority === 'quick-win' ? COLORS.dark : COLORS.blue
  });

  setFont(doc, 'bold', 10.4, COLORS.ink);
  const titleLines = split(doc, safe(action.label || 'Action BACS'), w - 10);
  doc.text(titleLines, x + 5, y + 16);
  const titleBottom = y + 16 + titleLines.length * 4.8;

  setFont(doc, 'normal', 8.8, COLORS.muted);
  const rationaleLines = split(doc, action.rationale || 'Levier prioritaire au regard du pré-diagnostic.', w - 10);
  doc.text(rationaleLines, x + 5, titleBottom + 1.5);
  const rationaleBottom = titleBottom + 1.5 + rationaleLines.length * 4.2;

  const statsY = Math.max(y + h - 11, rationaleBottom + 5);
  setFont(doc, 'bold', 8.8, COLORS.ink);
  doc.text(`CAPEX ${euro(action.capexNet || 0)}`, x + 5, statsY);
  doc.text(`Gain ${euro(action.savingsEur || 0)}/an`, x + (w / 2), statsY);
  setFont(doc, 'normal', 8.6, COLORS.muted);
  doc.text(`ROI ${roi(action.payback)}`, x + 5, statsY + 4.8);
  doc.text(`Score ${formatInt(action.score || 0)}/100`, x + (w / 2), statsY + 4.8);
}

function siteNarrative(site) {
  const lines = [];
  if ((site.roi ?? Infinity) <= 4) lines.push('La trajectoire paraît favorable à un cadrage rapide, avec des premiers leviers activables à court terme.');
  else if ((site.roi ?? Infinity) <= 7) lines.push('La trajectoire semble économiquement défendable, sous réserve de confirmer les hypothèses techniques.');
  else lines.push('La trajectoire paraît plus structurante ; le phasage et les contraintes d’exploitation devront être clarifiés.');
  if (site.reliabilityScore >= 80) lines.push('Les données saisies permettent une première lecture relativement robuste.');
  else if (site.reliabilityScore >= 60) lines.push('La lecture est exploitable, mais plusieurs hypothèses restent à confirmer.');
  else lines.push('Le niveau de fiabilité reste limité et appelle une validation complémentaire.');
  return lines;
}

function coverLeftPanel(doc, portfolioName) {
  drawRoundedBox(doc, 14, 14, 88, 269, { fill: COLORS.card, stroke: [226, 233, 229], radius: 10, lineWidth: 0.5 });
  doc.setFillColor(...COLORS.brandSoft2);
  doc.roundedRect(20, 20, 58, 10, 5, 5, 'F');
  setFont(doc, 'bold', 10, COLORS.dark);
  doc.text("EcoVertaConsul't · Décret BACS", 24, 26.5);

  setFont(doc, 'bold', 30, COLORS.blue);
  doc.text('Pré-diagnostic', 20, 50);
  setFont(doc, 'bold', 31, COLORS.brand);
  doc.text('Décret BACS', 20, 64);

  const subtitle = split(doc, 'Première lecture de situation, de priorités d’intervention et d’effort de mise en conformité.', 72);
  textBlock(doc, subtitle, 20, 80, 72, { style: 'bold', size: 14.5, color: COLORS.ink, lineHeight: 6.1 });
  const intro = split(doc, 'Évaluez votre portefeuille ou votre site au regard du Décret BACS, identifiez les priorités d’intervention et préparez une note de cadrage partageable.', 72);
  textBlock(doc, intro, 20, 104, 72, { size: 10.8, color: COLORS.muted, lineHeight: 5.2 });

  drawRoundedBox(doc, 20, 128, 76, 30, { fill: [249, 252, 250], stroke: COLORS.line, radius: 6 });
  setFont(doc, 'bold', 8.8, COLORS.muted);
  doc.text('Portefeuille', 25, 137.5);
  doc.text('Date', 62, 137.5);
  setFont(doc, 'bold', 11.4, COLORS.ink);
  doc.text(split(doc, portfolioName, 30), 25, 145.5);
  doc.text(new Date().toLocaleDateString('fr-FR'), 62, 145.5);

  drawRoundedBox(doc, 20, 166, 76, 49, { fill: COLORS.card, stroke: COLORS.line, radius: 6 });
  setFont(doc, 'bold', 10.3, COLORS.ink);
  doc.text('Ce que contient cette note', 25, 175);
  bulletList(doc, [
    'Priorités d’intervention et ordre de grandeur économique',
    'Lecture portefeuille et points de vigilance',
    'Prochaine étape recommandée'
  ], 25, 183, 66, { size: 9.1, color: COLORS.muted, lineHeight: 4.8 });

  drawRoundedBox(doc, 20, 227, 76, 36, { fill: COLORS.brandSoft2, stroke: [207, 233, 215], radius: 6 });
  setFont(doc, 'bold', 9.8, COLORS.dark);
  doc.text('Document d’aide à la décision', 25, 238);
  setFont(doc, 'normal', 9.2, COLORS.muted);
  doc.text(split(doc, 'Ne vaut pas validation réglementaire et ne remplace ni une visite, ni une vérification détaillée.', 66), 25, 246);

  setFont(doc, 'bold', 10.1, COLORS.brand);
  doc.textWithLink(APP_CONFIG.calendlyLabel || 'Planifier un échange de cadrage', 20, 276, { url: APP_CONFIG.calendlyUrl });
}

function coverRightPanel(doc) {
  doc.setFillColor(...COLORS.dark);
  doc.roundedRect(108, 18, 88, 190, 13, 13, 'F');
  doc.setFillColor(28, 190, 106);
  doc.roundedRect(162, 28, 28, 9.4, 4.7, 4.7, 'F');
  setFont(doc, 'bold', 8.8, [255,255,255]);
  doc.text('DÉCRET BACS', 166.5, 34.2);

  doc.setFillColor(255,255,255);
  doc.circle(127, 44, 4.2, 'F');
  doc.setFillColor(255,255,255, 0);
  doc.setFillColor(255,255,255);
  doc.circle(138, 50, 2.8, 'F');

  const titleLines = split(doc, 'Cadrez, priorisez, arbitrez', 60);
  textBlock(doc, titleLines, 118, 66, 60, { style: 'bold', size: 22, color: [255,255,255], lineHeight: 8.8 });
  const subLines = split(doc, 'Transformez une première lecture en note de cadrage partageable, avec une hiérarchie claire des priorités d’intervention.', 58);
  textBlock(doc, subLines, 118, 94, 58, { size: 10.8, color: [232, 241, 236], lineHeight: 5.5 });

  drawTopRule(doc, 118, 126, 24, [42, 219, 125], 1.2);

  drawRoundedBox(doc, 118, 142, 64, 33, { fill: [69, 90, 80], stroke: [82, 104, 94], radius: 7, lineWidth: 0.3 });
  doc.setDrawColor(94, 113, 103);
  doc.setLineWidth(0.4);
  doc.line(139.3, 142, 139.3, 175);
  doc.line(160.6, 142, 160.6, 175);
  const stats = [
    ['5', 'ÉTAPES'],
    ['PDF', 'DE CADRAGE'],
    ['Priorité', 'PORTEFEUILLE']
  ];
  [128.6, 149.9, 171.2].forEach((x, idx) => {
    setFont(doc, 'bold', idx === 2 ? 11.5 : 16, [53, 240, 130]);
    doc.text(stats[idx][0], x, 154, { align: 'center' });
    setFont(doc, 'normal', 8, [218, 227, 222]);
    doc.text(stats[idx][1], x, 163, { align: 'center' });
  });
}

export async function exportPortfolioPdf(data) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const portfolio = data.portfolio || {};
  const ranking = Array.isArray(portfolio.ranking) ? portfolio.ranking : [];
  const portfolioName = safe(data.portfolioName || 'Portefeuille');

  // Cover
  doc.setFillColor(...COLORS.page);
  doc.rect(0, 0, 210, 297, 'F');
  coverLeftPanel(doc, portfolioName);
  coverRightPanel(doc);

  // Executive summary
  doc.addPage();
  pageHeader(doc, '1. Synthèse exécutive', 'Première lecture du portefeuille au regard du Décret BACS');
  const summaryText = portfolio.siteCount
    ? `Le portefeuille ressort ${safe(portfolio.status || 'à structurer')}, avec une priorité moyenne de ${formatInt(Math.round(portfolio.avgLead || 0))}/100, une fiabilité de ${formatInt(Math.round(portfolio.avgReliability || 0))}/100 et un ROI estimatif de ${roi(portfolio.roi)}.`
    : 'Aucun site n’est encore intégré au portefeuille.';
  drawRoundedBox(doc, 18, 34, 174, 22, { fill: COLORS.brandSoft, stroke: [203, 231, 213], radius: 6 });
  textBlock(doc, split(doc, summaryText, 164), 23, 43, 164, { style: 'bold', size: 11.1, color: COLORS.dark, lineHeight: 5.1 });

  metricCard(doc, 18, 62, 54, 24, 'Sites analysés', formatInt(portfolio.siteCount || 0));
  metricCard(doc, 78, 62, 54, 24, 'Surface totale', sqm(portfolio.totalSurface || 0));
  metricCard(doc, 138, 62, 54, 24, 'Priorité moyenne', `${formatInt(Math.round(portfolio.avgLead || 0))}/100`, COLORS.blue);
  metricCard(doc, 18, 92, 54, 24, 'CAPEX net estimé', euro(portfolio.totalCapex || 0));
  metricCard(doc, 78, 92, 54, 24, 'Économies annuelles', `${euro(portfolio.totalSavings || 0)}/an`);
  metricCard(doc, 138, 92, 54, 24, 'ROI portefeuille', roi(portfolio.roi));

  drawRoundedBox(doc, 18, 124, 84, 46, { fill: COLORS.card, stroke: COLORS.line, radius: 6 });
  setFont(doc, 'bold', 10.8, COLORS.ink);
  doc.text('Lecture portefeuille', 23, 133);
  bulletList(doc, [
    portfolio.status === 'prioritaire'
      ? 'Le portefeuille appelle une priorisation rapide des premières actions de pilotage et de mise en conformité.'
      : portfolio.status === 'à traiter'
        ? 'Le portefeuille nécessite un cadrage des arbitrages BACS à court terme.'
        : 'Le portefeuille peut être structuré par phases, avec une attention portée au bon phasage BACS.',
    `Fiabilité moyenne : ${formatInt(Math.round(portfolio.avgReliability || 0))}/100.`,
    `CO2 évité estimé : ${co2Tons(portfolio.totalCo2 || 0)}.`
  ], 23, 141, 74, { size: 9.2, color: COLORS.muted, lineHeight: 4.8 });

  drawRoundedBox(doc, 108, 124, 84, 46, { fill: COLORS.card, stroke: COLORS.line, radius: 6 });
  setFont(doc, 'bold', 10.8, COLORS.ink);
  doc.text('Ce que cela signifie', 113, 133);
  bulletList(doc, [
    'Le classement croise le niveau d’équipement, l’effort estimé, la fiabilité et la priorité d’intervention.',
    'Les montants affichés constituent des ordres de grandeur de cadrage.',
    'Le pré-diagnostic n’établit pas à lui seul la conformité réglementaire de chaque site.'
  ], 113, 141, 74, { size: 9.2, color: COLORS.muted, lineHeight: 4.8 });

  doc.autoTable({
    startY: 178,
    head: [['Site', 'Usage', 'Surface', 'Priorité', 'Fiabilité', 'ROI']],
    body: ranking.map((site, idx) => [
      safe(site.name || `Site ${idx + 1}`),
      displayUsage(site.usage || '-'),
      sqm(site.surface || 0),
      `${formatInt(site.leadScore || 0)}/100`,
      `${formatInt(site.reliabilityScore || 0)}/100`,
      roi(site.roi)
    ]),
    styles: {
      fontSize: 9,
      cellPadding: { top: 3.5, right: 2.8, bottom: 3.5, left: 2.8 },
      textColor: COLORS.ink,
      valign: 'middle',
      lineColor: COLORS.line,
      lineWidth: 0.15
    },
    headStyles: { fillColor: COLORS.brand, textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 251, 249] },
    columnStyles: {
      0: { cellWidth: 48 },
      1: { cellWidth: 30 },
      2: { cellWidth: 28, halign: 'center' },
      3: { cellWidth: 24, halign: 'center' },
      4: { cellWidth: 24, halign: 'center' },
      5: { cellWidth: 24, halign: 'center' }
    },
    margin: { left: 18, right: 18 }
  });

  // Regulatory page
  doc.addPage();
  pageHeader(doc, '2. Cadre réglementaire et hypothèses', 'Ce document reste une aide à la priorisation et au cadrage.');
  infoBox(doc, 18, 34, 84, 'Ce que dit le Décret BACS', [
    'Le Décret BACS impose la mise en place de systèmes d’automatisation et de contrôle des bâtiments pour certaines installations tertiaires.',
    'Les seuils de puissance et les échéances réglementaires doivent être confirmés au cas par cas.'
  ], { height: 56, titleColor: COLORS.ink, textColor: COLORS.muted });
  infoBox(doc, 108, 34, 84, 'Ce que lit ce pré-diagnostic', [
    'Une première lecture du niveau d’équipement, du potentiel d’amélioration et des principaux ordres de grandeur économiques.',
    'Un niveau de fiabilité dépendant de la qualité des données saisies.'
  ], { height: 56, titleColor: COLORS.ink, textColor: COLORS.muted });
  infoBox(doc, 18, 98, 174, 'Ce que ce document ne remplace pas', [
    'Ni une visite de site, ni une vérification réglementaire détaillée, ni un chiffrage d’exécution.',
    'Les ROI et CAPEX restent des ordres de grandeur de cadrage destinés à prioriser et à arbitrer.'
  ], { height: 34, fill: [255, 255, 255], stroke: COLORS.line });
  drawRoundedBox(doc, 18, 140, 84, 58, { fill: COLORS.card, stroke: COLORS.line, radius: 6 });
  setFont(doc, 'bold', 10.8, COLORS.ink);
  doc.text('Hypothèses de lecture', 23, 149);
  bulletList(doc, [
    'Niveau d’équipement : lecture interne EcoVerta du niveau de pilotage déclaré.',
    'Fiabilité : robustesse de la lecture au regard des données et des ratios calculés.',
    'Actions prioritaires : leviers BACS classés selon ROI, impact et portée réglementaire.'
  ], 23, 157, 74, { size: 9.2, color: COLORS.muted, lineHeight: 4.8 });
  drawRoundedBox(doc, 108, 140, 84, 58, { fill: COLORS.brandSoft, stroke: [203, 231, 213], radius: 6 });
  setFont(doc, 'bold', 10.8, COLORS.dark);
  doc.text('Prochaine étape recommandée', 113, 149);
  textBlock(doc, split(doc, 'Organiser un échange de cadrage pour confirmer le périmètre, les hypothèses techniques et la trajectoire de mise en conformité la plus pertinente.', 74), 113, 157, 74, { size: 9.3, color: COLORS.muted, lineHeight: 4.9 });
  setFont(doc, 'bold', 9.8, COLORS.brand);
  doc.textWithLink(APP_CONFIG.calendlyLabel || 'Planifier un échange de cadrage', 113, 188, { url: APP_CONFIG.calendlyUrl });
  setFont(doc, 'normal', 8.8, COLORS.muted);
  doc.text(APP_CONFIG.calendlyHelper || '', 113, 194);

  // Site pages
  ranking.forEach((site, idx) => {
    doc.addPage();
    pageHeader(doc, `3.${idx + 1} Lecture par site`, safe(site.name || `Site ${idx + 1}`));
    labelPill(doc, 18, 36, priorityLabel(site.leadScore), { fill: site.leadScore >= 75 ? COLORS.brandSoft : [255, 245, 222], text: site.leadScore >= 75 ? COLORS.dark : COLORS.warnInk });
    labelPill(doc, 62, 36, reliabilityLabel(site.reliabilityScore), { fill: [237, 244, 248], text: COLORS.blue });

    metricCard(doc, 18, 44, 40, 22, 'Priorité', `${formatInt(site.leadScore || 0)}/100`, COLORS.brand);
    metricCard(doc, 62, 44, 40, 22, 'Fiabilité', `${formatInt(site.reliabilityScore || 0)}/100`, COLORS.blue);
    metricCard(doc, 106, 44, 40, 22, 'ROI', roi(site.roi), COLORS.brand);
    metricCard(doc, 150, 44, 42, 22, 'Économies / an', `${euro(site.savingsEur || 0)}/an`, COLORS.brand);

    const facts = [
      `Segment : ${displaySegment(site.segment)} · Usage : ${displayUsage(site.usage)} · Surface : ${sqm(site.surface || 0)}`,
      `Conso actuelle : ${kwh(site.act || 0)} · cible : ${kwh(site.target || 0)}`,
      `GTB / pilotage déclaré : ${displayGtb(site.gtb)} · maturité BACS : ${displayStage(site.bacsStage)}`,
      `Intensité : ${formatDec(site.actualIntensity)} kWh/m² · benchmark : ${formatDec(site.benchmarkIntensity)} kWh/m² · aide retenue : ${formatInt(site.aidesPct)}%`
    ];
    const factsHeight = 14 + facts.reduce((sum, line) => sum + textHeight(doc, line, 74, 9.2, 4.8) + 0.6, 0) + 6;
    const narrative = siteNarrative(site);
    const narrativeHeight = 14 + narrative.reduce((sum, line) => sum + textHeight(doc, `• ${line}`, 74, 9.2, 4.8) + 0.6, 0) + 6;
    const topBoxH = Math.max(48, factsHeight, narrativeHeight);

    drawRoundedBox(doc, 18, 74, 84, topBoxH, { fill: COLORS.card, stroke: COLORS.line, radius: 6 });
    setFont(doc, 'bold', 10.8, COLORS.ink);
    doc.text('Caractéristiques du site', 23, 83);
    setFont(doc, 'normal', 9.2, COLORS.muted);
    let fy = 91;
    facts.forEach(line => {
      const splitLine = split(doc, line, 74);
      doc.text(splitLine, 23, fy);
      fy += splitLine.length * 4.8 + 0.6;
    });

    drawRoundedBox(doc, 108, 74, 84, topBoxH, { fill: COLORS.card, stroke: COLORS.line, radius: 6 });
    setFont(doc, 'bold', 10.8, COLORS.ink);
    doc.text('Lecture de cadrage', 113, 83);
    bulletList(doc, narrative, 113, 91, 74, { size: 9.2, color: COLORS.muted, lineHeight: 4.8 });

    let cursorY = 74 + topBoxH + 10;
    drawTopRule(doc, 18, cursorY, 174, COLORS.line, 0.8);
    setFont(doc, 'bold', 11, COLORS.ink);
    doc.text('Actions prioritaires', 18, cursorY + 9);

    const actions = (site.topActions && site.topActions.length ? site.topActions : site.measures || []).slice(0, 2);
    const actionH1 = actions[0] ? actionCardHeight(doc, actions[0], 84) : 0;
    const actionH2 = actions[1] ? actionCardHeight(doc, actions[1], 84) : 0;
    const actionsH = Math.max(actionH1, actionH2, 46);
    const actionsY = cursorY + 14;
    if (actions[0]) actionCard(doc, 18, actionsY, 84, actions[0], actionsH);
    if (actions[1]) actionCard(doc, 108, actionsY, 84, actions[1], actionsH);

    const warningsText = (site.warnings || [site.bacsDisclaimer || 'Validation complémentaire recommandée.']).slice(0, 2).join(' ');
    const warningH = Math.max(26, 14 + textHeight(doc, warningsText, 164, 9.1, 4.6) + 8);
    const warningY = actionsY + actionsH + 10;
    drawRoundedBox(doc, 18, warningY, 174, warningH, { fill: COLORS.warnSoft, stroke: [243, 221, 171], radius: 6 });
    setFont(doc, 'bold', 10.5, COLORS.warnInk);
    doc.text('Points de vigilance', 23, warningY + 9);
    textBlock(doc, split(doc, warningsText, 164), 23, warningY + 17, 164, { size: 9.1, color: COLORS.warnInk, lineHeight: 4.6 });

    const nextText = site.nextStep || 'Relire les hypothèses et organiser un échange de cadrage.';
    const nextH = Math.max(28, 14 + textHeight(doc, nextText, 164, 9.4, 4.8) + 8);
    const nextY = warningY + warningH + 10;
    drawRoundedBox(doc, 18, nextY, 174, nextH, { fill: COLORS.brandSoft, stroke: [203, 231, 213], radius: 6 });
    setFont(doc, 'bold', 10.8, COLORS.dark);
    doc.text('Prochaine étape recommandée', 23, nextY + 9);
    textBlock(doc, split(doc, nextText, 164), 23, nextY + 17, 164, { size: 9.4, color: COLORS.muted, lineHeight: 4.8 });
  });

  // Closing page
  doc.addPage();
  pageHeader(doc, '4. Prochaine étape recommandée', 'Confirmer les hypothèses et préparer la suite');
  drawRoundedBox(doc, 18, 36, 174, 24, { fill: COLORS.brandSoft, stroke: [203, 231, 213], radius: 6 });
  textBlock(doc, split(doc, 'Un échange de cadrage permet de confirmer les hypothèses, préciser le périmètre technique et hiérarchiser les actions à engager.', 164), 23, 45, 164, { style: 'bold', size: 11, color: COLORS.dark, lineHeight: 5.1 });

  const steps = [
    ['1. Vérifier le périmètre', 'Confirmer l’assujettissement et le périmètre des sites à partir des systèmes réellement présents et de leur puissance nominale utile.'],
    ['2. Valider les hypothèses', 'Relire les données, les schémas de pilotage et les contraintes d’exploitation qui conditionnent le chiffrage et le ROI.'],
    ['3. Préparer la suite', 'Cadrer une étude, une consultation ou un audit détaillé avec un budget et un planning plus robustes.']
  ];
  let boxY = 70;
  steps.forEach(([title, text], idx) => {
    drawRoundedBox(doc, 18, boxY, 174, 30, { fill: COLORS.card, stroke: COLORS.line, radius: 6 });
    labelPill(doc, 23, boxY + 9, title, { fill: idx === 0 ? COLORS.brandSoft : [237, 244, 248], text: idx === 0 ? COLORS.dark : COLORS.blue });
    textBlock(doc, split(doc, text, 150), 23, boxY + 18, 150, { size: 9.4, color: COLORS.muted, lineHeight: 4.7 });
    boxY += 38;
  });

  drawRoundedBox(doc, 18, 190, 174, 48, { fill: COLORS.dark, stroke: COLORS.dark, radius: 8 });
  setFont(doc, 'bold', 14.2, [255,255,255]);
  doc.text('Planifier un échange de cadrage', 23, 204.5);
  textBlock(doc, split(doc, 'Échange de 30 minutes pour relire le pré-diagnostic, confirmer les hypothèses et préparer la trajectoire de mise en conformité la plus pertinente.', 126), 23, 213.5, 126, { size: 10, color: [235, 244, 239], lineHeight: 4.9 });
  setFont(doc, 'bold', 10.2, COLORS.brandSoft);
  doc.textWithLink(APP_CONFIG.calendlyLabel || 'Planifier un échange de cadrage', 23, 230.5, { url: APP_CONFIG.calendlyUrl });
  setFont(doc, 'normal', 9.2, [255,255,255]);
  doc.text(APP_CONFIG.contactEmail || 'contact@ecovertaconsult.com', 23, 237.5);
  doc.text("EcoVertaConsul't - La Courneuve (93)", 23, 244);

  pageFooter(doc);
  const fileName = `note-cadrage-bacs-${portfolioName.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '') || 'portefeuille'}.pdf`;
  doc.save(fileName);
}
