// Google Apps Script API v4 (عرض + إضافة + تعديل + حذف) - مستودع بترونور الهودي
const SHEET_ID = '14BYmznjuu6N_Ac8jOdzeIlGDGF9XbQvOnE9H5ua_byI';

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'list') {
    return ContentService
      .createTextOutput(JSON.stringify(getAllDocuments()))
      .setMimeType(ContentService.MimeType.JSON);
  }
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, status: 'Document Control System API v5 is running' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const payload = JSON.parse(e.postData.contents);
  let res;
  if (payload.action === 'update') {
    res = updateDocument(payload);
  } else if (payload.action === 'delete') {
    res = deleteDocument(payload);
  } else {
    res = addDocument(payload);
  }
  return ContentService
    .createTextOutput(JSON.stringify(res))
    .setMimeType(ContentService.MimeType.JSON);
}

function getAllDocuments() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const results = [];

  const drawSheet = ss.getSheetByName(' Drawings') || ss.getSheetByName('Drawings');
  if (drawSheet) {
    const data = drawSheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      const r = data[i];
      if (r[1]) {
        results.push({
          row: i + 1,
          source: 'Drawings',
          id: Number(r[0]) || i,
          tNo: '',
          submittalNo: String(r[1] || ''),
          name: String(r[2] || ''),
          department: String(r[3] || ''),
          discipline: String(r[4] || ''),
          description: String(r[5] || ''),
          rev: String(r[7] !== '' ? r[7] : '0'),
          dateS: r[8] ? String(r[8]) : '',
          dateR: r[9] ? String(r[9]) : '',
          response: String(r[10] || ''),
          link: String(r[11] || ''),
          status: String(r[12] || 'Approved')
        });
      }
    }
  }

  const regSheet = ss.getSheetByName('Document Register');
  if (regSheet) {
    const regData = regSheet.getDataRange().getValues();
    for (let i = 1; i < regData.length; i++) {
      const r = regData[i];
      if (r[2]) {
        results.push({
          row: i + 1,
          source: 'Document Register',
          id: 1000 + i,
          tNo: String(r[1] || ''),
          submittalNo: String(r[2] || ''),
          name: String(r[3] || ''),
          department: String(r[4] || ''),
          discipline: String(r[5] || ''),
          description: String(r[6] || ''),
          rev: String(r[7] !== '' ? r[7] : '0'),
          dateS: r[8] ? String(r[8]) : '',
          dateR: r[9] ? String(r[9]) : '',
          response: String(r[10] || ''),
          link: String(r[11] || ''),
          status: String(r[12] || 'Reviwed')
        });
      }
    }
  }

  return results;
}

function addDocument(doc) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sh = ss.getSheetByName('Document Register');
  const colC = sh.getRange('C:C').getValues();
  let targetRow = colC.length + 1;
  for (let i = 1; i < colC.length; i++) {
    if (!colC[i][0]) {
      targetRow = i + 1;
      break;
    }
  }
  const existingNo = sh.getRange(targetRow, 1).getValue();
  const rowNo = existingNo !== '' ? existingNo : (targetRow - 1);

  sh.getRange(targetRow, 1, 1, 14).setValues([[
    rowNo, doc.tNo || '', doc.submittalNo || '', doc.name || '',
    doc.department || '', doc.discipline || '', doc.description || '',
    doc.rev || '0', doc.dateS || '', doc.dateR || '', doc.response || '',
    doc.link || '', doc.status || 'Reviwed', Utilities.getUuid()
  ]]);
  return { ok: true, row: targetRow };
}

function updateDocument(doc) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  if (!doc.row || doc.row < 2) return { ok: false, error: 'Missing row' };

  if (doc.source === 'Drawings') {
    const sh = ss.getSheetByName(' Drawings') || ss.getSheetByName('Drawings');
    const existingNo = sh.getRange(doc.row, 1).getValue();
    const existingSec = sh.getRange(doc.row, 7).getValue();
    sh.getRange(doc.row, 1, 1, 13).setValues([[
      existingNo, doc.submittalNo || '', doc.name || '', doc.department || '',
      doc.discipline || '', doc.description || '', existingSec || doc.discipline || '',
      doc.rev || '0', doc.dateS || '', doc.dateR || '', doc.response || '',
      doc.link || '', doc.status || 'Approved'
    ]]);
    return { ok: true, row: doc.row, source: 'Drawings' };
  }

  const sh = ss.getSheetByName('Document Register');
  const existingNo = sh.getRange(doc.row, 1).getValue();
  const existingUid = sh.getRange(doc.row, 14).getValue() || Utilities.getUuid();
  sh.getRange(doc.row, 1, 1, 14).setValues([[
    existingNo, doc.tNo || '', doc.submittalNo || '', doc.name || '',
    doc.department || '', doc.discipline || '', doc.description || '',
    doc.rev || '0', doc.dateS || '', doc.dateR || '', doc.response || '',
    doc.link || '', doc.status || 'Reviwed', existingUid
  ]]);
  return { ok: true, row: doc.row, source: 'Document Register' };
}

function deleteDocument(doc) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  if (!doc.row || doc.row < 2) return { ok: false, error: 'Missing row' };

  if (doc.source === 'Drawings') {
    const sh = ss.getSheetByName(' Drawings') || ss.getSheetByName('Drawings');
    sh.getRange(doc.row, 2, 1, 12).clearContent();
    return { ok: true, deleted: doc.row, source: 'Drawings' };
  }

  const sh = ss.getSheetByName('Document Register');
  // نحافظ على الترقيم المسبق في العمود A ونمسح أعمدة البيانات فقط (B:N)
  sh.getRange(doc.row, 2, 1, 13).clearContent();
  return { ok: true, deleted: doc.row, source: 'Document Register' };
}
