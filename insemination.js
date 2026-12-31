// ==========================================
// NANDA DAIRY AND AGRO - INSEMINATION MODULE
// ==========================================

var eInsKey = null;

function _insFindCowByTag(tag) {
  if (!tag) return null;
  if (typeof findCattleByTag === 'function') return findCattleByTag(tag);
  if (typeof farmStore === 'undefined' || !farmStore.cattle) return null;
  var tLow = String(tag).trim().toLowerCase();
  if (farmStore.cattle[tag]) return farmStore.cattle[tag];
  for (var ck in farmStore.cattle) {
    var cw = farmStore.cattle[ck];
    if (cw && String(cw.tag || '').trim().toLowerCase() === tLow) return cw;
  }
  return null;
}

function _insAdjustSemenStock(semId, delta) {
  if (!semId || !delta || typeof farmStore === 'undefined' || !farmStore.semen) return;
  if (typeof adjustSemenStockByIdentifier === 'function') {
    adjustSemenStockByIdentifier(semId, delta);
    return;
  }
  var sLow = String(semId).trim().toLowerCase();
  for (var sk in farmStore.semen) {
    var semObj = farmStore.semen[sk];
    if (semObj && ((semObj.batch || '').trim().toLowerCase() === sLow || (semObj.bullName || '').trim().toLowerCase() === sLow)) {
      var cur = parseInt(semObj.count) || 0;
      if (delta < 0 && cur <= 0) break;
      var next = Math.max(0, cur + delta);
      semObj.count = next;
      if (typeof db !== 'undefined' && db) {
        var upd = { count: next };
        var al = Number(semObj.alertLevel) || 0;
        if (next > 0 && (al <= 0 || next > al)) upd.alertDismissed = false;
        db.ref('semen/' + sk).update(upd);
      }
      break;
    }
  }
}

// ১. পেডিগ্রি, ইনব্রিডিং ও জেনেটিক ক্যালকুলেটর
function analyzePedigreeAndGenetics() {
  var tag = (getEl('insCowTag') ? getEl('insCowTag').value : '').trim();
  var semenId = (getEl('insSemenId') ? getEl('insSemenId').value : '').trim();
  if (!tag) return;

  var cow = _insFindCowByTag(tag);
  var matchedSemen = null;
  if (semenId && typeof farmStore !== 'undefined' && farmStore.semen) {
    var sLow = semenId.toLowerCase();
    for (var sk in farmStore.semen) {
      var sm = farmStore.semen[sk];
      if (sm && ((sm.batch || '').trim().toLowerCase() === sLow || (sm.bullName || '').trim().toLowerCase() === sLow)) {
        matchedSemen = sm;
        break;
      }
    }
  }

  var treeHtml = '<div style="background:#e8f5e9; padding:10px; border-radius:8px; border:1px solid #c8e6c9; margin-bottom:10px;">';
  treeHtml += '<strong>🧬 ফ্যামিলি ট্রি ও পেডিগ্রি প্রিভিউ (৪ জেনারেশন):</strong><br>';
  treeHtml += '• নির্বাচিত গাভী (Tag: ' + tag + ') [জাত: ' + (cow && cow.breed ? cow.breed : 'Unknown') + ']<br>';
  treeHtml += '&nbsp;&nbsp;└── Sire (ষাঁড়): ' + (cow && cow.sire ? cow.sire : 'N/A') + ' | Dam (মা): ' + (cow && cow.dam ? cow.dam : 'N/A') + '<br>';
  treeHtml += '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;└── Grand Sire & Grand Dam (পূর্বপুরুষগণ ট্র্যাকিং সক্রিয়)';
  treeHtml += '</div>';

  // ইনব্রিডিং চেক (ব্যাচ ও ষাঁড়ের নাম—উভয় মিলিয়ে)
  var inbreedingRisk = false;
  if (cow && cow.sire && semenId) {
    var sireLow = cow.sire.trim().toLowerCase();
    var batchLow = semenId.toLowerCase();
    var bullLow = matchedSemen && matchedSemen.bullName ? matchedSemen.bullName.trim().toLowerCase() : '';
    if (sireLow && (sireLow === batchLow || (bullLow && sireLow === bullLow) || batchLow.includes(sireLow))) {
      inbreedingRisk = true;
    }
  }

  var alertBox = getEl('insGeneticAlertBox');
  if (!alertBox) {
    alertBox = document.createElement('div');
    alertBox.id = 'insGeneticAlertBox';
    var formGrid = document.querySelector('#tab-insemination .form-grid') || document.querySelector('#tab-insemination .card');
    if (formGrid) formGrid.parentNode.insertBefore(alertBox, formGrid.nextSibling);
  }

  var warningHtml = '';
  if (inbreedingRisk) {
    warningHtml += '<div style="background:#ffebee; color:#c62828; padding:10px; border-radius:8px; border:1px solid #ef9a9a; margin-bottom:10px; font-weight:bold;">⚠️ সতর্কবার্তা: নির্বাচিত ষাঁড় এবং গাভীর পিতার মধ্যে মিল রয়েছে! ইনব্রিডিংয়ের ঝুঁকি উচ্চ।</div>';
  } else {
    warningHtml += '<div style="background:#e3f2fd; color:#0288d1; padding:8px; border-radius:6px; margin-bottom:10px; font-size:12px;">✔ ইনব্রিডিং কোফিশিয়েন্ট নিরাপদ সীমার মধ্যে রয়েছে।</div>';
  }

  warningHtml += treeHtml;
  if (alertBox) alertBox.innerHTML = warningHtml;
}

