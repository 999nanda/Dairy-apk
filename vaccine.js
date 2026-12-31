// ==========================================
// NANDA DAIRY AND AGRO - ADVANCED VACCINATION MODULE
// ==========================================

var eVacKey = null;

window.onVaccineTagChange = function() {
  var tag = (getEl('vacCowTag') ? getEl('vacCowTag').value : '').trim();
  if (!tag) return;
  if (getEl('vacName') && getEl('vacName').value) {
    onVaccineTypeSelect();
  }
};

window.onVaccineTypeSelect = function() {
  var vName = (getEl('vacName') ? getEl('vacName').value : '').trim().toLowerCase();
  var vDate = getEl('vacDate') ? getEl('vacDate').value : '';
  var gapDays = 180;

  if (vName.includes('fmd')) {
    gapDays = 180;
    if (getEl('vacDose') && !getEl('vacDose').value) getEl('vacDose').value = '2.0';
    if (getEl('vacRoute')) getEl('vacRoute').value = 'Intramuscular (I/M)';
  } else if (vName.includes('bq') || vName.includes('hs')) {
    gapDays = 365;
    if (getEl('vacDose') && !getEl('vacDose').value) getEl('vacDose').value = '5.0';
    if (getEl('vacRoute')) getEl('vacRoute').value = 'Subcutaneous (S/C)';
  } else if (vName.includes('theileria') || vName.includes('theileriosis')) {
    gapDays = 365;
    if (getEl('vacDose') && !getEl('vacDose').value) getEl('vacDose').value = '3.0';
    if (getEl('vacRoute')) getEl('vacRoute').value = 'Subcutaneous (S/C)';
  } else if (vName.includes('brucella') || vName.includes('brucellosis')) {
    gapDays = 0;
    if (getEl('vacDose') && !getEl('vacDose').value) getEl('vacDose').value = '2.0';
    if (getEl('vacRoute')) getEl('vacRoute').value = 'Subcutaneous (S/C)';
  }

  if (vDate && gapDays > 0) {
    var d = new Date(vDate);
    if (!isNaN(d.getTime())) {
      d.setDate(d.getDate() + gapDays);
      if (getEl('vacNextDate')) {
        getEl('vacNextDate').value = d.toISOString().split('T')[0];
      }
    }
  }
};

function renderVaccineTable() {
  var body = getEl('vaccineTableBody');
  if (!body) return;
  var list = [];
  for (var k in farmStore.vaccine) {
    if (farmStore.vaccine[k]) list.push({ key: k, data: farmStore.vaccine[k] });
  }
  list.sort(function(a, b) {
    return parseDateToTime(b.data.date) - parseDateToTime(a.data.date);
  });

  if (list.length === 0) {
    body.innerHTML = '<tr><td colspan="8" style="text-align:center; color:#888;">কোনো টিকাদান রেকর্ড নেই।</td></tr>';
    return;
  }

  var html = '';
  list.forEach(function(item) {
    var d = item.data, k = item.key;
    var batchInfo = d.batchNo ? '<br><small style="color:#666;">Batch: ' + d.batchNo + (d.expiry ? ' (Exp: ' + formatDateBR(d.expiry) + ')' : '') + '</small>' : '';
    html += '<tr>' +
      '<td><strong>🐄 ' + (d.tag || '-') + '</strong></td>' +
      '<td><strong>' + (d.name || '-') + '</strong>' + batchInfo + '</td>' +
      '<td>' + (d.dose || 5) + ' mL<br><small style="color:#555;">' + (d.route || 'S/C') + '</small></td>' +
      '<td>' + formatDateBR(d.date) + '</td>' +
      '<td><span class="badge badge-warning">' + formatDateBR(d.nextDate) + '</span></td>' +
      '<td>₹ ' + (d.cost || 0) + '</td>' +
      '<td><button class="action-btn" style="background:#2e7d32; color:white;" onclick="showDigitalHealthPassport(\'' + encodeURIComponent(d.tag || '') + '\')">📘 Passbook</button></td>' +
      '<td>' +
        '<button class="action-btn btn-info" onclick="editVaccineRecord(\'' + k + '\')">Edit</button>' +
        '<button class="action-btn btn-danger" onclick="deleteRecord(\'vaccine\',\'' + k + '\')">Delete</button>' +
      '</td>' +
    '</tr>';
  });
  body.innerHTML = html;
}

