// ==========================================
// NANDA DAIRY AND AGRO - HEAT & 21-DAY HEAT CHECK MODULE
// ==========================================

var eHeatKey = null;

function autoCalcNextHeatDate() {
  var dtEl = getEl('heatDate');
  var expEl = getEl('heatExpAiDate');
  if (!dtEl || !expEl || !dtEl.value) return;
  var d = new Date(dtEl.value);
  if (isNaN(d.getTime())) return;
  d.setDate(d.getDate() + 21); // স্ট্যান্ডার্ড হিট সাইকেল ২১ দিন
  if (!expEl.value) {
    expEl.value = d.toISOString().split('T')[0];
  }
}

function editHeatRecord(k) {
  var d = (typeof farmStore !== 'undefined' && farmStore.heat) ? farmStore.heat[k] : null;
  if (!d) return;
  eHeatKey = k;
  if (getEl('heatCowTag')) getEl('heatCowTag').value = d.tag || '';
  if (getEl('heatDate')) getEl('heatDate').value = d.date || '';
  if (getEl('heatSigns')) getEl('heatSigns').value = d.signs || 'Standing Heat';
  if (getEl('heatExpAiDate')) getEl('heatExpAiDate').value = d.expAiDate || '';
  if (getEl('heatNote')) getEl('heatNote').value = d.note || '';
  if (getEl('heatSubmitBtn')) getEl('heatSubmitBtn').innerText = 'Update Heat Record';
  if (getEl('heatCancelBtn')) getEl('heatCancelBtn').style.display = 'inline-flex';
  if (typeof switchTab === 'function') {
    var targetTab = getEl('tab-heat') ? 'heat' : 'breeding';
    var navBtns = document.querySelectorAll('nav button');
    switchTab(targetTab, navBtns[2] || navBtns[0]);
  }
}

function cancelHeatEdit() {
  eHeatKey = null;
  ['heatCowTag', 'heatDate', 'heatExpAiDate', 'heatNote'].forEach(function(id) {
    if (getEl(id)) getEl(id).value = '';
  });
  if (getEl('heatSigns')) getEl('heatSigns').value = 'Standing Heat';
  if (getEl('heatSubmitBtn')) getEl('heatSubmitBtn').innerText = 'Save Heat Record';
  if (getEl('heatCancelBtn')) getEl('heatCancelBtn').style.display = 'none';
}

function saveHeatRecord() {
  var tag = (getEl('heatCowTag') ? getEl('heatCowTag').value : '').trim();
  var dt = getEl('heatDate') ? getEl('heatDate').value : '';
  if (!tag || !dt) {
    if (typeof showAppToast === 'function') return showAppToast('Tag ID এবং তারিখ দিন!');
    return alert('Tag ID এবং তারিখ দিন!');
  }

  var expAi = getEl('heatExpAiDate') ? getEl('heatExpAiDate').value : '';
  if (!expAi) {
    var dObj = new Date(dt);
    if (!isNaN(dObj.getTime())) {
      dObj.setDate(dObj.getDate() + 21);
      expAi = dObj.toISOString().split('T')[0];
    }
  }

  var data = {
    tag: tag,
    date: dt,
    signs: getEl('heatSigns') ? getEl('heatSigns').value : 'Standing Heat',
    expAiDate: expAi,
    note: getEl('heatNote') ? getEl('heatNote').value.trim() : ''
  };

  if (typeof db !== 'undefined' && db) {
    if (eHeatKey) {
      db.ref('heat/' + eHeatKey).update(data);
    } else {
      db.ref('heat').push(data);
    }
  }
  if (typeof showAppToast === 'function') {
    showAppToast('হিট রেকর্ড সফলভাবে সেভ হয়েছে!');
  }
  cancelHeatEdit();
  renderHeatTable();
}

function renderHeatTable() {
  var body = getEl('heatTableBody');
  if (!body) return;
  var list = [];
  if (typeof farmStore !== 'undefined' && farmStore.heat) {
    for (var k in farmStore.heat) {
      if (farmStore.heat[k]) list.push({ key: k, data: farmStore.heat[k] });
    }
  }
  list.sort(function(a, b) { return (b.data.date || '').localeCompare(a.data.date || ''); });

  if (list.length === 0) {
    body.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#777;">কোনো হিট রেকর্ড নেই।</td></tr>';
    return;
  }

  var html = '';
  list.forEach(function(item) {
    var k = item.key, d = item.data;
    html += '<tr>' +
      '<td><strong>' + (d.tag || '-') + '</strong></td>' +
      '<td>' + (typeof formatDateBR === 'function' ? formatDateBR(d.date) : (d.date || '-')) + '</td>' +
      '<td><span class="badge badge-warning">' + (d.signs || '-') + '</span></td>' +
      '<td>' + (typeof formatDateBR === 'function' ? formatDateBR(d.expAiDate) : (d.expAiDate || '-')) + '</td>' +
      '<td>' + (d.note || '-') + '</td>' +
      '<td>' +
        '<button class="action-btn btn-info" onclick="editHeatRecord(\'' + k + '\')">Edit</button>' +
        '<button class="action-btn btn-danger" onclick="deleteRecord(\'heat\',\'' + k + '\')">Delete</button>' +
      '</td>' +
    '</tr>';
  });
  body.innerHTML = html;
}

// ড্যাশবোর্ডের ২১ দিনের হিট চেক অ্যালার্ট সমাধান (Breeding ট্যাবের সাথে সংযুক্ত)
window.resolveHeatCheck = function(brKey, newStatus) {
  if (typeof db !== 'undefined' && db) {
    db.ref('breeding/' + brKey).update({ status: newStatus, heatCheckResolved: true });
  } else if (typeof farmStore !== 'undefined' && farmStore.breeding && farmStore.breeding[brKey]) {
    farmStore.breeding[brKey].status = newStatus;
    farmStore.breeding[brKey].heatCheckResolved = true;
  }
  if (typeof showAppToast === 'function') {
    showAppToast('হিট চেক ফলাফল (' + newStatus + ') সেভ করা হয়েছে।');
  }
  if (typeof renderDashboardAlerts === 'function') {
    renderDashboardAlerts();
  }
};
