const projects = [
  {id:'cleverfit', name:'Clever Fit Basel', place:'Viaduktstrasse 42, 4051 Basel', work:'Elektroinstallationen für den Ausbau des Clever Fit in Basel. Die Bodeneinlagen sind bereits ausgeführt. Installationsplan und Leistungsverzeichnis bilden die Grundlage für die Offerte über die verbleibenden Arbeiten.'},
  {id:'erschwil', name:'Neubau Erschwil', place:'Kirchgasse, 4228 Erschwil', work:'Elektroinstallationen für den Neubau von zwei Einfamilienhäusern.'}
];
const recipients = 'info@navolta.ch,se@navolta.ch';
const projectDetails = {
  erschwil: {contact: 'Navolta AG', email: 'info@navolta.ch'},
  "cleverfit": {
    "contact": "Tanja Ammann · Bauleitung · METHABAU",
    "phones": [
      "+41 71 414 16 38",
      "+41 71 414 00 14"
    ],
    "phoneLabels": [
      "Direkt",
      "Zentrale"
    ],
    "address": "Fehlwiesstrasse 28, CH-8580 Amriswil",
    "website": "https://methabau.ch/",
    "start": "Ca. Ende August / September 2026",
    "end": "Gemäss Terminprogramm und Absprache mit der Bauleitung",
    "basis": "Vergabeverhandlung zum Werkvertrag Nr. 23011"
  }
};
const services = {
  erschwil: {
    '231': 'Starkstromanlagen',
    '232': 'Starkstrominstallationen',
    '233': 'Leuchten und Lampen',
    '236': 'Schwachstrominstallationen',
    '238': 'Provisorische Installationen',
    '239': 'Übriges'
  },
  "cleverfit": {
    "231": "Starkstromapparate",
    "232": "Starkstrominstallationen",
    "233": "Leuchtenlieferungen",
    "235": "Schwachstromapparate",
    "236": "Schwachstrominstallationen",
    "238": "Provisorische Installationen"
  }
};
const projectList = document.querySelector('#projects');
const projectImages = {
  cleverfit: {plan: 'cleverfit-01.pdf', caption: 'Elektro-Apparateplan des Fitnessstudios'}
};
const form = document.querySelector('#antwort form');
const selection = document.querySelector('#selection');
const status = document.querySelector('#status');
const offerDialog = document.querySelector('#offer-dialog');
const offerText = document.querySelector('#offer-text');