function editVaccineRecord(k) {
  var d = farmStore.vaccine ? farmStore.vaccine[k] : null; if (!d) return; eVacKey = k;
  getEl('vacCowTag').value = d.tag || '';
  getEl('vacName').value = d.name || '';
  getEl('vacDate').value = d.date || '';
  getEl('vacNextDate').value = d.nextDate || '';
  getEl('vacCost').value = d.cost || '';
  
  if(getEl('vacDose')) getEl('vacDose').value = d.dose || '5.0';
  if(getEl('vacRoute')) getEl('vacRoute').value = d.route || 'Subcutaneous (S/C)';
  if(getEl('vacBatchNo')) getEl('vacBatchNo').value = d.batchNo || '';
  if(getEl('vacExpiry')) getEl('vacExpiry').value = d.expiry || '';
  if(getEl('vacWithdrawalDays')) getEl('vacWithdrawalDays').value = d.withdrawalDays || '0';

  getEl('vacSubmitBtn').innerText = 'Update Vaccine Record';
  getEl('vacCancelBtn').style.display = 'inline-flex';
  switchTab('vaccine', document.querySelector('nav button:nth-child(4)'));
}
function cancelVaccineEdit() {
  eVacKey = null;
  ['vacCowTag','vacName','vacNextDate','vacCost','vacDose','vacBatchNo','vacExpiry','vacWithdrawalDays'].forEach(function(i){ if(getEl(i)) getEl(i).value=''; });
  if (getEl('vacDate')) getEl('vacDate').value = new Date().toISOString().split('T')[0];
  getEl('vacSubmitBtn').innerText = 'Save Vaccine Record';
  getEl('vacCancelBtn').style.display = 'none';
}
function saveVaccineRecord() {
  var tag = (getEl('vacCowTag').value || '').trim();
  var name = (getEl('vacName').value || '').trim();
  var dt = getEl('vacDate').value;
  if (!tag || !name || !dt) return showAppToast('Tag, ভ্যাকসিনের নাম ও তারিখ দিন!');

  var cost = parseFloat(getEl('vacCost').value) || 0;
  var dose = parseFloat(getEl('vacDose') ? getEl('vacDose').value : 5) || 5;

  var data = {
    tag: tag,
    name: name,
    date: dt,
    nextDate: getEl('vacNextDate').value,
    cost: cost,
    dose: dose,
    route: getEl('vacRoute') ? getEl('vacRoute').value : 'Subcutaneous (S/C)',
    batchNo: getEl('vacBatchNo') ? getEl('vacBatchNo').value : '',
    expiry: getEl('vacExpiry') ? getEl('vacExpiry').value : '',
    withdrawalDays: parseInt(getEl('vacWithdrawalDays') ? getEl('vacWithdrawalDays').value : 0) || 0
  };

  if (db) {
    var vacId = eVacKey;
    if (eVacKey) {
      db.ref('vaccine/' + eVacKey).update(data);
    } else {
      vacId = db.ref('vaccine').push(data).key;
    }
    syncAutoExpense('vaccine_' + vacId, {
      date: dt,
      category: 'Medicine & Health',
      title: 'Vaccine Expense (' + name + ') - Tag: ' + tag,
      amount: cost
    });
  }
  cancelVaccineEdit();
}