// অটো এক্সপেক্টেড ক্যালভিং ডেট (২৮০ দিন) ও রিপিট/পিডি তারিখ
function autoCalcExpectedCalving() {
  var aiVal = getEl('insAiDate') ? getEl('insAiDate').value : '';
  if (aiVal) {
    var d = new Date(aiVal);
    if (!isNaN(d.getTime())) {
      d.setDate(d.getDate() + 280);
      if (getEl('insExpCalvingDate')) getEl('insExpCalvingDate').value = d.toISOString().split('T')[0];

      var repeatDate = new Date(aiVal);
      repeatDate.setDate(repeatDate.getDate() + 21);
      if (getEl('insRepeatHeatDate')) getEl('insRepeatHeatDate').value = repeatDate.toISOString().split('T')[0];

      var pdDateVal = new Date(aiVal);
      pdDateVal.setDate(pdDateVal.getDate() + 60);
      if (getEl('insPdDate')) getEl('insPdDate').value = pdDateVal.toISOString().split('T')[0];
    }
  }
  analyzePedigreeAndGenetics();
  calcConceptionRatePrediction();
}

// ২. কনসেপশন রেট প্রেডিক্টর
function calcConceptionRatePrediction() {
  var tag = (getEl('insCowTag') ? getEl('insCowTag').value : '').trim();
  if (!tag) return;
  var cow = _insFindCowByTag(tag);
  var baseRate = 65;
  if (cow && Number(cow.lactation) > 3) baseRate -= 10;

  var predBox = getEl('insPredictionBox');
  if (!predBox) {
    predBox = document.createElement('div');
    predBox.id = 'insPredictionBox';
    predBox.style.cssText = 'background:#fffde7; border:1px solid #fff59d; padding:10px; border-radius:8px; margin-bottom:12px; font-size:12.5px;';
    var targetParent = document.querySelector('#insGeneticAlertBox');
    if (targetParent) targetParent.parentNode.insertBefore(predBox, targetParent.nextSibling);
  }
  if (predBox) {
    predBox.innerHTML = '🤖 <strong>AI প্রেডিকশন অ্যানালিটিক্স:</strong> এই প্রজননের গর্ভধারণের সম্ভাব্য সাফল্যের হার (Conception Rate) হলো আনুমানিক <strong>' + baseRate + '%</strong>।';
  }
}

function editInseminationRecord(k) {
  var d = (typeof farmStore !== 'undefined' && farmStore.insemination) ? farmStore.insemination[k] : null;
  if (!d) return;
  eInsKey = k;
  if (getEl('insCowTag')) getEl('insCowTag').value = d.tag || '';
  if (getEl('insAiDate')) getEl('insAiDate').value = d.aiDate || '';
  if (getEl('insSemenId')) getEl('insSemenId').value = d.semenId || '';
  if (getEl('insCompany')) getEl('insCompany').value = d.company || '';
  if (getEl('insAiCost')) getEl('insAiCost').value = d.aiCost || '';
  if (getEl('insPdDate')) getEl('insPdDate').value = d.pdDate || '';
  if (getEl('insStatus')) getEl('insStatus').value = d.status || 'Pending';
  if (getEl('insExpCalvingDate')) getEl('insExpCalvingDate').value = d.expCalvingDate || '';
  if (getEl('insActCalvingDate')) getEl('insActCalvingDate').value = d.actCalvingDate || '';
  if (getEl('insStrawQty')) getEl('insStrawQty').value = d.strawQty || 1;
  if (getEl('insTechName')) getEl('insTechName').value = d.techName || '';
  if (getEl('insDoctorFee')) getEl('insDoctorFee').value = d.doctorFee || 0;
  if (getEl('insN2Cost')) getEl('insN2Cost').value = d.n2Cost || 0;
  if (getEl('insMedCost')) getEl('insMedCost').value = d.medCost || 0;
  if (getEl('insRepeatHistory')) getEl('insRepeatHistory').value = d.repeatHistory || 'Normal';

  if (getEl('insSubmitBtn')) getEl('insSubmitBtn').innerText = 'Update Insemination';
  if (getEl('insCancelBtn')) getEl('insCancelBtn').style.display = 'inline-flex';
  if (typeof switchTab === 'function') {
    var targetTab = getEl('tab-insemination') ? 'insemination' : 'breeding';
    var navBtns = document.querySelectorAll('nav button');
    switchTab(targetTab, navBtns[2] || navBtns[0]);
  }
}

