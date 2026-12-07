export function findGoals(document, pdfLib) {
  const form = document.getForm();
  return form.getFields().filter(field=>field instanceof pdfLib.PDFRadioGroup).flatMap(radio=>{
    const name = radio.getName();
    const match = /^Ziel_(\d+)$/.exec(name);
    if (!match) return [];
    const remark = form.getFieldMaybe('Bemerkung_'+match[1]);
    const options = radio.getOptions();
    if (!(remark instanceof pdfLib.PDFTextField) || !options.includes('Erreicht') || !options.includes('Nicht_erreicht')) {
      throw new Error('Der Bericht enthält unvollständige Formularfelder.');
    }
    const tooltip = radio.acroField.dict.get(pdfLib.PDFName.of('TU'));
    const title = tooltip?.decodeText?.() || name.replace('_',' ');
    return [{
      name,
      remarkName:remark.getName(),
      title,
      limit:remark.getMaxLength() || 250,
      selection:radio.getSelected() || '',
      comment:remark.getText() || ''
    }];
  });
}

export function contractorFields(document, pdfLib) {
  const company = document.getSubject()?.replace(/^Unternehmer: /,'');
  const eligibleCompanies = ['ElektroLife Nordwestschweiz AG', 'eLife Schaltanlagen AG'];
  const form = document.getForm();
  if (!eligibleCompanies.includes(company) ||
      document.getSubject() !== 'Unternehmer: '+company ||
      !(form.getFieldMaybe('Unternehmer_Name') instanceof pdfLib.PDFTextField) ||
      !(form.getFieldMaybe('Unternehmer_Datum') instanceof pdfLib.PDFTextField)) return null;
  return {company, name:form.getTextField('Unternehmer_Name').getText() || '',
    date:form.getTextField('Unternehmer_Datum').getText() || ''};
}

export async function fillReport(bytes, goals, fontBytes, pdfLib, fontkit, contractor) {
  const document = await pdfLib.PDFDocument.load(bytes);
  const form = document.getForm();
  let font;
  if (contractor || goals.some(goal=>goal.comment)) {
    document.registerFontkit(fontkit);
    font = await document.embedFont(fontBytes, {subset:true});
    const supported = new Set(font.getCharacterSet());
    if (contractor && [...contractor.name].some(character=>!supported.has(character.codePointAt(0)))) {
      const error = new Error('Der Name enthält ein Zeichen, das im PDF nicht dargestellt werden kann.');
      error.field = 'contractor-name';
      throw error;
    }
    const unsupported = goals.find(goal=>[...goal.comment].some(character=>character !== '\n' && !supported.has(character.codePointAt(0))));
    if (unsupported) {
      const error = new Error('Bei «'+unsupported.title+'» enthält die Bemerkung ein Zeichen, das im PDF nicht dargestellt werden kann.');
      error.field = unsupported.remarkName;
      throw error;
    }
  }
  let blankFont;
  for (const goal of goals) {
    const radio = form.getRadioGroup(goal.name);
    if (goal.selection) radio.select(goal.selection);
    else radio.clear();
    const remark = form.getTextField(goal.remarkName);
    if (goal.comment === (remark.getText() || '')) continue;
    remark.setText(goal.comment);
    if (goal.comment) {
      remark.updateAppearances(font);
    } else {
      blankFont ??= await document.embedFont(pdfLib.StandardFonts.Helvetica);
      remark.updateAppearances(blankFont);
    }
  }
  if (contractor) {
    for (const [name, value] of [['Unternehmer_Name',contractor.name], ['Unternehmer_Datum',contractor.date]]) {
      const field = form.getTextField(name);
      field.setText(value);
      field.updateAppearances(font);
    }
  }
  // Retain the checkmark artwork embedded in the original PDF.
  return document.save({updateFieldAppearances:false});
}
