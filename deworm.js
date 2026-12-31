// ==========================================
// NANDA DAIRY AND AGRO - ADVANCED DEWORMING REGISTER MODULE
// ==========================================

var eDewormKey = null;

function renderDewormTable() {
  var body = getEl('dewormTableBody');
  if (!body) return;
  var list = [];
  for (var k in farmStore.deworm) {
    if (farmStore.deworm[k]) list.push({ key: k, data: farmStore.deworm[k] });
  }
  list.sort(function(a, b) {
    return parseDateToTime(b.data.date) - parseDateToTime(a.data.date);
  });

  if (list.length === 0) {
    body.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#888;">কোনো কৃমিনাশক রেকর্ড নেই।</td></tr>';
    return;
  }

  var html = '';
  list.forEach(function(item) {
    var d = item.data, k = item.key;
    html += '<tr>' +
      '<td><strong>🐄 ' + (d.tag || '-') + '</strong></td>' +
      '<td>' + formatDateBR(d.date) + '<br><small style="color:#666;">ওজন: ' + (d.weight || 0) + ' kg</small></td>' +
      '<td><strong>' + (d.medName || '-') + '</strong> (' + (d.formType || 'Syrup') + ')<br><small style="color:var(--primary); font-weight:600;">ডোজ: ' + (d.dose || '-') + '</small></td>' +
      '<td><span class="badge badge-warning">' + formatDateBR(d.nextDate) + '</span></td>' +
      '<td>₹ ' + (d.cost || 0) + '</td>' +
      '<td>' + (d.note || '-') + '</td>' +
      '<td>' +
        '<button class="action-btn btn-info" onclick="editDewormRecord(\'' + k + '\')">Edit</button>' +
        '<button class="action-btn btn-danger" onclick="deleteRecord(\'deworm\',\'' + k + '\')">Delete</button>' +
      '</td>' +
    '</tr>';
  });
  body.innerHTML = html;
}

function onDewormTagChange() {
  var tag = (getEl('dewormCowTag').value || '').trim();
  var alertBox = getEl('dewormPregnancyAlertBox');
  if (!alertBox) {
    alertBox = document.createElement('div');
    alertBox.id = 'dewormPregnancyAlertBox';
    var formGrid = document.querySelector('#tab-deworm .form-grid');
    if (formGrid) formGrid.parentNode.insertBefore(alertBox, formGrid.nextSibling);
  }

  if (!tag) {
    alertBox.innerHTML = '';
    return;
  }

  var cow = findCattleByTag(tag);
  if (cow) {
    if (getEl('dewormWeight')) getEl('dewormWeight').value = cow.weight || '';
    
    if (cow.status === 'Pregnant' || (cow.status || '').toLowerCase() === 'pregnant') {
      alertBox.innerHTML = '<div style="background:#ffebee; color:#c62828; padding:10px; border-radius:8px; border:1px solid #ef9a9a; margin-bottom:12px; font-weight:bold;">⚠️ প্রেগন্যান্সি হাইলাইট অ্যালার্ট: এই গাভীটি গর্ভবতী (Pregnant)! অনুগ্রহ করে গর্ভকালীন নিরাপদ (Safe for Pregnant Cattle) কৃমিনাশক ব্যবহার করুন।</div>';
    } else {
      alertBox.innerHTML = '<div style="background:#e8f5e9; color:#2e7d32; padding:8px; border-radius:6px; margin-bottom:12px; font-size:12.5px;">✔ গাভীর স্বাস্থ্য স্বাভাবিক। সাধারণ কৃমিনাশক ব্যবহার উপযোগী।</div>';
    }

    autoCalcDewormDose();
  } else {
    alertBox.innerHTML = '';
  }
}

function autoCalcDewormDose() {
  var wt = parseFloat(getEl('dewormWeight') ? getEl('dewormWeight').value : 0) || 0;
  var formTypeSelect = getEl('dewormFormType');
  var formType = formTypeSelect ? formTypeSelect.value : 'Syrup';
  var doseField = getEl('dewormCalculatedDose');
  if (!doseField) return;

  var calcResult = '';
  if (wt > 0) {
    if (formType === 'Syrup') {
      var ml = wt / 3;
      calcResult = ml.toFixed(1) + ' mL (মিলি)';
    } else if (formType === 'Bolus / Tablet') {
      var tabs = Math.ceil(wt / 300);
      calcResult = tabs + ' Bolus / Tablet (টি)';
    } else {
      calcResult = (wt / 3).toFixed(1) + ' mL / Gram';
    }
  }
  doseField.value = calcResult;
  autoCalcNextDewormDate();
}