function element(name, value, className) {
  const node = document.createElement(name);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

for (const project of projects) {
  const card = element('article', '', 'card');
  const details = projectDetails[project.id];
  const projectImage = projectImages[project.id];
  let preview;
  if (projectImage) {
    preview = element('figure', '', 'project-preview');
    const plan = element('a');
    plan.href = documents[project.id].find(file => file.url.endsWith('/' + projectImage.plan)).url;
    plan.target = '_blank';
    plan.rel = 'noopener';
    const image = element('img');
    image.src = 'https://navolta-subunternehmer.fizzysiren1027.chatgpt.site/project-images/' + project.id + '.webp';
    image.alt = projectImage.caption + ' · ' + project.name + ' (PDF öffnen)';
    image.width = 1200;
    image.height = 720;
    image.loading = 'lazy';
    image.decoding = 'async';
    plan.append(image);
    preview.append(plan, element('figcaption', projectImage.caption));
  }
  const contact = element(details.email ? 'a' : 'span', details.contact);
  if (details.email) contact.href = 'mailto:' + details.email;
  const contactLine = element('p', 'Ansprechperson: ', 'place');
  contactLine.append(contact);
  if (details.phones) {
    const channels = element('span');
    if (details.email) {
      const email = element('a', details.email);
      email.href = contact.href;
      channels.append(element('br'), email);
    }
    for (const [index, phone] of details.phones.entries()) {
      const label = details.phoneLabels?.[index];
      const phoneLink = element('a', label ? label + ' ' + phone : phone);
      phoneLink.href = 'tel:' + phone.replaceAll(' ', '');
      channels.append(element('br'), phoneLink);
    }
    if (details.website) {
      const website = element('a', new URL(details.website).hostname);
      website.href = details.website;
      channels.append(element('br'), website);
    }
    for (const note of [details.address, details.availability].filter(Boolean)) {
      channels.append(element('br'), note);
    }
    contactLine.append(channels);
  }
  const timing = element('dl', '', 'timing');
  timing.append(element('dt', 'Ausführungsbeginn'), element('dd', details.start),
    element('dt', 'Ausführungsende'), element('dd', details.end));
  const choices = element('fieldset', '', 'scope-options');
  choices.dataset.project = project.id;
  choices.append(element('legend', 'Leistungen nach BKP'));
  const all = element('input');
  all.type = 'checkbox';
  all.className = 'all-services';
  const allLabel = element('label', '', 'pick');
  allLabel.append(all, 'Alles auswählen');
  if (Object.keys(services[project.id]).length > 1) choices.append(allLabel);
  for (const [code, description] of Object.entries(services[project.id])) {
    const check = element('input');
    check.type = 'checkbox';
    check.value = code;
    check.className = 'service';
    const label = element('label', '', 'pick');
    label.append(check, /^\d/.test(code) ? `BKP ${code} · ${description}` : description);
    choices.append(label);
  }
  card.append(element('h3', project.name), element('p', project.place, 'place'));
  if (preview) card.append(preview);
  card.append(element('p', project.work), contactLine);
  if (details.start && details.end) card.append(timing);
  if (details.basis) card.append(element('p', details.basis, 'schedule'));
  card.append(choices);
  const files = element('details');
  files.append(element('summary', `Unterlagen ansehen · ${documents[project.id].length} Dateien`));
  files.append(element('p', 'Für SharePoint-Dateien benötigen Sie die Freigabe für das Projekt.', 'help'));
  for (const category of ['Ausschreibung', 'Elektropläne', 'Brandmeldeanlage', 'Brandschutzpläne', 'Elektro', 'Layout und Leitungen', 'HLKS', 'Terminpläne', 'Pläne', 'Weitere Unterlagen']) {
    const entries = documents[project.id].filter(file => file.category === category);
    if (!entries.length) continue;
    const list = element('ul');
    files.append(element('h4', category), list);
    for (const file of entries) {
      const item = element('li');
      const link = element('a', file.label);
      link.href = file.url;
      link.target = '_blank';
      link.rel = 'noopener';
      if (file.restricted) {
        link.textContent = `${file.label} · ${file.format}`;
        item.append(link);
        list.append(item);
        continue;
      }
      const download = element('a', 'PDF laden', 'download');
      download.href = file.url;
      download.download = file.label + '.pdf';
      download.setAttribute('aria-label', file.label + ' herunterladen');
      item.append(link, download);
      list.append(item);
    }
  }
  card.append(files);
  projectList.append(card);
}

function chosen() {
  return projects.map(project => {
    const group = projectList.querySelector(`[data-project="${project.id}"]`);
    const codes = Array.from(group?.querySelectorAll('.service:checked') ?? [], input => input.value);
    return { ...project, codes };
  }).filter(project => project.codes.length);
}

projectList.addEventListener('change', event => {
  const group = event.target.closest('.scope-options');
  if (!group) return;
  const all = group.querySelector('.all-services');
  const boxes = Array.from(group.querySelectorAll('.service'));
  if (event.target === all) boxes.forEach(check => { check.checked = all.checked; });
  const count = boxes.filter(check => check.checked).length;
  if (all) {
    all.checked = count === boxes.length;
    all.indeterminate = count > 0 && count < boxes.length;
  }
  const selected = chosen();
  selection.textContent = selected.length
    ? selected.map(project => `${project.name}: ${project.codes.length} ausgewählt`).join(' · ')
    : 'Wählen Sie mindestens eine Leistung aus.';
  status.textContent = '';
});

function response() {
  const selected = chosen();
  if (!selected.length) {
    status.textContent = 'Bitte wählen Sie zuerst mindestens eine Leistung aus.';
    projectList.querySelector('input').focus();
    return null;
  }
  if (!form.reportValidity()) return null;
  const data = new FormData(form);
  return {
    company: data.get('company').trim(),
    contact: [data.get('person'), data.get('email'), data.get('phone')].filter(Boolean).join(' · '),
    projects: selected.map(project => [
      `• ${project.name} – ${project.place}`,
      ...project.codes.map(code => `  ${/^\d/.test(code) ? 'BKP ' + code + ' – ' : ''}${services[project.id][code]}`)
    ].join('\n')).join('\n\n'),
    capacity: data.get('capacity').trim(),
    scope: data.get('scope').trim(),
    terms: data.get('terms').trim()
  };
}

document.querySelector('#draft').addEventListener('click', () => {
  const data = response();
  if (!data) return;
  offerText.value = `Offerte an Navolta AG\n\n${data.company}\n${data.contact}\n\nProjekte\n${data.projects}\n\nPersonal und Verfügbarkeit\n${data.capacity}\n\nLeistungsumfang und Abgrenzungen\n${data.scope}\n\nAusführungstermine und Gültigkeit\n${data.terms}\n\nOrt, Datum und Unterschrift\n`;
  offerDialog.showModal();
});

document.querySelector('#download').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([offerText.value], {type:'text/plain;charset=utf-8'}));
  const link = element('a');
  link.href = url;
  link.download = 'Navolta_Offertentwurf.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

document.querySelector('#print').addEventListener('click', () => {
  document.querySelector('#print-offer').textContent = offerText.value;
  window.print();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  const data = response();
  if (!data) return;
  const offer = event.submitter?.value === 'offer';
  const subject = `${offer ? 'Offerte' : 'Projektauswahl'} | ${data.company}`;
  const details = !offer ? [data.capacity && `Kapazität: ${data.capacity}`, data.scope && `Leistungsumfang: ${data.scope}`, data.terms && `Termine und Gültigkeit: ${data.terms}`].filter(Boolean).join('\n\n') : '';
  const body = ['Guten Tag', offer ? 'Im Anhang finden Sie unsere Offerte für folgende Projekte:' : 'Für folgende Projekte können wir Kapazität anbieten:', data.projects, details, `Freundliche Grüsse\n${data.company}\n${data.contact}`].filter(Boolean).join('\n\n');
  const mail = `mailto:${recipients}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  if (offer && scans.hasFiles()) {
    const button = event.submitter;
    button.disabled = true;
    status.textContent = 'E-Mail-Entwurf wird vorbereitet …';
    try {
      const files = await scans.pdfs();
      await scans.downloadEmail(recipients, subject, body, files);
      status.replaceChildren(document.createTextNode('Öffnen Sie den heruntergeladenen E-Mail-Entwurf und senden Sie ihn. '));
      const fallback = element('a', 'E-Mail öffnen und Scan manuell anhängen');
      fallback.href = mail;
      status.append(fallback);
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
    return;
  }
  status.replaceChildren(document.createTextNode(offer ? 'Bitte Offerte als PDF anhängen und die E-Mail senden. ' : 'Bitte die erstellte E-Mail prüfen und senden. '));
  const retry = element('a', 'E-Mail erneut öffnen');
  retry.href = mail;
  status.append(retry);
  window.location.href = mail;
});