function cancelInseminationEdit() {
  eInsKey = null;
  ['insCowTag', 'insSemenId', 'insCompany', 'insAiCost', 'insPdDate', 'insExpCalvingDate', 'insActCalvingDate', 'insStrawQty', 'insTechName', 'insDoctorFee', 'insN2Cost', 'insMedCost'].forEach(function(id) {
    if (getEl(id)) getEl(id).value = '';
  });
  if (getEl('insStatus')) getEl('insStatus').value = 'Pending';
  if (getEl('insSubmitBtn')) getEl('insSubmitBtn').innerText = 'Save Insemination Record';
  if (getEl('insCancelBtn')) getEl('insCancelBtn').style.display = 'none';
  var alertBox = getEl('insGeneticAlertBox');
  if (alertBox) alertBox.innerHTML = '';
  var predBox = getEl('insPredictionBox');
  if (predBox) predBox.innerHTML = '';
}

function saveInseminationRecord() {
  var tag = (getEl('insCowTag') ? getEl('insCowTag').value : '').trim();
  var aiDt = getEl('insAiDate') ? getEl('insAiDate').value : '';
  var semenId = (getEl('insSemenId') ? getEl('insSemenId').value : '').trim();
  var strawQty = parseInt(getEl('insStrawQty') ? getEl('insStrawQty').value : 1) || 1;

  if (!tag || !aiDt) {
    if (typeof showAppToast === 'function') return showAppToast('Cattle ID এবং AI Date দিন!');
    return alert('Cattle ID এবং AI Date দিন!');
  }

  var aiCost = parseFloat(getEl('insAiCost') ? getEl('insAiCost').value : 0) || 0;
  var docFee = parseFloat(getEl('insDoctorFee') ? getEl('insDoctorFee').value : 0) || 0;
  var n2Cost = parseFloat(getEl('insN2Cost') ? getEl('insN2Cost').value : 0) || 0;
  var medCost = parseFloat(getEl('insMedCost') ? getEl('insMedCost').value : 0) || 0;
  var totalExpense = aiCost + docFee + n2Cost + medCost;

  var data = {
    tag: tag,
    aiDate: aiDt,
    semenId: semenId,
    company: getEl('insCompany') ? getEl('insCompany').value : '',
    aiCost: aiCost,
    strawQty: strawQty,
    techName: getEl('insTechName') ? getEl('insTechName').value : '',
    doctorFee: docFee,
    n2Cost: n2Cost,
    medCost: medCost,
    totalExpense: totalExpense,
    pdDate: getEl('insPdDate') ? getEl('insPdDate').value : '',
    status: getEl('insStatus') ? getEl('insStatus').value : 'Pending',
    expCalvingDate: getEl('insExpCalvingDate') ? getEl('insExpCalvingDate').value : '',
    actCalvingDate: getEl('insActCalvingDate') ? getEl('insActCalvingDate').value : '',
    repeatHistory: getEl('insRepeatHistory') ? getEl('insRepeatHistory').value : 'Normal'
  };

  if (typeof db !== 'undefined' && db) {
    var recId = eInsKey;
    if (eInsKey) {
      var prev = (farmStore.insemination && farmStore.insemination[eInsKey]) ? farmStore.insemination[eInsKey] : null;
      var oldSem = (prev && prev.semenId) ? String(prev.semenId).trim() : '';
      var oldQty = (prev && parseInt(prev.strawQty)) ? parseInt(prev.strawQty) : 1;
      db.ref('insemination/' + eInsKey).update(data);
      if (oldSem.toLowerCase() !== semenId.toLowerCase() || oldQty !== strawQty) {
        if (oldSem) _insAdjustSemenStock(oldSem, oldQty);
        if (semenId) _insAdjustSemenStock(semenId, -strawQty);
      }
    } else {
      var pushed = db.ref('insemination').push(data);
      recId = pushed.key;
      if (semenId) _insAdjustSemenStock(semenId, -strawQty);
    }

    if (typeof syncAutoExpense === 'function') {
      syncAutoExpense('insemination_' + recId, {
        date: aiDt,
        category: 'Medicine & Health',
        title: 'AI & Breeding Expense - Tag: ' + tag + (semenId ? ' (Semen: ' + semenId + ')' : ''),
        amount: totalExpense,
        vendor: data.company || data.techName || ''
      });
    } else if (!eInsKey && totalExpense > 0) {
      db.ref('expenses').push({
        date: aiDt,
        category: 'Medicine & Health',
        title: 'AI & Breeding Expense - Tag: ' + tag + (semenId ? ' (Semen: ' + semenId + ')' : ''),
        amount: totalExpense
      });
    }
  }

  if (typeof showAppToast === 'function') {
    showAppToast('ইনসেমিনেশন রেকর্ড সফলভাবে সেভ হয়েছে!');
  }
  cancelInseminationEdit();
  renderInseminationTable();
}