function autoCalcNextDewormDate() {
  var dtEl = getEl('dewormDate');
  if (!dtEl || !dtEl.value) return;

  var d = new Date(dtEl.value);
  if (isNaN(d.getTime())) return;

  d.setDate(d.getDate() + 90);
  var nextDateInput = getEl('dewormNextDate');
  if (nextDateInput) {
    nextDateInput.value = d.toISOString().split('T')[0];
  }
}

function editDewormRecord(k) {
  var d = farmStore.deworm ? farmStore.deworm[k] : null; if (!d) return; eDewormKey = k;
  getEl('dewormCowTag').value = d.tag || '';
  getEl('dewormDate').value = d.date || '';
  if(getEl('dewormWeight')) getEl('dewormWeight').value = d.weight || '';
  getEl('dewormMedName').value = d.medName || '';
  if(getEl('dewormFormType')) getEl('dewormFormType').value = d.formType || 'Syrup';
  if(getEl('dewormCalculatedDose')) getEl('dewormCalculatedDose').value = d.dose || '';
  if(getEl('dewormNextDate')) getEl('dewormNextDate').value = d.nextDate || '';
  getEl('dewormCost').value = d.cost || '';
  getEl('dewormNote').value = d.note || '';

  getEl('dewormSubmitBtn').innerText = 'Update Deworming';
  getEl('dewormCancelBtn').style.display = 'inline-flex';
  switchTab('deworm', document.querySelector('nav button:nth-child(5)'));
  onDewormTagChange();
}

function cancelDewormEdit() {
  eDewormKey = null;
  ['dewormCowTag','dewormWeight','dewormMedName','dewormCalculatedDose','dewormNextDate','dewormCost','dewormNote'].forEach(function(id){ if(getEl(id)) getEl(id).value=''; });
  if (getEl('dewormDate')) getEl('dewormDate').value = new Date().toISOString().split('T')[0];
  autoCalcNextDewormDate();
  getEl('dewormSubmitBtn').innerText = 'Save Deworming Record';
  getEl('dewormCancelBtn').style.display = 'none';
  var alertBox = getEl('dewormPregnancyAlertBox'); if(alertBox) alertBox.innerHTML = '';
}

function saveDewormingRecord() {
  var tag = (getEl('dewormCowTag').value || '').trim();
  var dt = getEl('dewormDate').value;
  var medName = (getEl('dewormMedName').value || '').trim();
  if (!tag || !dt || !medName) return showAppToast('Tag ID, তারিখ এবং ওষুধের নাম দিন!');

  var cost = parseFloat(getEl('dewormCost').value) || 0;
  var formTypeSelect = getEl('dewormFormType');

  var data = {
    tag: tag,
    date: dt,
    weight: parseFloat(getEl('dewormWeight').value) || 0,
    medName: medName,
    formType: formTypeSelect ? formTypeSelect.value : 'Syrup',
    dose: getEl('dewormCalculatedDose') ? getEl('dewormCalculatedDose').value : '',
    nextDate: getEl('dewormNextDate') ? getEl('dewormNextDate').value : '',
    cost: cost,
    note: getEl('dewormNote').value
  };

  if (db) {
    var dwId = eDewormKey;
    if (eDewormKey) {
      db.ref('deworm/' + eDewormKey).update(data);
    } else {
      dwId = db.ref('deworm').push(data).key;
    }
    syncAutoExpense('deworm_' + dwId, {
      date: dt,
      category: 'Medicine & Health',
      title: 'Deworming Expense (' + medName + ') - Tag: ' + tag,
      amount: cost
    });
  }
  cancelDewormEdit();
}

var eMlkKey = null;

window.completeDewormAlert = function(dwKey) {
  var dw = farmStore.deworm ? farmStore.deworm[dwKey] : null;
  if (!dw) return;
  var todayISO = new Date().toISOString().split('T')[0];
  var d = new Date(todayISO);
  d.setDate(d.getDate() + 90);
  var nextISO = d.toISOString().split('T')[0];

  if (db) {
    db.ref('deworm/' + dwKey).update({
      date: todayISO,
      nextDate: nextISO,
      alertResolved: false
    });
  } else {
    dw.date = todayISO;
    dw.nextDate = nextISO;
    renderDewormTable();
    renderDashboardAlerts();
  }
};