window.downloadHealthPassport = function(tag) {
  var content = getEl('passportContent').innerHTML;
  var blob = new Blob(['<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Health Passport - ' + tag + '</title></head><body style="font-family:sans-serif; padding:20px;">' + content + '</body></html>'], {type: 'text/html'});
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'Health_Passport_' + tag + '.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

window.showDigitalHealthPassport = function(encTag) {
  var tag = decodeURIComponent(encTag).trim();
  var cow = findCattleByTag(tag);
  
  var historyHtml = '<div style="font-family:sans-serif; padding:15px;">';
  historyHtml += '<div style="text-align:center; border-bottom:2px solid #1b5e20; padding-bottom:10px; margin-bottom:15px;">';
  historyHtml += '<h2 style="color:#1b5e20; margin:0;">Nanda Dairy And Agro</h2>';
  historyHtml += '<p style="font-size:13px; font-weight:bold; margin:3px 0;">Digital Health Passport & Vaccination Passbook</p>';
  historyHtml += '</div>';

  historyHtml += '<div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:15px; background:#f1f8e9; padding:10px; border-radius:6px;">';
  historyHtml += '<div><strong>Cattle Tag ID:</strong> ' + tag + '<br><strong>Breed:</strong> ' + (cow ? (cow.breed || 'N/A') : 'N/A') + '</div>';
  historyHtml += '<div><strong>Status:</strong> ' + (cow ? (cow.status || 'N/A') : 'N/A') + '<br><strong>Lactation:</strong> ' + (cow ? (cow.lactation || '0') : 'N/A') + '</div>';
  historyHtml += '</div>';

  historyHtml += '<h3 style="font-size:14px; color:#1b5e20; border-bottom:1px solid #ddd; padding-bottom:4px;">সকল টিকাদানের ইতিহাস (Vaccination History):</h3>';
  historyHtml += '<table style="width:100%; min-width:unset; border-collapse:collapse; font-size:12px; margin-top:8px;">';
  historyHtml += '<tr style="background:#e8f5e9;"><th style="border:1px solid #c8e6c9; padding:6px;">তারিখ</th><th style="border:1px solid #c8e6c9; padding:6px;">ভ্যাকসিনের নাম</th><th style="border:1px solid #c8e6c9; padding:6px;">ডোজ ও রুট</th><th style="border:1px solid #c8e6c9; padding:6px;">ব্যাচ ও মেয়াদ</th><th style="border:1px solid #c8e6c9; padding:6px;">পরবর্তী ডোজ</th></tr>';

  for (var k in farmStore.vaccine) {
    var v = farmStore.vaccine[k];
    if (v && (v.tag || '').trim().toLowerCase() === tag.toLowerCase()) {
      historyHtml += '<tr>';
      historyHtml += '<td style="border:1px solid #c8e6c9; padding:6px;">' + formatDateBR(v.date) + '</td>';
      historyHtml += '<td style="border:1px solid #c8e6c9; padding:6px;"><strong>' + v.name + '</strong></td>';
      historyHtml += '<td style="border:1px solid #c8e6c9; padding:6px;">' + (v.dose || 5) + ' mL (' + (v.route || 'S/C') + ')</td>';
      historyHtml += '<td style="border:1px solid #c8e6c9; padding:6px;">' + (v.batchNo || '-') + '</td>';
      historyHtml += '<td style="border:1px solid #c8e6c9; padding:6px; color:red;">' + formatDateBR(v.nextDate) + '</td>';
      historyHtml += '</tr>';
    }
  }
  historyHtml += '</table>';
  historyHtml += '<div style="margin-top:30px; text-align:right; font-size:12px;"><p>Authorized Signatory</p><p><strong>Nanda Dairy And Agro</strong></p></div>';
  historyHtml += '</div>';

  var modal = getEl('digitalPassportModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'digitalPassportModal';
    modal.style.cssText = "display:flex; position:fixed; inset:0; background:rgba(0,0,0,0.65); z-index:3000; align-items:center; justify-content:center; padding:15px;";
    modal.innerHTML = '<div style="background:white; max-width:700px; width:100%; border-radius:12px; padding:25px; max-height:90vh; overflow-y:auto;"><div id="passportContent"></div><div class="no-print" style="text-align:right; margin-top:15px; display:flex; justify-content:flex-end; gap:10px;"><button class="btn btn-info" onclick="printSpecificModal(\'passport\')">🖨️ প্রিন্ট করুন</button><button class="btn btn-success" id="passportDownloadBtn" style="background:#2e7d32; color:white; border:none; padding:8px 14px; border-radius:6px; cursor:pointer;">📥 ডাউনলোড করুন</button><button class="btn btn-danger" onclick="document.getElementById(\'digitalPassportModal\').style.display=\'none\'; document.body.removeAttribute(\'data-print\');">বন্ধ করুন</button></div></div>';
    document.body.appendChild(modal);
  }
  getEl('passportContent').innerHTML = historyHtml;
  var dlBtn = getEl('passportDownloadBtn');
  if (dlBtn) {
    dlBtn.onclick = function() { downloadHealthPassport(tag); };
  }
  modal.style.display = 'flex';
};


window.completeVaccineAlert = function(vacKey) {
  var v = farmStore.vaccine ? farmStore.vaccine[vacKey] : null;
  if (!v) return;
  var todayISO = new Date().toISOString().split('T')[0];
  var gapDays = getVaccineBoosterGapDays(v.name);
  var nextISO = '';
  if (gapDays > 0) {
    var d = new Date(todayISO);
    d.setDate(d.getDate() + gapDays);
    nextISO = d.toISOString().split('T')[0];
  }

  if (db) {
    db.ref('vaccine/' + vacKey).update({
      date: todayISO,
      nextDate: nextISO,
      alertResolved: gapDays === 0 ? true : false
    });
  } else {
    v.date = todayISO;
    v.nextDate = nextISO;
    v.alertResolved = gapDays === 0 ? true : false;
    renderVaccineTable();
    renderDashboardAlerts();
  }
};