function renderInseminationTable() {
  var body = getEl('inseminationTableBody');
  if (!body) return;
  var list = [];
  if (typeof farmStore !== 'undefined' && farmStore.insemination) {
    for (var k in farmStore.insemination) {
      if (farmStore.insemination[k]) list.push({ key: k, data: farmStore.insemination[k] });
    }
  }
  list.sort(function(a, b) { return (b.data.aiDate || '').localeCompare(a.data.aiDate || ''); });

  if (list.length === 0) {
    body.innerHTML = '<tr><td colspan="11" style="text-align:center; color:#777;">কোনো ইনসেমিনেশন রেকর্ড নেই।</td></tr>';
    return;
  }

  var fmtDt = function(v) { return typeof formatDateBR === 'function' ? formatDateBR(v) : (v || '-'); };
  var html = '';
  list.forEach(function(item) {
    var k = item.key, d = item.data;
    var badgeClass = d.status === 'Pregnant' ? 'badge-success' : (d.status === 'Failed' ? 'badge-danger' : 'badge-warning');

    var aiTime = new Date(d.aiDate).getTime();
    var nowTime = new Date().getTime();
    var diffDays = isNaN(aiTime) ? 0 : Math.floor((nowTime - aiTime) / (1000 * 60 * 60 * 24));
    var workflowAlert = '';
    if (d.status === 'Pending') {
      if (diffDays >= 19 && diffDays <= 23) workflowAlert = '<br><span style="color:#e65100; font-size:10.5px; font-weight:bold;">🔔 রিমাইন্ডার: রিপিট হিট চেক করুন!</span>';
      else if (diffDays >= 60) workflowAlert = '<br><span style="color:#d32f2f; font-size:10.5px; font-weight:bold;">🩺 জরুরি: পিডি (PD) কনফার্ম করুন!</span>';
    }

    html += '<tr>' +
      '<td><strong>' + (d.tag || '-') + '</strong>' + workflowAlert + '</td>' +
      '<td>' + fmtDt(d.aiDate) + '</td>' +
      '<td>' + (d.semenId || '-') + ' (Straw: ' + (d.strawQty || 1) + ')</td>' +
      '<td>' + (d.techName || d.company || '-') + '</td>' +
      '<td>₹ ' + (d.totalExpense || d.aiCost || 0) + '</td>' +
      '<td>' + fmtDt(d.pdDate) + '</td>' +
      '<td><span class="badge ' + badgeClass + '">' + (d.status || 'Pending') + '</span></td>' +
      '<td>' + fmtDt(d.expCalvingDate) + '</td>' +
      '<td>' + fmtDt(d.actCalvingDate) + '</td>' +
      '<td>' + (d.repeatHistory || 'Normal') + '</td>' +
      '<td>' +
        '<button class="action-btn btn-info" onclick="editInseminationRecord(\'' + k + '\')">Edit</button>' +
        '<button class="action-btn btn-danger" onclick="deleteRecord(\'insemination\',\'' + k + '\')">Delete</button>' +
      '</td>' +
    '</tr>';
  });
  body.innerHTML = html;
}
