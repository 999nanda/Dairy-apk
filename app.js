// ============================================================================
// Nanda Dairy And Agro - Enterprise Farm ERP (app.js)
// Complete Updated Modular app.js (All Original Features + New Upgrades)
// Include in index.html right before </body>:
//   <script src="app.js"></script>
// ============================================================================

    function getEl(id) {
      return document.getElementById(id);
    }

    var firebaseConfig = {
      apiKey: "AIzaSyAtmDkYLV6rh4jfJT2OPJZ5_R4c99S8-t4",
      authDomain: "nanda-dairy-agro-b5888.firebaseapp.com",
      databaseURL: "https://nanda-dairy-agro-b5888-default-rtdb.firebaseio.com",
      projectId: "nanda-dairy-agro-b5888",
      storageBucket: "nanda-dairy-agro-b5888.firebasestorage.app",
      messagingSenderId: "284932687587",
      appId: "1:284932687587:web:1613d832d65dabfb5f67d6"
    };

    var db = null;
    try {
      if (window.firebase && !firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
      }
      if (window.firebase) {
        db = firebase.database();
      }
    } catch (e) {
      console.log(e);
    }

    window.formatDateBR = function(dtStr) {
      if (!dtStr || dtStr === '-') return '-';
      var clean = String(dtStr).trim();
      if (clean === 'শুরু') return 'শুরু';
      var parts = clean.split('-');
      if (parts.length === 3) {
        if (parts[0].length === 4) {
          return parts[2] + '-' + parts[1] + '-' + parts[0];
        }
        return clean;
      }
      return clean;
    };

    window.getCurrentTimeBR = function() {
      var d = new Date();
      var hours = d.getHours();
      var minutes = d.getMinutes();
      var ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; 
      minutes = minutes < 10 ? '0' + minutes : minutes;
      return hours + ':' + minutes + ' ' + ampm;
    };

    window.parseDateToTime = function(dtStr) {
      if (!dtStr || dtStr === '-' || dtStr === 'শুরু') return 0;
      var clean = String(dtStr).trim();
      var parts = clean.split('-');
      if (parts.length === 3 && parts[2].length === 4) {
        clean = parts[2] + '-' + parts[1] + '-' + parts[0];
      }
      var t = new Date(clean).getTime();
      return isNaN(t) ? 0 : t;
    };

    // Universal Mobile + Desktop Safe File Download Engine (CSV, Word, Text, JSON, HTML)
    (function() {
      var blobRegistry = {};
      var origCreateObjectURL = URL.createObjectURL.bind(URL);
      URL.createObjectURL = function(obj) {
        var u = origCreateObjectURL(obj);
        if (obj instanceof Blob) {
          blobRegistry[u] = obj;
          setTimeout(function() { delete blobRegistry[u]; }, 180000);
        }
        return u;
      };

      function sanitizeDownloadName(name) {
        return String(name || 'Nanda_Dairy_File').replace(/[\\/:*?"<>|]+/g, '_').trim();
      }

      function dataUriToBlob(dataUri) {
        var commaIdx = dataUri.indexOf(',');
        if (commaIdx === -1) return null;
        var meta = dataUri.slice(5, commaIdx);
        var raw = dataUri.slice(commaIdx + 1);
        var mime = (meta.split(';')[0] || 'application/octet-stream').trim();
        var isBase64 = /;base64/i.test(meta);
        if (isBase64) {
          var bin = atob(raw);
          var arr = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          return new Blob([arr], { type: mime });
        }
        var decoded = raw;
        try { decoded = decodeURIComponent(raw); }
        catch (e1) {
          try { decoded = decodeURI(raw); } catch (e2) { decoded = raw; }
        }
        return new Blob([decoded], { type: mime });
      }

      function buildShareableFile(blob, fileName) {
        if (!blob || typeof File === 'undefined' || !navigator.share) return null;
        var ext = (fileName.split('.').pop() || '').toLowerCase();
        var candidates = [];
        var baseMime = String(blob.type || '').split(';')[0].trim();
        if (baseMime) candidates.push({ mime: baseMime, name: fileName });
        if (ext === 'csv') candidates.push({ mime: 'text/csv', name: fileName }, { mime: 'text/plain', name: fileName });
        else if (ext === 'txt') candidates.push({ mime: 'text/plain', name: fileName });
        else if (ext === 'doc') candidates.push({ mime: 'application/msword', name: fileName }, { mime: 'text/html', name: fileName.replace(/\.doc$/i, '.html') }, { mime: 'text/plain', name: fileName.replace(/\.doc$/i, '.txt') });
        else if (ext === 'json') candidates.push({ mime: 'application/json', name: fileName }, { mime: 'text/plain', name: fileName });
        else candidates.push({ mime: 'text/plain', name: fileName });

        for (var i = 0; i < candidates.length; i++) {
          try {
            var f = new File([blob], candidates[i].name, { type: candidates[i].mime });
            if (!navigator.canShare || navigator.canShare({ files: [f] })) {
              return f;
            }
          } catch (e) {}
        }
        return null;
      }

      function openMobileFilePreview(blob, fileName) {
        if (!blob) return;
        var reader = new FileReader();
        reader.onload = function() {
          var text = String(reader.result || '').replace(/^\uFEFF/, '');
          var isHtmlDoc = /\.doc$|\.html?$/i.test(fileName) && /<html|<table|<body/i.test(text);

          var old = document.getElementById('nandaMobilePreviewModal');
          if (old && old.parentNode) old.parentNode.removeChild(old);

          var overlay = document.createElement('div');
          overlay.id = 'nandaMobilePreviewModal';
          overlay.style.cssText = 'position:fixed; inset:0; z-index:100000; background:rgba(0,0,0,0.72); display:flex; align-items:center; justify-content:center; padding:10px;';

          var box = document.createElement('div');
          box.style.cssText = 'background:#fff; width:100%; max-width:680px; max-height:90vh; border-radius:12px; display:flex; flex-direction:column; overflow:hidden; font-family:Segoe UI,sans-serif;';

          var hdr = document.createElement('div');
          hdr.style.cssText = 'background:#1b5e20; color:#fff; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; gap:8px;';
          var ttl = document.createElement('div');
          ttl.style.cssText = 'font-size:13px; font-weight:700; word-break:break-all;';
          ttl.textContent = '📄 ' + fileName;
          var cls = document.createElement('button');
          cls.textContent = '✕';
          cls.style.cssText = 'background:rgba(255,255,255,0.2); border:none; color:#fff; width:28px; height:28px; border-radius:50%; cursor:pointer; font-weight:bold; flex-shrink:0;';
          cls.onclick = function() { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); };
          hdr.appendChild(ttl);
          hdr.appendChild(cls);

          var body = document.createElement('div');
          body.style.cssText = 'padding:12px; overflow:auto; flex:1; font-size:12.5px; color:#222;';
          if (isHtmlDoc) {
            body.innerHTML = text;
          } else {
            var pre = document.createElement('pre');
            pre.style.cssText = 'white-space:pre-wrap; word-break:break-word; font-family:monospace; font-size:12px; margin:0;';
            pre.textContent = text;
            body.appendChild(pre);
          }

          var ftr = document.createElement('div');
          ftr.style.cssText = 'padding:10px 12px; border-top:1px solid #e0e0e0; display:flex; gap:8px; flex-wrap:wrap; background:#f8faf8;';

          var copyBtn = document.createElement('button');
          copyBtn.textContent = '📋 কপি করুন';
          copyBtn.style.cssText = 'flex:1; background:#1b5e20; color:#fff; border:none; padding:9px 10px; border-radius:8px; font-size:12.5px; font-weight:700; cursor:pointer;';
          copyBtn.onclick = function() {
            var plain = isHtmlDoc ? (body.innerText || text) : text;
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(plain).then(function() {
                if (typeof showAppToast === 'function') showAppToast('সম্পূর্ণ তথ্য কপি হয়েছে!');
              }).catch(function() {});
            } else {
              var ta = document.createElement('textarea');
              ta.value = plain;
              document.body.appendChild(ta);
              ta.select();
              try { document.execCommand('copy'); } catch (e) {}
              document.body.removeChild(ta);
              if (typeof showAppToast === 'function') showAppToast('সম্পূর্ণ তথ্য কপি হয়েছে!');
            }
          };

          var printBtn = document.createElement('button');
          printBtn.textContent = '🖨️ প্রিন্ট / Save PDF';
          printBtn.style.cssText = 'flex:1; background:#0288d1; color:#fff; border:none; padding:9px 10px; border-radius:8px; font-size:12.5px; font-weight:700; cursor:pointer;';
          printBtn.onclick = function() {
            var w = window.open('', '_blank');
            if (w) {
              w.document.write(isHtmlDoc ? text : ('<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + fileName + '</title></head><body><pre style="font-family:sans-serif; white-space:pre-wrap;">' + text.replace(/</g, '&lt;') + '</pre></body></html>'));
              w.document.close();
              setTimeout(function() { w.print(); }, 250);
            } else {
              window.print();
            }
          };

          ftr.appendChild(copyBtn);
          ftr.appendChild(printBtn);

          box.appendChild(hdr);
          box.appendChild(body);
          box.appendChild(ftr);
          overlay.appendChild(box);
          document.body.appendChild(overlay);
        };
        reader.readAsText(blob, 'UTF-8');
      }

      function showMobileDownloadBar(octetBlobUrl, blob, fileName) {
        var existing = document.getElementById('nandaMobileDownloadBar');
        if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

        var bar = document.createElement('div');
        bar.id = 'nandaMobileDownloadBar';
        bar.style.cssText = 'position:fixed; left:10px; right:10px; bottom:14px; z-index:99999; background:#1b5e20; color:#fff; padding:12px 14px; border-radius:12px; box-shadow:0 8px 24px rgba(0,0,0,0.38); display:flex; flex-direction:column; gap:8px; font-family:Segoe UI,sans-serif; max-width:480px; margin:0 auto;';

        var topRow = document.createElement('div');
        topRow.style.cssText = 'display:flex; justify-content:space-between; align-items:center; gap:8px;';
        var label = document.createElement('div');
        label.style.cssText = 'font-size:12.5px; font-weight:700; word-break:break-all;';
        label.textContent = '📄 ' + fileName;
        var closeBtn = document.createElement('button');
        closeBtn.textContent = '✕';
        closeBtn.style.cssText = 'background:rgba(255,255,255,0.2); border:none; color:#fff; width:26px; height:26px; border-radius:50%; cursor:pointer; font-weight:bold; flex-shrink:0;';
        closeBtn.onclick = function() { if (bar.parentNode) bar.parentNode.removeChild(bar); };
        topRow.appendChild(label);
        topRow.appendChild(closeBtn);

        var btnRow = document.createElement('div');
        btnRow.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';

        // 1. Direct Download (Native APK Bridge -> clean blob: octet-stream for Chrome/PWA)
        var dlLink = document.createElement('a');
        dlLink.href = octetBlobUrl;
        dlLink.download = fileName;
        dlLink.rel = 'noopener';
        dlLink.setAttribute('data-nanda-direct', '1');
        dlLink.textContent = '📥 ডাউনলোড';
        dlLink.style.cssText = 'flex:1; min-width:90px; text-align:center; background:#ffffff; color:#1b5e20; text-decoration:none; padding:8px 8px; border-radius:8px; font-size:12px; font-weight:700;';
        dlLink.onclick = function(ev) {
          if (blob && tryNativeApkDownload(blob, fileName)) {
            ev.preventDefault();
            return false;
          }
        };
        btnRow.appendChild(dlLink);

        // 2. Native Android/iOS Share / Save to Files / Drive / WhatsApp (with text fallback if file share rejected)
        if (navigator.share && blob) {
          var shareFile = buildShareableFile(blob, fileName);
          var shareBtn = document.createElement('button');
          shareBtn.textContent = '📤 Share / Save';
          shareBtn.style.cssText = 'flex:1; min-width:105px; background:#ffca28; color:#1b5e20; border:none; padding:8px 8px; border-radius:8px; font-size:12px; font-weight:700; cursor:pointer;';
          shareBtn.onclick = function() {
            if (shareFile) {
              navigator.share({ files: [shareFile], title: fileName }).catch(function(err) {
                if (err && err.name === 'AbortError') return;
                var rd = new FileReader();
                rd.onload = function() {
                  navigator.share({ title: fileName, text: String(rd.result || '').replace(/^\uFEFF/, '').slice(0, 15000) }).catch(function() {});
                };
                rd.readAsText(blob, 'UTF-8');
              });
            } else {
              var rd2 = new FileReader();
              rd2.onload = function() {
                navigator.share({ title: fileName, text: String(rd2.result || '').replace(/^\uFEFF/, '').slice(0, 15000) }).catch(function() {});
              };
              rd2.readAsText(blob, 'UTF-8');
            }
          };
          btnRow.appendChild(shareBtn);
        }

        // 3. In-app View / Copy / Print PDF fallback (works 100% even in strict WebViews / APKs)
        if (blob) {
          var viewBtn = document.createElement('button');
          viewBtn.textContent = '👁️ দেখুন / কপি';
          viewBtn.style.cssText = 'flex:1; min-width:95px; background:#e3f2fd; color:#0d47a1; border:none; padding:8px 8px; border-radius:8px; font-size:12px; font-weight:700; cursor:pointer;';
          viewBtn.onclick = function() {
            openMobileFilePreview(blob, fileName);
          };
          btnRow.appendChild(viewBtn);
        }

        bar.appendChild(topRow);
        bar.appendChild(btnRow);
        document.body.appendChild(bar);

        setTimeout(function() {
          if (bar.parentNode) bar.parentNode.removeChild(bar);
        }, 45000);
      }

      function blobToBase64(blob, cb) {
        try {
          var reader = new FileReader();
          reader.onloadend = function() {
            var res = String(reader.result || '');
            var idx = res.indexOf(',');
            cb(idx !== -1 ? res.slice(idx + 1) : res);
          };
          reader.onerror = function() { cb(''); };
          reader.readAsDataURL(blob);
        } catch (e) {
          cb('');
        }
      }

      function inferMimeType(fileName, blob) {
        var bType = (blob && blob.type) ? String(blob.type).split(';')[0].trim() : '';
        if (bType && bType !== 'application/octet-stream') return bType;
        var ext = (String(fileName || '').split('.').pop() || '').toLowerCase();
        if (ext === 'csv') return 'text/csv';
        if (ext === 'doc') return 'application/msword';
        if (ext === 'pdf') return 'application/pdf';
        if (ext === 'json') return 'application/json';
        if (ext === 'txt') return 'text/plain';
        if (ext === 'html' || ext === 'htm') return 'text/html';
        return 'application/octet-stream';
      }

      function tryNativeApkDownload(blob, fileName) {
        if (!blob) return false;
        var mime = inferMimeType(fileName, blob);

        // 1. Android WebView JavascriptInterface (AndroidDownloader.saveBase64File)
        if (window.AndroidDownloader && typeof window.AndroidDownloader.saveBase64File === 'function') {
          blobToBase64(blob, function(b64) {
            if (!b64) return;
            try {
              window.AndroidDownloader.saveBase64File(b64, fileName, mime);
              if (typeof showAppToast === 'function') showAppToast('✅ ডাউনলোড হয়েছে: ' + fileName);
            } catch (e) {
              console.error('AndroidDownloader error:', e);
            }
          });
          return true;
        }

        // 2. Capacitor Filesystem (+ Share if available)
        if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
          blobToBase64(blob, function(b64) {
            if (!b64) return;
            try {
              var fs = window.Capacitor.Plugins.Filesystem;
              fs.writeFile({
                path: fileName,
                data: b64,
                directory: 'DOCUMENTS'
              }).then(function(res) {
                if (typeof showAppToast === 'function') showAppToast('✅ ফাইল সেভ হয়েছে (Documents): ' + fileName);
                if (window.Capacitor.Plugins.Share && res && res.uri) {
                  window.Capacitor.Plugins.Share.share({ title: fileName, url: res.uri }).catch(function() {});
                }
              }).catch(function() {
                fs.writeFile({
                  path: fileName,
                  data: b64,
                  directory: 'CACHE'
                }).then(function(res2) {
                  if (window.Capacitor.Plugins.Share && res2 && res2.uri) {
                    window.Capacitor.Plugins.Share.share({ title: fileName, url: res2.uri }).catch(function() {});
                  }
                }).catch(function() {});
              });
            } catch (e) {
              console.error('Capacitor download error:', e);
            }
          });
          return true;
        }

        return false;
      }

      var origAnchorClick = HTMLAnchorElement.prototype.click;

      window.downloadFileSafeBlob = function(blob, fileName, existingBlobUrl) {
        var cleanName = sanitizeDownloadName(fileName);
        var isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') || (window.innerWidth <= 820 && ('ontouchstart' in window));

        // If running inside custom Android APK (WebView bridge / Capacitor), save natively to Downloads/Documents
        if (blob && tryNativeApkDownload(blob, cleanName)) {
          return;
        }

        // Force octet-stream on mobile so Android Chrome downloads instead of opening/ignoring
        var dlBlob = (isMobile && blob) ? new Blob([blob], { type: 'application/octet-stream' }) : blob;
        var url = dlBlob ? origCreateObjectURL(dlBlob) : existingBlobUrl;
        if (blob && url) blobRegistry[url] = blob;

        var safeA = document.createElement('a');
        safeA.href = url;
        safeA.download = cleanName;
        safeA.rel = 'noopener';
        safeA.style.display = 'none';
        safeA.setAttribute('data-nanda-direct', '1');
        document.body.appendChild(safeA);

        try {
          origAnchorClick.call(safeA);
        } catch (e) {
          try { window.open(url, '_blank'); } catch (e2) {}
        }

        if (isMobile) {
          showMobileDownloadBar(url, blob, cleanName);
        }

        setTimeout(function() {
          if (safeA.parentNode) safeA.parentNode.removeChild(safeA);
          if (dlBlob) {
            try { URL.revokeObjectURL(url); } catch (e) {}
          }
        }, 90000);
      };

      HTMLAnchorElement.prototype.click = function() {
        var dlAttr = this.getAttribute('download');
        var hrefAttr = this.getAttribute('href') || '';
        if (dlAttr && !this.getAttribute('data-nanda-direct') && (hrefAttr.indexOf('data:') === 0 || hrefAttr.indexOf('blob:') === 0)) {
          var cleanName = sanitizeDownloadName(dlAttr);
          if (hrefAttr.indexOf('data:') === 0) {
            var convertedBlob = dataUriToBlob(hrefAttr);
            if (convertedBlob) {
              window.downloadFileSafeBlob(convertedBlob, cleanName, null);
              return;
            }
          } else if (hrefAttr.indexOf('blob:') === 0) {
            var knownBlob = blobRegistry[hrefAttr] || null;
            window.downloadFileSafeBlob(knownBlob, cleanName, hrefAttr);
            return;
          }
        }
        return origAnchorClick.apply(this, arguments);
      };
    })();

    window.getPaymentsArray = function(payments) {
      if (!payments) return [];
      if (Array.isArray(payments)) return payments;
      if (typeof payments === 'object') return Object.values(payments);
      return [];
    };

    window.switchTab = function(tab, btn) {
      var contents = document.querySelectorAll('.tab-content');
      for (var i = 0; i < contents.length; i++) {
        contents[i].style.display = 'none';
      }

      var navBtns = document.querySelectorAll('nav button');
      for (var j = 0; j < navBtns.length; j++) {
        navBtns[j].classList.remove('active');
      }

      var target = getEl('tab-' + tab);
      if (target) {
        target.style.display = 'block';
      }
      if (tab === 'backup' && typeof renderBackupSummary === 'function') {
        renderBackupSummary();
      }

      var activeBtn = btn || (window.event && window.event.target ? window.event.target : null);
      if (activeBtn && activeBtn.classList) {
        activeBtn.classList.add('active');
        try { activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); } catch (e) {}
      }
    };

    window.clearLoginError = function() {
      var errEl = getEl('loginErr');
      if (errEl) errEl.innerText = '';
    };

    window.handleLoginIdKey = function(event) {
      if (event.key === 'Enter' || event.keyCode === 13) {
        event.preventDefault();
        window.doLogin(true);
      }
    };

    window.handleLoginPassKey = function(event) {
      if (event.key === 'Enter' || event.keyCode === 13) {
        event.preventDefault();
        window.doLogin(false);
      }
    };

    window.doLogin = function(fromIdEnter) {
      var idEl = getEl('loginId');
      var passEl = getEl('loginPass');
      var errEl = getEl('loginErr');
      var uRaw = (idEl ? idEl.value : '').trim();
      var u = uRaw.toLowerCase();
      var p = (passEl ? passEl.value : '').trim();

      var focusField = function(el, selectAll) {
        if (!el) return;
        el.removeAttribute('readonly');
        el.focus();
        if (selectAll && typeof el.select === 'function') {
          try { el.select(); } catch (e) {}
        }
        setTimeout(function() {
          el.removeAttribute('readonly');
          el.focus();
          if (selectAll && typeof el.select === 'function') {
            try { el.select(); } catch (e) {}
          }
        }, 20);
      };

      if (!uRaw) {
        if (errEl) errEl.innerText = 'অনুগ্রহ করে User ID লিখুন!';
        focusField(idEl, false);
        return;
      }

      var isIdValid = (u === 'nanda');
      var isPassValid = (p === '1234');

      if (isIdValid && !p) {
        if (errEl) errEl.innerText = fromIdEnter ? '' : 'অনুগ্রহ করে Password লিখুন!';
        focusField(passEl, false);
        return;
      }

      if (isIdValid && isPassValid) {
        try { localStorage.setItem('nanda_auth_status', 'logged_in'); } catch (e) {}
        if (errEl) errEl.innerText = '';
        getEl('loginScreen').style.display = 'none';
        getEl('appBody').style.display = 'block';
        if (typeof window.listenAllData === 'function') {
          window.listenAllData();
        }
        return;
      }

      if (!isIdValid && (!p || isPassValid)) {
        if (errEl) errEl.innerText = 'User ID ভুল আছে!';
        focusField(idEl, true);
      } else if (isIdValid && !isPassValid) {
        if (errEl) errEl.innerText = 'Password ভুল আছে!';
        focusField(passEl, true);
      } else {
        if (errEl) errEl.innerText = 'User ID এবং Password ভুল আছে!';
        focusField(idEl, true);
      }
    };

    window.doLogout = function() {
      try { localStorage.removeItem('nanda_auth_status'); } catch (e) {}
      location.reload();
    };

    window.autoCalcExpectedCalving = function() {
      var aiDateVal = getEl('brAiDate').value;
      if (!aiDateVal) return;
      var d = new Date(aiDateVal);
      if (isNaN(d.getTime())) return;
      d.setDate(d.getDate() + 283);
      var year = d.getFullYear();
      var month = ('0' + (d.getMonth() + 1)).slice(-2);
      var day = ('0' + d.getDate()).slice(-2);
      var expDateStr = year + '-' + month + '-' + day;
      var expCalvingEl = getEl('brExpCalvingDate');
      if (expCalvingEl) {
        expCalvingEl.value = expDateStr;
      }
    };

    window.onload = function() {
      try {
        if ('serviceWorker' in navigator && window.self === window.top && (location.protocol === 'https:' || location.hostname === 'localhost')) {
          navigator.serviceWorker.getRegistrations().then(function(regs) {
            regs.forEach(function(r) { r.update(); });
          }).catch(function() {});
        }
      } catch (e) {}
      document.querySelectorAll('img[data-local-logo]').forEach(function(imgEl) {
        var testImg = new Image();
        testImg.onload = function() { imgEl.src = imgEl.getAttribute('data-local-logo'); };
        testImg.src = imgEl.getAttribute('data-local-logo');
      });
      var todayISO = new Date().toISOString().split('T')[0];
      var defaultDateIds = ['milkDate', 'milkReconDate', 'saleDate', 'orderDate', 'expDate', 'brAiDate', 'hlthDate', 'ledgerPayDate', 'feedDate', 'rationDate', 'vacDate', 'dewormDate', 'labJoinDate', 'labPayDate', 'labAttDate', 'semDate', 'insStartDate'];
      defaultDateIds.forEach(function(id) {
        if (getEl(id)) {
          getEl(id).value = todayISO;
        }
      });

      if (typeof autoCalcRation === 'function') autoCalcRation();
      if (typeof autoCalcNextDewormDate === 'function') autoCalcNextDewormDate();

      var isLogged = false;
      try { isLogged = (localStorage.getItem('nanda_auth_status') === 'logged_in'); } catch (e) {}
      if (isLogged) {
        if (getEl('loginScreen')) getEl('loginScreen').style.display = 'none';
        if (getEl('appBody')) getEl('appBody').style.display = 'block';
        if (typeof window.listenAllData === 'function') window.listenAllData();
      } else {
        if (getEl('loginId')) getEl('loginId').value = '';
        if (getEl('loginPass')) getEl('loginPass').value = '';
        if (getEl('loginErr')) getEl('loginErr').innerText = '';
        if (getEl('loginScreen')) getEl('loginScreen').style.display = 'flex';
        if (getEl('appBody')) getEl('appBody').style.display = 'none';
      }
    };
  

    var farmStore = {
      cattle: {}, breeding: {}, milk: {}, sales: {},
      customers: {}, orders: {}, expenses: {}, stock: {},
      semen: {}, health: {}, feedRations: {}, feed: {},
      vaccine: {}, deworm: {}, labours: {}, labourPayments: {},
      labourAttendance: {}, stockLogs: {}, insuranceLoans: {}
    };
    window.farmStore = farmStore;
    window.activeLedgerCustomerName = '';
    window._activeInvoiceWhatsApp = null;

    function formatSaleItemBn(rawItem, qty) {
      var s = String(rawItem || '').trim();
      var low = s.toLowerCase();
      if (!s || low === 'liquid milk' || low === 'milk' || s === 'তরল দুধ' || s === 'দুধ') {
        var q = parseFloat(qty);
        return (q > 0) ? (q + ' লিটার তরল দুধ') : 'তরল দুধ';
      }
      return s;
    }

    function findCattleByTag(tag) {
      if (!tag || !farmStore.cattle) return null;
      var tClean = String(tag).trim().toUpperCase();
      for (var k in farmStore.cattle) {
        var c = farmStore.cattle[k];
        if (c && (c.tag || '').trim().toUpperCase() === tClean) {
          return c;
        }
      }
      return null;
    }

    function findCattleKeyByTag(tag) {
      if (!tag || !farmStore.cattle) return null;
      var tClean = String(tag).trim().toUpperCase();
      for (var k in farmStore.cattle) {
        var c = farmStore.cattle[k];
        if (c && (c.tag || '').trim().toUpperCase() === tClean) {
          return k;
        }
      }
      return null;
    }

    function findCustomerByName(custName) {
      if (!custName || !farmStore.customers) return null;
      var cLow = String(custName).trim().toLowerCase();
      for (var k in farmStore.customers) {
        var c = farmStore.customers[k];
        if (c && (c.name || '').trim().toLowerCase() === cLow) return c;
      }
      return null;
    }

    window.isCustomerWhatsappAllowed = function(custName) {
      var c = findCustomerByName(custName);
      if (c && c.whatsappOpt === 'blocked') return false;
      return true;
    };

    window.openWhatsAppLink = function(phone, messageText) {
      var digits = String(phone || '').replace(/[^0-9]/g, '');
      if (!digits) {
        showAppToast('এই গ্রাহকের মোবাইল নম্বর সেভ করা নেই!');
        return;
      }
      if (digits.length === 10) digits = '91' + digits;
      var url = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(messageText);
      window.open(url, '_blank');
    };

    window.sendWhatsAppDueReminder = function(custName) {
      var name = String(custName || '').trim();
      if (!name) return showAppToast('গ্রাহক নির্বাচন করা হয়নি!');
      if (!isCustomerWhatsappAllowed(name)) {
        return showAppToast('এই গ্রাহকের জন্য WhatsApp মেসেজ বন্ধ (Disabled) করা আছে!');
      }
      var balMap = getCustomerLiveBalances();
      var info = balMap[name.toLowerCase()];
      var custObj = findCustomerByName(name);
      var phone = (custObj && custObj.phone) ? custObj.phone : (info ? info.phone : '');
      var due = info ? info.currentDue : 0;
      var billed = info ? info.totalBilled : 0;
      var paid = info ? info.totalPaid : 0;

      var msg = 'নমস্কার ' + name + ',\n' +
        '*Nanda Dairy And Agro*-এর পক্ষ থেকে আপনার হিসাবের সারসংক্ষেপ:\n' +
        '• সর্বমোট বিল: ₹' + billed.toLocaleString() + '\n' +
        '• মোট পরিশোধ: ₹' + paid.toLocaleString() + '\n' +
        '• *বর্তমান বকেয়া: ₹' + due.toLocaleString() + '*\n\n' +
        (due > 0 ? 'অনুগ্রহ করে সুবিধামতো সময়ে বকেয়া টাকা পরিশোধ করবেন। ধন্যবাদ!' : 'আপনার কোনো বকেয়া নেই। আমাদের সাথে থাকার জন্য ধন্যবাদ!');
      openWhatsAppLink(phone, msg);
    };

    window.sendActiveInvoiceWhatsApp = function() {
      var payload = window._activeInvoiceWhatsApp;
      if (!payload) return;
      if (!isCustomerWhatsappAllowed(payload.name)) {
        return showAppToast('এই গ্রাহকের জন্য WhatsApp মেসেজ বন্ধ (Disabled) করা আছে!');
      }
      openWhatsAppLink(payload.phone, payload.text);
    };

    window.setInvoiceWhatsAppPayload = function(payload) {
      window._activeInvoiceWhatsApp = payload;
      var btn = getEl('invoiceWaBtn');
      if (!btn) return;
      if (payload && payload.name && isCustomerWhatsappAllowed(payload.name)) {
        btn.style.display = 'inline-flex';
      } else {
        btn.style.display = 'none';
      }
    };

    function getDaysDifferenceFromToday(dateStr) {
      if (!dateStr || dateStr === '-' || dateStr === 'শুরু') return null;
      var clean = String(dateStr).trim();
      var parts = clean.split('-');
      if (parts.length === 3 && parts[2].length === 4) {
        clean = parts[2] + '-' + parts[1] + '-' + parts[0];
      }
      var target = new Date(clean + 'T00:00:00');
      if (isNaN(target.getTime())) return null;
      var now = new Date();
      var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      var diffMs = target.getTime() - today.getTime();
      return Math.round(diffMs / (1000 * 60 * 60 * 24));
    }

    function getVaccineBoosterGapDays(vName) {
      var n = String(vName || '').trim().toLowerCase();
      if (n.includes('fmd')) return 180;
      if (n.includes('bq') || n.includes('hs') || n.includes('theileria') || n.includes('theileriosis')) return 365;
      if (n.includes('brucella') || n.includes('brucellosis')) return 0;
      return 180;
    }

    window.renderDashboardAlerts = function() {
      var container = getEl('dashAlertContainer');
      var badgeEl = getEl('dash-alert-badge');
      if (!container) return;

      var alerts = [];

      var latestVaccineMap = {};
      for (var vk in farmStore.vaccine) {
        var v = farmStore.vaccine[vk];
        if (!v || !v.tag || !v.nextDate || v.alertResolved) continue;
        var vGroupKey = (v.tag || '').trim().toUpperCase() + '||' + (v.name || '').trim().toLowerCase();
        var givenTime = parseDateToTime(v.date) || 0;
        if (!latestVaccineMap[vGroupKey] || givenTime >= latestVaccineMap[vGroupKey].givenTime) {
          latestVaccineMap[vGroupKey] = { key: vk, data: v, givenTime: givenTime };
        }
      }

      for (var vgKey in latestVaccineMap) {
        var vItem = latestVaccineMap[vgKey];
        var vData = vItem.data;
        var diffDays = getDaysDifferenceFromToday(vData.nextDate);
        if (diffDays !== null && diffDays <= 7) {
          alerts.push({
            type: 'vaccine',
            key: vItem.key,
            tag: vData.tag,
            title: '💉 ভ্যাকসিন: ' + (vData.name || 'Booster'),
            subtitle: 'ডোজ: ' + (vData.dose || 5) + ' mL (' + (vData.route || 'S/C') + ')',
            dueDate: vData.nextDate,
            diffDays: diffDays
          });
        }
      }

      var latestDewormMap = {};
      for (var dk in farmStore.deworm) {
        var dw = farmStore.deworm[dk];
        if (!dw || !dw.tag || !dw.nextDate || dw.alertResolved) continue;
        var dGroupKey = (dw.tag || '').trim().toUpperCase();
        var dGivenTime = parseDateToTime(dw.date) || 0;
        if (!latestDewormMap[dGroupKey] || dGivenTime >= latestDewormMap[dGroupKey].givenTime) {
          latestDewormMap[dGroupKey] = { key: dk, data: dw, givenTime: dGivenTime };
        }
      }

      for (var dgKey in latestDewormMap) {
        var dItem = latestDewormMap[dgKey];
        var dData = dItem.data;
        var diffDaysDw = getDaysDifferenceFromToday(dData.nextDate);
        if (diffDaysDw !== null && diffDaysDw <= 7) {
          alerts.push({
            type: 'deworm',
            key: dItem.key,
            tag: dData.tag,
            title: '💊 কৃমির ওষুধ: ' + (dData.medName || 'Deworming'),
            subtitle: 'ডোজ: ' + (dData.dose || '-') + ' (' + (dData.formType || 'Syrup') + ')',
            dueDate: dData.nextDate,
            diffDays: diffDaysDw
          });
        }
      }

      var calvingTrackedTags = {};
      var brHistoryByTag = {};
      for (var bk in farmStore.breeding) {
        var br = farmStore.breeding[bk];
        if (!br || !br.tag) continue;
        var tUpperBr = br.tag.trim().toUpperCase();
        if (!brHistoryByTag[tUpperBr]) brHistoryByTag[tUpperBr] = [];
        brHistoryByTag[tUpperBr].push({ key: bk, data: br, t: parseDateToTime(br.aiDate) });

        var expDt = br.expCalvingDate || br.calvingDate || '';
        if (!expDt) continue;
        var st = String(br.status || '').trim().toLowerCase();
        if (br.actCalvingDate || st === 'calved' || st === 'failed' || br.alertResolved) continue;

        var cDiff = getDaysDifferenceFromToday(expDt);
        if (cDiff !== null && cDiff <= 7) {
          calvingTrackedTags[tUpperBr] = true;
          alerts.push({
            type: 'calving',
            source: 'breeding',
            key: bk,
            tag: br.tag,
            title: '🐄 সম্ভাব্য বাচ্চা প্রসব (Calving)',
            subtitle: 'সিমেন/ষাঁড়: ' + (br.semenId || '-') + ' | AI: ' + formatDateBR(br.aiDate),
            dueDate: expDt,
            diffDays: cDiff
          });
        }
      }

      // Feature 7: Repeat Breeder Alert (3+ consecutive Failed AI)
      for (var rbTag in brHistoryByTag) {
        var recs = brHistoryByTag[rbTag];
        recs.sort(function(a, b) { return b.t - a.t; });
        var consecutiveFails = 0;
        var latestAiDate = recs[0] ? (recs[0].data.aiDate || '') : '';
        for (var ri = 0; ri < recs.length; ri++) {
          var rSt = String(recs[ri].data.status || '').trim().toLowerCase();
          if (rSt === 'failed') consecutiveFails++;
          else if (rSt === 'pregnant' || rSt === 'calved') break;
          else if (rSt === 'pending') continue;
        }
        if (consecutiveFails >= 3) {
          alerts.push({
            type: 'repeat_breeder',
            key: recs[0].key,
            tag: recs[0].data.tag,
            title: '🔁 রিপিট ব্রিডার সতর্কতা (Repeat Breeder)',
            subtitle: 'পরপর ' + consecutiveFails + ' বার AI ব্যর্থ হয়েছে! ভেট ডাক্তারের পরামর্শ নিন।',
            dueDate: latestAiDate || new Date().toISOString().split('T')[0],
            diffDays: 0
          });
        }
      }

      for (var ck in farmStore.cattle) {
        var cw = farmStore.cattle[ck];
        if (!cw || !cw.tag || !cw.expCalving) continue;
        var tUp = cw.tag.trim().toUpperCase();
        if (calvingTrackedTags[tUp]) continue;
        var cStat = String(cw.status || '').trim().toLowerCase();
        if (cStat !== 'pregnant' && cw.calvingAlertResolved) continue;
        if (cw.calvingAlertResolved) continue;

        var cwDiff = getDaysDifferenceFromToday(cw.expCalving);
        if (cwDiff !== null && cwDiff <= 7) {
          alerts.push({
            type: 'calving',
            source: 'cattle',
            key: ck,
            tag: cw.tag,
            title: '🐄 সম্ভাব্য বাচ্চা প্রসব (Calving)',
            subtitle: 'জাত: ' + (cw.breed || '-') + ' | স্ট্যাটাস: ' + (cw.status || 'Pregnant'),
            dueDate: cw.expCalving,
            diffDays: cwDiff
          });
        }
      }

      // Feature: Heifer First Breeding Alert (14+ months old female calf/heifer with no breeding record)
      for (var hck in farmStore.cattle) {
        var hcw = farmStore.cattle[hck];
        if (!hcw || !hcw.tag || !hcw.dob) continue;
        var hStat = String(hcw.status || '').trim().toLowerCase();
        var hType = String(hcw.breedType || '').trim().toLowerCase();
        if ((hStat === 'heifer' || hStat === 'calf') && !hType.includes('male') && !hType.includes('ষাঁড়')) {
          var hDob = new Date(hcw.dob);
          if (!isNaN(hDob.getTime())) {
            var nowD = new Date();
            var ageMo = (nowD.getFullYear() - hDob.getFullYear()) * 12 + (nowD.getMonth() - hDob.getMonth());
            var hTagUp = hcw.tag.trim().toUpperCase();
            if (ageMo >= 14 && ageMo <= 36 && !brHistoryByTag[hTagUp]) {
              alerts.push({
                type: 'heifer_breeding',
                key: hck,
                tag: hcw.tag,
                title: '🧬 প্রথম ব্রিডিংয়ের সময় হয়েছে (Heifer Alert)',
                subtitle: 'বয়স প্রায় ' + ageMo + ' মাস পূর্ণ হয়েছে। প্রথম AI / প্রজননের জন্য প্রস্তুত কিনা পরীক্ষা করুন।',
                dueDate: new Date().toISOString().split('T')[0],
                diffDays: 1
              });
            }
          }
        }
      }

      // Feature: Sudden Milk Drop Alert (>= 22% drop compared to previous 3-5 days average)
      var milkByCowDay = {};
      for (var mdk in farmStore.milk) {
        var mdObj = farmStore.milk[mdk];
        if (!mdObj || !mdObj.cow || !mdObj.date) continue;
        var mTagUp = mdObj.cow.trim().toUpperCase();
        if (!milkByCowDay[mTagUp]) milkByCowDay[mTagUp] = {};
        milkByCowDay[mTagUp][mdObj.date] = (milkByCowDay[mTagUp][mdObj.date] || 0) + (Number(mdObj.liters) || 0);
      }
      for (var mdTag in milkByCowDay) {
        var dMap = milkByCowDay[mdTag];
        var dList = Object.keys(dMap).sort().reverse();
        if (dList.length >= 3) {
          var latestDt = dList[0];
          var latestDiff = getDaysDifferenceFromToday(latestDt);
          if (latestDiff !== null && latestDiff >= -2 && latestDiff <= 0) {
            var latestVal = dMap[latestDt];
            var prevDays = dList.slice(1, 6);
            var prevSum = 0;
            prevDays.forEach(function(pd) { prevSum += dMap[pd]; });
            var prevAvg = prevSum / prevDays.length;
            if (prevAvg >= 3 && latestVal < prevAvg * 0.78) {
              var dropPct = Math.round(((prevAvg - latestVal) / prevAvg) * 100);
              alerts.push({
                type: 'milk_drop',
                key: mdTag,
                tag: mdTag,
                title: '📉 হঠাৎ দুধ কমে গেছে (-' + dropPct + '%)',
                subtitle: 'আগের গড়: ' + prevAvg.toFixed(1) + ' L/দিন → সর্বশেষ: ' + latestVal.toFixed(1) + ' L। Mastitis বা জ্বর যাচাই করুন।',
                dueDate: latestDt,
                diffDays: 0
              });
            }
          }
        }
      }

      // Feature 10: Cattle Insurance & Loan Reminders (<= 7 days)
      for (var ik in farmStore.insuranceLoans) {
        var ins = farmStore.insuranceLoans[ik];
        if (!ins || !ins.dueDate || ins.status === 'Closed' || ins.status === 'Renewed') continue;
        var iDiff = getDaysDifferenceFromToday(ins.dueDate);
        if (iDiff !== null && iDiff <= 7) {
          alerts.push({
            type: 'insurance',
            key: ik,
            tag: ins.cowTag || ins.policyNo || 'Farm',
            title: '🛡️ ' + (ins.type || 'Insurance/Loan') + ': ' + (ins.policyNo || ''),
            subtitle: (ins.provider ? ins.provider + ' | ' : '') + 'পরিমাণ: ₹ ' + (Number(ins.amount) || 0).toLocaleString(),
            dueDate: ins.dueDate,
            diffDays: iDiff
          });
        }
      }

      for (var sk in farmStore.stock) {
        var stItem = farmStore.stock[sk];
        if (!stItem || !stItem.name) continue;
        var sq = Number(stItem.qty) || 0;
        var sa = Number(stItem.alertLevel) || 0;
        if (sq <= sa) {
          alerts.push({
            type: 'stock',
            key: sk,
            tag: stItem.name,
            title: '📦 স্টক ফুরিয়ে আসছে: ' + stItem.name,
            subtitle: 'বর্তমান স্টক: ' + sq + ' ' + (stItem.unit || '') + ' (সতর্কতা সীমা: ' + sa + ')',
            dueDate: new Date().toISOString().split('T')[0],
            diffDays: sq <= 0 ? -1 : 0
          });
        }
      }

      for (var esk in farmStore.stock) {
        var est = farmStore.stock[esk];
        if (!est || !est.name || !est.expiry) continue;
        var expDiff = getDaysDifferenceFromToday(est.expiry);
        if (expDiff !== null && expDiff <= 30) {
          alerts.push({
            type: 'stock',
            key: esk,
            tag: est.name,
            title: (expDiff < 0 ? '🚫 মেয়াদ শেষ (Expired): ' : '⏳ মেয়াদ শেষ হচ্ছে: ') + est.name,
            subtitle: 'ক্যাটাগরি: ' + (est.category || 'Stock') + ' | পরিমাণ: ' + (est.qty || 0) + ' ' + (est.unit || ''),
            dueDate: est.expiry,
            diffDays: expDiff
          });
        }
      }

      for (var smk in farmStore.semen) {
        var sm = farmStore.semen[smk];
        if (!sm || !sm.batch || sm.alertDismissed) continue;
        var smCnt = Number(sm.count) || 0;
        var smAl = Number(sm.alertLevel) || 0;
        if ((smAl > 0 && smCnt <= smAl) || smCnt <= 0) {
          var isOutOfStock = smCnt <= 0;
          alerts.push({
            type: 'semen',
            key: smk,
            tag: sm.batch,
            title: (isOutOfStock ? '❌ সিমেন স্টক শেষ (Out of Stock): ' : '💉 সিমেন স্ট্র কমে গেছে: ') + sm.batch + (sm.breed ? ' (' + sm.breed + ')' : ''),
            subtitle: 'কোম্পানি: ' + (sm.source || '-') + ' | অবশিষ্ট স্ট্র: ' + (isOutOfStock ? '0 পিস (নতুন স্টক যোগ করুন)' : (smCnt + ' পিস')),
            dueDate: new Date().toISOString().split('T')[0],
            diffDays: isOutOfStock ? -1 : 0
          });
        }
      }

      for (var hlk in farmStore.health) {
        var hl = farmStore.health[hlk];
        if (!hl || !hl.cowTag || !hl.nextDate || hl.alertResolved) continue;
        var hDiff = getDaysDifferenceFromToday(hl.nextDate);
        if (hDiff !== null && hDiff <= 7) {
          alerts.push({
            type: 'health',
            key: hlk,
            tag: hl.cowTag,
            title: '🩺 ফলো-আপ / চেকআপ: ' + (hl.disease || hl.type || 'Checkup'),
            subtitle: (hl.vet ? 'ডাক্তার: ' + hl.vet + ' | ' : '') + (hl.medicine ? 'ওষুধ: ' + hl.medicine : (hl.desc || '')),
            dueDate: hl.nextDate,
            diffDays: hDiff
          });
        }
      }

      for (var hwk in farmStore.health) {
        var hw = farmStore.health[hwk];
        if (!hw || !hw.cowTag || !hw.date) continue;
        var hwDays = parseInt(hw.withdrawalDays) || 0;
        if (hwDays > 0) {
          var hwDiff = getDaysDifferenceFromToday(hw.date);
          if (hwDiff !== null && hwDiff <= 0) {
            var remHw = hwDays - Math.abs(hwDiff);
            if (remHw > 0) {
              alerts.push({
                type: 'health_withdrawal',
                key: hwk,
                tag: hw.cowTag,
                title: '🚫 Milk Withdrawal (চিকিৎসা): ' + (hw.medicine || hw.disease || 'Treatment'),
                subtitle: 'ওষুধ দেওয়ার পর আরও ' + remHw + ' দিন এই গাভীর দুধ বিক্রি করা যাবে না।',
                dueDate: hw.date,
                diffDays: 0
              });
            }
          }
        }
      }

      for (var wvk in farmStore.vaccine) {
        var wv = farmStore.vaccine[wvk];
        if (!wv || !wv.tag || !wv.date) continue;
        var wDays = parseInt(wv.withdrawalDays) || 0;
        if (wDays > 0) {
          var givenDiff = getDaysDifferenceFromToday(wv.date);
          if (givenDiff !== null && givenDiff <= 0) {
            var daysPassed = Math.abs(givenDiff);
            var remWithdrawal = wDays - daysPassed;
            if (remWithdrawal > 0) {
              alerts.push({
                type: 'withdrawal',
                key: wvk,
                tag: wv.tag,
                title: '🚫 Milk Withdrawal: ' + (wv.name || 'Vaccine'),
                subtitle: 'টিকা দেওয়ার পর আরও ' + remWithdrawal + ' দিন এই গাভীর দুধ বিক্রি করা যাবে না।',
                dueDate: wv.date,
                diffDays: 0
              });
            }
          }
        }
      }

      for (var dbk in farmStore.breeding) {
        var dbr = farmStore.breeding[dbk];
        if (!dbr || !dbr.tag) continue;
        var dSt = String(dbr.status || '').trim().toLowerCase();

        var dExp = dbr.expCalvingDate || dbr.calvingDate || '';
        if (dExp && !dbr.actCalvingDate && dSt !== 'calved' && dSt !== 'failed' && !dbr.dryAlertResolved) {
          var dDiff = getDaysDifferenceFromToday(dExp);
          var cowObj = findCattleByTag(dbr.tag);
          var isAlreadyDry = cowObj && String(cowObj.status || '').toLowerCase() === 'dry';
          if (dDiff !== null && dDiff > 7 && dDiff <= 60 && !isAlreadyDry) {
            alerts.push({
              type: 'dryoff',
              key: dbk,
              tag: dbr.tag,
              title: '🥛 ড্রাই-অফ (Dry-Off) রিমাইন্ডার: দুধ ছাড়ানোর সময় হয়েছে',
              subtitle: 'সম্ভাব্য বাচ্চা প্রসবের আর ' + dDiff + ' দিন বাকি। প্রসবের ৬০ দিন আগে গাভীর দুধ ছাড়িয়ে Dry অবস্থায় নিন।',
              dueDate: dExp,
              diffDays: 1
            });
          }
        }

        if (dExp && !dbr.actCalvingDate && dSt !== 'calved' && dSt !== 'failed' && !dbr.transitionAlertResolved) {
          var tDiff = getDaysDifferenceFromToday(dExp);
          if (tDiff !== null && tDiff >= 0 && tDiff <= 21) {
            alerts.push({
              type: 'transition_feed',
              key: dbk,
              tag: dbr.tag,
              title: '🌾 ট্রানজিশন ফীড (Transition Feed) শুরু করুন',
              subtitle: 'সম্ভাব্য বাচ্চা প্রসবের আর ' + tDiff + ' দিন বাকি। প্রসবের ২১ দিন আগে ট্রানজিশন ফীড শুরু করুন।',
              dueDate: dExp,
              diffDays: 0
            });
          }
        }

        if (dSt === 'pending' && dbr.aiDate && !dbr.heatCheckResolved) {
          var aiDiff = getDaysDifferenceFromToday(dbr.aiDate);
          if (aiDiff !== null && aiDiff <= -18 && aiDiff >= -25) {
            var daysSinceAi = Math.abs(aiDiff);
            alerts.push({
              type: 'heatcheck',
              key: dbk,
              tag: dbr.tag,
              title: '🔥 ২১ দিনের হিট চেক (Heat Check)',
              subtitle: 'AI করার ' + daysSinceAi + ' দিন পূর্ণ হয়েছে। গাভী পুনরায় হিটে এসেছে কিনা পরীক্ষা করুন।',
              dueDate: dbr.aiDate,
              diffDays: 0
            });
          }
        }
      }

      alerts.sort(function(a, b) {
        return a.diffDays - b.diffDays;
      });

      if (badgeEl) {
        badgeEl.innerText = alerts.length + ' টি অ্যালার্ট';
        badgeEl.className = alerts.length > 0 ? 'badge badge-danger' : 'badge badge-success';
      }

      if (alerts.length === 0) {
        container.innerHTML = '<div style="grid-column: 1 / -1; background:#f1f8e9; border:1px dashed #81c784; border-radius:10px; padding:18px; text-align:center; color:#2e7d32; font-weight:600; font-size:13.5px;">✔ আগামী ৭ দিনের মধ্যে কোনো বকেয়া ভ্যাকসিন, কৃমি, প্রসব, রিপিট ব্রিডার বা বীমা/লোনের অ্যালার্ট নেই।</div>';
        return;
      }

      var html = '';
      alerts.forEach(function(al) {
        var dayBadge = '';
        var isUrgent = false;
        if (al.type === 'repeat_breeder') {
          isUrgent = true;
          dayBadge = '<span class="badge badge-danger">🔁 ৩+ বার ব্যর্থ!</span>';
        } else if (al.diffDays < 0) {
          isUrgent = true;
          dayBadge = '<span class="badge badge-danger">⚠️ ' + Math.abs(al.diffDays) + ' দিন অতিক্রান্ত!</span>';
        } else if (al.diffDays === 0) {
          isUrgent = true;
          dayBadge = '<span class="badge badge-danger">🔥 আজ নির্ধারিত দিন!</span>';
        } else {
          dayBadge = '<span class="badge badge-warning">⏳ আর মাত্র ' + al.diffDays + ' দিন বাকি</span>';
        }

        var itemClass = 'alert-item' + (isUrgent ? ' urgent' : '') + (al.type === 'calving' ? ' calving' : '') + (al.type === 'insurance' ? ' insurance' : '');
        var actionButtons = '';

        if (al.type === 'vaccine') {
          actionButtons =
            '<button class="action-btn" style="background:#1b5e20; color:white; padding:6px 12px;" onclick="completeVaccineAlert(\'' + al.key + '\')">✔ টিকা দেওয়া হয়েছে (পরবর্তী শিডিউল)</button>' +
            '<button class="action-btn btn-info" style="padding:6px 10px;" onclick="editVaccineRecord(\'' + al.key + '\')">✎ ফর্ম খুলুন</button>';
        } else if (al.type === 'deworm') {
          actionButtons =
            '<button class="action-btn" style="background:#1b5e20; color:white; padding:6px 12px;" onclick="completeDewormAlert(\'' + al.key + '\')">✔ ওষুধ দেওয়া হয়েছে (+৯০ দিন)</button>' +
            '<button class="action-btn btn-info" style="padding:6px 10px;" onclick="editDewormRecord(\'' + al.key + '\')">✎ ফর্ম খুলুন</button>';
        } else if (al.type === 'calving') {
          actionButtons =
            '<button class="action-btn" style="background:#7b1fa2; color:white; padding:6px 12px;" onclick="openCalvingActionModal(\'' + al.source + '\', \'' + al.key + '\', \'' + encodeURIComponent(al.tag) + '\')">✔ বাচ্চা প্রসব সম্পন্ন</button>' +
            '<button class="action-btn btn-info" style="padding:6px 10px;" onclick="' + (al.source === 'breeding' ? 'editBreeding(\'' + al.key + '\')' : 'editCattle(\'' + al.key + '\')') + '">✎ বিস্তারিত</button>';
        } else if (al.type === 'repeat_breeder') {
          actionButtons =
            '<button class="action-btn btn-danger" style="padding:6px 12px;" onclick="openHealthForRepeatBreeder(\'' + encodeURIComponent(al.tag) + '\')">🩺 চিকিৎসা এন্ট্রি</button>' +
            '<button class="action-btn btn-info" style="padding:6px 10px;" onclick="switchTab(\'breeding\', document.querySelectorAll(\'nav button\')[2])">🧬 ব্রিডিং দেখুন</button>';
        } else if (al.type === 'insurance') {
          actionButtons =
            '<button class="action-btn" style="background:#0277bd; color:white; padding:6px 12px;" onclick="markInsuranceRenewed(\'' + al.key + '\')">✔ নবায়ন/পরিশোধ সম্পন্ন</button>' +
            '<button class="action-btn btn-info" style="padding:6px 10px;" onclick="editInsuranceLoan(\'' + al.key + '\')">✎ বিস্তারিত</button>';
        } else if (al.type === 'stock') {
          actionButtons =
            '<button class="action-btn btn-warning" style="padding:6px 12px;" onclick="switchTab(\'stock\', document.querySelectorAll(\'nav button\')[11])">📦 স্টক আপডেট করুন</button>';
        } else if (al.type === 'withdrawal') {
          actionButtons =
            '<button class="action-btn btn-info" style="padding:6px 12px;" onclick="editVaccineRecord(\'' + al.key + '\')">💉 টিকার তথ্য দেখুন</button>';
        } else if (al.type === 'dryoff') {
          actionButtons =
            '<button class="action-btn" style="background:#0288d1; color:white; padding:6px 12px;" onclick="completeDryOffAlert(\'' + al.key + '\', \'' + encodeURIComponent(al.tag) + '\')">✔ Dry-off সম্পন্ন</button>';
        } else if (al.type === 'transition_feed') {
          actionButtons =
            '<button class="action-btn" style="background:#2e7d32; color:white; padding:6px 12px;" onclick="completeTransitionAlert(\'' + al.key + '\', \'' + encodeURIComponent(al.tag) + '\')">✔ ফীড শুরু হয়েছে</button>' +
            '<button class="action-btn btn-info" style="padding:6px 10px;" onclick="switchTab(\'feed\', document.querySelectorAll(\'nav button\')[9])">🌾 ফীড ক্যালকুলেটর</button>';
        } else if (al.type === 'heatcheck') {
          actionButtons =
            '<button class="action-btn" style="background:#2e7d32; color:white; padding:6px 10px;" onclick="resolveHeatCheck(\'' + al.key + '\', \'Pregnant\')">✔ গর্ভবতী</button>' +
            '<button class="action-btn btn-danger" style="padding:6px 10px;" onclick="resolveHeatCheck(\'' + al.key + '\', \'Failed\')">✖ পুনরায় হিট</button>';
        } else if (al.type === 'semen') {
          actionButtons =
            '<button class="action-btn btn-info" style="padding:6px 12px;" onclick="switchTab(\'semen\', document.querySelectorAll(\'nav button\')[12])">💉 সিমেন স্টক দেখুন</button>' +
            '<button class="action-btn btn-danger" style="padding:6px 12px;" onclick="dismissSemenAlert(\'' + al.key + '\')">✖ প্রয়োজন নেই</button>';
        } else if (al.type === 'health') {
          actionButtons =
            '<button class="action-btn" style="background:#1b5e20; color:white; padding:6px 12px;" onclick="completeHealthAlert(\'' + al.key + '\')">✔ ফলো-আপ সম্পন্ন</button>' +
            '<button class="action-btn btn-info" style="padding:6px 10px;" onclick="editHealth(\'' + al.key + '\')">✎ বিস্তারিত</button>';
        } else if (al.type === 'health_withdrawal') {
          actionButtons =
            '<button class="action-btn btn-info" style="padding:6px 12px;" onclick="editHealth(\'' + al.key + '\')">🩺 চিকিৎসার তথ্য দেখুন</button>';
        } else if (al.type === 'milk_drop') {
          actionButtons =
            '<button class="action-btn btn-danger" style="padding:6px 12px;" onclick="openHealthForTag(\'' + encodeURIComponent(al.tag) + '\', \'Sudden Milk Drop\')">🩺 চেকআপ এন্ট্রি</button>' +
            '<button class="action-btn btn-info" style="padding:6px 10px;" onclick="switchTab(\'milk\', document.querySelectorAll(\'nav button\')[5])">🥛 দুধ খাতা</button>';
        } else if (al.type === 'heifer_breeding') {
          actionButtons =
            '<button class="action-btn" style="background:#7b1fa2; color:white; padding:6px 12px;" onclick="openBreedingForTag(\'' + encodeURIComponent(al.tag) + '\')">🧬 প্রথম AI এন্ট্রি</button>';
        }

        html += '<div class="' + itemClass + '">' +
          '<div>' +
            '<div class="alert-item-top">' +
              '<strong style="font-size:14px; color:#1b5e20;">🐄 Tag: ' + al.tag + '</strong>' +
              dayBadge +
            '</div>' +
            '<div style="font-size:13.5px; font-weight:700; color:#222; margin-top:6px;">' + al.title + '</div>' +
            '<div style="font-size:12px; color:#555; margin-top:3px;">' + al.subtitle + '</div>' +
            '<div style="font-size:12px; color:#c62828; font-weight:600; margin-top:5px;">📅 তারিখ: ' + formatDateBR(al.dueDate) + '</div>' +
          '</div>' +
          '<div class="alert-actions">' + actionButtons + '</div>' +
        '</div>';
      });

      container.innerHTML = html;
    };

    window.openHealthForRepeatBreeder = function(encTag) {
      var tag = decodeURIComponent(encTag);
      switchTab('health', document.querySelectorAll('nav button')[13]);
      if (getEl('hlthCowTag')) getEl('hlthCowTag').value = tag;
      if (getEl('hlthDisease')) getEl('hlthDisease').value = 'Repeat Breeding';
      if (getEl('hlthType')) getEl('hlthType').value = 'Doctor Checkup';
    };

    window.openHealthForTag = function(encTag, reason) {
      var tag = decodeURIComponent(encTag);
      switchTab('health', document.querySelectorAll('nav button')[13]);
      if (getEl('hlthCowTag')) getEl('hlthCowTag').value = tag;
      if (getEl('hlthDisease')) getEl('hlthDisease').value = reason || '';
      if (getEl('hlthType')) getEl('hlthType').value = 'Doctor Checkup';
    };

    window.openBreedingForTag = function(encTag) {
      var tag = decodeURIComponent(encTag);
      switchTab('breeding', document.querySelectorAll('nav button')[2]);
      if (getEl('brCowTag')) getEl('brCowTag').value = tag;
      if (typeof onBreedingSemenOrCowChange === 'function') onBreedingSemenOrCowChange();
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

    window.completeHealthAlert = function(hKey) {
      if (db && hKey) {
        db.ref('health/' + hKey).update({ alertResolved: true, status: 'Recovered' });
      } else if (farmStore.health[hKey]) {
        farmStore.health[hKey].alertResolved = true;
        farmStore.health[hKey].status = 'Recovered';
      }
      showAppToast('হেলথ ফলো-আপ সম্পন্ন হয়েছে!');
      renderDashboardAlerts();
    };

    window.dismissSemenAlert = function(smKey) {
      if (!smKey) return;
      if (farmStore.semen && farmStore.semen[smKey]) {
        farmStore.semen[smKey].alertDismissed = true;
      }
      if (db) {
        db.ref('semen/' + smKey).update({ alertDismissed: true });
      }
      showAppToast('এই সিমেন স্টকের অ্যালার্ট ড্যাশবোর্ড থেকে মুছে ফেলা হয়েছে।');
      renderDashboardAlerts();
    };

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

    window.pendingCalvingAction = null;

    window.openCalvingActionModal = function(source, key, encTag, optActDate, optSire) {
      var tag = decodeURIComponent(encTag);
      var brRec = (source === 'breeding' && farmStore.breeding && farmStore.breeding[key]) ? farmStore.breeding[key] : null;
      var motherCow = findCattleByTag(tag);
      var decodedOptSire = optSire ? decodeURIComponent(optSire) : ''; var resolvedSire = decodedOptSire || (brRec && brRec.semenId) || (motherCow && motherCow.sire) || '';
      var resolvedBreed = (motherCow && motherCow.breed) ? motherCow.breed : '';
      if (!resolvedBreed && resolvedSire && farmStore.semen) {
        var sLow = resolvedSire.trim().toLowerCase();
        for (var sk in farmStore.semen) {
          var sm = farmStore.semen[sk];
          if (sm && ((sm.batch || '').trim().toLowerCase() === sLow || (sm.bullName || '').trim().toLowerCase() === sLow)) {
            resolvedBreed = sm.breed || '';
            break;
          }
        }
      }
      window.pendingCalvingAction = { source: source, key: key, tag: tag, sire: resolvedSire, breed: resolvedBreed };
      var todayISO = optActDate || (brRec && brRec.actCalvingDate) || new Date().toISOString().split('T')[0];
      if (getEl('calvingActualDateInput')) getEl('calvingActualDateInput').value = todayISO;
      if (getEl('calvingNoteInput')) getEl('calvingNoteInput').value = (brRec && brRec.note) ? brRec.note : '';
      if (getEl('calvingAutoCalfCheck')) getEl('calvingAutoCalfCheck').checked = true;
      if (getEl('calvingCalfFields')) getEl('calvingCalfFields').style.display = 'grid';
      if (getEl('calvingCalfTag')) getEl('calvingCalfTag').value = tag + '-C1';
      if (getEl('calvingCalfWeight')) getEl('calvingCalfWeight').value = '25';
      if (motherCow && getEl('calvingCalfGen')) {
        var nextGenMap = { 'F1': 'F2', 'F2': 'F3', 'F3': 'F4+', 'F4+': 'F4+', 'Pure/100%': 'Pure/100%' };
        getEl('calvingCalfGen').value = nextGenMap[motherCow.generation] || 'F1';
      }
      if (getEl('calvingModalDesc')) {
        getEl('calvingModalDesc').innerHTML =
          'গাভী <strong>Tag: ' + tag + '</strong>-এর বাচ্চা প্রসব সম্পন্ন হলে নিচের তথ্যটি নিশ্চিত করুন। এটি সেভ করলে গাভীর স্ট্যাটাস <strong>Milking</strong>-এ আপডেট হবে এবং নতুন বাছুর অটোমেটিক Cattle তালিকায় যুক্ত হবে।' +
          '<div style="margin-top:8px; background:#e8f5e9; border:1px solid #c8e6c9; border-radius:8px; padding:7px 10px; font-size:12px; color:#1b5e20;">' +
            '<strong>মা (Dam):</strong> ' + tag + ' &nbsp;|&nbsp; <strong>বাবা/সিমেন (Sire):</strong> ' + (resolvedSire || '-') + ' &nbsp;|&nbsp; <strong>ব্রিড:</strong> ' + (resolvedBreed || '-') +
          '</div>';
      }
      if (getEl('calvingActionModal')) getEl('calvingActionModal').style.display = 'flex';
    };

    window.closeCalvingActionModal = function() {
      window.pendingCalvingAction = null;
      if (getEl('calvingActionModal')) getEl('calvingActionModal').style.display = 'none';
    };

    window.confirmCalvingAction = function() {
      if (!window.pendingCalvingAction) return;
      var actDate = getEl('calvingActualDateInput') ? getEl('calvingActualDateInput').value : new Date().toISOString().split('T')[0];
      var noteTxt = getEl('calvingNoteInput') ? getEl('calvingNoteInput').value.trim() : '';
      var src = window.pendingCalvingAction.source;
      var k = window.pendingCalvingAction.key;
      var tag = window.pendingCalvingAction.tag;

      var sireVal = window.pendingCalvingAction.sire || '';
      if (src === 'breeding' && farmStore.breeding[k]) {
        var br = farmStore.breeding[k];
        sireVal = br.semenId || '';
        var updatedNote = noteTxt ? (br.note ? br.note + ' | ' + noteTxt : noteTxt) : (br.note || '');
        if (db) {
          db.ref('breeding/' + k).update({
            status: 'Calved',
            actCalvingDate: actDate,
            note: updatedNote,
            alertResolved: true
          });
        } else {
          br.status = 'Calved';
          br.actCalvingDate = actDate;
          br.note = updatedNote;
          br.alertResolved = true;
        }
      }

      var cKey = (src === 'cattle') ? k : findCattleKeyByTag(tag);
      var motherCow = (cKey && farmStore.cattle[cKey]) ? farmStore.cattle[cKey] : null;
      if (motherCow) {
        if (!sireVal) sireVal = motherCow.sire || '';
        var newLact = (Number(motherCow.lactation) || 0) + 1;
        if (db) {
          db.ref('cattle/' + cKey).update({
            status: 'Milking',
            lactation: newLact,
            expCalving: '',
            calvingAlertResolved: false
          });
        } else {
          motherCow.status = 'Milking';
          motherCow.lactation = newLact;
          motherCow.expCalving = '';
          motherCow.calvingAlertResolved = false;
        }
      }

      // Feature 6: Auto Calf Registration
      var autoCalf = getEl('calvingAutoCalfCheck') ? getEl('calvingAutoCalfCheck').checked : false;
      var calfTag = (getEl('calvingCalfTag') ? getEl('calvingCalfTag').value : '').trim();
      var calfCreated = false;
      if (autoCalf && calfTag) {
        var calfGender = getEl('calvingCalfGender') ? getEl('calvingCalfGender').value : 'Female (বকনা)';
        var calfWeight = parseFloat(getEl('calvingCalfWeight') ? getEl('calvingCalfWeight').value : 25) || 25;
        var calfGen = getEl('calvingCalfGen') ? getEl('calvingCalfGen').value : 'F1';
        var calfData = {
          tag: calfTag,
          breed: (motherCow && motherCow.breed) ? motherCow.breed : (window.pendingCalvingAction.breed || ''),
          breedType: calfGender,
          generation: calfGen,
          dob: actDate,
          weight: calfWeight,
          lactation: 0,
          status: 'Calf',
          milkDay: 0,
          sire: sireVal,
          dam: tag,
          expCalving: ''
        };
        if (db) {
          db.ref('cattle').push(calfData);
          if (src === 'breeding' && k) {
            db.ref('breeding/' + k).update({ calfRegistered: true });
          }
        } else {
          farmStore.cattle['local_' + Date.now()] = calfData;
          if (src === 'breeding' && farmStore.breeding[k]) {
            farmStore.breeding[k].calfRegistered = true;
          }
        }
        calfCreated = true;
      }

      closeCalvingActionModal();
      renderCattleTable();
      renderDashboardAlerts();
      showAppToast(calfCreated ? ('বাচ্চা প্রসব সম্পন্ন ও নতুন বাছুর (' + calfTag + ') রেজিস্টার হয়েছে!') : 'বাচ্চা প্রসব সফলভাবে আপডেট হয়েছে!');
    };

    window.completeDryOffAlert = function(brKey, encTag) {
      var tag = decodeURIComponent(encTag);
      if (db) {
        db.ref('breeding/' + brKey).update({ dryAlertResolved: true });
        var cKey = findCattleKeyByTag(tag);
        if (cKey) db.ref('cattle/' + cKey).update({ status: 'Dry' });
      } else if (farmStore.breeding[brKey]) {
        farmStore.breeding[brKey].dryAlertResolved = true;
      }
      showAppToast('গাভী ' + tag + ' কে Dry অবস্থায় আপডেট করা হয়েছে।');
      renderDashboardAlerts();
    };

    window.completeTransitionAlert = function(brKey, encTag) {
      var tag = decodeURIComponent(encTag);
      if (db) {
        db.ref('breeding/' + brKey).update({ transitionAlertResolved: true });
      }
      if (farmStore.breeding && farmStore.breeding[brKey]) {
        farmStore.breeding[brKey].transitionAlertResolved = true;
      }
      showAppToast('গাভী ' + tag + '-এর ট্রানজিশন ফীড অ্যালার্ট সম্পন্ন হিসেবে চিহ্নিত হয়েছে।');
      renderDashboardAlerts();
    };

    window.resolveHeatCheck = function(brKey, newStatus) {
      if (db) {
        db.ref('breeding/' + brKey).update({ status: newStatus, heatCheckResolved: true });
      } else if (farmStore.breeding[brKey]) {
        farmStore.breeding[brKey].status = newStatus;
        farmStore.breeding[brKey].heatCheckResolved = true;
      }
      showAppToast('হিট চেক ফলাফল (' + newStatus + ') সেভ করা হয়েছে।');
      renderDashboardAlerts();
    };

    window.checkMilkWithdrawalWarning = function() {
      var box = getEl('milkWithdrawalWarningBox');
      if (!box) return;
      var tag = (getEl('milkCowTag') ? getEl('milkCowTag').value : '').trim().toUpperCase();
      if (!tag) { box.innerHTML = ''; return; }
      var warnings = [];
      for (var k in farmStore.vaccine) {
        var v = farmStore.vaccine[k];
        if (!v || (v.tag || '').trim().toUpperCase() !== tag) continue;
        var wDays = parseInt(v.withdrawalDays) || 0;
        if (wDays > 0 && v.date) {
          var diff = getDaysDifferenceFromToday(v.date);
          if (diff !== null && diff <= 0) {
            var rem = wDays - Math.abs(diff);
            if (rem > 0) {
              warnings.push('⚠️ সতর্কতা: গাভী <strong>' + tag + '</strong>-কে ' + formatDateBR(v.date) + ' তারিখে <strong>' + v.name + '</strong> টিকা দেওয়া হয়েছে। আরও <strong>' + rem + ' দিন</strong> Milk Withdrawal পিরিয়ড চলবে!');
            }
          }
        }
      }
      for (var hk in farmStore.health) {
        var hl = farmStore.health[hk];
        if (!hl || (hl.cowTag || '').trim().toUpperCase() !== tag) continue;
        var hwDays = parseInt(hl.withdrawalDays) || 0;
        if (hwDays > 0 && hl.date) {
          var hDiff = getDaysDifferenceFromToday(hl.date);
          if (hDiff !== null && hDiff <= 0) {
            var remH = hwDays - Math.abs(hDiff);
            if (remH > 0) {
              warnings.push('⚠️ চিকিৎসা সতর্কতা: গাভী <strong>' + tag + '</strong>-কে ' + formatDateBR(hl.date) + ' তারিখে <strong>' + (hl.medicine || hl.disease || 'ওষুধ') + '</strong> দেওয়া হয়েছে। আরও <strong>' + remH + ' দিন</strong> Milk Withdrawal পিরিয়ড চলবে!');
            }
          }
        }
      }
      if (warnings.length > 0) {
        box.innerHTML = '<div style="background:#ffebee; color:#c62828; border:1px solid #ef9a9a; border-radius:8px; padding:10px; margin-bottom:12px; font-size:12.5px;">' + warnings.join('<br>') + '</div>';
      } else {
        box.innerHTML = '';
      }
    };

    window._dashMilkChartInst = null;
    window._dashFinanceChartInst = null;
    window._reportFinanceChartInst = null;

    window._chartFilterState = {
      milk: { year: '', month: '', date: '' },
      finance: { year: '', month: '', date: '' }
    };
    window._chartExportCache = {
      milk: { period: '', rows: [] },
      finance: { period: '', rows: [] }
    };

    function _initChartFilterUI(kind) {
      var now = new Date();
      var st = window._chartFilterState[kind];
      if (!st.year) st.year = now.getFullYear().toString();
      if (!st.month) st.month = ('0' + (now.getMonth() + 1)).slice(-2);

      var yId = kind === 'milk' ? 'milkChartYear' : 'finChartYear';
      var tId = kind === 'milk' ? 'milkChartMonthTabs' : 'finChartMonthTabs';
      var ys = getEl(yId);
      if (ys && ys.options.length === 0) {
        var curY = now.getFullYear();
        for (var i = 0; i < 5; i++) {
          var y = (curY - i).toString();
          ys.options.add(new Option(y, y));
        }
      }
      if (ys) ys.value = st.year;

      var tc = getEl(tId);
      if (tc) {
        var months = [
          {val:'ALL',name:'ALL DATA'},{val:'01',name:'Jan'},{val:'02',name:'Feb'},{val:'03',name:'Mar'},{val:'04',name:'Apr'},
          {val:'05',name:'May'},{val:'06',name:'Jun'},{val:'07',name:'Jul'},{val:'08',name:'Aug'},
          {val:'09',name:'Sep'},{val:'10',name:'Oct'},{val:'11',name:'Nov'},{val:'12',name:'Dec'}
        ];
        tc.innerHTML = months.map(function(m) {
          var act = (m.val === st.month) && !st.date;
          return '<button type="button" onclick="setChartMonth(\'' + kind + '\',\'' + m.val + '\')" style="padding:5px 11px; border:none; border-radius:16px; font-size:11.5px; font-weight:bold; cursor:pointer; background:' + (act ? 'var(--primary)' : '#e0e0e0') + '; color:' + (act ? 'white' : '#333') + '; min-width:48px;">' + m.name + '</button>';
        }).join('');
      }
    }

    window.setChartMonth = function(kind, mVal) {
      var st = window._chartFilterState[kind];
      st.month = mVal;
      st.date = '';
      var dId = kind === 'milk' ? 'milkChartDate' : 'finChartDate';
      if (getEl(dId)) getEl(dId).value = '';
      renderAllCharts();
    };

    window.applyChartFilter = function(kind) {
      var st = window._chartFilterState[kind];
      var yId = kind === 'milk' ? 'milkChartYear' : 'finChartYear';
      var dId = kind === 'milk' ? 'milkChartDate' : 'finChartDate';
      if (getEl(yId)) st.year = getEl(yId).value;
      var dVal = getEl(dId) ? getEl(dId).value : '';
      if (dVal) {
        st.date = dVal;
        st.year = dVal.substring(0, 4);
        st.month = dVal.substring(5, 7);
        if (getEl(yId)) getEl(yId).value = st.year;
      } else {
        st.date = '';
      }
      renderAllCharts();
    };

    window.clearChartFilter = function(kind) {
      var now = new Date();
      var st = window._chartFilterState[kind];
      st.year = now.getFullYear().toString();
      st.month = ('0' + (now.getMonth() + 1)).slice(-2);
      st.date = '';
      var yId = kind === 'milk' ? 'milkChartYear' : 'finChartYear';
      var dId = kind === 'milk' ? 'milkChartDate' : 'finChartDate';
      if (getEl(yId)) getEl(yId).value = st.year;
      if (getEl(dId)) getEl(dId).value = '';
      renderAllCharts();
    };

    window.exportDashboardChart = function(kind, format) {
      var cache = window._chartExportCache[kind];
      if (!cache || !cache.rows || cache.rows.length === 0) {
        return showAppToast('এক্সপোর্ট করার মতো কোনো চার্ট ডেটা নেই!');
      }
      var isMilk = (kind === 'milk');
      var title = isMilk ? 'Nanda Dairy And Agro — দুধ উৎপাদন বিশ্লেষণ (Liters)' : 'Nanda Dairy And Agro — আয় বনাম খরচ (₹)';
      var slug = (cache.period || 'Data').replace(/[^a-zA-Z0-9_-]+/g, '_');
      var fileName = (isMilk ? 'Milk_Chart_' : 'Finance_Chart_') + slug;
      var headers = isMilk ? ['Date / Month', 'Milk Production (L)'] : ['Date / Month', 'Sales (Rs)', 'Expense (Rs)', 'Net Profit/Loss (Rs)'];
      var allRows = [headers].concat(cache.rows);

      var blob, ext;
      if (format === 'csv') {
        var csv = '\uFEFF"' + title + '"\r\n"Period","' + cache.period + '"\r\n\r\n';
        allRows.forEach(function(r) {
          csv += r.map(function(c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',') + '\r\n';
        });
        blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        ext = '.csv';
      } else if (format === 'txt') {
        var txt = title + '\r\nPeriod: ' + cache.period + '\r\n========================================\r\n';
        allRows.forEach(function(r) { txt += r.join(' \t ') + '\r\n'; });
        blob = new Blob(['\uFEFF' + txt], { type: 'text/plain;charset=utf-8;' });
        ext = '.txt';
      } else {
        var docHtml = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>" + title + "</title></head><body style='font-family:sans-serif;'><h2 style='color:#1b5e20;'>" + title + "</h2><p><strong>সময়কাল:</strong> " + cache.period + "</p><table border='1' style='border-collapse:collapse; width:100%; font-size:12px;'>";
        allRows.forEach(function(r, idx) {
          docHtml += '<tr>';
          r.forEach(function(c) {
            docHtml += idx === 0 ? ("<th style='background:#1b5e20; color:white; padding:6px;'>" + c + "</th>") : ("<td style='padding:5px;'>" + c + "</td>");
          });
          docHtml += '</tr>';
        });
        docHtml += '</table></body></html>';
        blob = new Blob(['\uFEFF' + docHtml], { type: 'application/msword;charset=utf-8;' });
        ext = '.doc';
      }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = fileName + ext;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function() { URL.revokeObjectURL(url); }, 4000);
    };

    window.renderAllCharts = function() {
      _initChartFilterUI('milk');
      _initChartFilterUI('finance');
      if (typeof Chart === 'undefined') return;

      var bnMonths = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];

      // --- 1. Milk Production Chart ---
      var ms = window._chartFilterState.milk;
      var mLabels = [], mData = [], mExportRows = [], mTotal = 0;
      var mType = 'line';
      var mPeriodLabel = ms.date ? formatDateBR(ms.date) : (ms.month === 'ALL' ? 'ALL DATA' : (ms.month + '/' + ms.year));

      if (ms.date) {
        var baseD = new Date(ms.date + 'T00:00:00');
        for (var i = 6; i >= 0; i--) {
          var d = new Date(baseD);
          d.setDate(baseD.getDate() - i);
          var iso = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
          var daySum = 0;
          for (var mk in farmStore.milk) {
            if (farmStore.milk[mk] && farmStore.milk[mk].date === iso) daySum += Number(farmStore.milk[mk].liters) || 0;
          }
          daySum = parseFloat(daySum.toFixed(1));
          mTotal += daySum;
          mLabels.push(formatDateBR(iso).slice(0, 5));
          mData.push(daySum);
          mExportRows.push([formatDateBR(iso), daySum]);
        }
      } else if (ms.month !== 'ALL') {
        var daysInM = new Date(parseInt(ms.year, 10), parseInt(ms.month, 10), 0).getDate();
        for (var dayNum = 1; dayNum <= daysInM; dayNum++) {
          var dIso = ms.year + '-' + ms.month + '-' + ('0' + dayNum).slice(-2);
          var dSum = 0;
          for (var mk2 in farmStore.milk) {
            if (farmStore.milk[mk2] && farmStore.milk[mk2].date === dIso) dSum += Number(farmStore.milk[mk2].liters) || 0;
          }
          dSum = parseFloat(dSum.toFixed(1));
          mTotal += dSum;
          mLabels.push(('0' + dayNum).slice(-2));
          mData.push(dSum);
          if (dSum > 0) mExportRows.push([formatDateBR(dIso), dSum]);
        }
      } else {
        mType = 'bar';
        var ymSetM = {};
        for (var mk3 in farmStore.milk) {
          var mr = farmStore.milk[mk3];
          if (mr && mr.date && mr.date.length >= 7) ymSetM[mr.date.substring(0, 7)] = true;
        }
        var ymListM = Object.keys(ymSetM).sort();
        ymListM.forEach(function(ym) {
          var parts = ym.split('-');
          var lbl = (bnMonths[parseInt(parts[1], 10) - 1] || parts[1]) + ' ' + parts[0].slice(2);
          var mSum = 0;
          for (var mk4 in farmStore.milk) {
            if (farmStore.milk[mk4] && (farmStore.milk[mk4].date || '').startsWith(ym)) mSum += Number(farmStore.milk[mk4].liters) || 0;
          }
          mSum = parseFloat(mSum.toFixed(1));
          mTotal += mSum;
          mLabels.push(lbl);
          mData.push(mSum);
          mExportRows.push([lbl, mSum]);
        });
      }
      if (mExportRows.length > 0) mExportRows.push(['TOTAL', parseFloat(mTotal.toFixed(1))]);
      window._chartExportCache.milk = { period: mPeriodLabel, rows: mExportRows };

      var cMilk = getEl('dashMilkChart');
      if (cMilk) {
        if (window._dashMilkChartInst) window._dashMilkChartInst.destroy();
        window._dashMilkChartInst = new Chart(cMilk.getContext('2d'), {
          type: mType,
          data: {
            labels: mLabels,
            datasets: [{
              label: 'দুধ উৎপাদন (L)',
              data: mData,
              borderColor: '#1b5e20',
              backgroundColor: mType === 'bar' ? '#2e7d32' : 'rgba(46, 125, 50, 0.15)',
              borderRadius: mType === 'bar' ? 4 : 0,
              fill: mType === 'line',
              tension: 0.35,
              pointRadius: 3
            }]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
        });
      }

      // --- 2. Income vs Expense Chart ---
      var fs = window._chartFilterState.finance;
      var fLabels = [], fSales = [], fExp = [], fExportRows = [], fTotS = 0, fTotE = 0;
      var fPeriodLabel = fs.date ? formatDateBR(fs.date) : (fs.month === 'ALL' ? 'ALL DATA' : (fs.month + '/' + fs.year));

      if (fs.date) {
        var sDay = 0, eDay = 0;
        for (var sk in farmStore.sales) {
          var sl = farmStore.sales[sk];
          if (sl && !(sl.isPayment && Number(sl.total) === 0) && sl.date === fs.date) sDay += Number(sl.total) || 0;
        }
        for (var ek in farmStore.expenses) {
          var ex = farmStore.expenses[ek];
          if (ex && ex.date === fs.date) eDay += Number(ex.amount) || 0;
        }
        sDay = Math.round(sDay); eDay = Math.round(eDay);
        fTotS = sDay; fTotE = eDay;
        fLabels.push(formatDateBR(fs.date));
        fSales.push(sDay);
        fExp.push(eDay);
        fExportRows.push([formatDateBR(fs.date), sDay, eDay, sDay - eDay]);
      } else if (fs.month !== 'ALL') {
        var daysInF = new Date(parseInt(fs.year, 10), parseInt(fs.month, 10), 0).getDate();
        for (var fd = 1; fd <= daysInF; fd++) {
          var fIso = fs.year + '-' + fs.month + '-' + ('0' + fd).slice(-2);
          var sSumD = 0, eSumD = 0;
          for (var sk2 in farmStore.sales) {
            var sl2 = farmStore.sales[sk2];
            if (sl2 && !(sl2.isPayment && Number(sl2.total) === 0) && sl2.date === fIso) sSumD += Number(sl2.total) || 0;
          }
          for (var ek2 in farmStore.expenses) {
            var ex2 = farmStore.expenses[ek2];
            if (ex2 && ex2.date === fIso) eSumD += Number(ex2.amount) || 0;
          }
          sSumD = Math.round(sSumD); eSumD = Math.round(eSumD);
          fTotS += sSumD; fTotE += eSumD;
          fLabels.push(('0' + fd).slice(-2));
          fSales.push(sSumD);
          fExp.push(eSumD);
          if (sSumD > 0 || eSumD > 0) fExportRows.push([formatDateBR(fIso), sSumD, eSumD, sSumD - eSumD]);
        }
      } else {
        var ymSetF = {};
        for (var sk3 in farmStore.sales) {
          var sl3 = farmStore.sales[sk3];
          if (sl3 && sl3.date && sl3.date.length >= 7) ymSetF[sl3.date.substring(0, 7)] = true;
        }
        for (var ek3 in farmStore.expenses) {
          var ex3 = farmStore.expenses[ek3];
          if (ex3 && ex3.date && ex3.date.length >= 7) ymSetF[ex3.date.substring(0, 7)] = true;
        }
        var ymListF = Object.keys(ymSetF).sort();
        ymListF.forEach(function(ym) {
          var parts = ym.split('-');
          var lbl = (bnMonths[parseInt(parts[1], 10) - 1] || parts[1]) + ' ' + parts[0].slice(2);
          var sSumM = 0, eSumM = 0;
          for (var sk4 in farmStore.sales) {
            var sl4 = farmStore.sales[sk4];
            if (sl4 && !(sl4.isPayment && Number(sl4.total) === 0) && (sl4.date || '').startsWith(ym)) sSumM += Number(sl4.total) || 0;
          }
          for (var ek4 in farmStore.expenses) {
            var ex4 = farmStore.expenses[ek4];
            if (ex4 && (ex4.date || '').startsWith(ym)) eSumM += Number(ex4.amount) || 0;
          }
          sSumM = Math.round(sSumM); eSumM = Math.round(eSumM);
          fTotS += sSumM; fTotE += eSumM;
          fLabels.push(lbl);
          fSales.push(sSumM);
          fExp.push(eSumM);
          fExportRows.push([lbl, sSumM, eSumM, sSumM - eSumM]);
        });
      }
      if (fExportRows.length > 0) fExportRows.push(['TOTAL', fTotS, fTotE, fTotS - fTotE]);
      window._chartExportCache.finance = { period: fPeriodLabel, rows: fExportRows };

      var cFin = getEl('dashFinanceChart');
      if (cFin) {
        if (window._dashFinanceChartInst) window._dashFinanceChartInst.destroy();
        window._dashFinanceChartInst = new Chart(cFin.getContext('2d'), {
          type: 'bar',
          data: {
            labels: fLabels,
            datasets: [
              { label: 'বিক্রয় (₹)', data: fSales, backgroundColor: '#2e7d32', borderRadius: 4 },
              { label: 'খরচ (₹)', data: fExp, backgroundColor: '#d32f2f', borderRadius: 4 }
            ]
          },
          options: { responsive: true, maintainAspectRatio: false }
        });
      }
    };

    window.showCustomerMonthlyBill = function(encName, yearParam, monthParam) {
      var custName = encName ? decodeURIComponent(encName).trim() : (window.activeLedgerCustomerName || '').trim();
      if (!custName) return showAppToast('গ্রাহক নির্বাচন করা যায়নি!');
      var yr = yearParam || window.currentSaleYear || new Date().getFullYear().toString();
      var mn = monthParam || window.currentSaleMonth || ('0' + (new Date().getMonth() + 1)).slice(-2);
      var prefix = yr + '-' + mn;
      var custLower = custName.toLowerCase();

      var items = [];
      var monthBill = 0;
      var monthPaid = 0;
      var cPhone = '';
      var custObj = findCustomerByName(custName);
      if (custObj && custObj.phone) cPhone = custObj.phone;

      for (var k in farmStore.sales) {
        var sl = farmStore.sales[k];
        if (!sl || (sl.isPayment && Number(sl.total) === 0)) continue;
        if ((sl.name || '').trim().toLowerCase() === custLower && (sl.date || '').startsWith(prefix)) {
          items.push(sl);
          monthBill += Number(sl.total) || 0;
          monthPaid += Number(sl.paid) || 0;
          if (sl.phone && !cPhone) cPhone = sl.phone;
        }
      }

      if (items.length === 0) {
        return showAppToast(mn + '/' + yr + ' মাসে ' + custName + '-এর কোনো বিল পাওয়া যায়নি।');
      }

      items.sort(function(a, b) { return parseDateToTime(a.date) - parseDateToTime(b.date); });
      var liveDue = getCustomerLiveBalances()[custLower]?.currentDue || 0;

      document.body.setAttribute('data-print', 'invoice');
      getEl('invMainDocTitle').innerText = 'মাসিক সমন্বিত বিল / MONTHLY STATEMENT (' + mn + '/' + yr + ')';

      var rowsHtml = '';
      items.forEach(function(it) {
        rowsHtml += '<tr><td>' + formatDateBR(it.date) + '</td><td>' + (it.item || 'দুধ') + '</td><td>' + (it.qty || 1) + '</td><td>₹ ' + (it.rate || it.total || 0) + '</td><td style="text-align:right; font-weight:bold;">₹ ' + (it.total || 0) + '</td></tr>';
      });

      getEl('invoiceDetails').innerHTML =
        '<div style="display:flex; justify-content:space-between; margin-bottom:12px;">' +
          '<div><strong>গ্রাহক:</strong> ' + custName + '<br>মোবাইল: ' + (cPhone || '-') + '</div>' +
          '<div style="text-align:right;">বিলের মাস: <strong>' + mn + '/' + yr + '</strong><br>মোট এন্ট্রি: ' + items.length + ' টি</div>' +
        '</div>' +
        '<table class="invoice-table" style="border:1px solid #ddd; width:100%; min-width:unset;">' +
          '<thead><tr style="background:#e8f5e9;"><th>তারিখ</th><th>পণ্য</th><th>পরিমাণ</th><th>দর</th><th style="text-align:right;">মোট</th></tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
        '<div style="text-align:right; margin-top:12px;">' +
          'এই মাসের মোট বিল: <strong>₹ ' + monthBill.toLocaleString() + '</strong><br>' +
          'এই মাসে পরিশোধ: <span style="color:green;">₹ ' + monthPaid.toLocaleString() + '</span><br>' +
          '<span style="color:red; font-weight:bold; font-size:15px;">সর্বমোট বকেয়া (পূর্বের বকেয়াসহ): ₹ ' + liveDue.toLocaleString() + '</span>' +
        '</div>';

      setInvoiceWhatsAppPayload({
        name: custName,
        phone: cPhone,
        text: 'নমস্কার ' + custName + ',\n*Nanda Dairy And Agro* - মাসিক বিল (' + mn + '/' + yr + ')\n• মোট এন্ট্রি: ' + items.length + ' টি\n• এই মাসের বিল: ₹' + monthBill.toLocaleString() + '\n• এই মাসে পরিশোধ: ₹' + monthPaid.toLocaleString() + '\n• *সর্বমোট বকেয়া: ₹' + liveDue.toLocaleString() + '*\n\nধন্যবাদ!'
      });

      getEl('invoiceModal').style.display = 'flex';
    };

    // Feature: Bulk Monthly Bill Sheet (All Regular Customers in Selected Month)
    window.showBulkMonthlyBills = function() {
      if (!window.currentSaleYear) initSalesFilters();
      var yr = window.currentSaleYear;
      var mn = window.currentSaleMonth;
      var prefix = yr + '-' + mn;
      var custBalances = getCustomerLiveBalances();

      var map = {};
      for (var k in farmStore.sales) {
        var sl = farmStore.sales[k];
        if (!sl || (sl.isPayment && Number(sl.total) === 0)) continue;
        if (!(sl.date || '').startsWith(prefix)) continue;
        var nm = (sl.name || '').trim();
        if (!nm) continue;
        var key = nm.toLowerCase();
        if (!map[key]) {
          var cObj = findCustomerByName(nm);
          map[key] = { name: nm, phone: sl.phone || (cObj ? cObj.phone : '') || '-', area: sl.area || (cObj ? cObj.area : '') || '-', entries: 0, qty: 0, bill: 0, paid: 0 };
        }
        map[key].entries++;
        map[key].qty += (parseFloat(sl.qty) || 1);
        map[key].bill += (Number(sl.total) || 0);
        map[key].paid += (Number(sl.paid) || 0);
      }

      var rowsList = Object.keys(map).map(function(k) {
        var r = map[k];
        r.liveDue = custBalances[k] ? custBalances[k].currentDue : Math.max(0, r.bill - r.paid);
        return r;
      }).sort(function(a, b) { return a.name.localeCompare(b.name); });

      if (rowsList.length === 0) {
        return showAppToast(mn + '/' + yr + ' মাসে কোনো গ্রাহকের বিল পাওয়া যায়নি।');
      }

      var gBill = 0, gPaid = 0, gDue = 0;
      var tbody = rowsList.map(function(r, idx) {
        gBill += r.bill; gPaid += r.paid; gDue += r.liveDue;
        return '<tr><td>' + (idx + 1) + '</td><td><strong>' + r.name + '</strong><br><small>' + r.phone + '</small></td><td>' + r.area + '</td><td>' + r.qty.toFixed(1) + ' (' + r.entries + ' দিন)</td><td style="text-align:right;">₹ ' + r.bill.toLocaleString() + '</td><td style="text-align:right; color:green;">₹ ' + r.paid.toLocaleString() + '</td><td style="text-align:right; color:#c62828; font-weight:bold;">₹ ' + r.liveDue.toLocaleString() + '</td></tr>';
      }).join('');

      document.body.setAttribute('data-print', 'invoice');
      setInvoiceWhatsAppPayload(null);
      getEl('invMainDocTitle').innerText = 'সকল গ্রাহকের মাসিক বিল শিট / BULK MONTHLY BILLS (' + mn + '/' + yr + ')';
      getEl('invoiceDetails').innerHTML =
        '<div style="background:#f1f8e9; padding:10px; border-radius:8px; margin-bottom:12px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">' +
          '<span>মোট গ্রাহক: <strong>' + rowsList.length + ' জন</strong></span>' +
          '<span>মাসের মোট বিল: <strong>₹ ' + gBill.toLocaleString() + '</strong></span>' +
          '<span>মোট বকেয়া: <strong style="color:#c62828;">₹ ' + gDue.toLocaleString() + '</strong></span>' +
        '</div>' +
        '<table class="invoice-table" style="border:1px solid #ddd; width:100%; min-width:unset;">' +
          '<thead><tr style="background:#e8f5e9;"><th>#</th><th>গ্রাহক</th><th>এলাকা</th><th>পরিমাণ</th><th style="text-align:right;">মাসের বিল</th><th style="text-align:right;">পরিশোধ</th><th style="text-align:right;">সর্বমোট বাকি</th></tr></thead>' +
          '<tbody>' + tbody + '</tbody>' +
          '<tfoot><tr style="background:#f5f5f5; font-weight:bold;"><td colspan="4">সর্বমোট (Grand Total)</td><td style="text-align:right;">₹ ' + gBill.toLocaleString() + '</td><td style="text-align:right; color:green;">₹ ' + gPaid.toLocaleString() + '</td><td style="text-align:right; color:#c62828;">₹ ' + gDue.toLocaleString() + '</td></tr></tfoot>' +
        '</table>';
      getEl('invoiceModal').style.display = 'flex';
    };

    window._pendingRestoreData = null;
    window.openRestoreConfirmModal = function() {
      var fileInput = getEl('restoreBackupFile');
      if (!fileInput || !fileInput.files || !fileInput.files[0]) {
        return showAppToast('অনুগ্রহ করে প্রথমে একটি .json ব্যাকআপ ফাইল সিলেক্ট করুন!');
      }
      var reader = new FileReader();
      reader.onload = function(e) {
        try {
          var parsed = JSON.parse(e.target.result);
          if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON');
          window._pendingRestoreData = parsed;
          var cntOf = function(node) { return (parsed[node] && typeof parsed[node] === 'object') ? Object.keys(parsed[node]).length : 0; };
          var cC = cntOf('cattle'), cM = cntOf('milk'), cS = cntOf('sales'), cCu = cntOf('customers'), cE = cntOf('expenses'), cSt = cntOf('stock');
          var totalRecs = cC + cM + cS + cCu + cE + cSt;
          var previewHtml = '<div style="background:' + (totalRecs === 0 ? '#ffebee' : '#f1f8e9') + '; border:1px solid ' + (totalRecs === 0 ? '#ef9a9a' : '#c5e1a5') + '; border-radius:8px; padding:10px; margin-bottom:14px; text-align:left; font-size:12.5px; line-height:1.7;">' +
            '<strong>📋 ফাইলের প্রিভিউ (Restore Preview):</strong><br>' +
            '• গরু (Cattle): <strong>' + cC + '</strong> | দুধ (Milk): <strong>' + cM + '</strong><br>' +
            '• গ্রাহক (Customers): <strong>' + cCu + '</strong> | বিক্রি (Sales): <strong>' + cS + '</strong><br>' +
            '• খরচ (Expenses): <strong>' + cE + '</strong> | স্টক (Stock): <strong>' + cSt + '</strong>' +
            (totalRecs === 0 ? '<br><span style="color:#c62828; font-weight:bold;">⚠️ সতর্কতা: এই ফাইলে কোনো রেকর্ড পাওয়া যায়নি!</span>' : '') +
          '</div>';

          var m = getEl('restoreConfirmModal');
          if (!m) {
            m = document.createElement('div');
            m.id = 'restoreConfirmModal';
            m.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(0,0,0,0.65); z-index:99999; align-items:center; justify-content:center; padding:15px;';
            m.innerHTML = '<div style="background:white; max-width:430px; width:100%; border-radius:12px; padding:24px; text-align:center; box-shadow:0 10px 30px rgba(0,0,0,0.3);">' +
              '<h3 style="color:#e65100; margin-bottom:10px; font-size:17px;">⚠️ ব্যাকআপ রিস্টোর প্রিভিউ ও নিশ্চিতকরণ</h3>' +
              '<div id="restorePreviewSummary"></div>' +
              '<p style="font-size:12.5px; color:#555; margin-bottom:16px;">আপনি কি নিশ্চিতভাবে এই ব্যাকআপ ফাইলটি দিয়ে বর্তমান ডাটাবেস প্রতিস্থাপন করতে চান?</p>' +
              '<div style="display:flex; gap:10px; justify-content:center;">' +
                '<button class="btn btn-warning" onclick="confirmRestoreBackup()">হ্যাঁ, রিস্টোর করুন</button>' +
                '<button class="btn btn-info" onclick="cancelRestoreBackup()">বাতিল</button>' +
              '</div></div>';
            document.body.appendChild(m);
          }
          if (getEl('restorePreviewSummary')) getEl('restorePreviewSummary').innerHTML = previewHtml;
          m.style.display = 'flex';
        } catch (err) {
          showAppToast('ভুল JSON ফাইল! সঠিক ব্যাকআপ ফাইল দিন।');
        }
      };
      reader.readAsText(fileInput.files[0]);
    };

    window.confirmRestoreBackup = function() {
      if (window._pendingRestoreData && db) {
        db.ref('/').set(window._pendingRestoreData).then(function() {
          if (typeof renderAllCharts === 'function') renderAllCharts();
          if (typeof renderDashboardSummary === 'function') renderDashboardSummary();
          if (typeof renderReportsSummary === 'function') renderReportsSummary();
          if (typeof renderDashboardAlerts === 'function') renderDashboardAlerts();
          showAppToast('ব্যাকআপ সফলভাবে রিস্টোর ও আপডেট হয়েছে!');
        }).catch(function() {
          showAppToast('ডাটাবেস রিস্টোর করতে সমস্যা হয়েছে।');
        });
      }
      cancelRestoreBackup();
    };

    window.cancelRestoreBackup = function() {
      window._pendingRestoreData = null;
      var m = getEl('restoreConfirmModal');
      if (m) m.style.display = 'none';
    };

    window.showAppToast = function(msg) {
      var t = getEl('appToastBanner');
      if (!t) {
        t = document.createElement('div');
        t.id = 'appToastBanner';
        t.style.cssText = 'position:fixed; bottom:24px; right:24px; background:#1b5e20; color:white; padding:12px 20px; border-radius:10px; box-shadow:0 6px 20px rgba(0,0,0,0.25); z-index:999999; font-size:13.5px; font-weight:600; transition:0.3s;';
        document.body.appendChild(t);
      }
      t.innerText = msg;
      t.style.display = 'block';
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(function() { t.style.display = 'none'; }, 3500);
    };

    window._pendingDelete = null;
    function deleteRecord(path, id) {
      window._pendingDelete = { path: path, id: id };
      var m = getEl('deleteConfirmModal');
      if (!m) {
        m = document.createElement('div');
        m.id = 'deleteConfirmModal';
        m.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(0,0,0,0.6); z-index:99999; align-items:center; justify-content:center; padding:15px;';
        m.innerHTML = '<div style="background:white; max-width:360px; width:100%; border-radius:12px; padding:22px; text-align:center; box-shadow:0 10px 30px rgba(0,0,0,0.3);">' +
          '<h3 style="color:#c62828; margin-bottom:10px; font-size:16px;">⚠️ তথ্য মুছে ফেলার নিশ্চিতকরণ</h3>' +
          '<p style="font-size:13px; color:#555; margin-bottom:18px;">আপনি কি নিশ্চিতভাবে এই তথ্যটি মুছে ফেলতে চান?</p>' +
          '<div style="display:flex; gap:10px; justify-content:center;">' +
            '<button class="btn btn-danger" onclick="confirmDeleteRecord()">হ্যাঁ, মুছে ফেলুন</button>' +
            '<button class="btn btn-info" onclick="cancelDeleteRecord()">না, বাতিল</button>' +
          '</div></div>';
        document.body.appendChild(m);
      }
      m.style.display = 'flex';
    }
    window.confirmDeleteRecord = function() {
      if (window._pendingDelete && db) {
        if (window._pendingDelete.path === 'breeding' && farmStore.breeding && farmStore.breeding[window._pendingDelete.id]) {
          var delBr = farmStore.breeding[window._pendingDelete.id];
          if (delBr && delBr.semenId && typeof adjustSemenStockByIdentifier === 'function') {
            adjustSemenStockByIdentifier(delBr.semenId, 1);
          }
        }
        db.ref(window._pendingDelete.path).child(window._pendingDelete.id).remove();
        showAppToast('তথ্যটি সফলভাবে মুছে ফেলা হয়েছে।');
      }
      cancelDeleteRecord();
    };
    window.cancelDeleteRecord = function() {
      window._pendingDelete = null;
      var m = getEl('deleteConfirmModal');
      if (m) m.style.display = 'none';
    };

    window.printSpecificModal = function(target) {
      document.body.setAttribute('data-print', target);
      var origTitle = document.title;
      var jobTitle = "Nanda_Dairy_And_Agro_" + (target || "Document");
      document.title = "Nanda Dairy And Agro";
      var restoreAfterPrint = function() {
        document.title = origTitle;
        window.removeEventListener('afterprint', restoreAfterPrint);
      };
      window.addEventListener('afterprint', restoreAfterPrint);
      setTimeout(function() {
        // 1. Android APK native PrintManager (Print / Save as PDF)
        if (window.AndroidDownloader && typeof window.AndroidDownloader.printPage === 'function') {
          try {
            window.AndroidDownloader.printPage(jobTitle);
            setTimeout(restoreAfterPrint, 1500);
            return;
          } catch (e) {}
        }
        // 2. Fallback for older Android WebView APKs without printPage(): save clean PDF via html2pdf
        var isWebView = !!(window.AndroidDownloader || /; wv\)/i.test(navigator.userAgent || ''));
        if (isWebView && typeof window.html2pdf === 'function') {
          var areaId = target === 'invoice' ? 'invoicePrintArea'
            : (target === 'ledger' ? 'ledgerPrintArea'
            : (target === 'passport' ? 'passportPrintArea' : ''));
          var targetEl = areaId ? document.getElementById(areaId) : null;
          if (targetEl) {
            if (typeof showAppToast === 'function') showAppToast('📄 PDF তৈরি হচ্ছে...');
            try {
              var clone = targetEl.cloneNode(true);
              clone.querySelectorAll('.no-print').forEach(function(n) { n.remove(); });
              var wrap = document.createElement('div');
              wrap.style.width = '760px';
              wrap.style.padding = '16px';
              wrap.style.background = '#ffffff';
              wrap.style.position = 'fixed';
              wrap.style.left = '-9999px';
              wrap.style.top = '0';
              wrap.appendChild(clone);
              document.body.appendChild(wrap);
              window.html2pdf().set({
                margin: 8,
                filename: jobTitle + '.pdf',
                image: { type: 'jpeg', quality: 0.96 },
                html2canvas: { scale: 2, useCORS: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
              }).from(wrap).outputPdf('blob').then(function(pdfBlob) {
                document.body.removeChild(wrap);
                var url = URL.createObjectURL(pdfBlob);
                var a = document.createElement('a');
                a.href = url;
                a.download = jobTitle + '.pdf';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(function() { URL.revokeObjectURL(url); }, 4000);
                restoreAfterPrint();
              }).catch(function() {
                if (wrap.parentNode) document.body.removeChild(wrap);
                window.print();
                restoreAfterPrint();
              });
              return;
            } catch (err) {}
          }
        }
        // 3. Desktop / Mobile Browser standard print
        window.print();
      }, 120);
    };

    function onSaleCustomerInput() {
      var val = (getEl('saleCustomer').value || '').trim().toLowerCase();
      var lbl = document.getElementById('lblSaleCustomer');
      if(lbl) lbl.innerHTML = 'Customer Name *';
      var prevDueInput = getEl('salePrevDue');
      if(prevDueInput) prevDueInput.value = 0;

      if (!val) { calcSale(); return; }
      var cBalMap = getCustomerLiveBalances();
      var matched = false;

      for (var k in farmStore.customers) {
        var c = farmStore.customers[k];
        if ((c.name || '').trim().toLowerCase() === val) {
          matched = true;
          if (c.phone) getEl('salePhone').value = c.phone;
          if (c.area) getEl('saleArea').value = c.area;
          if (c.addr) getEl('saleAddr').value = c.addr;
          // Feature 2: Auto-fill Custom Milk Rate
          if (Number(c.milkRate) > 0 && !eSaleKey) {
            getEl('saleRate').value = Number(c.milkRate);
          }
          
          if(cBalMap[val]) {
            var currentDue = cBalMap[val].currentDue;
            if(lbl) lbl.innerHTML = 'Customer Name * <span style="color:red; font-size:11.5px; margin-left:8px;">(পূর্বের বকেয়া: ₹ ' + currentDue + ')</span>';
            if(prevDueInput) prevDueInput.value = currentDue;
          }
          break;
        }
      }
      
      if(!matched && cBalMap[val]) {
         if(lbl) lbl.innerHTML = 'Customer Name * <span style="color:red; font-size:11.5px; margin-left:8px;">(পূর্বের বকেয়া: ₹ ' + cBalMap[val].currentDue + ')</span>';
         if(prevDueInput) prevDueInput.value = cBalMap[val].currentDue;
      }
      calcSale();
    }

    function onOrderCustomerInput() {
      var val = (getEl('orderCustomer').value || '').trim().toLowerCase();
      if (!val) return;
      for (var k in farmStore.customers) {
        var c = farmStore.customers[k];
        if ((c.name || '').trim().toLowerCase() === val) {
          if (c.phone) getEl('orderPhone').value = c.phone;
          if (c.area) getEl('orderArea').value = c.area;
          if (c.shift && getEl('orderShift')) getEl('orderShift').value = c.shift;
          if (Number(c.demand) > 0 && !eOrdKey) {
            var r = (Number(c.milkRate) > 0) ? Number(c.milkRate) : 50;
            if (!getEl('orderItems').value) getEl('orderItems').value = c.demand + ' লিটার তরল দুধ';
            if (!getEl('orderTotal').value) getEl('orderTotal').value = Number(c.demand) * r;
          }
          break;
        }
      }
    }

    function checkAndGenerateDailyOrders() {
      if (!db) return;
      var todayISO = new Date().toISOString().split('T')[0];
      
      db.ref('orders').once('value', function(orderSnap) {
        var existingOrders = orderSnap.val() || {};
        var todayProcessedMap = {};
        
        Object.keys(existingOrders).forEach(function(k) {
          var o = existingOrders[k];
          if (o && o.date === todayISO && (o.customer || o.name)) {
            todayProcessedMap[(o.customer || o.name).trim().toLowerCase()] = true;
          }
        });

        db.ref('sales').once('value', function(saleSnap) {
          var existingSales = saleSnap.val() || {};
          Object.keys(existingSales).forEach(function(k) {
            var s = existingSales[k];
            if (s && s.date === todayISO && (s.name || s.customer)) {
              todayProcessedMap[(s.name || s.customer).trim().toLowerCase()] = true;
            }
          });

          db.ref('customers').once('value', function(custSnap) {
            custSnap.forEach(function(cNode) {
              var cust = cNode.val();
              if (cust && cust.name && Number(cust.demand) > 0 && !cust.deliveryPaused) {
                var cName = cust.name.trim();
                var cKey = cName.toLowerCase();
                
                if (!todayProcessedMap[cKey]) {
                  // Feature 2: Use customer-specific Custom Milk Rate
                  var customRate = (Number(cust.milkRate) > 0) ? Number(cust.milkRate) : 50;
                  var autoOrder = {
                    date: todayISO,
                    customer: cName,
                    phone: cust.phone || '',
                    area: cust.area || '',
                    shift: cust.shift || 'Morning',
                    items: cust.demand + ' লিটার তরল দুধ',
                    qty: Number(cust.demand),
                    rate: customRate,
                    total: Number(cust.demand) * customRate,
                    paid: 0,
                    status: 'Pending'
                  };
                  db.ref('orders').push(autoOrder);
                }
              }
            });
          });
        });
      });
    }

    function renderStockAutocomplete() {
      var stockDL = getEl('stockItemList');
      if (!stockDL) return;
      var optHtml = '';
      for (var k in farmStore.stock) {
        var sName = farmStore.stock[k].name;
        if (sName) {
          optHtml += '<option value="' + sName + '">';
        }
      }
      stockDL.innerHTML = optHtml;
      updateStockLabels();
    }

    function updateStockLabels() {
      var stockMap = {};
      for (var sk in farmStore.stock) {
        var st = farmStore.stock[sk];
        if (st && st.name) {
          stockMap[st.name.trim().toLowerCase()] = Number(st.qty) || 0;
        }
      }

      ['Cattle Feed', 'Wheat Bran', 'Corn', 'Oilcake'].forEach(function(item) {
        var qty = 0;
        for (var sName in stockMap) {
          if (sName.includes(item.toLowerCase()) || item.toLowerCase().includes(sName)) {
            qty = stockMap[sName];
            break;
          }
        }
        var lbl = document.getElementById('stkLbl-' + item);
        if (lbl) lbl.innerText = qty;
      });
    }

    window.loadCattleDefaultRation = function() {
      var tag = (getEl('ratCowTag').value || '').trim();
      if (!tag) return;
      if (!getEl('ratPellet').value) getEl('ratPellet').value = "2.0";
      if (!getEl('ratAvgCostPerKg').value) getEl('ratAvgCostPerKg').value = "32";
      if (!getEl('ratSuppCost').value) getEl('ratSuppCost').value = "0";
      autoCalcRation();
    };

    function autoCalcRation() {
      var pellet = parseFloat(getEl('ratPellet') ? getEl('ratPellet').value : 0) || 0;
      var avgCost = parseFloat(getEl('ratAvgCostPerKg') ? getEl('ratAvgCostPerKg').value : 0) || 0;
      var suppCost = parseFloat(getEl('ratSuppCost') ? getEl('ratSuppCost').value : 0) || 0;

      var totalCost = (pellet * avgCost) + suppCost;
      if (getEl('ratTotalCost')) getEl('ratTotalCost').value = totalCost.toFixed(2);
    }

    function getCustomerLiveBalances() {
      var map = {};
      var now = new Date();
      var todayTime = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

      for (var ck in farmStore.customers) {
        var cust = farmStore.customers[ck];
        if (!cust || !cust.name) continue;
        var cName = cust.name.trim();
        var cKey = cName.toLowerCase();
        var opDue = Number(cust.openingDue) || 0;

        if (!map[cKey]) {
          map[cKey] = { totalBilled: opDue, totalPaid: 0, currentDue: opDue, lastPaymentTime: 0, earliestBillTime: opDue > 0 ? todayTime : Infinity, phone: cust.phone || '', area: cust.area || '', addr: cust.addr || '' };
        }
      }

      for (var k in farmStore.sales) {
        var s = farmStore.sales[k];
        if (!s) continue;
        var cName = (s.name || '').trim();
        if (!cName) continue;
        var cKey = cName.toLowerCase();
        if (!map[cKey]) {
          map[cKey] = { totalBilled: 0, totalPaid: 0, currentDue: 0, lastPaymentTime: 0, earliestBillTime: Infinity, phone: '', area: '', addr: '' };
        }
        if (s.phone) map[cKey].phone = s.phone;
        if (s.area) map[cKey].area = s.area;
        if (s.addr) map[cKey].addr = s.addr;

        var bTot = Number(s.total) || 0;
        var bPaid = Number(s.paid) || 0;
        var billTime = parseDateToTime(s.date);

        if (bTot > 0) {
          map[cKey].totalBilled += bTot;
          if (billTime && billTime < map[cKey].earliestBillTime) {
            map[cKey].earliestBillTime = billTime;
          }
        }

        var pList = getPaymentsArray(s.payments);
        if (pList.length > 0) {
          var subsequentSum = 0;
          pList.forEach(function(p) {
            var pAmt = Number(p.amount) || 0;
            map[cKey].totalPaid += pAmt;
            subsequentSum += pAmt;
            if (pAmt > 0 && p.date) {
              var pTime = parseDateToTime(p.date);
              if (pTime > map[cKey].lastPaymentTime) {
                map[cKey].lastPaymentTime = pTime;
              }
            }
          });
          var initialPaid = Math.max(0, bPaid - subsequentSum);
          map[cKey].totalPaid += initialPaid;
          if (initialPaid > 0 && billTime && billTime > map[cKey].lastPaymentTime) {
            map[cKey].lastPaymentTime = billTime;
          }
        } else {
          map[cKey].totalPaid += bPaid;
          if (bPaid > 0 && billTime && billTime > map[cKey].lastPaymentTime) {
            map[cKey].lastPaymentTime = billTime;
          }
        }
      }

      for (var key in map) {
        var c = map[key];
        c.currentDue = Math.max(0, c.totalBilled - c.totalPaid);
      }
      return map;
    }

    function getMilkStatsByTag() {
      var stats = {};
      for (var k in farmStore.milk) {
        var m = farmStore.milk[k];
        var tagKey = (m.cow || '').trim().toUpperCase();
        if (!tagKey) continue;
        if (!stats[tagKey]) stats[tagKey] = { total: 0, daysSet: {} };
        stats[tagKey].total += (Number(m.liters) || 0);
        if (m.date) stats[tagKey].daysSet[m.date] = true;
      }
      var res = {};
      for (var t in stats) {
        res[t] = { total: stats[t].total, days: Object.keys(stats[t].daysSet).length };
      }
      return res;
    }

    window.currentCowProfTag = '';
    window.currentCowProfYear = 'ALL';
    window.currentCowProfMonth = 'ALL';
    window.currentCowProfDate = '';
    window.currentCowProfFrom = '';
    window.currentCowProfTo = '';
    window.currentCowProfChartMode = 'auto';
    window._cowProfileChartInstance = null;

    function cowProfNormalizeDateISO(dtStr) {
      if (!dtStr || dtStr === '-' || dtStr === 'শুরু') return '';
      var clean = String(dtStr).trim();
      var parts = clean.split('-');
      if (parts.length === 3 && parts[2].length === 4) {
        return parts[2] + '-' + parts[1] + '-' + parts[0];
      }
      if (parts.length === 3 && parts[0].length === 4) {
        return parts[0] + '-' + ('0' + parts[1]).slice(-2) + '-' + ('0' + parts[2]).slice(-2);
      }
      return '';
    }

    function cowProfMatchesDate(dtStr) {
      var iso = cowProfNormalizeDateISO(dtStr);
      if (window.currentCowProfDate) {
        return iso === window.currentCowProfDate;
      }
      if (window.currentCowProfFrom || window.currentCowProfTo) {
        if (!iso) return false;
        if (window.currentCowProfFrom && iso < window.currentCowProfFrom) return false;
        if (window.currentCowProfTo && iso > window.currentCowProfTo) return false;
        return true;
      }
      if (window.currentCowProfYear === 'ALL') {
        if (window.currentCowProfMonth !== 'ALL') {
          return iso && iso.slice(5, 7) === window.currentCowProfMonth;
        }
        return true;
      }
      if (!iso) return false;
      if (iso.slice(0, 4) !== window.currentCowProfYear) return false;
      if (window.currentCowProfMonth !== 'ALL' && iso.slice(5, 7) !== window.currentCowProfMonth) return false;
      return true;
    }

    function cowProfPeriodLabel() {
      if (window.currentCowProfDate) {
        return 'নির্দিষ্ট তারিখ: ' + formatDateBR(window.currentCowProfDate);
      }
      if (window.currentCowProfFrom || window.currentCowProfTo) {
        var f = window.currentCowProfFrom ? formatDateBR(window.currentCowProfFrom) : 'শুরু';
        var t = window.currentCowProfTo ? formatDateBR(window.currentCowProfTo) : 'আজ পর্যন্ত';
        return 'Custom Date: ' + f + ' থেকে ' + t;
      }
      if (window.currentCowProfYear === 'ALL' && window.currentCowProfMonth === 'ALL') {
        return 'সম্পূর্ণ ইতিহাস (All Time)';
      }
      var mNames = { '01':'Jan','02':'Feb','03':'Mar','04':'Apr','05':'May','06':'Jun','07':'Jul','08':'Aug','09':'Sep','10':'Oct','11':'Nov','12':'Dec' };
      if (window.currentCowProfYear === 'ALL') {
        return 'সব বছর - ' + (mNames[window.currentCowProfMonth] || window.currentCowProfMonth);
      }
      if (window.currentCowProfMonth === 'ALL') {
        return 'বছর: ' + window.currentCowProfYear + ' (সব মাস)';
      }
      return (mNames[window.currentCowProfMonth] || window.currentCowProfMonth) + ' ' + window.currentCowProfYear;
    }

    function cowProfFormatMonthLabel(ym) {
      if (!ym || ym.length < 7) return ym || '-';
      var mNames = { '01':'Jan','02':'Feb','03':'Mar','04':'Apr','05':'May','06':'Jun','07':'Jul','08':'Aug','09':'Sep','10':'Oct','11':'Nov','12':'Dec' };
      return (mNames[ym.slice(5, 7)] || ym.slice(5, 7)) + ' ' + ym.slice(0, 4);
    }

    window.setCowProfileChartMode = function(mode) {
      window.currentCowProfChartMode = mode;
      renderCattleProfileBody();
    };

    window.renderCowProfileMonthTabs = function() {
      var tc = getEl('cowProfMonthTabs');
      if (!tc) return;
      var months = [
        {val:'ALL',name:'ALL DATA'},{val:'01',name:'Jan'},{val:'02',name:'Feb'},{val:'03',name:'Mar'},{val:'04',name:'Apr'},
        {val:'05',name:'May'},{val:'06',name:'Jun'},{val:'07',name:'Jul'},{val:'08',name:'Aug'},
        {val:'09',name:'Sep'},{val:'10',name:'Oct'},{val:'11',name:'Nov'},{val:'12',name:'Dec'}
      ];
      var isDateOverride = !!(window.currentCowProfDate || window.currentCowProfFrom || window.currentCowProfTo);
      tc.innerHTML = months.map(function(m) {
        var act = !isDateOverride && (m.val === window.currentCowProfMonth);
        return '<button onclick="setCowProfileMonth(\'' + m.val + '\')" style="padding:5px 12px; border:none; border-radius:20px; font-size:12px; font-weight:bold; cursor:pointer; background:' + (act ? 'var(--primary)' : '#e0e0e0') + '; color:' + (act ? 'white' : '#333') + '; flex-shrink:0;">' + m.name + '</button>';
      }).join('');
    };

    window.setCowProfileMonth = function(mVal) {
      window.currentCowProfDate = '';
      window.currentCowProfFrom = '';
      window.currentCowProfTo = '';
      if (getEl('cowProfDate')) getEl('cowProfDate').value = '';
      if (getEl('cowProfFrom')) getEl('cowProfFrom').value = '';
      if (getEl('cowProfTo')) getEl('cowProfTo').value = '';
      window.currentCowProfMonth = mVal;
      if (mVal !== 'ALL' && window.currentCowProfYear === 'ALL') {
        window.currentCowProfYear = new Date().getFullYear().toString();
        if (getEl('cowProfYear')) getEl('cowProfYear').value = window.currentCowProfYear;
      }
      renderCowProfileMonthTabs();
      renderCattleProfileBody();
    };

    window.applyCowProfileFilter = function(source) {
      if (source === 'year') {
        window.currentCowProfYear = getEl('cowProfYear') ? getEl('cowProfYear').value : 'ALL';
        window.currentCowProfDate = '';
        window.currentCowProfFrom = '';
        window.currentCowProfTo = '';
        if (getEl('cowProfDate')) getEl('cowProfDate').value = '';
        if (getEl('cowProfFrom')) getEl('cowProfFrom').value = '';
        if (getEl('cowProfTo')) getEl('cowProfTo').value = '';
        if (window.currentCowProfYear === 'ALL') window.currentCowProfMonth = 'ALL';
      } else if (source === 'date') {
        var dVal = getEl('cowProfDate') ? getEl('cowProfDate').value : '';
        window.currentCowProfDate = dVal;
        window.currentCowProfFrom = '';
        window.currentCowProfTo = '';
        if (getEl('cowProfFrom')) getEl('cowProfFrom').value = '';
        if (getEl('cowProfTo')) getEl('cowProfTo').value = '';
        if (dVal) {
          window.currentCowProfYear = dVal.slice(0, 4);
          window.currentCowProfMonth = dVal.slice(5, 7);
          if (getEl('cowProfYear')) getEl('cowProfYear').value = window.currentCowProfYear;
        }
      } else if (source === 'custom') {
        window.currentCowProfDate = '';
        if (getEl('cowProfDate')) getEl('cowProfDate').value = '';
        window.currentCowProfFrom = getEl('cowProfFrom') ? getEl('cowProfFrom').value : '';
        window.currentCowProfTo = getEl('cowProfTo') ? getEl('cowProfTo').value : '';
      }
      renderCowProfileMonthTabs();
      renderCattleProfileBody();
    };

    window.clearCowProfileFilter = function() {
      window.currentCowProfYear = 'ALL';
      window.currentCowProfMonth = 'ALL';
      window.currentCowProfDate = '';
      window.currentCowProfFrom = '';
      window.currentCowProfTo = '';
      window.currentCowProfChartMode = 'auto';
      if (getEl('cowProfYear')) getEl('cowProfYear').value = 'ALL';
      if (getEl('cowProfDate')) getEl('cowProfDate').value = '';
      if (getEl('cowProfFrom')) getEl('cowProfFrom').value = '';
      if (getEl('cowProfTo')) getEl('cowProfTo').value = '';
      renderCowProfileMonthTabs();
      renderCattleProfileBody();
    };

    window.getCattleProfileData = function(tag) {
      var cowInfo = findCattleByTag(tag);
      var tagUp = (tag || '').trim().toUpperCase();

      var milkRows = [];
      var totalMilkL = 0, fatSum = 0, fatCnt = 0, snfSum = 0, snfCnt = 0;
      var milkDaysSet = {};
      for (var mk in farmStore.milk) {
        var m = farmStore.milk[mk];
        if (m && (m.cow || '').trim().toUpperCase() === tagUp && cowProfMatchesDate(m.date)) {
          var l = Number(m.liters) || 0;
          totalMilkL += l;
          if (m.date) milkDaysSet[m.date] = true;
          if (Number(m.fat) > 0) { fatSum += Number(m.fat); fatCnt++; }
          if (Number(m.snf) > 0) { snfSum += Number(m.snf); snfCnt++; }
          milkRows.push(m);
        }
      }
      milkRows.sort(function(a, b) { return parseDateToTime(b.date) - parseDateToTime(a.date); });
      var estMilkIncome = totalMilkL * 50;

      var feedRows = [];
      var totalFeedCost = 0, totalFeedKg = 0;
      for (var fk in farmStore.feedRations) {
        var f = farmStore.feedRations[fk];
        if (f && (f.cowTag || '').trim().toUpperCase() === tagUp && cowProfMatchesDate(f.date)) {
          totalFeedCost += Number(f.totalCost) || 0;
          totalFeedKg += Number(f.pellet) || 0;
          feedRows.push(f);
        }
      }
      feedRows.sort(function(a, b) { return parseDateToTime(b.date) - parseDateToTime(a.date); });

      var healthRows = [];
      var totalHealthCost = 0;
      for (var hk in farmStore.health) {
        var h = farmStore.health[hk];
        if (h && (h.cowTag || '').trim().toUpperCase() === tagUp && cowProfMatchesDate(h.date)) {
          totalHealthCost += Number(h.cost) || 0;
          healthRows.push(h);
        }
      }
      healthRows.sort(function(a, b) { return parseDateToTime(b.date) - parseDateToTime(a.date); });

      var vacRows = [];
      var totalVacCost = 0;
      for (var vk in farmStore.vaccine) {
        var v = farmStore.vaccine[vk];
        if (v && (v.tag || '').trim().toUpperCase() === tagUp && cowProfMatchesDate(v.date)) {
          totalVacCost += Number(v.cost) || 0;
          vacRows.push(v);
        }
      }
      vacRows.sort(function(a, b) { return parseDateToTime(b.date) - parseDateToTime(a.date); });

      var dewormRows = [];
      var totalDewormCost = 0;
      for (var dk in farmStore.deworm) {
        var d = farmStore.deworm[dk];
        if (d && (d.tag || '').trim().toUpperCase() === tagUp && cowProfMatchesDate(d.date)) {
          totalDewormCost += Number(d.cost) || 0;
          dewormRows.push(d);
        }
      }
      dewormRows.sort(function(a, b) { return parseDateToTime(b.date) - parseDateToTime(a.date); });

      var breedingRows = [];
      var totalAiCost = 0;
      for (var bk in farmStore.breeding) {
        var b = farmStore.breeding[bk];
        if (b && (b.tag || '').trim().toUpperCase() === tagUp && cowProfMatchesDate(b.aiDate || b.actCalvingDate || b.expCalvingDate)) {
          totalAiCost += Number(b.aiCost) || 0;
          breedingRows.push(b);
        }
      }
      breedingRows.sort(function(a, b) { return parseDateToTime(b.aiDate) - parseDateToTime(a.aiDate); });

      var insRows = [];
      var totalInsCost = 0;
      for (var ik in farmStore.insuranceLoans) {
        var ins = farmStore.insuranceLoans[ik];
        if (ins && (ins.cowTag || '').trim().toUpperCase() === tagUp && cowProfMatchesDate(ins.startDate || ins.dueDate)) {
          totalInsCost += Number(ins.amount) || 0;
          insRows.push(ins);
        }
      }
      insRows.sort(function(a, b) { return parseDateToTime(b.startDate || b.dueDate) - parseDateToTime(a.startDate || a.dueDate); });

      // Offspring / Calf List (matches Dam or Sire)
      var offspringRows = [];
      for (var ck in farmStore.cattle) {
        var ct = farmStore.cattle[ck];
        if (!ct || !ct.tag) continue;
        if ((ct.tag || '').trim().toUpperCase() === tagUp) continue;
        var damUp = (ct.dam || '').trim().toUpperCase();
        var sireUp = (ct.sire || '').trim().toUpperCase();
        if (damUp === tagUp || sireUp === tagUp) {
          offspringRows.push({
            tag: ct.tag,
            relation: damUp === tagUp ? 'মা (Dam)' : 'বাবা (Sire)',
            breed: ct.breed || '-',
            generation: ct.generation || '-',
            dob: ct.dob || '',
            status: ct.status || '-',
            weight: ct.weight || 0,
            lactation: ct.lactation || 0,
            milkDay: ct.milkDay || 0
          });
        }
      }
      offspringRows.sort(function(a, b) { return parseDateToTime(b.dob) - parseDateToTime(a.dob); });

      var totalMedAiCost = totalHealthCost + totalVacCost + totalDewormCost + totalAiCost;
      var totalAllExpense = totalFeedCost + totalMedAiCost + totalInsCost;
      var netCowProfit = estMilkIncome - totalAllExpense;
      var milkDays = Object.keys(milkDaysSet).length;
      var costPerLiter = totalMilkL > 0 ? (totalAllExpense / totalMilkL) : 0;
      var feedCostPerLiter = totalMilkL > 0 ? (totalFeedCost / totalMilkL) : 0;

      // Build Trend Series (Daily or Monthly)
      var distinctMonths = {};
      milkRows.forEach(function(m) { var iso = cowProfNormalizeDateISO(m.date); if (iso) distinctMonths[iso.slice(0, 7)] = true; });
      feedRows.forEach(function(f) { var iso = cowProfNormalizeDateISO(f.date); if (iso) distinctMonths[iso.slice(0, 7)] = true; });
      var effectiveChartMode = window.currentCowProfChartMode;
      if (effectiveChartMode === 'auto') {
        if (window.currentCowProfDate || window.currentCowProfMonth !== 'ALL' || Object.keys(distinctMonths).length <= 2) {
          effectiveChartMode = 'daily';
        } else {
          effectiveChartMode = 'monthly';
        }
      }

      var bucketMap = {};
      var addBucket = function(dtStr, milkAdd, expAdd) {
        var iso = cowProfNormalizeDateISO(dtStr);
        if (!iso) return;
        var bKey = effectiveChartMode === 'monthly' ? iso.slice(0, 7) : iso;
        if (!bucketMap[bKey]) {
          bucketMap[bKey] = {
            key: bKey,
            label: effectiveChartMode === 'monthly' ? cowProfFormatMonthLabel(bKey) : formatDateBR(bKey),
            milk: 0,
            expense: 0
          };
        }
        bucketMap[bKey].milk += (Number(milkAdd) || 0);
        bucketMap[bKey].expense += (Number(expAdd) || 0);
      };

      milkRows.forEach(function(m) { addBucket(m.date, m.liters, 0); });
      feedRows.forEach(function(f) { addBucket(f.date, 0, f.totalCost); });
      healthRows.forEach(function(h) { addBucket(h.date, 0, h.cost); });
      vacRows.forEach(function(v) { addBucket(v.date, 0, v.cost); });
      dewormRows.forEach(function(d) { addBucket(d.date, 0, d.cost); });
      breedingRows.forEach(function(b) { addBucket(b.aiDate, 0, b.aiCost); });

      var chartSeries = Object.keys(bucketMap).sort().map(function(k) { return bucketMap[k]; });

      // Analyze Milk Increase / Decrease Trend
      var milkOnlySeries = chartSeries.filter(function(pt) { return pt.milk > 0; });
      var trendSummary = {
        mode: effectiveChartMode,
        direction: 'none',
        html: 'ℹ️ নির্বাচিত সময়ে দুধের তুলনামূলক ট্রেন্ড দেখার মতো পর্যাপ্ত রেকর্ড নেই।',
        plainText: 'নির্বাচিত সময়ে দুধের তুলনামূলক ট্রেন্ডের পর্যাপ্ত রেকর্ড নেই।',
        peak: null,
        lowest: null
      };

      if (milkOnlySeries.length === 1) {
        var onlyPt = milkOnlySeries[0];
        trendSummary.peak = onlyPt;
        trendSummary.lowest = onlyPt;
        trendSummary.html = 'ℹ️ শুধুমাত্র ১টি ' + (effectiveChartMode === 'monthly' ? 'মাসের' : 'তারিখের') + ' (<strong>' + onlyPt.label + '</strong>: ' + onlyPt.milk.toFixed(1) + ' L) দুধের রেকর্ড আছে।';
        trendSummary.plainText = onlyPt.label + ': ' + onlyPt.milk.toFixed(1) + ' L (১টি রেকর্ড)';
      } else if (milkOnlySeries.length >= 2) {
        var peak = milkOnlySeries[0];
        var lowest = milkOnlySeries[0];
        milkOnlySeries.forEach(function(pt) {
          if (pt.milk > peak.milk) peak = pt;
          if (pt.milk < lowest.milk) lowest = pt;
        });
        trendSummary.peak = peak;
        trendSummary.lowest = lowest;

        var last = milkOnlySeries[milkOnlySeries.length - 1];
        var prev = milkOnlySeries[milkOnlySeries.length - 2];
        var unitWord = effectiveChartMode === 'monthly' ? 'মাস' : 'দিন';

        if (last.milk < prev.milk) {
          var startIdx = milkOnlySeries.length - 2;
          while (startIdx > 0 && milkOnlySeries[startIdx].milk < milkOnlySeries[startIdx - 1].milk) {
            startIdx--;
          }
          var startPt = milkOnlySeries[startIdx];
          var streakSteps = (milkOnlySeries.length - 1) - startIdx;
          var diffL = startPt.milk - last.milk;
          var pct = startPt.milk > 0 ? ((diffL / startPt.milk) * 100).toFixed(1) : '0.0';
          trendSummary.direction = 'down';
          trendSummary.html = '📉 <strong style="color:#c62828;">' + startPt.label + ' থেকে দুধ কমছে!</strong> (' + startPt.milk.toFixed(1) + ' L → <strong>' + last.milk.toFixed(1) + ' L</strong>, -' + diffL.toFixed(1) + ' L / -' + pct + '%' + (streakSteps >= 2 ? ', টানা ' + streakSteps + ' ' + unitWord + ' ধরে কমছে' : '') + ')';
          trendSummary.plainText = startPt.label + ' থেকে দুধ কমছে (' + startPt.milk.toFixed(1) + ' L থেকে ' + last.milk.toFixed(1) + ' L, -' + pct + '%)';
        } else if (last.milk > prev.milk) {
          var upIdx = milkOnlySeries.length - 2;
          while (upIdx > 0 && milkOnlySeries[upIdx].milk > milkOnlySeries[upIdx - 1].milk) {
            upIdx--;
          }
          var upStart = milkOnlySeries[upIdx];
          var upSteps = (milkOnlySeries.length - 1) - upIdx;
          var upDiff = last.milk - upStart.milk;
          var upPct = upStart.milk > 0 ? ((upDiff / upStart.milk) * 100).toFixed(1) : '0.0';
          trendSummary.direction = 'up';
          trendSummary.html = '📈 <strong style="color:#1b5e20;">' + upStart.label + ' থেকে দুধ বাড়ছে!</strong> (' + upStart.milk.toFixed(1) + ' L → <strong>' + last.milk.toFixed(1) + ' L</strong>, +' + upDiff.toFixed(1) + ' L / +' + upPct + '%' + (upSteps >= 2 ? ', টানা ' + upSteps + ' ' + unitWord + ' ধরে বাড়ছে' : '') + ')';
          trendSummary.plainText = upStart.label + ' থেকে দুধ বাড়ছে (' + upStart.milk.toFixed(1) + ' L থেকে ' + last.milk.toFixed(1) + ' L, +' + upPct + '%)';
        } else {
          trendSummary.direction = 'flat';
          trendSummary.html = '➖ <strong>' + prev.label + '</strong> থেকে দুধ স্থিতিশীল আছে (<strong>' + last.milk.toFixed(1) + ' L</strong>)।';
          trendSummary.plainText = prev.label + ' থেকে দুধ স্থিতিশীল (' + last.milk.toFixed(1) + ' L)';
        }
      }

      return {
        tag: tag,
        cowInfo: cowInfo,
        periodLabel: cowProfPeriodLabel(),
        milkRows: milkRows,
        totalMilkL: totalMilkL,
        milkDays: milkDays,
        avgMilkPerDay: milkDays > 0 ? (totalMilkL / milkDays) : 0,
        avgFat: fatCnt > 0 ? (fatSum / fatCnt) : 0,
        avgSnf: snfCnt > 0 ? (snfSum / snfCnt) : 0,
        estMilkIncome: estMilkIncome,
        feedRows: feedRows,
        totalFeedCost: totalFeedCost,
        totalFeedKg: totalFeedKg,
        healthRows: healthRows,
        totalHealthCost: totalHealthCost,
        vacRows: vacRows,
        totalVacCost: totalVacCost,
        dewormRows: dewormRows,
        totalDewormCost: totalDewormCost,
        breedingRows: breedingRows,
        totalAiCost: totalAiCost,
        insRows: insRows,
        totalInsCost: totalInsCost,
        offspringRows: offspringRows,
        totalMedAiCost: totalMedAiCost,
        totalAllExpense: totalAllExpense,
        netCowProfit: netCowProfit,
        costPerLiter: costPerLiter,
        feedCostPerLiter: feedCostPerLiter,
        chartSeries: chartSeries,
        effectiveChartMode: effectiveChartMode,
        trendSummary: trendSummary
      };
    };

    window.renderCowProfileTrendChart = function(p) {
      var canvas = getEl('cowProfileTrendChart');
      if (!canvas || typeof Chart === 'undefined') return;
      if (window._cowProfileChartInstance) {
        try { window._cowProfileChartInstance.destroy(); } catch (e) {}
        window._cowProfileChartInstance = null;
      }
      if (!p.chartSeries || p.chartSeries.length === 0) return;

      var labels = p.chartSeries.map(function(pt) { return pt.label; });
      var milkData = p.chartSeries.map(function(pt) { return Number(pt.milk.toFixed(1)); });
      var expData = p.chartSeries.map(function(pt) { return Math.round(pt.expense); });

      window._cowProfileChartInstance = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [
            {
              type: 'line',
              label: 'দুধ উৎপাদন (L)',
              data: milkData,
              borderColor: '#0288d1',
              backgroundColor: 'rgba(2, 136, 209, 0.14)',
              borderWidth: 2.5,
              pointRadius: 4,
              pointBackgroundColor: '#0288d1',
              tension: 0.3,
              fill: true,
              yAxisID: 'yMilk'
            },
            {
              type: 'bar',
              label: 'মোট খরচ (₹)',
              data: expData,
              backgroundColor: 'rgba(230, 81, 0, 0.45)',
              borderColor: '#e65100',
              borderWidth: 1,
              borderRadius: 4,
              yAxisID: 'yExp'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11 } } }
          },
          scales: {
            yMilk: {
              type: 'linear',
              position: 'left',
              beginAtZero: true,
              title: { display: true, text: 'দুধ (L)', color: '#0288d1', font: { size: 11, weight: 'bold' } }
            },
            yExp: {
              type: 'linear',
              position: 'right',
              beginAtZero: true,
              grid: { drawOnChartArea: false },
              title: { display: true, text: 'খরচ (₹)', color: '#e65100', font: { size: 11, weight: 'bold' } }
            }
          }
        }
      });
    };

    window.renderCattleProfileBody = function() {
      var tag = window.currentCowProfTag;
      var contentEl = getEl('modalCattleContent');
      if (!tag || !contentEl) return;

      var p = getCattleProfileData(tag);
      var c = p.cowInfo || {};

      var html = '<div style="background:#e8f5e9; padding:12px; border-radius:8px; margin-bottom:10px; border-left:4px solid #1b5e20;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">' +
          '<strong style="font-size:14.5px; color:#1b5e20;">🐄 Tag: ' + tag + ' (' + (c.breed || '-') + (c.breedType ? ' - ' + c.breedType : '') + ')</strong>' +
          '<span style="background:#1b5e20; color:white; padding:3px 10px; border-radius:20px; font-size:11.5px; font-weight:600;">📅 ' + p.periodLabel + '</span>' +
        '</div>' +
        '<strong>ল্যাকটেশন (Lactation/বিয়ান):</strong> ' + (c.lactation || 0) + ' | ' +
        '<strong>স্ট্যাটাস:</strong> ' + (c.status || '-') + ' | ' +
        '<strong>জেনারেশন:</strong> ' + (c.generation || '-') + ' | ' +
        '<strong>ওজন:</strong> ' + (c.weight || 0) + ' kg<br>' +
        '<strong>জন্ম তারিখ (DOB):</strong> ' + formatDateBR(c.dob) + ' | ' +
        '<strong>বাবা/সিমেন:</strong> ' + (c.sire || '-') + ' | ' +
        '<strong>মা:</strong> ' + (c.dam || '-') +
        (c.expCalving ? ' | <strong>সম্ভাব্য প্রসব:</strong> ' + formatDateBR(c.expCalving) : '') +
        ((Number(c.purchasePrice) > 0 || Number(c.salePrice) > 0) ? ('<br><strong>কেনার দাম:</strong> ₹ ' + (Number(c.purchasePrice) || 0).toLocaleString() + (Number(c.salePrice) > 0 ? ' | <strong>বিক্রি দাম:</strong> ₹ ' + Number(c.salePrice).toLocaleString() : '')) : '') +
      '</div>';

      // KPI Summary Cards (including Cost per Liter)
      var cplColor = p.totalMilkL > 0 ? (p.costPerLiter <= 35 ? '#1b5e20' : (p.costPerLiter <= 50 ? '#e65100' : '#c62828')) : '#555';
      html += '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(135px, 1fr)); gap:8px; margin-bottom:14px; text-align:center;">' +
        '<div style="background:#e3f2fd; padding:9px; border-radius:8px; border-top:3px solid #0288d1;"><small style="color:#555;">🥛 মোট দুধ (' + p.milkDays + ' দিন)</small><br><strong style="color:#0288d1; font-size:15px;">' + p.totalMilkL.toFixed(1) + ' L</strong><br><small style="color:#0277bd;">গড়: ' + p.avgMilkPerDay.toFixed(1) + ' L/দিন | আয় ≈ ₹ ' + Math.round(p.estMilkIncome).toLocaleString() + '</small></div>' +
        '<div style="background:#fff3e0; padding:9px; border-radius:8px; border-top:3px solid #e65100;"><small style="color:#555;">🌾 মোট খাবার (Feed)</small><br><strong style="color:#e65100; font-size:15px;">₹ ' + Math.round(p.totalFeedCost).toLocaleString() + '</strong><br><small style="color:#ef6c00;">' + p.totalFeedKg.toFixed(1) + ' kg (' + p.feedRows.length + ' রেকর্ড)</small></div>' +
        '<div style="background:#fce4ec; padding:9px; border-radius:8px; border-top:3px solid #c2185b;"><small style="color:#555;">🩺 চিকিৎসা • টিকা • কৃমি • AI</small><br><strong style="color:#c2185b; font-size:15px;">₹ ' + Math.round(p.totalMedAiCost).toLocaleString() + '</strong><br><small style="color:#ad1457;">চিকি:₹' + Math.round(p.totalHealthCost) + ' | টিকা:₹' + Math.round(p.totalVacCost) + ' | কৃমি:₹' + Math.round(p.totalDewormCost) + ' | AI:₹' + Math.round(p.totalAiCost) + '</small></div>' +
        '<div style="background:#ffebee; padding:9px; border-radius:8px; border-top:3px solid #c62828;"><small style="color:#555;">💸 মোট খরচ (সর্বমোট)</small><br><strong style="color:#c62828; font-size:15px;">₹ ' + Math.round(p.totalAllExpense).toLocaleString() + '</strong>' + (p.totalInsCost > 0 ? '<br><small style="color:#b71c1c;">বীমা/লোনসহ: ₹' + Math.round(p.totalInsCost) + '</small>' : '<br><small style="color:#b71c1c;">খাবার + চিকিৎসা + টিকা + AI</small>') + '</div>' +
        '<div style="background:#f3e5f5; padding:9px; border-radius:8px; border-top:3px solid #7b1fa2;"><small style="color:#555;">🧮 প্রতি লিটার দুধের খরচ</small><br><strong style="color:' + cplColor + '; font-size:15px;">' + (p.totalMilkL > 0 ? ('₹ ' + p.costPerLiter.toFixed(2) + ' / L') : '-') + '</strong><br><small style="color:#6a1b9a;">' + (p.totalMilkL > 0 ? ('শুধু খাবার: ₹ ' + p.feedCostPerLiter.toFixed(2) + ' / L') : 'দুধের রেকর্ড নেই') + '</small></div>' +
        '<div style="background:' + (p.netCowProfit >= 0 ? '#e8f5e9' : '#ffebee') + '; padding:9px; border-radius:8px; border-top:3px solid ' + (p.netCowProfit >= 0 ? '#1b5e20' : '#c62828') + ';"><small style="color:#555;">📈 আনুমানিক নিট লাভ</small><br><strong style="color:' + (p.netCowProfit >= 0 ? '#1b5e20' : '#c62828') + '; font-size:15px;">₹ ' + Math.round(p.netCowProfit).toLocaleString() + '</strong><br><small style="color:#555;">' + (p.avgFat > 0 ? 'Fat: ' + p.avgFat.toFixed(1) + '%' : '') + (p.avgSnf > 0 ? ' | SNF: ' + p.avgSnf.toFixed(1) + '%' : '') + '</small></div>' +
      '</div>';

      // Mini Chart + Increase/Decrease Trend Analysis Box
      var trendBg = p.trendSummary.direction === 'down' ? '#ffebee' : (p.trendSummary.direction === 'up' ? '#e8f5e9' : '#f5f5f5');
      var trendBorder = p.trendSummary.direction === 'down' ? '#ef9a9a' : (p.trendSummary.direction === 'up' ? '#a5d6a7' : '#ddd');
      html += '<div style="background:#fafafa; border:1px solid #e0e0e0; border-radius:10px; padding:12px; margin-bottom:14px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">' +
          '<strong style="color:#1b5e20; font-size:13.5px;">📈 গরুর দুধ ও খরচের মিনি চার্ট (' + (p.effectiveChartMode === 'monthly' ? 'মাসভিত্তিক' : 'তারিখভিত্তিক') + ')</strong>' +
          '<div style="display:flex; gap:6px;">' +
            '<button onclick="setCowProfileChartMode(\'daily\')" style="padding:4px 10px; border:none; border-radius:14px; font-size:11.5px; font-weight:bold; cursor:pointer; background:' + (p.effectiveChartMode === 'daily' ? '#0288d1' : '#e0e0e0') + '; color:' + (p.effectiveChartMode === 'daily' ? 'white' : '#333') + ';">📅 তারিখভিত্তিক</button>' +
            '<button onclick="setCowProfileChartMode(\'monthly\')" style="padding:4px 10px; border:none; border-radius:14px; font-size:11.5px; font-weight:bold; cursor:pointer; background:' + (p.effectiveChartMode === 'monthly' ? '#0288d1' : '#e0e0e0') + '; color:' + (p.effectiveChartMode === 'monthly' ? 'white' : '#333') + ';">📆 মাসভিত্তিক</button>' +
          '</div>' +
        '</div>' +
        '<div style="background:' + trendBg + '; border:1px solid ' + trendBorder + '; border-radius:8px; padding:8px 10px; margin-bottom:10px; font-size:12.5px;">' +
          '<div>' + p.trendSummary.html + '</div>' +
          (p.trendSummary.peak && p.trendSummary.lowest && p.trendSummary.peak.key !== p.trendSummary.lowest.key
            ? '<div style="margin-top:4px; font-size:12px; color:#444;">🏆 <strong>সর্বোচ্চ:</strong> ' + p.trendSummary.peak.milk.toFixed(1) + ' L (' + p.trendSummary.peak.label + ') &nbsp;|&nbsp; ⚠️ <strong>সর্বনিম্ন:</strong> ' + p.trendSummary.lowest.milk.toFixed(1) + ' L (' + p.trendSummary.lowest.label + ')</div>'
            : '') +
        '</div>' +
        (p.chartSeries.length > 0
          ? '<div style="position:relative; height:220px;"><canvas id="cowProfileTrendChart"></canvas></div>'
          : '<div style="text-align:center; padding:18px; color:#777; font-size:12.5px;">নির্বাচিত সময়ে চার্ট দেখানোর মতো কোনো দুধ বা খরচের রেকর্ড নেই।</div>') +
      '</div>';

      // 1. Milk Production History
      html += '<div style="margin-top:12px;"><strong style="color:#0277bd;">🥛 দুধ উৎপাদন ইতিহাস (' + p.milkRows.length + ' টি রেকর্ড • মোট ' + p.totalMilkL.toFixed(1) + ' L):</strong>' +
        '<div class="table-container" style="max-height:190px; overflow-y:auto; margin-top:6px;"><table><thead><tr style="background:#e3f2fd;"><th>তারিখ</th><th>সেশন</th><th>পরিমাণ (L)</th><th>Fat %</th><th>SNF %</th><th>CLR</th></tr></thead><tbody>';
      if (p.milkRows.length === 0) {
        html += '<tr><td colspan="6" style="text-align:center; color:#777;">নির্বাচিত সময়ে দুধ উৎপাদনের কোনো রেকর্ড নেই।</td></tr>';
      } else {
        p.milkRows.forEach(function(m) {
          html += '<tr><td>' + formatDateBR(m.date) + '</td><td>' + (m.session || '-') + '</td><td style="font-weight:bold; color:#0277bd;">' + (Number(m.liters) || 0).toFixed(1) + ' L</td><td>' + (m.fat || '-') + '</td><td>' + (m.snf || '-') + '</td><td>' + (m.clr || '-') + '</td></tr>';
        });
      }
      html += '</tbody></table></div></div>';

      // 2. Feed & Ration History
      html += '<div style="margin-top:14px;"><strong style="color:#e65100;">🌾 খাদ্য ও রেশন ইতিহাস (' + p.feedRows.length + ' টি রেকর্ড • মোট ₹ ' + Math.round(p.totalFeedCost).toLocaleString() + '):</strong>' +
        '<div class="table-container" style="max-height:190px; overflow-y:auto; margin-top:6px;"><table><thead><tr style="background:#fff3e0;"><th>তারিখ</th><th>ফিড (কেজি)</th><th>রেট (₹)</th><th>ঘাস (কাঁচা/শুকনো)</th><th>সাপ্লিমেন্ট (₹)</th><th>মোট খরচ (₹)</th></tr></thead><tbody>';
      if (p.feedRows.length === 0) {
        html += '<tr><td colspan="6" style="text-align:center; color:#777;">নির্বাচিত সময়ে কোনো রেশন রেকর্ড নেই।</td></tr>';
      } else {
        p.feedRows.forEach(function(r) {
          var fod = ((r.greenFodder || 0) + ' / ' + (r.dryFodder || 0) + ' kg');
          html += '<tr><td>' + formatDateBR(r.date) + '</td><td>' + (r.pellet || 0) + ' kg</td><td>₹ ' + (r.avgCostPerKg || 0) + '</td><td>' + fod + '</td><td>₹ ' + (r.suppCost || 0) + '</td><td style="color:green; font-weight:bold;">₹ ' + (r.totalCost || 0) + '</td></tr>';
        });
      }
      html += '</tbody></table></div></div>';

      // 3. Health & Treatment History
      html += '<div style="margin-top:14px;"><strong style="color:#c2185b;">🩺 চিকিৎসা ও স্বাস্থ্য ইতিহাস (' + p.healthRows.length + ' টি রেকর্ড • মোট ₹ ' + Math.round(p.totalHealthCost).toLocaleString() + '):</strong>' +
        '<div class="table-container" style="max-height:190px; overflow-y:auto; margin-top:6px;"><table><thead><tr style="background:#fce4ec;"><th>তারিখ</th><th>রোগ / ধরন</th><th>ওষুধ ও বিবরণ</th><th>ডাক্তার</th><th>স্ট্যাটাস</th><th>পরবর্তী তারিখ</th><th>খরচ (₹)</th></tr></thead><tbody>';
      if (p.healthRows.length === 0) {
        html += '<tr><td colspan="7" style="text-align:center; color:#777;">নির্বাচিত সময়ে কোনো চিকিৎসার রেকর্ড নেই।</td></tr>';
      } else {
        p.healthRows.forEach(function(h) {
          var det = [h.medicine, h.desc].filter(Boolean).join(' — ') || '-';
          html += '<tr><td>' + formatDateBR(h.date) + '</td><td><strong>' + (h.disease || h.type || '-') + '</strong></td><td>' + det + '</td><td>' + (h.vet || '-') + '</td><td>' + (h.status || '-') + '</td><td>' + formatDateBR(h.nextDate) + '</td><td style="color:#c62828; font-weight:bold;">₹ ' + (Number(h.cost) || 0) + '</td></tr>';
        });
      }
      html += '</tbody></table></div></div>';

      // 4. Vaccination History
      html += '<div style="margin-top:14px;"><strong style="color:#2e7d32;">💉 ভ্যাকসিনেশন ইতিহাস (' + p.vacRows.length + ' টি রেকর্ড • মোট ₹ ' + Math.round(p.totalVacCost).toLocaleString() + '):</strong>' +
        '<div class="table-container" style="max-height:180px; overflow-y:auto; margin-top:6px;"><table><thead><tr style="background:#e8f5e9;"><th>তারিখ</th><th>ভ্যাকসিনের নাম</th><th>ডোজ / রুট</th><th>পরবর্তী তারিখ</th><th>খরচ (₹)</th></tr></thead><tbody>';
      if (p.vacRows.length === 0) {
        html += '<tr><td colspan="5" style="text-align:center; color:#777;">নির্বাচিত সময়ে কোনো ভ্যাকসিনের রেকর্ড নেই।</td></tr>';
      } else {
        p.vacRows.forEach(function(v) {
          html += '<tr><td>' + formatDateBR(v.date) + '</td><td><strong>' + (v.name || '-') + '</strong></td><td>' + (v.dose || '-') + ' ml' + (v.route ? ' (' + v.route + ')' : '') + '</td><td>' + formatDateBR(v.nextDate) + '</td><td style="color:#c62828; font-weight:bold;">₹ ' + (Number(v.cost) || 0) + '</td></tr>';
        });
      }
      html += '</tbody></table></div></div>';

      // 5. Deworming History
      html += '<div style="margin-top:14px;"><strong style="color:#6a1b9a;">💊 কৃমিনাশক ইতিহাস (' + p.dewormRows.length + ' টি রেকর্ড • মোট ₹ ' + Math.round(p.totalDewormCost).toLocaleString() + '):</strong>' +
        '<div class="table-container" style="max-height:180px; overflow-y:auto; margin-top:6px;"><table><thead><tr style="background:#f3e5f5;"><th>তারিখ</th><th>ওষুধের নাম</th><th>ধরন / ডোজ</th><th>ওজন</th><th>পরবর্তী তারিখ</th><th>খরচ (₹)</th></tr></thead><tbody>';
      if (p.dewormRows.length === 0) {
        html += '<tr><td colspan="6" style="text-align:center; color:#777;">নির্বাচিত সময়ে কোনো কৃমিনাশকের রেকর্ড নেই।</td></tr>';
      } else {
        p.dewormRows.forEach(function(d) {
          html += '<tr><td>' + formatDateBR(d.date) + '</td><td><strong>' + (d.medName || '-') + '</strong></td><td>' + (d.formType || '-') + (d.dose ? ' (' + d.dose + ')' : '') + '</td><td>' + (d.weight || '-') + ' kg</td><td>' + formatDateBR(d.nextDate) + '</td><td style="color:#c62828; font-weight:bold;">₹ ' + (Number(d.cost) || 0) + '</td></tr>';
        });
      }
      html += '</tbody></table></div></div>';

      // 6. Breeding & Calving History
      html += '<div style="margin-top:14px;"><strong style="color:#00695c;">🧬 ব্রিডিং ও প্রসব ইতিহাস (' + p.breedingRows.length + ' টি রেকর্ড • মোট ₹ ' + Math.round(p.totalAiCost).toLocaleString() + '):</strong>' +
        '<div class="table-container" style="max-height:180px; overflow-y:auto; margin-top:6px;"><table><thead><tr style="background:#e0f2f1;"><th>AI তারিখ</th><th>সিমেন / কোম্পানি</th><th>স্ট্যাটাস</th><th>সম্ভাব্য প্রসব</th><th>আসল প্রসব</th><th>AI খরচ (₹)</th></tr></thead><tbody>';
      if (p.breedingRows.length === 0) {
        html += '<tr><td colspan="6" style="text-align:center; color:#777;">নির্বাচিত সময়ে কোনো ব্রিডিং রেকর্ড নেই।</td></tr>';
      } else {
        p.breedingRows.forEach(function(b) {
          html += '<tr><td>' + formatDateBR(b.aiDate) + '</td><td>' + (b.semenId || '-') + (b.company ? ' (' + b.company + ')' : '') + '</td><td><strong>' + (b.status || '-') + '</strong></td><td>' + formatDateBR(b.expCalvingDate) + '</td><td>' + formatDateBR(b.actCalvingDate) + '</td><td style="color:#c62828; font-weight:bold;">₹ ' + (Number(b.aiCost) || 0) + '</td></tr>';
        });
      }
      html += '</tbody></table></div></div>';

      // 7. Offspring / Calf Genealogy List
      html += '<div style="margin-top:14px;"><strong style="color:#4e342e;">🍼 বাছুর / বংশতালিকা (Offspring List — ' + p.offspringRows.length + ' টি):</strong>' +
        '<div class="table-container" style="max-height:180px; overflow-y:auto; margin-top:6px;"><table><thead><tr style="background:#efebe9;"><th>বাছুরের Tag</th><th>সম্পর্ক</th><th>জাত</th><th>জেনারেশন</th><th>জন্ম তারিখ</th><th>স্ট্যাটাস</th><th>ওজন</th><th>ল্যাকটেশন</th></tr></thead><tbody>';
      if (p.offspringRows.length === 0) {
        html += '<tr><td colspan="8" style="text-align:center; color:#777;">এই গরুর Tag (Dam/Sire) যুক্ত কোনো বাছুরের রেকর্ড পাওয়া যায়নি।</td></tr>';
      } else {
        p.offspringRows.forEach(function(of) {
          html += '<tr><td><a href="javascript:void(0)" onclick="openCattleFeedModal(\'' + of.tag + '\')" style="color:var(--primary); font-weight:bold; text-decoration:underline;">' + of.tag + '</a></td><td>' + of.relation + '</td><td>' + of.breed + '</td><td>' + of.generation + '</td><td>' + formatDateBR(of.dob) + '</td><td>' + of.status + '</td><td>' + of.weight + ' kg</td><td>' + of.lactation + '</td></tr>';
        });
      }
      html += '</tbody></table></div></div>';

      // 8. Insurance / Loan (if any)
      if (p.insRows.length > 0) {
        html += '<div style="margin-top:14px;"><strong style="color:#1565c0;">🛡️ বীমা ও লোন (' + p.insRows.length + ' টি রেকর্ড • মোট ₹ ' + Math.round(p.totalInsCost).toLocaleString() + '):</strong>' +
          '<div class="table-container" style="max-height:160px; overflow-y:auto; margin-top:6px;"><table><thead><tr style="background:#e3f2fd;"><th>ধরন</th><th>পলিসি/লোন নং</th><th>প্রতিষ্ঠান</th><th>মেয়াদ/কিস্তি</th><th>স্ট্যাটাস</th><th>টাকা (₹)</th></tr></thead><tbody>';
        p.insRows.forEach(function(ins) {
          html += '<tr><td>' + (ins.type || '-') + '</td><td>' + (ins.policyNo || '-') + '</td><td>' + (ins.provider || '-') + '</td><td>' + formatDateBR(ins.dueDate) + '</td><td>' + (ins.status || '-') + '</td><td style="font-weight:bold;">₹ ' + (Number(ins.amount) || 0) + '</td></tr>';
        });
        html += '</tbody></table></div></div>';
      }

      contentEl.innerHTML = html;
      renderCowProfileTrendChart(p);
    };

    window.buildCattleProfileCardHtml = function(p) {
      var c = p.cowInfo || {};
      var buildTbl = function(title, headers, rowList) {
        var t = '<h3 style="color:#1b5e20; margin:14px 0 6px 0; font-size:13.5px;">' + title + '</h3><table border="1" cellpadding="5" cellspacing="0" style="border-collapse:collapse; width:100%; font-size:11px;"><thead><tr style="background:#e8f5e9;">' +
          headers.map(function(h){ return '<th style="text-align:left;">' + h + '</th>'; }).join('') + '</tr></thead><tbody>';
        if (!rowList.length) {
          t += '<tr><td colspan="' + headers.length + '" style="text-align:center; color:#666;">কোনো রেকর্ড নেই</td></tr>';
        } else {
          rowList.forEach(function(r) {
            t += '<tr>' + r.map(function(cell){ return '<td>' + cell + '</td>'; }).join('') + '</tr>';
          });
        }
        t += '</tbody></table>';
        return t;
      };

      return '<div style="font-family:Segoe UI,sans-serif; color:#222; padding:8px;">' +
        '<div style="border-bottom:2px solid #1b5e20; padding-bottom:8px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;">' +
          '<div><h2 style="color:#1b5e20; margin:0; font-size:18px;">Nanda Dairy And Agro</h2><div style="font-size:12px; color:#555;">Cattle Profile / Vet & Buyer Health Card</div></div>' +
          '<div style="text-align:right; font-size:11.5px;"><strong>Tag ID:</strong> ' + p.tag + '<br><strong>সময়কাল:</strong> ' + p.periodLabel + '</div>' +
        '</div>' +
        '<table border="1" cellpadding="5" cellspacing="0" style="border-collapse:collapse; width:100%; margin-bottom:10px; background:#f9fdfa; font-size:11.5px;">' +
          '<tr><td><strong>জাত:</strong> ' + (c.breed || '-') + '</td><td><strong>ল্যাকটেশন:</strong> ' + (c.lactation || 0) + '</td><td><strong>স্ট্যাটাস:</strong> ' + (c.status || '-') + '</td><td><strong>ওজন:</strong> ' + (c.weight || 0) + ' kg</td></tr>' +
          '<tr><td><strong>জন্ম তারিখ:</strong> ' + formatDateBR(c.dob) + '</td><td><strong>জেনারেশন:</strong> ' + (c.generation || '-') + '</td><td><strong>বাবা/সিমেন:</strong> ' + (c.sire || '-') + '</td><td><strong>মা:</strong> ' + (c.dam || '-') + '</td></tr>' +
        '</table>' +
        '<table border="1" cellpadding="5" cellspacing="0" style="border-collapse:collapse; width:100%; margin-bottom:10px; font-size:11.5px;">' +
          '<tr style="background:#e8f5e9;"><th>মোট দুধ</th><th>আনুমানিক দুধ আয়</th><th>মোট খাবার খরচ</th><th>চিকিৎসা/টিকা/কৃমি/AI</th><th>সর্বমোট খরচ</th><th>প্রতি লিটার খরচ</th><th>আনুমানিক নিট লাভ</th></tr>' +
          '<tr style="text-align:center; font-weight:bold;"><td>' + p.totalMilkL.toFixed(1) + ' L (' + p.milkDays + ' দিন)</td><td>₹ ' + Math.round(p.estMilkIncome).toLocaleString() + '</td><td>₹ ' + Math.round(p.totalFeedCost).toLocaleString() + '</td><td>₹ ' + Math.round(p.totalMedAiCost).toLocaleString() + '</td><td>₹ ' + Math.round(p.totalAllExpense).toLocaleString() + '</td><td>' + (p.totalMilkL > 0 ? ('₹ ' + p.costPerLiter.toFixed(2) + '/L') : '-') + '</td><td>₹ ' + Math.round(p.netCowProfit).toLocaleString() + '</td></tr>' +
        '</table>' +
        '<div style="background:#f5f5f5; border:1px solid #ddd; border-radius:6px; padding:7px 10px; margin-bottom:10px; font-size:11.5px;"><strong>দুধের ট্রেন্ড:</strong> ' + p.trendSummary.plainText + '</div>' +
        buildTbl('🥛 দুধ উৎপাদন ইতিহাস', ['তারিখ', 'সেশন', 'পরিমাণ (L)', 'Fat %', 'SNF %', 'CLR'], p.milkRows.map(function(m){ return [formatDateBR(m.date), m.session || '-', (Number(m.liters)||0).toFixed(1) + ' L', m.fat || '-', m.snf || '-', m.clr || '-']; })) +
        buildTbl('🌾 খাদ্য ও রেশন ইতিহাস', ['তারিখ', 'ফিড (kg)', 'রেট (₹)', 'ঘাস (কাঁচা/শুকনো)', 'সাপ্লিমেন্ট (₹)', 'মোট খরচ (₹)'], p.feedRows.map(function(r){ return [formatDateBR(r.date), (r.pellet||0)+' kg', '₹ '+(r.avgCostPerKg||0), (r.greenFodder||0)+'/'+(r.dryFodder||0)+' kg', '₹ '+(r.suppCost||0), '₹ '+(r.totalCost||0)]; })) +
        buildTbl('🩺 চিকিৎসা ও স্বাস্থ্য ইতিহাস', ['তারিখ', 'রোগ/ধরন', 'ওষুধ ও বিবরণ', 'ডাক্তার', 'স্ট্যাটাস', 'পরবর্তী তারিখ', 'খরচ (₹)'], p.healthRows.map(function(h){ return [formatDateBR(h.date), h.disease || h.type || '-', [h.medicine, h.desc].filter(Boolean).join(' — ') || '-', h.vet || '-', h.status || '-', formatDateBR(h.nextDate), '₹ '+(Number(h.cost)||0)]; })) +
        buildTbl('💉 ভ্যাকসিনেশন ইতিহাস', ['তারিখ', 'ভ্যাকসিন', 'ডোজ/রুট', 'পরবর্তী তারিখ', 'খরচ (₹)'], p.vacRows.map(function(v){ return [formatDateBR(v.date), v.name || '-', (v.dose||'-')+' ml'+(v.route?' ('+v.route+')':''), formatDateBR(v.nextDate), '₹ '+(Number(v.cost)||0)]; })) +
        buildTbl('💊 কৃমিনাশক ইতিহাস', ['তারিখ', 'ওষুধ', 'ধরন/ডোজ', 'ওজন', 'পরবর্তী তারিখ', 'খরচ (₹)'], p.dewormRows.map(function(d){ return [formatDateBR(d.date), d.medName || '-', (d.formType||'-')+(d.dose?' ('+d.dose+')':''), (d.weight||'-')+' kg', formatDateBR(d.nextDate), '₹ '+(Number(d.cost)||0)]; })) +
        buildTbl('🧬 ব্রিডিং ও প্রসব ইতিহাস', ['AI তারিখ', 'সিমেন/কোম্পানি', 'স্ট্যাটাস', 'সম্ভাব্য প্রসব', 'আসল প্রসব', 'AI খরচ (₹)'], p.breedingRows.map(function(b){ return [formatDateBR(b.aiDate), (b.semenId||'-')+(b.company?' ('+b.company+')':''), b.status || '-', formatDateBR(b.expCalvingDate), formatDateBR(b.actCalvingDate), '₹ '+(Number(b.aiCost)||0)]; })) +
        buildTbl('🍼 বাছুর / বংশতালিকা (Offspring)', ['বাছুরের Tag', 'সম্পর্ক', 'জাত', 'জেনারেশন', 'জন্ম তারিখ', 'স্ট্যাটাস', 'ওজন'], p.offspringRows.map(function(of){ return [of.tag, of.relation, of.breed, of.generation, formatDateBR(of.dob), of.status, of.weight + ' kg']; })) +
        (p.insRows.length ? buildTbl('🛡️ বীমা ও লোন', ['ধরন', 'পলিসি/লোন নং', 'প্রতিষ্ঠান', 'মেয়াদ/কিস্তি', 'স্ট্যাটাস', 'টাকা (₹)'], p.insRows.map(function(ins){ return [ins.type||'-', ins.policyNo||'-', ins.provider||'-', formatDateBR(ins.dueDate), ins.status||'-', '₹ '+(Number(ins.amount)||0)]; })) : '') +
      '</div>';
    };

    window.printCattleProfileCard = function() {
      if (!window.currentCowProfTag) return;
      var p = getCattleProfileData(window.currentCowProfTag);
      var cardHtml = buildCattleProfileCardHtml(p);
      var w = window.open('', '_blank', 'width=900,height=700');
      if (w) {
        w.document.write('<!DOCTYPE html><html lang="bn"><head><meta charset="UTF-8"><title>Cow Profile - ' + p.tag + '</title><style>@page{margin:12mm;} body{margin:0; font-family:Segoe UI,sans-serif;} table{page-break-inside:auto;} tr{page-break-inside:avoid;}</style></head><body>' + cardHtml + '<script>window.onload=function(){setTimeout(function(){window.print();}, 250);};<\/script></body></html>');
        w.document.close();
      } else {
        showAppToast('পপ-আপ ব্লক করা আছে! অনুগ্রহ করে পপ-আপ অনুমতি দিন।');
      }
    };

    window.downloadCattleProfilePDF = function() {
      if (!window.currentCowProfTag) return;
      var p = getCattleProfileData(window.currentCowProfTag);
      var safeTag = String(p.tag || 'Cow').replace(/[\\/:*?"<>|\s]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'Cow';
      var fileName = 'Cow_Profile_' + safeTag + '.pdf';
      var cardHtml = buildCattleProfileCardHtml(p);

      if (typeof window.html2pdf === 'function') {
        var holder = document.createElement('div');
        holder.style.width = '780px';
        holder.style.background = '#ffffff';
        holder.innerHTML = cardHtml;
        showAppToast('PDF তৈরি হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...');
        window.html2pdf().set({
          margin: [8, 8, 8, 8],
          filename: fileName,
          image: { type: 'jpeg', quality: 0.95 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        }).from(holder).save().then(function() {
          showAppToast('গরুর প্রোফাইল PDF ডাউনলোড সম্পন্ন!');
        }).catch(function() {
          printCattleProfileCard();
        });
      } else {
        showAppToast('প্রিন্ট উইন্ডো থেকে "Save as PDF" সিলেক্ট করে সেভ করুন।');
        printCattleProfileCard();
      }
    };

    window.shareCattleProfileWhatsApp = function() {
      if (!window.currentCowProfTag) return;
      var p = getCattleProfileData(window.currentCowProfTag);
      var c = p.cowInfo || {};
      var latestVac = p.vacRows.length ? (p.vacRows[0].name + ' (' + formatDateBR(p.vacRows[0].date) + ')') : 'নেই';
      var latestHlth = p.healthRows.length ? ((p.healthRows[0].disease || p.healthRows[0].type) + ' - ' + formatDateBR(p.healthRows[0].date)) : 'সুস্থ / কোনো রেকর্ড নেই';
      var latestBr = p.breedingRows.length ? (p.breedingRows[0].status + ' (AI: ' + formatDateBR(p.breedingRows[0].aiDate) + ')') : 'নেই';

      var msg =
        '🐄 *Nanda Dairy And Agro - গরুর প্রোফাইল কার্ড*\n' +
        '━━━━━━━━━━━━━━━━━━\n' +
        '🏷️ *Tag ID:* ' + p.tag + '\n' +
        '📅 *সময়কাল:* ' + p.periodLabel + '\n' +
        '🧬 *জাত:* ' + (c.breed || '-') + ' | *ল্যাকটেশন:* ' + (c.lactation || 0) + ' | *স্ট্যাটাস:* ' + (c.status || '-') + '\n' +
        '⚖️ *ওজন:* ' + (c.weight || 0) + ' kg | *DOB:* ' + formatDateBR(c.dob) + '\n' +
        '━━━━━━━━━━━━━━━━━━\n' +
        '🥛 *মোট দুধ:* ' + p.totalMilkL.toFixed(1) + ' L (গড় ' + p.avgMilkPerDay.toFixed(1) + ' L/দিন)\n' +
        '📈 *ট্রেন্ড:* ' + p.trendSummary.plainText + '\n' +
        '🌾 *খাবার খরচ:* ₹ ' + Math.round(p.totalFeedCost).toLocaleString() + ' (' + p.totalFeedKg.toFixed(1) + ' kg)\n' +
        '🩺 *চিকিৎসা/টিকা/কৃমি/AI:* ₹ ' + Math.round(p.totalMedAiCost).toLocaleString() + '\n' +
        '💸 *সর্বমোট খরচ:* ₹ ' + Math.round(p.totalAllExpense).toLocaleString() + '\n' +
        '🧮 *প্রতি লিটার দুধের খরচ:* ' + (p.totalMilkL > 0 ? ('₹ ' + p.costPerLiter.toFixed(2) + '/L') : '-') + '\n' +
        '📊 *আনুমানিক নিট লাভ:* ₹ ' + Math.round(p.netCowProfit).toLocaleString() + '\n' +
        '━━━━━━━━━━━━━━━━━━\n' +
        '💉 *সর্বশেষ ভ্যাকসিন:* ' + latestVac + '\n' +
        '🩺 *সর্বশেষ চিকিৎসা:* ' + latestHlth + '\n' +
        '🧬 *ব্রিডিং স্ট্যাটাস:* ' + latestBr + '\n' +
        '🍼 *বাছুর সংখ্যা:* ' + p.offspringRows.length + ' টি';

      var url = 'https://wa.me/?text=' + encodeURIComponent(msg);
      window.open(url, '_blank');
    };

    window.exportCattleProfile = function(format) {
      if (!window.currentCowProfTag) return;
      var p = getCattleProfileData(window.currentCowProfTag);
      var c = p.cowInfo || {};

      var safeTag = String(p.tag || 'Cow').replace(/[\\/:*?"<>|\s]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'Cow';
      var periodSlug = window.currentCowProfDate
        ? window.currentCowProfDate
        : (window.currentCowProfFrom || window.currentCowProfTo)
          ? ((window.currentCowProfFrom || 'start') + '_to_' + (window.currentCowProfTo || 'end'))
          : (window.currentCowProfYear === 'ALL' && window.currentCowProfMonth === 'ALL')
            ? 'All_Time'
            : (window.currentCowProfYear + '_' + window.currentCowProfMonth);
      var fileName = 'Cow_Profile_' + safeTag + '_' + periodSlug;

      var csvEsc = function(v) {
        var s = String(v === null || v === undefined ? '' : v);
        if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
        return s;
      };

      if (format === 'csv') {
        var rows = [
          ['Nanda Dairy And Agro - Cow Full Profile Report'],
          ['Tag ID', p.tag, 'Period', p.periodLabel],
          ['Breed', c.breed || '-', 'Breed Type', c.breedType || '-', 'Generation', c.generation || '-'],
          ['Lactation', c.lactation || 0, 'Status', c.status || '-', 'Weight (kg)', c.weight || 0],
          ['DOB', formatDateBR(c.dob), 'Sire', c.sire || '-', 'Dam', c.dam || '-'],
          ['Purchase Price (Rs)', Number(c.purchasePrice) || 0, 'Sale Price (Rs)', Number(c.salePrice) || 0],
          [],
          ['=== SUMMARY ==='],
          ['Total Milk (L)', p.totalMilkL.toFixed(1), 'Milking Days', p.milkDays, 'Avg Milk/Day (L)', p.avgMilkPerDay.toFixed(1)],
          ['Est. Milk Income (Rs)', Math.round(p.estMilkIncome), 'Feed Cost (Rs)', Math.round(p.totalFeedCost), 'Total Feed (kg)', p.totalFeedKg.toFixed(1)],
          ['Health Cost (Rs)', Math.round(p.totalHealthCost), 'Vaccination Cost (Rs)', Math.round(p.totalVacCost), 'Deworming Cost (Rs)', Math.round(p.totalDewormCost)],
          ['Breeding/AI Cost (Rs)', Math.round(p.totalAiCost), 'Insurance/Loan (Rs)', Math.round(p.totalInsCost), 'Total Expense (Rs)', Math.round(p.totalAllExpense)],
          ['Cost Per Liter (Rs/L)', p.totalMilkL > 0 ? p.costPerLiter.toFixed(2) : '-', 'Feed Cost/L (Rs/L)', p.totalMilkL > 0 ? p.feedCostPerLiter.toFixed(2) : '-', 'Est. Net Profit/Loss (Rs)', Math.round(p.netCowProfit)],
          ['Milk Trend', p.trendSummary.plainText],
          [],
          ['=== MILK PRODUCTION ==='],
          ['Date', 'Session', 'Liters', 'Fat %', 'SNF %', 'CLR']
        ];
        p.milkRows.forEach(function(m) {
          rows.push([formatDateBR(m.date), m.session || '-', (Number(m.liters) || 0).toFixed(1), m.fat || '-', m.snf || '-', m.clr || '-']);
        });
        rows.push([], ['=== FEED & RATION ==='], ['Date', 'Pellet (kg)', 'Rate (Rs)', 'Green Fodder (kg)', 'Dry Fodder (kg)', 'Supplement (Rs)', 'Total Cost (Rs)']);
        p.feedRows.forEach(function(r) {
          rows.push([formatDateBR(r.date), r.pellet || 0, r.avgCostPerKg || 0, r.greenFodder || 0, r.dryFodder || 0, r.suppCost || 0, r.totalCost || 0]);
        });
        rows.push([], ['=== HEALTH & TREATMENT ==='], ['Date', 'Disease / Type', 'Medicine', 'Notes', 'Vet', 'Status', 'Next Date', 'Cost (Rs)']);
        p.healthRows.forEach(function(h) {
          rows.push([formatDateBR(h.date), h.disease || h.type || '-', h.medicine || '-', h.desc || '-', h.vet || '-', h.status || '-', formatDateBR(h.nextDate), Number(h.cost) || 0]);
        });
        rows.push([], ['=== VACCINATION ==='], ['Date', 'Vaccine Name', 'Dose (ml)', 'Route', 'Next Date', 'Cost (Rs)']);
        p.vacRows.forEach(function(v) {
          rows.push([formatDateBR(v.date), v.name || '-', v.dose || '-', v.route || '-', formatDateBR(v.nextDate), Number(v.cost) || 0]);
        });
        rows.push([], ['=== DEWORMING ==='], ['Date', 'Medicine', 'Form', 'Dose', 'Weight (kg)', 'Next Date', 'Cost (Rs)']);
        p.dewormRows.forEach(function(d) {
          rows.push([formatDateBR(d.date), d.medName || '-', d.formType || '-', d.dose || '-', d.weight || '-', formatDateBR(d.nextDate), Number(d.cost) || 0]);
        });
        rows.push([], ['=== BREEDING & CALVING ==='], ['AI Date', 'Semen ID', 'Company', 'Status', 'Expected Calving', 'Actual Calving', 'AI Cost (Rs)']);
        p.breedingRows.forEach(function(b) {
          rows.push([formatDateBR(b.aiDate), b.semenId || '-', b.company || '-', b.status || '-', formatDateBR(b.expCalvingDate), formatDateBR(b.actCalvingDate), Number(b.aiCost) || 0]);
        });
        rows.push([], ['=== OFFSPRING / CALVES ==='], ['Calf Tag', 'Relation', 'Breed', 'Generation', 'DOB', 'Status', 'Weight (kg)', 'Lactation']);
        p.offspringRows.forEach(function(of) {
          rows.push([of.tag, of.relation, of.breed, of.generation, formatDateBR(of.dob), of.status, of.weight, of.lactation]);
        });
        if (p.insRows.length > 0) {
          rows.push([], ['=== INSURANCE & LOAN ==='], ['Type', 'Policy/Loan No', 'Provider', 'Due Date', 'Status', 'Amount (Rs)']);
          p.insRows.forEach(function(ins) {
            rows.push([ins.type || '-', ins.policyNo || '-', ins.provider || '-', formatDateBR(ins.dueDate), ins.status || '-', Number(ins.amount) || 0]);
          });
        }
        var csvContent = '\uFEFF' + rows.map(function(r) { return r.map(csvEsc).join(','); }).join('\r\n');
        var blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName + '.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'txt') {
        var lines = [
          '====================================================',
          'NANDA DAIRY AND AGRO - COW FULL PROFILE REPORT',
          '====================================================',
          'Tag ID          : ' + p.tag,
          'Period          : ' + p.periodLabel,
          'Breed           : ' + (c.breed || '-') + (c.breedType ? ' (' + c.breedType + ')' : ''),
          'Lactation       : ' + (c.lactation || 0) + ' | Status: ' + (c.status || '-') + ' | Weight: ' + (c.weight || 0) + ' kg',
          'DOB             : ' + formatDateBR(c.dob) + ' | Sire: ' + (c.sire || '-') + ' | Dam: ' + (c.dam || '-'),
          '----------------------------------------------------',
          'SUMMARY:',
          '  Total Milk Produced : ' + p.totalMilkL.toFixed(1) + ' L (' + p.milkDays + ' days, Avg ' + p.avgMilkPerDay.toFixed(1) + ' L/day)',
          '  Milk Trend          : ' + p.trendSummary.plainText,
          '  Est. Milk Income    : Rs ' + Math.round(p.estMilkIncome).toLocaleString(),
          '  Feed & Ration Cost  : Rs ' + Math.round(p.totalFeedCost).toLocaleString() + ' (' + p.totalFeedKg.toFixed(1) + ' kg)',
          '  Health Treatment    : Rs ' + Math.round(p.totalHealthCost).toLocaleString(),
          '  Vaccination Cost    : Rs ' + Math.round(p.totalVacCost).toLocaleString(),
          '  Deworming Cost      : Rs ' + Math.round(p.totalDewormCost).toLocaleString(),
          '  Breeding / AI Cost  : Rs ' + Math.round(p.totalAiCost).toLocaleString(),
          '  Insurance / Loan    : Rs ' + Math.round(p.totalInsCost).toLocaleString(),
          '  TOTAL EXPENSE       : Rs ' + Math.round(p.totalAllExpense).toLocaleString(),
          '  COST PER LITER      : ' + (p.totalMilkL > 0 ? ('Rs ' + p.costPerLiter.toFixed(2) + ' / L') : '-'),
          '  EST. NET PROFIT     : Rs ' + Math.round(p.netCowProfit).toLocaleString(),
          '----------------------------------------------------',
          '\n[1] MILK PRODUCTION (' + p.milkRows.length + ' records):'
        ];
        if (!p.milkRows.length) lines.push('  No records.');
        p.milkRows.forEach(function(m) {
          lines.push('  ' + formatDateBR(m.date) + ' | ' + (m.session || '-') + ' | ' + (Number(m.liters) || 0).toFixed(1) + ' L | Fat: ' + (m.fat || '-') + ' | SNF: ' + (m.snf || '-'));
        });
        lines.push('\n[2] FEED & RATION (' + p.feedRows.length + ' records):');
        if (!p.feedRows.length) lines.push('  No records.');
        p.feedRows.forEach(function(r) {
          lines.push('  ' + formatDateBR(r.date) + ' | Pellet: ' + (r.pellet || 0) + ' kg @ Rs ' + (r.avgCostPerKg || 0) + ' | Supp: Rs ' + (r.suppCost || 0) + ' | Total: Rs ' + (r.totalCost || 0));
        });
        lines.push('\n[3] HEALTH & TREATMENT (' + p.healthRows.length + ' records):');
        if (!p.healthRows.length) lines.push('  No records.');
        p.healthRows.forEach(function(h) {
          lines.push('  ' + formatDateBR(h.date) + ' | ' + (h.disease || h.type || '-') + ' | Med: ' + (h.medicine || '-') + ' | Vet: ' + (h.vet || '-') + ' | Status: ' + (h.status || '-') + ' | Cost: Rs ' + (Number(h.cost) || 0));
        });
        lines.push('\n[4] VACCINATION (' + p.vacRows.length + ' records):');
        if (!p.vacRows.length) lines.push('  No records.');
        p.vacRows.forEach(function(v) {
          lines.push('  ' + formatDateBR(v.date) + ' | ' + (v.name || '-') + ' | Dose: ' + (v.dose || '-') + ' ml | Next: ' + formatDateBR(v.nextDate) + ' | Cost: Rs ' + (Number(v.cost) || 0));
        });
        lines.push('\n[5] DEWORMING (' + p.dewormRows.length + ' records):');
        if (!p.dewormRows.length) lines.push('  No records.');
        p.dewormRows.forEach(function(d) {
          lines.push('  ' + formatDateBR(d.date) + ' | ' + (d.medName || '-') + ' (' + (d.formType || '-') + ') | Next: ' + formatDateBR(d.nextDate) + ' | Cost: Rs ' + (Number(d.cost) || 0));
        });
        lines.push('\n[6] BREEDING & CALVING (' + p.breedingRows.length + ' records):');
        if (!p.breedingRows.length) lines.push('  No records.');
        p.breedingRows.forEach(function(b) {
          lines.push('  AI: ' + formatDateBR(b.aiDate) + ' | Semen: ' + (b.semenId || '-') + ' | Status: ' + (b.status || '-') + ' | Exp Calving: ' + formatDateBR(b.expCalvingDate) + ' | Act: ' + formatDateBR(b.actCalvingDate) + ' | Cost: Rs ' + (Number(b.aiCost) || 0));
        });
        lines.push('\n[7] OFFSPRING / CALVES (' + p.offspringRows.length + ' records):');
        if (!p.offspringRows.length) lines.push('  No records.');
        p.offspringRows.forEach(function(of) {
          lines.push('  Tag: ' + of.tag + ' | ' + of.relation + ' | Breed: ' + of.breed + ' | DOB: ' + formatDateBR(of.dob) + ' | Status: ' + of.status);
        });
        if (p.insRows.length) {
          lines.push('\n[8] INSURANCE & LOAN (' + p.insRows.length + ' records):');
          p.insRows.forEach(function(ins) {
            lines.push('  ' + (ins.type || '-') + ' | No: ' + (ins.policyNo || '-') + ' | Due: ' + formatDateBR(ins.dueDate) + ' | Status: ' + (ins.status || '-') + ' | Rs ' + (Number(ins.amount) || 0));
          });
        }
        var txtBlob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/plain;charset=utf-8;' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(txtBlob); a.download = fileName + '.txt'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'doc') {
        var docHtml = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Cow Profile - " + p.tag + "</title></head><body>" +
          buildCattleProfileCardHtml(p) +
          "</body></html>";
        var docBlob = new Blob(['\ufeff', docHtml], { type: 'application/msword' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(docBlob); a.download = fileName + '.doc'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      }
      showAppToast('গরুর প্রোফাইল (' + format.toUpperCase() + ') ডাউনলোড শুরু হয়েছে!');
    };

    window.openCattleFeedModal = function(tag) {
      var titleEl = getEl('modalCattleTitle');
      var contentEl = getEl('modalCattleContent');
      if (!titleEl || !contentEl) return;

      window.currentCowProfTag = tag;
      window.currentCowProfYear = 'ALL';
      window.currentCowProfMonth = 'ALL';
      window.currentCowProfDate = '';
      window.currentCowProfFrom = '';
      window.currentCowProfTo = '';
      window.currentCowProfChartMode = 'auto';

      titleEl.innerText = '🐄 গরুর সম্পূর্ণ প্রোফাইল ও রিপোর্ট (Tag: ' + tag + ')';

      // Populate year dropdown with ALL + recent & record years
      var yearSel = getEl('cowProfYear');
      if (yearSel) {
        var curY = new Date().getFullYear();
        var yearSet = {};
        for (var y = curY; y >= curY - 4; y--) yearSet[String(y)] = true;
        var tagUp = (tag || '').trim().toUpperCase();
        var addY = function(dt) { var iso = cowProfNormalizeDateISO(dt); if (iso) yearSet[iso.slice(0, 4)] = true; };
        for (var mk in farmStore.milk) { var m = farmStore.milk[mk]; if (m && (m.cow||'').trim().toUpperCase() === tagUp) addY(m.date); }
        for (var fk in farmStore.feedRations) { var f = farmStore.feedRations[fk]; if (f && (f.cowTag||'').trim().toUpperCase() === tagUp) addY(f.date); }
        for (var hk in farmStore.health) { var h = farmStore.health[hk]; if (h && (h.cowTag||'').trim().toUpperCase() === tagUp) addY(h.date); }
        for (var vk in farmStore.vaccine) { var v = farmStore.vaccine[vk]; if (v && (v.tag||'').trim().toUpperCase() === tagUp) addY(v.date); }
        for (var dk in farmStore.deworm) { var d = farmStore.deworm[dk]; if (d && (d.tag||'').trim().toUpperCase() === tagUp) addY(d.date); }
        for (var bk in farmStore.breeding) { var b = farmStore.breeding[bk]; if (b && (b.tag||'').trim().toUpperCase() === tagUp) addY(b.aiDate); }

        var yearsSorted = Object.keys(yearSet).sort(function(a, b) { return Number(b) - Number(a); });
        yearSel.innerHTML = '<option value="ALL">সব বছর (সম্পূর্ণ)</option>' +
          yearsSorted.map(function(yr) { return '<option value="' + yr + '">' + yr + '</option>'; }).join('');
        yearSel.value = 'ALL';
      }
      if (getEl('cowProfDate')) getEl('cowProfDate').value = '';
      if (getEl('cowProfFrom')) getEl('cowProfFrom').value = '';
      if (getEl('cowProfTo')) getEl('cowProfTo').value = '';

      renderCowProfileMonthTabs();
      renderCattleProfileBody();
      getEl('cattleFeedModal').style.display = 'flex';
    };

    window.closeCattleFeedModal = function() {
      if (window._cowProfileChartInstance) {
        try { window._cowProfileChartInstance.destroy(); } catch (e) {}
        window._cowProfileChartInstance = null;
      }
      getEl('cattleFeedModal').style.display = 'none';
    };

    function renderCattleTable() {
      var milkStats = getMilkStatsByTag();
      var list = [];
      for (var k in farmStore.cattle) list.push({ key: k, data: farmStore.cattle[k] });

      list.sort(function(a, b) {
        var tagA = (a.data.tag || '').toString();
        var tagB = (b.data.tag || '').toString();
        return tagA.localeCompare(tagB, undefined, { numeric: true, sensitivity: 'base' });
      });

      var dl = getEl('cattleTagList');
      if (dl) {
        var optHtml = '';
        list.forEach(function(item) {
          var t = (item.data.tag || '').trim();
          var b = (item.data.breed || '').trim();
          if (t) optHtml += '<option value="' + t + '">' + (b ? t + ' (' + b + ')' : t) + '</option>';
        });
        dl.innerHTML = optHtml;
      }

      var body = getEl('cattleTableBody'); 
      if (body) {
        body.innerHTML = '';
        list.forEach(function(item, index) {
          var d = item.data, k = item.key;
          var tagKey = (d.tag || '').trim().toUpperCase();
          var mInfo = milkStats[tagKey];
          var milkDisplay = mInfo && mInfo.total > 0 ? '<strong style="color:var(--primary); font-size:13px;">' + mInfo.total.toFixed(1) + ' L</strong> (' + mInfo.days + ' দিন)' : (d.milkDay ? d.milkDay + ' L/day' : '০ L');
          var sireDam = (d.sire || '-') + (d.dam ? '<br><small style="color:#666;">মা: ' + d.dam + '</small>' : '');

          body.innerHTML += '<tr>' +
            '<td><strong>' + (index + 1) + '</strong></td>' +
            '<td><a href="javascript:void(0)" onclick="openCattleFeedModal(\'' + (d.tag || '') + '\')" style="color:var(--primary); font-weight:bold; text-decoration:underline;" title="প্রোফাইল দেখতে ক্লিক করুন">🐄 ' + (d.tag || '-') + '</a></td>' +
            '<td>' + (d.breed || '-') + '</td>' +
            '<td>' + (d.breedType || '-') + '</td>' +
            '<td>' + (d.generation || '-') + '</td>' +
            '<td>' + formatDateBR(d.dob) + (calcCattleAgeText(d.dob) ? '<br><small style="color:#1b5e20; font-weight:600;">(' + calcCattleAgeText(d.dob) + ')</small>' : '') + '</td>' +
            '<td>' + (d.weight || 0) + ' kg</td>' +
            '<td>' + (d.lactation || 0) + '</td>' +
            '<td><span class="badge badge-success">' + (d.status || '-') + '</span></td>' +
            '<td>' + milkDisplay + '</td>' +
            '<td>' + sireDam + '</td>' +
            '<td>' + formatDateBR(d.expCalving) + '</td>' +
            '<td>' +
              '<button class="action-btn btn-info" onclick="editCattle(\'' + k + '\')">Edit</button>' +
              '<button class="action-btn btn-danger" onclick="deleteRecord(\'cattle\',\'' + k + '\')">Delete</button>' +
            '</td>' +
          '</tr>';
        });
      }
      if (getEl('dash-cow-count')) getEl('dash-cow-count').innerText = list.length;
    }

    // Feature 4 & 5: Daily Milk Reconciliation & Average Quality Card
    window.renderMilkReconciliation = function() {
      var grid = getEl('milkReconGrid');
      if (!grid) return;
      var targetDt = (getEl('milkReconDate') && getEl('milkReconDate').value) ? getEl('milkReconDate').value : new Date().toISOString().split('T')[0];

      var produced = 0, fatSum = 0, fatCnt = 0, snfSum = 0, snfCnt = 0, clrSum = 0, clrCnt = 0;
      for (var mk in farmStore.milk) {
        var m = farmStore.milk[mk];
        if (!m || m.date !== targetDt) continue;
        produced += Number(m.liters) || 0;
        if (Number(m.fat) > 0) { fatSum += Number(m.fat); fatCnt++; }
        if (Number(m.snf) > 0) { snfSum += Number(m.snf); snfCnt++; }
        if (Number(m.clr) > 0) { clrSum += Number(m.clr); clrCnt++; }
      }

      var sold = 0;
      for (var sk in farmStore.sales) {
        var s = farmStore.sales[sk];
        if (!s || (s.isPayment && Number(s.total) === 0) || s.date !== targetDt) continue;
        var itemLow = String(s.item || '').toLowerCase();
        if (itemLow.includes('milk') || itemLow.includes('দুধ')) {
          var q = parseFloat(s.qty) || 0;
          if (q <= 1 && itemLow.match(/([0-9]+(\.[0-9]+)?)/)) {
            var parsedFromText = parseFloat(itemLow.match(/([0-9]+(\.[0-9]+)?)/)[1]);
            if (parsedFromText > 0 && q <= 1) q = parsedFromText;
          }
          sold += q;
        }
      }

      var diff = produced - sold;
      var diffColor = diff < 0 ? '#c62828' : '#1b5e20';
      var diffBg = diff < 0 ? '#ffebee' : '#e8f5e9';
      var diffLabel = diff < 0 ? '⚠️ ঘাটতি / অসামঞ্জস্য' : 'অবশিষ্ট (বাছুর / ঘরোয়া)';

      var avgFat = fatCnt > 0 ? (fatSum / fatCnt).toFixed(2) + '%' : '-';
      var avgSnf = snfCnt > 0 ? (snfSum / snfCnt).toFixed(2) + '%' : '-';
      var avgClr = clrCnt > 0 ? (clrSum / clrCnt).toFixed(1) : '-';

      grid.innerHTML =
        '<div style="background:#e8f5e9; padding:12px; border-radius:8px; border-left:4px solid #1b5e20;"><small style="color:#555; font-weight:600;">মোট উৎপন্ন দুধ (' + formatDateBR(targetDt) + ')</small><div style="font-size:20px; font-weight:bold; color:#1b5e20;">' + produced.toFixed(1) + ' L</div></div>' +
        '<div style="background:#fff3e0; padding:12px; border-radius:8px; border-left:4px solid #f57c00;"><small style="color:#555; font-weight:600;">মোট বিক্রি হওয়া দুধ (Sales)</small><div style="font-size:20px; font-weight:bold; color:#e65100;">' + sold.toFixed(1) + ' L</div></div>' +
        '<div style="background:' + diffBg + '; padding:12px; border-radius:8px; border-left:4px solid ' + diffColor + ';"><small style="color:#555; font-weight:600;">' + diffLabel + '</small><div style="font-size:20px; font-weight:bold; color:' + diffColor + ';">' + (diff > 0 ? '+' : '') + diff.toFixed(1) + ' L</div></div>' +
        '<div style="background:#e3f2fd; padding:12px; border-radius:8px; border-left:4px solid #0288d1;"><small style="color:#555; font-weight:600;">🧪 গড় কোয়ালিটি (Fat / SNF / CLR)</small><div style="font-size:15px; font-weight:bold; color:#0277bd; margin-top:4px;">Fat: ' + avgFat + ' | SNF: ' + avgSnf + '<br><small style="color:#555;">CLR: ' + avgClr + '</small></div></div>';
    };

    window.toggleMilkDate = function(safeDt) {
      var row = getEl('milk-det-' + safeDt);
      var btn = getEl('milk-btn-' + safeDt);
      if (row) {
        if (row.style.display === 'none' || !row.style.display) {
          row.style.display = 'table-row';
          if (btn) btn.innerText = 'সংকুচিত করুন ▲';
        } else {
          row.style.display = 'none';
          if (btn) btn.innerText = 'বিস্তারিত দেখুন ▼';
        }
      }
    };

    window.currentMilkYear = "";
    window.currentMilkMonth = "";
    window.specificMilkDate = "";

    window.initMilkFilters = function() {
      if (!window.currentMilkYear) {
        var d = new Date();
        window.currentMilkYear = d.getFullYear().toString();
        window.currentMilkMonth = ('0' + (d.getMonth() + 1)).slice(-2);
      }
      var yearSelect = getEl('milkFilterYear');
      if (yearSelect && yearSelect.options.length === 0) {
        var curY = new Date().getFullYear();
        for (var i = 0; i < 5; i++) {
          var y = (curY - i).toString();
          yearSelect.options.add(new Option(y, y));
        }
        yearSelect.value = window.currentMilkYear;
      }
      renderMilkMonthTabs();
    };

    window.renderMilkMonthTabs = function() {
      var tabsContainer = getEl('milkMonthTabs');
      if (!tabsContainer) return;
      var months = [
        { val: '01', name: 'Jan' }, { val: '02', name: 'Feb' }, { val: '03', name: 'Mar' },
        { val: '04', name: 'Apr' }, { val: '05', name: 'May' }, { val: '06', name: 'Jun' },
        { val: '07', name: 'Jul' }, { val: '08', name: 'Aug' }, { val: '09', name: 'Sep' },
        { val: '10', name: 'Oct' }, { val: '11', name: 'Nov' }, { val: '12', name: 'Dec' }
      ];
      var html = '';
      months.forEach(function(m) {
        var isActive = (m.val === window.currentMilkMonth) && !window.specificMilkDate;
        var bg = isActive ? 'var(--primary)' : '#e0e0e0';
        var color = isActive ? 'white' : '#333';
        html += '<button onclick="setMilkMonth(\'' + m.val + '\')" style="padding:6px 14px; border:none; border-radius:20px; font-size:12px; font-weight:bold; cursor:pointer; background:' + bg + '; color:' + color + '; min-width:60px; transition:0.2s;">' + m.name + '</button>';
      });
      tabsContainer.innerHTML = html;
    };

    window.setMilkMonth = function(mVal) {
      window.currentMilkMonth = mVal;
      window.specificMilkDate = "";
      if (getEl('milkFilterDate')) getEl('milkFilterDate').value = "";
      renderMilkMonthTabs();
      renderGroupedMilkTable();
    };

    window.applyMilkFilter = function() {
      if (getEl('milkFilterYear')) window.currentMilkYear = getEl('milkFilterYear').value;
      var d = getEl('milkFilterDate') ? getEl('milkFilterDate').value : "";
      if (d) {
        window.specificMilkDate = d;
        var dateObj = new Date(d);
        window.currentMilkYear = dateObj.getFullYear().toString();
        window.currentMilkMonth = ('0' + (dateObj.getMonth() + 1)).slice(-2);
        if (getEl('milkFilterYear')) getEl('milkFilterYear').value = window.currentMilkYear;
        if (getEl('milkReconDate')) getEl('milkReconDate').value = d;
      } else {
        window.specificMilkDate = "";
      }
      renderMilkMonthTabs();
      renderGroupedMilkTable();
      renderMilkReconciliation();
    };

    window.clearMilkDateFilter = function() {
      if (getEl('milkFilterDate')) getEl('milkFilterDate').value = "";
      window.specificMilkDate = "";
      renderMilkMonthTabs();
      renderGroupedMilkTable();
    };

    window.exportMilk = function(format) {
      var targetYear = window.currentMilkYear;
      var targetMonth = window.currentMilkMonth;
      var targetDate = window.specificMilkDate;

      var exportData = [];
      exportData.push(["Date", "Cow Tag", "Session", "Quantity (Liters)", "Fat %", "SNF %", "CLR"]);

      var list = [];
      for (var k in farmStore.milk) {
        var m = farmStore.milk[k];
        if (!m.date) continue;
        var match = false;
        if (targetDate) {
          if (m.date === targetDate) match = true;
        } else {
          if (m.date.substring(0, 4) === targetYear && m.date.substring(5, 7) === targetMonth) {
            match = true;
          }
        }
        if (match) list.push(m);
      }

      list.sort(function(a, b) { return parseDateToTime(b.date) - parseDateToTime(a.date); });

      if (list.length === 0) {
        showAppToast('বর্তমান ভিউতে এক্সপোর্ট করার মতো কোনো ডেটা নেই!');
        return;
      }

      list.forEach(function(m) {
        exportData.push([formatDateBR(m.date), m.cow, m.session, m.liters, m.fat || '-', m.snf || '-', m.clr || '-']);
      });

      var fileName = "Milk_Record_" + (targetDate ? targetDate : (targetYear + "_" + targetMonth));

      if (format === 'csv') {
        var csvContent = "data:text/csv;charset=utf-8,\uFEFF"; 
        exportData.forEach(function(rowArray) {
          csvContent += rowArray.join(",") + "\r\n";
        });
        var encodedUri = encodeURI(csvContent);
        var link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", fileName + ".csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else if (format === 'txt') {
        var txtContent = "data:text/plain;charset=utf-8,\uFEFF";
        exportData.forEach(function(rowArray) {
          txtContent += rowArray.join(" \t ") + "\r\n";
        });
        var encodedUri = encodeURI(txtContent);
        var link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", fileName + ".txt");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else if (format === 'doc') {
        var docHtml = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Milk Record</title></head><body><h2 style='color:#1b5e20;'>Nanda Dairy And Agro - Milk Production Record</h2><p><strong>Period/Date:</strong> " + (targetDate ? targetDate : (targetMonth + "/" + targetYear)) + "</p><table border='1' style='border-collapse:collapse; width:100%; text-align:left; font-family:sans-serif;'>";
        exportData.forEach(function(rowArray, idx) {
          docHtml += "<tr>";
          rowArray.forEach(function(cell) {
            if (idx === 0) docHtml += "<th style='padding:8px; background:#e8f5e9;'>" + cell + "</th>";
            else docHtml += "<td style='padding:8px;'>" + cell + "</td>";
          });
          docHtml += "</tr>";
        });
        docHtml += "</table></body></html>";
        var blob = new Blob(['\ufeff', docHtml], { type: 'application/msword' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = fileName + ".doc";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    };

    function renderGroupedMilkTable() {
      var body = getEl('milkGroupTableBody');
      if (!body) return;

      if (!window.currentMilkYear) {
        initMilkFilters();
      }

      var dateGroups = {};
      var totalMilkAll = 0;
      var todayISO = new Date().toISOString().split('T')[0];
      var todayBR = formatDateBR(todayISO);
      var todayTotal = 0;

      var targetYear = window.currentMilkYear;
      var targetMonth = window.currentMilkMonth;
      var targetDate = window.specificMilkDate;

      for (var k in farmStore.milk) {
        var m = farmStore.milk[k];
        var dtISO = m.date; 
        if (!dtISO) continue;

        var dt = formatDateBR(dtISO) || 'Unknown';
        var lit = Number(m.liters) || 0;
        
        totalMilkAll += lit;
        if (dtISO === todayISO || dt === todayBR) todayTotal += lit;

        var match = false;
        if (targetDate) {
          if (dtISO === targetDate) match = true;
        } else {
          var mYear = dtISO.substring(0, 4);
          var mMonth = dtISO.substring(5, 7);
          if (mYear === targetYear && mMonth === targetMonth) {
            match = true;
          }
        }

        if (match) {
          if (!dateGroups[dt]) dateGroups[dt] = { date: dt, dateISO: dtISO, total: 0, fatSum: 0, fatCnt: 0, snfSum: 0, snfCnt: 0, cows: {}, items: [] };
          dateGroups[dt].total += lit;
          if (Number(m.fat) > 0) { dateGroups[dt].fatSum += Number(m.fat); dateGroups[dt].fatCnt++; }
          if (Number(m.snf) > 0) { dateGroups[dt].snfSum += Number(m.snf); dateGroups[dt].snfCnt++; }
          if (m.cow) dateGroups[dt].cows[m.cow.trim().toUpperCase()] = true;
          dateGroups[dt].items.push({ key: k, data: m });
        }
      }

      if (getEl('dash-milk-today')) getEl('dash-milk-today').innerText = todayTotal.toFixed(1) + ' L';
      if (getEl('rep-milk')) getEl('rep-milk').innerText = totalMilkAll.toFixed(1);
      renderMilkReconciliation();

      var sortedDates = Object.keys(dateGroups).sort(function(a, b) { 
        return parseDateToTime(dateGroups[b].dateISO) - parseDateToTime(dateGroups[a].dateISO); 
      });

      if (sortedDates.length === 0) {
        body.innerHTML = '';
        if (getEl('milkNoData')) getEl('milkNoData').style.display = 'block';
        return;
      }
      if (getEl('milkNoData')) getEl('milkNoData').style.display = 'none';

      var html = '';
      sortedDates.forEach(function(dt) {
        var group = dateGroups[dt];
        var safeDt = dt.replace(/[^a-zA-Z0-9]/g, '_');
        var cowCount = Object.keys(group.cows).length;
        var avgFatStr = group.fatCnt > 0 ? (group.fatSum / group.fatCnt).toFixed(1) + '%' : '-';
        var avgSnfStr = group.snfCnt > 0 ? (group.snfSum / group.snfCnt).toFixed(1) + '%' : '-';
        var qualStr = (group.fatCnt > 0 || group.snfCnt > 0) ? ('<span class="badge" style="background:#e3f2fd; color:#0277bd;">Fat ' + avgFatStr + ' / SNF ' + avgSnfStr + '</span>') : '<span style="color:#999;">-</span>';

        html += '<tr style="background:#fff; cursor:pointer;" onclick="toggleMilkDate(\'' + safeDt + '\')">' +
          '<td><strong>📅 ' + dt + '</strong></td>' +
          '<td><strong style="color:var(--primary); font-size:14px;">' + group.total.toFixed(1) + ' L</strong></td>' +
          '<td>' + qualStr + '</td>' +
          '<td><span class="badge badge-success">' + cowCount + ' টি গরু</span></td>' +
          '<td>' + group.items.length + ' টি এন্ট্রি</td>' +
          '<td><button class="action-btn btn-info" id="milk-btn-' + safeDt + '" onclick="event.stopPropagation(); toggleMilkDate(\'' + safeDt + '\')">বিস্তারিত দেখুন ▼</button></td>' +
        '</tr>';

        html += '<tr id="milk-det-' + safeDt + '" style="display:none; background:#f4fbf5;">' +
          '<td colspan="6" style="padding:12px 18px;">' +
            '<div style="background:white; border:1px solid #c8e6c9; border-radius:8px; padding:12px;">' +
              '<table style="width:100%; font-size:12px;">' +
                '<thead><tr style="background:#e8f5e9;"><th>গরুর ট্যাগ</th><th>সেশন</th><th>দুধ</th><th>Fat / SNF / CLR</th><th>অ্যাকশন</th></tr></thead>' +
                '<tbody>';

        group.items.forEach(function(item) {
          var md = item.data;
          var qInfo = (md.fat || md.snf || md.clr) ? ('F: ' + (md.fat || '-') + '% | S: ' + (md.snf || '-') + '% | C: ' + (md.clr || '-')) : '-';
          html += '<tr><td><strong>' + (md.cow || '-') + '</strong></td><td>' + (md.session || '-') + '</td><td><strong>' + (md.liters || 0) + ' L</strong></td><td>' + qInfo + '</td><td><button class="action-btn btn-info" onclick="editMilk(\'' + item.key + '\')">Edit</button><button class="action-btn btn-danger" onclick="deleteRecord(\'milk\',\'' + item.key + '\')">Delete</button></td></tr>';
        });

        html += '</tbody></table></div></td></tr>';
      });
      body.innerHTML = html;
    }

    window.currentSaleYear = "";
    window.currentSaleMonth = "";
    window.specificSaleDate = "";

    window.initSalesFilters = function() {
      if (!window.currentSaleYear) {
        var d = new Date();
        window.currentSaleYear = d.getFullYear().toString();
        window.currentSaleMonth = ('0' + (d.getMonth() + 1)).slice(-2);
      }
      var yearSelect = getEl('saleFilterYear');
      if (yearSelect && yearSelect.options.length === 0) {
        var curY = new Date().getFullYear();
        for (var i = 0; i < 5; i++) {
          var y = (curY - i).toString();
          yearSelect.options.add(new Option(y, y));
        }
        yearSelect.value = window.currentSaleYear;
      }
      renderSalesMonthTabs();
    };

    window.renderSalesMonthTabs = function() {
      var tabsContainer = getEl('saleMonthTabs');
      if (!tabsContainer) return;
      var months = [
        { val: '01', name: 'Jan' }, { val: '02', name: 'Feb' }, { val: '03', name: 'Mar' },
        { val: '04', name: 'Apr' }, { val: '05', name: 'May' }, { val: '06', name: 'Jun' },
        { val: '07', name: 'Jul' }, { val: '08', name: 'Aug' }, { val: '09', name: 'Sep' },
        { val: '10', name: 'Oct' }, { val: '11', name: 'Nov' }, { val: '12', name: 'Dec' }
      ];
      var html = '';
      months.forEach(function(m) {
        var isActive = (m.val === window.currentSaleMonth) && !window.specificSaleDate;
        var bg = isActive ? 'var(--primary)' : '#e0e0e0';
        var color = isActive ? 'white' : '#333';
        html += '<button onclick="setSalesMonth(\'' + m.val + '\')" style="padding:6px 14px; border:none; border-radius:20px; font-size:12px; font-weight:bold; cursor:pointer; background:' + bg + '; color:' + color + '; min-width:60px; transition:0.2s;">' + m.name + '</button>';
      });
      tabsContainer.innerHTML = html;
    };

    window.setSalesMonth = function(mVal) {
      window.currentSaleMonth = mVal;
      window.specificSaleDate = "";
      if (getEl('saleFilterDate')) getEl('saleFilterDate').value = "";
      renderSalesMonthTabs();
      renderSalesTable();
    };

    window.applySalesFilter = function() {
      if (getEl('saleFilterYear')) window.currentSaleYear = getEl('saleFilterYear').value;
      var d = getEl('saleFilterDate') ? getEl('saleFilterDate').value : "";
      if (d) {
        window.specificSaleDate = d;
        var dateObj = new Date(d);
        window.currentSaleYear = dateObj.getFullYear().toString();
        window.currentSaleMonth = ('0' + (dateObj.getMonth() + 1)).slice(-2);
        if (getEl('saleFilterYear')) getEl('saleFilterYear').value = window.currentSaleYear;
      } else {
        window.specificSaleDate = "";
      }
      renderSalesMonthTabs();
      renderSalesTable();
    };

    window.clearSalesDateFilter = function() {
      if (getEl('saleFilterDate')) getEl('saleFilterDate').value = "";
      window.specificSaleDate = "";
      renderSalesMonthTabs();
      renderSalesTable();
    };

    window.exportSales = function(format) {
      if (!window.currentSaleYear) initSalesFilters();
      var targetYear = window.currentSaleYear;
      var targetMonth = window.currentSaleMonth;
      var targetDate = window.specificSaleDate;
      var searchQ = (getEl('saleSearchInput') ? getEl('saleSearchInput').value : '').trim().toLowerCase();
      var areaFilter = (getEl('saleAreaFilter') ? getEl('saleAreaFilter').value : '').trim().toLowerCase();
      var custBalances = getCustomerLiveBalances();

      var exportData = [];
      exportData.push(["Date", "Customer Name", "Phone", "Area", "Item", "Quantity", "Rate (Rs)", "Total Bill (Rs)", "Paid (Rs)", "Customer Total Due (Rs)"]);

      var list = [];
      for (var k in farmStore.sales) {
        var s = farmStore.sales[k];
        if (!s || (s.isPayment && Number(s.total) === 0)) continue;
        var dtISO = (s.date || '').trim();
        if (!dtISO) continue;

        var dateMatch = false;
        if (targetDate) {
          if (dtISO === targetDate) dateMatch = true;
        } else {
          if (dtISO.substring(0, 4) === targetYear && dtISO.substring(5, 7) === targetMonth) {
            dateMatch = true;
          }
        }
        if (!dateMatch) continue;

        var cName = (s.name || '').trim();
        var cPhone = (s.phone || '').trim();
        var cArea = (s.area || s.addr || '').trim();
        var nameMatch = cName.toLowerCase().includes(searchQ) || cPhone.toLowerCase().includes(searchQ);
        var areaMatch = !areaFilter || cArea.toLowerCase() === areaFilter;

        if ((!searchQ || nameMatch) && areaMatch) {
          list.push(s);
        }
      }

      list.sort(function(a, b) { return parseDateToTime(b.date) - parseDateToTime(a.date); });

      if (list.length === 0) {
        showAppToast('বর্তমান ভিউতে এক্সপোর্ট করার মতো কোনো বিক্রয় ডেটা নেই!');
        return;
      }

      list.forEach(function(s) {
        var cKey = (s.name || '').trim().toLowerCase();
        var liveDue = custBalances[cKey] ? custBalances[cKey].currentDue : Math.max(0, (Number(s.total) || 0) - (Number(s.paid) || 0));
        var qtyVal = (s.qty !== undefined && s.qty !== '') ? s.qty : 1;
        var rateVal = (s.rate !== undefined && s.rate !== '') ? s.rate : (Number(s.total) || 0);
        exportData.push([
          formatDateBR(s.date),
          (s.name || '-').replace(/,/g, ' '),
          (s.phone || '-').replace(/,/g, ' '),
          (s.area || s.addr || '-').replace(/,/g, ' '),
          (s.item || 'Milk').replace(/,/g, ' '),
          qtyVal,
          rateVal,
          Number(s.total) || 0,
          Number(s.paid) || 0,
          liveDue
        ]);
      });

      var fileName = "Sales_Record_" + (targetDate ? targetDate : (targetYear + "_" + targetMonth));

      if (format === 'csv') {
        var csvContent = "data:text/csv;charset=utf-8,\uFEFF";
        exportData.forEach(function(rowArray) {
          csvContent += rowArray.join(",") + "\r\n";
        });
        var encodedUri = encodeURI(csvContent);
        var link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", fileName + ".csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else if (format === 'txt') {
        var txtContent = "data:text/plain;charset=utf-8,\uFEFF";
        exportData.forEach(function(rowArray) {
          txtContent += rowArray.join(" \t ") + "\r\n";
        });
        var encodedUri = encodeURI(txtContent);
        var link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", fileName + ".txt");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else if (format === 'doc') {
        var docHtml = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Sales Record</title></head><body><h2 style='color:#1b5e20;'>Nanda Dairy And Agro - Sales & Billing Record</h2><p><strong>Period/Date:</strong> " + (targetDate ? targetDate : (targetMonth + "/" + targetYear)) + "</p><table border='1' style='border-collapse:collapse; width:100%; text-align:left; font-family:sans-serif; font-size:12px;'>";
        exportData.forEach(function(rowArray, idx) {
          docHtml += "<tr>";
          rowArray.forEach(function(cell) {
            if (idx === 0) docHtml += "<th style='padding:6px; background:#e8f5e9;'>" + cell + "</th>";
            else docHtml += "<td style='padding:6px;'>" + cell + "</td>";
          });
          docHtml += "</tr>";
        });
        docHtml += "</table></body></html>";
        var blob = new Blob(['\ufeff', docHtml], { type: 'application/msword' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = fileName + ".doc";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    };

    function renderSalesTable() {
      var body = getEl('salesTableBody');
      if (!body) return;

      if (!window.currentSaleYear) {
        initSalesFilters();
      }

      var custBalances = getCustomerLiveBalances();
      var searchQ = (getEl('saleSearchInput') ? getEl('saleSearchInput').value : '').trim().toLowerCase();
      var areaFilter = (getEl('saleAreaFilter') ? getEl('saleAreaFilter').value : '').trim().toLowerCase();

      var targetYear = window.currentSaleYear;
      var targetMonth = window.currentSaleMonth;
      var targetDate = window.specificSaleDate;

      var tS = 0;
      var uniqueAreas = {};
      var groupedMap = {};

      for (var k in farmStore.sales) {
        var s = farmStore.sales[k];
        if (!s || (s.isPayment && Number(s.total) === 0)) continue;
        tS += Number(s.total) || 0;
        if (s.area) uniqueAreas[s.area.trim()] = true;

        var dtISO = (s.date || '').trim();
        var dateMatch = false;
        if (targetDate) {
          if (dtISO === targetDate) dateMatch = true;
        } else if (dtISO) {
          var sYear = dtISO.substring(0, 4);
          var sMonth = dtISO.substring(5, 7);
          if (sYear === targetYear && sMonth === targetMonth) {
            dateMatch = true;
          }
        }

        if (!dateMatch) continue;

        var rawName = (s.name || '').trim();
        if (!rawName) continue;
        
        var groupKey = rawName.toLowerCase(); 

        if (!groupedMap[groupKey]) {
          groupedMap[groupKey] = {
            name: rawName,
            phone: s.phone || '',
            area: s.area || s.addr || '',
            totalQty: 0,
            totalAmount: 0,
            totalPaid: 0,
            entries: [],
            latestDate: dtISO,
            latestTime: parseDateToTime(dtISO)
          };
        }

        var qtyVal = (s.qty !== undefined && s.qty !== '') ? parseFloat(s.qty) : 1;
        var amtVal = (s.total !== undefined && s.total !== '') ? Number(s.total) : (qtyVal * (parseFloat(s.rate) || 0));
        var paidVal = Number(s.paid) || 0;

        groupedMap[groupKey].totalQty += qtyVal;
        groupedMap[groupKey].totalAmount += amtVal;
        groupedMap[groupKey].totalPaid += paidVal;
        
        if (s.phone && !groupedMap[groupKey].phone) groupedMap[groupKey].phone = s.phone;
        if (s.area && !groupedMap[groupKey].area) groupedMap[groupKey].area = s.area;

        var curTime = parseDateToTime(dtISO);
        if (curTime > groupedMap[groupKey].latestTime) {
           groupedMap[groupKey].latestTime = curTime;
           groupedMap[groupKey].latestDate = dtISO;
        }

        groupedMap[groupKey].entries.push({ key: k, sale: s });
      }

      var list = [];
      for (var gKey in groupedMap) {
        var g = groupedMap[gKey];
        var cBal = custBalances[gKey] || { currentDue: Math.max(0, g.totalAmount - g.totalPaid) };
        list.push({
          groupKey: gKey,
          name: g.name,
          phone: g.phone,
          area: g.area,
          totalQty: g.totalQty,
          totalAmount: g.totalAmount,
          totalPaid: g.totalPaid,
          entries: g.entries,
          latestDate: g.latestDate,
          latestTime: g.latestTime,
          liveCustomerDue: cBal.currentDue
        });
      }

      var totalLiveFarmDue = 0;
      for (var ck in custBalances) { totalLiveFarmDue += custBalances[ck].currentDue; }

      if (getEl('dash-total-sales') && (!window.currentDashMonth || (window.currentDashMonth === 'ALL' && !window.specificDashDate))) {
        getEl('dash-total-sales').innerText = '₹ ' + tS.toLocaleString();
      }
      if (getEl('dash-total-due') && (!window.currentDashMonth || (window.currentDashMonth === 'ALL' && !window.specificDashDate))) {
        getEl('dash-total-due').innerText = '₹ ' + totalLiveFarmDue.toLocaleString();
      }
      if (getEl('rep-sales')) getEl('rep-sales').innerText = '₹ ' + tS.toLocaleString();
      calcNet();
      renderMilkReconciliation();

      var areaSelect = getEl('saleAreaFilter');
      if (areaSelect) {
        var currVal = areaSelect.value;
        var optH = '<option value="">সকল এলাকা</option>';
        Object.keys(uniqueAreas).sort().forEach(function(a) {
          optH += '<option value="' + a + '" ' + (currVal.toLowerCase() === a.toLowerCase() ? 'selected' : '') + '>' + a + '</option>';
        });
        areaSelect.innerHTML = optH;
      }

      var filtered = list.filter(function(item) {
        var nameMatch = item.name.toLowerCase().includes(searchQ);
        var phoneMatch = (item.phone || '').toLowerCase().includes(searchQ);
        return (!searchQ || nameMatch || phoneMatch) && (!areaFilter || (item.area || '').toLowerCase() === areaFilter);
      });

      filtered.sort(function(a, b) { return b.latestTime - a.latestTime; });

      if (filtered.length === 0) {
        body.innerHTML = '';
        if (getEl('salesNoData')) getEl('salesNoData').style.display = 'block';
        return;
      }
      if (getEl('salesNoData')) getEl('salesNoData').style.display = 'none';

      var html = '';
      filtered.forEach(function(item, idx) {
        var dateBR = formatDateBR(item.latestDate);
        var dueVal = Math.max(0, item.liveCustomerDue);
        var subTableId = 'sub_sales_' + idx;
        var totalEntries = item.entries.length;
        var hasMultiple = totalEntries > 1;
        var rowStyle = 'background:#fafafa; border-top:2px solid #e0e0e0;';
        var dueBadge = dueVal > 0 ? '<strong style="color:red;">₹ ' + dueVal + '</strong>' : '<span class="badge badge-success">পরিশোধ</span>';
        var waAllowed = isCustomerWhatsappAllowed(item.name);
        var waBtn = waAllowed ? '<button class="action-btn btn-wa" style="padding:4px 8px; font-size:11px; margin:0;" onclick="sendWhatsAppDueReminder(\'' + item.name.replace(/'/g, "\\'") + '\')" title="WhatsApp রিমাইন্ডার পাঠান">💬 WA</button>' : '<span class="badge" style="background:#eceff1; color:#78909c; font-size:10px;" title="WhatsApp বন্ধ">🔕</span>';

        var productSummary = '';
        if (hasMultiple) {
          productSummary = '<span style="color:#1b5e20; font-weight:600;">মোট ' + totalEntries + 'টি এন্ট্রি</span><br><span style="font-size:11px; color:#555;">মোট পরিমাণ:</span> <strong>' + item.totalQty + '</strong>';
        } else {
          var singleSale = item.entries[0].sale;
          productSummary = (singleSale.item || 'দুধ') + ' (' + (singleSale.qty || 1) + ')';
        }

        var detailsBtn = hasMultiple ? 
          '<button class="action-btn btn-info" id="sale-btn-' + subTableId + '" onclick="toggleSubSales(\'' + subTableId + '\', this)" style="padding:4px 8px; font-size:11px; white-space:nowrap; margin:0;">বিস্তারিত (' + totalEntries + ') ▼</button>' : 
          '';

        var actionCol = '';
        if (!hasMultiple) {
          var singleKey = item.entries[0].key;
          actionCol = '<div style="display:flex; gap:5px; flex-wrap:nowrap; align-items:center;">' +
                      waBtn +
                      '<button class="action-btn" style="background:#455a64; color:white; padding:4px 8px; font-size:11px; margin:0;" onclick="showCustomerLedger(\'' + encodeURIComponent(item.name) + '\')">খাতা</button>' +
                      '<button class="action-btn btn-info" style="padding:4px 8px; font-size:11px; margin:0;" onclick="showInvoice(\'' + singleKey + '\')">Invoice</button>' +
                      '<button class="action-btn btn-warning" style="padding:4px 8px; font-size:11px; margin:0;" onclick="editSale(\'' + singleKey + '\')">Edit</button>' +
                      '<button class="action-btn btn-danger" style="padding:4px 8px; font-size:11px; margin:0;" onclick="deleteRecord(\'sales\',\'' + singleKey + '\')">Delete</button>' +
                      '</div>';
        } else {
          actionCol = '<div style="display:flex; gap:5px; flex-wrap:nowrap; align-items:center;">' + 
                      detailsBtn + 
                      waBtn +
                      '<button class="action-btn" style="background:#455a64; color:white; padding:4px 8px; font-size:11px; margin:0; white-space:nowrap;" onclick="showCustomerLedger(\'' + encodeURIComponent(item.name) + '\')">খাতা</button>' +
                      '<button class="action-btn" style="background:#2e7d32; color:white; padding:4px 8px; font-size:11px; margin:0; white-space:nowrap;" onclick="showCustomerMonthlyBill(\'' + encodeURIComponent(item.name) + '\')">মাসিক বিল</button>' + 
                      '</div>';
        }

        html += '<tr style="' + rowStyle + '">' +
          '<td>' + dateBR + '</td>' +
          '<td><strong>' + item.name + '</strong>' + (item.phone ? '<br><small style="color:#666;">📞 ' + item.phone + '</small>' : '') + '</td>' +
          '<td>' + (item.area ? '<span class="badge badge-warning">' + item.area + '</span>' : '-') + '</td>' +
          '<td>' + productSummary + '</td>' +
          '<td><strong>₹ ' + item.totalAmount + '</strong></td>' +
          '<td style="color:green;">₹ ' + item.totalPaid + '</td>' +
          '<td>' + dueBadge + '</td>' +
          '<td>' + actionCol + '</td>' +
        '</tr>';

        if (hasMultiple) {
          html += '<tr id="' + subTableId + '" style="display:none; background:#f1f8e9;"><td colspan="8" style="padding:10px 15px;">' +
            '<div style="font-size:12px; font-weight:bold; color:#2e7d32; margin-bottom:8px;">📋 এই গ্রাহকের সমস্ত বিক্রয় রেকর্ড ও অপশন:</div>' +
            '<div style="overflow-x:auto;"><table style="width:100%; font-size:12px; background:white; border:1px solid #c8e6c9; border-collapse:collapse;">' +
              '<tr style="background:#e8f5e9;"><th style="padding:6px; border:1px solid #c8e6c9;">তারিখ</th><th style="padding:6px; border:1px solid #c8e6c9;">বিবরণ / আইটেম</th><th style="padding:6px; border:1px solid #c8e6c9;">পরিমাণ</th><th style="padding:6px; border:1px solid #c8e6c9;">মোট দাম</th><th style="padding:6px; border:1px solid #c8e6c9;">পরিশোধ</th><th style="padding:6px; border:1px solid #c8e6c9;">কার্যক্রম</th></tr>';
          
          item.entries.sort(function(a,b){ return parseDateToTime(b.sale.date) - parseDateToTime(a.sale.date); });

          item.entries.forEach(function(itemObj) {
            var sItem = itemObj.sale;
            html += '<tr>' +
              '<td style="padding:6px; border:1px solid #c8e6c9;">' + formatDateBR(sItem.date) + '</td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9;">' + formatSaleItemBn(sItem.item, sItem.qty) + '</td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9;">' + (sItem.qty || 1) + '</td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9;">₹ ' + (Number(sItem.total) || 0) + '</td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9; color:green;">₹ ' + (Number(sItem.paid) || 0) + '</td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9; white-space:nowrap;">' +
                '<button class="action-btn btn-info" style="padding:2px 5px; font-size:10px; margin-right:4px;" onclick="showInvoice(\'' + itemObj.key + '\')">Invoice</button>' +
                '<button class="action-btn btn-warning" style="padding:2px 5px; font-size:10px; margin-right:4px;" onclick="editSale(\'' + itemObj.key + '\')">Edit</button>' +
                '<button class="action-btn btn-danger" style="padding:2px 5px; font-size:10px;" onclick="deleteRecord(\'sales\',\'' + itemObj.key + '\')">Delete</button>' +
              '</td>' +
            '</tr>';
          });
          html += '</table></div></td></tr>';
        }
      });
      body.innerHTML = html;
    }
    
    function toggleSubSales(subId, linkEl) {
      var row = document.getElementById(subId);
      if (!row) return;
      var countMatch = linkEl.innerText.match(/\d+/);
      var count = countMatch ? countMatch[0] : '';
      if (row.style.display === 'none') {
        row.style.display = 'table-row';
        linkEl.innerText = 'সংকুচিত করুন ▲';
        linkEl.style.background = '#ffebee';
        linkEl.style.color = '#c62828';
      } else {
        row.style.display = 'none';
        linkEl.innerText = 'বিস্তারিত (' + count + ') ▼';
        linkEl.style.background = '#0288d1';
        linkEl.style.color = 'white';
      }
    }

    // Feature 3: 1-Click Quick Delivered (Delivery Boy Mode)
    window.quickDeliverOrder = function(ordKey) {
      var d = farmStore.orders ? farmStore.orders[ordKey] : null;
      if (!d) return;
      var cust = (d.customer || d.name || '').trim();
      var custObj = findCustomerByName(cust);
      var phone = d.phone || (custObj ? custObj.phone : '') || '';
      var area = d.area || (custObj ? custObj.area : '') || '';
      var addr = (custObj ? custObj.addr : '') || '';
      var total = Number(d.total) || Number(d.amount) || 0;
      var paid = Number(d.paid) || 0;
      var qty = Number(d.qty) || 1;
      if (qty === 1 && d.items) {
        var m = String(d.items).match(/([0-9]+(\.[0-9]+)?)/);
        if (m) qty = parseFloat(m[1]) || 1;
      }
      var rate = Number(d.rate) || (qty > 0 ? parseFloat((total / qty).toFixed(2)) : total);
      var saleObj = {
        date: d.date || new Date().toISOString().split('T')[0],
        name: cust,
        phone: phone,
        area: area,
        addr: addr,
        item: d.items || 'তরল দুধ',
        qty: qty,
        rate: rate,
        total: total,
        paid: paid,
        due: Math.max(0, total - paid),
        payments: []
      };
      if (db) {
        if (total > 0) db.ref('sales').push(saleObj);
        db.ref('orders/' + ordKey).remove();
      }
      showAppToast(cust + '-এর অর্ডার ডেলিভারড হয়ে সরাসরি Sales-এ যুক্ত হয়েছে!');
    };

    function renderOrdersTable() {
      var body = getEl('ordersTableBody');
      if (!body) return;

      var searchQ = (getEl('orderSearchInput') ? getEl('orderSearchInput').value : '').trim().toLowerCase();
      var areaFilter = (getEl('orderAreaFilter') ? getEl('orderAreaFilter').value : '').trim().toLowerCase();
      var shiftFilter = (getEl('orderShiftFilter') ? getEl('orderShiftFilter').value : '').trim().toLowerCase();

      var uniqueAreas = {};
      var groupedMap = {};
      var pendingCount = 0;

      for (var k in farmStore.orders) {
        var d = farmStore.orders[k];
        if (!d) continue;
        var custName = (d.customer || d.name || d.customerName || '').trim();
        if (!custName) continue;
        
        var stat = String(d.status || 'Pending').trim();
        
        if (stat.toLowerCase().includes('pending') || stat === 'Pending' || stat === '' || !d.status) {
          var custObj = findCustomerByName(custName);
          if (custObj && custObj.deliveryPaused) continue;
          pendingCount++;
          var custArea = d.area || (custObj ? custObj.area : '') || '';
          var custShift = d.shift || (custObj ? custObj.shift : '') || 'Morning';
          if (custArea) uniqueAreas[custArea] = true;

          if (shiftFilter && custShift.toLowerCase() !== shiftFilter && custShift.toLowerCase() !== 'both') continue;

          var rawName = custName;
          var groupKey = rawName.toLowerCase(); 

          if (!groupedMap[groupKey]) {
            groupedMap[groupKey] = {
              customer: rawName,
              phone: d.phone || (custObj ? custObj.phone : '') || '',
              area: custArea,
              shift: custShift,
              totalAmount: 0,
              entries: [],
              latestDate: (d.date || '').trim(),
              latestTime: parseDateToTime(d.date || '')
            };
          }

          var totVal = Number(d.total) || Number(d.amount) || 0;
          groupedMap[groupKey].totalAmount += totVal;
          if (d.phone && !groupedMap[groupKey].phone) groupedMap[groupKey].phone = d.phone;
          if (custArea && !groupedMap[groupKey].area) groupedMap[groupKey].area = custArea;
          
          var curTime = parseDateToTime(d.date || '');
          if (curTime > groupedMap[groupKey].latestTime) {
             groupedMap[groupKey].latestTime = curTime;
             groupedMap[groupKey].latestDate = (d.date || '').trim();
          }

          groupedMap[groupKey].entries.push({ key: k, order: d });
        }
      }

      if (getEl('dash-pending-orders')) getEl('dash-pending-orders').innerText = pendingCount;

      var areaSelect = getEl('orderAreaFilter');
      if (areaSelect) {
        var currVal = areaSelect.value;
        var optH = '<option value="">সকল এলাকা</option>';
        Object.keys(uniqueAreas).sort().forEach(function(a) {
          optH += '<option value="' + a + '" ' + (currVal.toLowerCase() === a.toLowerCase() ? 'selected' : '') + '>' + a + '</option>';
        });
        areaSelect.innerHTML = optH;
      }

      var list = [];
      for (var gKey in groupedMap) {
        list.push(groupedMap[gKey]);
      }

      var filtered = list.filter(function(item) {
        return (!searchQ || item.customer.toLowerCase().includes(searchQ) || item.phone.toLowerCase().includes(searchQ)) && (!areaFilter || item.area.toLowerCase() === areaFilter.toLowerCase());
      });

      filtered.sort(function(a, b) { return b.latestTime - a.latestTime; });

      var pausedCustNames = [];
      for (var pck in farmStore.customers) {
        var pcu = farmStore.customers[pck];
        if (pcu && pcu.deliveryPaused && pcu.name) pausedCustNames.push(pcu.name);
      }
      var sumEl = getEl('orderChecklistSummary');
      if (sumEl) {
        var filtCount = 0, filtAmt = 0;
        filtered.forEach(function(it) { filtCount += it.entries.length; filtAmt += it.totalAmount; });
        var pausedHtml = pausedCustNames.length > 0
          ? '<span style="background:#fff3e0; color:#e65100; border:1px solid #ffb74d; padding:3px 9px; border-radius:999px; font-size:12px; font-weight:700;">⏸️ ছুটিতে/Pause: ' + pausedCustNames.length + ' জন (' + pausedCustNames.slice(0, 3).join(', ') + (pausedCustNames.length > 3 ? '...' : '') + ')</span>'
          : '';
        sumEl.innerHTML = '<span>🛵 ডেলিভারি বাকি: <strong>' + filtCount + ' টি অর্ডার</strong> (' + filtered.length + ' জন গ্রাহক)</span>' + pausedHtml + '<span>মোট সম্ভাব্য বিল: <strong>₹ ' + filtAmt.toLocaleString() + '</strong></span>';
      }

      if (filtered.length === 0) {
        body.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#888;">কোনো অর্ডার রেকর্ড নেই।</td></tr>';
        if (getEl('ordersNoData')) getEl('ordersNoData').style.display = 'block';
        return;
      }
      if (getEl('ordersNoData')) getEl('ordersNoData').style.display = 'none';

      var html = '';
      filtered.forEach(function(item, idx) {
        var dateBR = formatDateBR(item.latestDate);
        var subTableId = 'sub_orders_' + idx;
        var totalEntries = item.entries.length;
        var hasMultiple = totalEntries > 1;
        var rowStyle = 'background:#fafafa; border-top:2px solid #e0e0e0;';

        var orderSummary = '';
        if (hasMultiple) {
          orderSummary = '<span style="color:#1b5e20; font-weight:600;">মোট ' + totalEntries + 'টি এন্ট্রি</span><br><span style="font-size:11px; color:#555;">মোট মূল্য:</span> <strong>₹ ' + item.totalAmount + '</strong>';
        } else {
          var singleOrder = item.entries[0].order;
          orderSummary = '<span style="font-size:12px;">' + (singleOrder.items || '-') + '</span><br><span style="font-size:11px; color:#555;">মূল্য:</span> <strong>₹ ' + (singleOrder.total || item.totalAmount) + '</strong>';
        }

        var detailsBtn = hasMultiple ? 
          '<button class="action-btn btn-info" id="ord-btn-' + subTableId + '" onclick="toggleSubOrders(\'' + subTableId + '\', this)" style="padding:4px 8px; font-size:11px; white-space:nowrap; margin:0;">বিস্তারিত (' + totalEntries + ') ▼</button>' : 
          '';

        var actionCol = '';
        if (!hasMultiple) {
          var singleKey = item.entries[0].key;
          actionCol = '<div style="display:flex; gap:5px; flex-wrap:nowrap;">' +
                      '<button class="action-btn" style="background:#2e7d32; color:white; padding:4px 9px; font-size:11px; margin:0;" onclick="quickDeliverOrder(\'' + singleKey + '\')">✔ Delivered</button>' +
                      '<button class="action-btn" style="background:#455a64; color:white; padding:4px 8px; font-size:11px; margin:0;" onclick="showCustomerLedger(\'' + encodeURIComponent(item.customer) + '\')">খাতা</button>' +
                      '<button class="action-btn btn-info" style="padding:4px 8px; font-size:11px; margin:0;" onclick="editOrder(\'' + singleKey + '\')">Edit</button>' +
                      '<button class="action-btn btn-danger" style="padding:4px 8px; font-size:11px; margin:0;" onclick="deleteRecord(\'orders\',\'' + singleKey + '\')">Delete</button>' +
                      '</div>';
        } else {
          actionCol = '<div style="display:flex; gap:5px; flex-wrap:nowrap;">' + 
                      detailsBtn + 
                      '<button class="action-btn" style="background:#455a64; color:white; padding:4px 8px; font-size:11px; margin:0; white-space:nowrap;" onclick="showCustomerLedger(\'' + encodeURIComponent(item.customer) + '\')">খাতা</button>' + 
                      '</div>';
        }

        html += '<tr style="' + rowStyle + '">' +
          '<td>' + dateBR + '<br><span class="badge" style="background:#e3f2fd; color:#0277bd;">' + (item.shift || 'Morning') + '</span></td>' +
          '<td><strong>' + item.customer + '</strong>' + (item.phone ? '<br><small style="color:#666;">📞 ' + item.phone + '</small>' : '') + '</td>' +
          '<td>' + (item.area ? '<span class="badge badge-warning">' + item.area + '</span>' : '-') + '</td>' +
          '<td>' + orderSummary + '</td>' +
          '<td><span class="badge badge-danger">Pending</span></td>' +
          '<td>' + actionCol + '</td>' +
        '</tr>';

        if (hasMultiple) {
          html += '<tr id="' + subTableId + '" style="display:none; background:#f1f8e9;"><td colspan="6" style="padding:10px 15px;">' +
            '<div style="font-size:12px; font-weight:bold; color:#2e7d32; margin-bottom:8px;">📋 এই গ্রাহকের সমস্ত পেন্ডিং অর্ডার ও দ্রুত ডেলিভারি অপশন:</div>' +
            '<div style="overflow-x:auto;"><table style="width:100%; font-size:12px; background:white; border:1px solid #c8e6c9; border-collapse:collapse;">' +
              '<tr style="background:#e8f5e9;"><th style="padding:6px; border:1px solid #c8e6c9;">তারিখ</th><th style="padding:6px; border:1px solid #c8e6c9;">বিবরণ / আইটেম</th><th style="padding:6px; border:1px solid #c8e6c9;">টাকা</th><th style="padding:6px; border:1px solid #c8e6c9;">স্ট্যাটাস</th><th style="padding:6px; border:1px solid #c8e6c9;">কার্যক্রম</th></tr>';
          
          item.entries.sort(function(a,b){ return parseDateToTime(b.order.date) - parseDateToTime(a.order.date); });

          item.entries.forEach(function(itemObj) {
            var oItem = itemObj.order;
            html += '<tr>' +
              '<td style="padding:6px; border:1px solid #c8e6c9;">' + formatDateBR(oItem.date) + '</td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9;">' + (oItem.items || '-') + '</td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9;">₹ ' + (Number(oItem.total) || 0) + '</td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9;"><span class="badge badge-danger">' + (oItem.status || 'Pending') + '</span></td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9; white-space:nowrap;">' +
                '<button class="action-btn" style="background:#2e7d32; color:white; padding:3px 7px; font-size:11px;" onclick="quickDeliverOrder(\'' + itemObj.key + '\')">✔ Delivered</button> ' +
                '<button class="action-btn btn-info" style="padding:3px 7px; font-size:11px;" onclick="editOrder(\'' + itemObj.key + '\')">Edit</button> ' +
                '<button class="action-btn btn-danger" style="padding:3px 7px; font-size:11px;" onclick="deleteRecord(\'orders\',\'' + itemObj.key + '\')">Delete</button>' +
              '</td>' +
            '</tr>';
          });
          html += '</table></div></td></tr>';
        }
      });
      body.innerHTML = html;
    }

    function toggleSubOrders(subId, linkEl) {
      var row = document.getElementById(subId);
      if (!row) return;
      var countMatch = linkEl.innerText.match(/\d+/);
      var count = countMatch ? countMatch[0] : '';
      if (row.style.display === 'none') {
        row.style.display = 'table-row';
        linkEl.innerText = 'সংকুচিত করুন ▲';
        linkEl.style.background = '#ffebee';
        linkEl.style.color = '#c62828';
      } else {
        row.style.display = 'none';
        linkEl.innerText = 'বিস্তারিত (' + count + ') ▼';
        linkEl.style.background = '#0288d1';
        linkEl.style.color = 'white';
      }
    }

    var eRatKey = null;
    function editRation(k) {
      var d = farmStore.feedRations[k]; if (!d) return; eRatKey = k;
      getEl('rationDate').value = d.date || '';
      getEl('ratCowTag').value = d.cowTag || '';
      getEl('ratPellet').value = d.pellet || '';
      getEl('ratAvgCostPerKg').value = d.avgCostPerKg || '';
      if (getEl('ratGreenFodder')) getEl('ratGreenFodder').value = d.greenFodder || 0;
      if (getEl('ratDryFodder')) getEl('ratDryFodder').value = d.dryFodder || 0;
      getEl('ratSuppCost').value = d.suppCost || '';
      getEl('ratTotalCost').value = d.totalCost || '';

      getEl('ratSubmitBtn').innerText = 'Update Ration';
      getEl('ratCancelBtn').style.display = 'inline-flex';
      switchTab('feed', document.querySelectorAll('nav button')[9]);
    }

    function cancelRationEdit() {
      eRatKey = null;
      ['ratCowTag','ratPellet','ratAvgCostPerKg','ratGreenFodder','ratDryFodder','ratSuppCost','ratTotalCost'].forEach(function(i){ if(getEl(i)) getEl(i).value=''; });
      if (getEl('ratPellet')) getEl('ratPellet').value = '2.0';
      if (getEl('ratAvgCostPerKg')) getEl('ratAvgCostPerKg').value = '32';
      if (getEl('ratGreenFodder')) getEl('ratGreenFodder').value = '0';
      if (getEl('ratDryFodder')) getEl('ratDryFodder').value = '0';
      if (getEl('ratSuppCost')) getEl('ratSuppCost').value = '0';
      autoCalcRation();
      getEl('ratSubmitBtn').innerText = 'Save & Deduct Stock';
      getEl('ratCancelBtn').style.display = 'none';
    }

    function deductFeedStock(pellet) {
      if (pellet > 0 && farmStore.stock) {
        for (var sk in farmStore.stock) {
          var st = farmStore.stock[sk];
          if (st && st.name && (st.name.toLowerCase().includes('cattle feed') || st.name.toLowerCase().includes('pellet') || st.name.toLowerCase().includes('ফিড'))) {
            var newQty = Math.max(0, (Number(st.qty) || 0) - pellet);
            db.ref('stock/' + sk).update({ qty: parseFloat(newQty.toFixed(2)) });
            break;
          }
        }
      }
    }

    function saveRation() {
      var tag = (getEl('ratCowTag').value || '').trim();
      var dt = getEl('rationDate').value;
      if (!tag || !dt) return showAppToast('তারিখ ও গরুর Tag ID দিন!');

      var pellet = parseFloat(getEl('ratPellet').value) || 0;
      var avgCost = parseFloat(getEl('ratAvgCostPerKg').value) || 0;
      var greenFodder = parseFloat(getEl('ratGreenFodder') ? getEl('ratGreenFodder').value : 0) || 0;
      var dryFodder = parseFloat(getEl('ratDryFodder') ? getEl('ratDryFodder').value : 0) || 0;
      var suppCost = parseFloat(getEl('ratSuppCost').value) || 0;
      var totalCost = (pellet * avgCost) + suppCost;
      var autoExp = getEl('ratAutoExpense') ? getEl('ratAutoExpense').checked : true;

      var data = {
        date: dt,
        cowTag: tag,
        pellet: pellet,
        avgCostPerKg: avgCost,
        greenFodder: greenFodder,
        dryFodder: dryFodder,
        suppCost: suppCost,
        totalCost: totalCost
      };

      if (db) {
        var ratId = eRatKey;
        if (eRatKey) {
          db.ref('feedRations/' + eRatKey).update(data);
        } else {
          ratId = db.ref('feedRations').push(data).key;
          deductFeedStock(pellet);
        }
        if (autoExp) {
          syncAutoExpense('ration_' + ratId, {
            date: dt,
            category: 'Feed & Fodder',
            title: 'Cattle Feed (' + tag + ') - ' + pellet + ' kg',
            amount: totalCost
          });
        }
      }
      showAppToast('রেশন সফলভাবে সেভ হয়েছে!');
      cancelRationEdit();
    }

    window.openBulkFeedModal = function() {
      var listEl = getEl('bulkCowChecklist');
      if (!listEl) return;
      var cows = [];
      for (var k in farmStore.cattle) {
        if (farmStore.cattle[k] && farmStore.cattle[k].tag) cows.push(farmStore.cattle[k]);
      }
      cows.sort(function(a, b) {
        return (a.tag || '').localeCompare(b.tag || '', undefined, { numeric: true, sensitivity: 'base' });
      });
      if (cows.length === 0) {
        listEl.innerHTML = '<p style="color:#777; text-align:center;">কোনো গরু রেজিস্টার করা নেই।</p>';
      } else {
        var h = '';
        cows.forEach(function(c) {
          var st = (c.status || '').toLowerCase();
          var checked = st === 'milking' ? 'checked' : '';
          h += '<label style="display:flex; align-items:center; gap:8px; padding:6px 4px; border-bottom:1px solid #e8f5e9; cursor:pointer; font-size:13px;">' +
            '<input type="checkbox" class="bulk-cow-cb" data-status="' + st + '" value="' + c.tag + '" ' + checked + ' style="width:auto;">' +
            '<strong>' + c.tag + '</strong> <span style="color:#666; font-size:11.5px;">(' + (c.breed || '-') + ' • ' + (c.status || '-') + ')</span>' +
          '</label>';
        });
        listEl.innerHTML = h;
      }
      getEl('bulkFeedModal').style.display = 'flex';
    };

    window.closeBulkFeedModal = function() {
      if (getEl('bulkFeedModal')) getEl('bulkFeedModal').style.display = 'none';
    };

    window.selectBulkCows = function(mode) {
      var cbs = document.querySelectorAll('.bulk-cow-cb');
      cbs.forEach(function(cb) {
        if (mode === 'all') cb.checked = true;
        else if (mode === 'none') cb.checked = false;
        else if (mode === 'milking') cb.checked = (cb.getAttribute('data-status') === 'milking');
      });
    };

    window.saveBulkRation = function() {
      var dt = getEl('rationDate').value;
      if (!dt) return showAppToast('তারিখ দিন!');
      var selectedTags = [];
      document.querySelectorAll('.bulk-cow-cb:checked').forEach(function(cb) {
        selectedTags.push(cb.value);
      });
      if (selectedTags.length === 0) return showAppToast('অন্তত একটি গরু সিলেক্ট করুন!');

      var pellet = parseFloat(getEl('ratPellet').value) || 0;
      var avgCost = parseFloat(getEl('ratAvgCostPerKg').value) || 0;
      var greenFodder = parseFloat(getEl('ratGreenFodder') ? getEl('ratGreenFodder').value : 0) || 0;
      var dryFodder = parseFloat(getEl('ratDryFodder') ? getEl('ratDryFodder').value : 0) || 0;
      var suppCost = parseFloat(getEl('ratSuppCost').value) || 0;
      var totalCost = (pellet * avgCost) + suppCost;
      var autoExp = getEl('ratAutoExpense') ? getEl('ratAutoExpense').checked : true;

      if (db) {
        selectedTags.forEach(function(tag) {
          db.ref('feedRations').push({
            date: dt,
            cowTag: tag,
            pellet: pellet,
            avgCostPerKg: avgCost,
            greenFodder: greenFodder,
            dryFodder: dryFodder,
            suppCost: suppCost,
            totalCost: totalCost
          });
        });
        deductFeedStock(pellet * selectedTags.length);
        if (autoExp && totalCost > 0) {
          db.ref('expenses').push({
            date: dt,
            category: 'Feed & Fodder',
            title: 'Bulk Cattle Feed (' + selectedTags.length + 'টি গরু) - ' + (pellet * selectedTags.length).toFixed(1) + ' kg',
            amount: parseFloat((totalCost * selectedTags.length).toFixed(2))
          });
        }
      }
      closeBulkFeedModal();
      showAppToast(selectedTags.length + ' টি গরুতে রেশন সফলভাবে সেভ হয়েছে!');
    };

    window._ledgerState = {
      custName: '',
      cPhone: '',
      cArea: '',
      cAddr: '',
      opDue: 0,
      allEventsAsc: [],
      allTimeBill: 0,
      allTimePaid: 0,
      allTimeDue: 0,
      year: 'all',
      month: 'all',
      specificDate: ''
    };

    var _ledgerMonthNamesBn = {
      '01': 'জানুয়ারি', '02': 'ফেব্রুয়ারি', '03': 'মার্চ', '04': 'এপ্রিল',
      '05': 'মে', '06': 'জুন', '07': 'জুলাই', '08': 'আগস্ট',
      '09': 'সেপ্টেম্বর', '10': 'অক্টোবর', '11': 'নভেম্বর', '12': 'ডিসেম্বর'
    };
    var _ledgerMonthShort = [
      { m: 'all', label: 'সব মাস' },
      { m: '01', label: 'Jan' }, { m: '02', label: 'Feb' }, { m: '03', label: 'Mar' },
      { m: '04', label: 'Apr' }, { m: '05', label: 'May' }, { m: '06', label: 'Jun' },
      { m: '07', label: 'Jul' }, { m: '08', label: 'Aug' }, { m: '09', label: 'Sep' },
      { m: '10', label: 'Oct' }, { m: '11', label: 'Nov' }, { m: '12', label: 'Dec' }
    ];

    function _renderLedgerEventRow(ev, custName) {
      if (ev.isOpening) {
        return '<tr style="background:#fff9c4;"><td>' + ev.date + '</td><td><strong>' + ev.desc + '</strong></td><td>₹ ' + ev.bill + '</td><td>₹ 0</td><td style="color:#e65100; font-weight:bold;">₹ ' + ev.cumDue + '</td><td><button class="action-btn btn-info" onclick="showLedgerEntryInvoice(\'' + encodeURIComponent(custName) + '\', \'' + encodeURIComponent(ev.date) + '\', \'' + encodeURIComponent(ev.desc) + '\', ' + ev.bill + ', 0, ' + ev.cumDue + ', \'\')">📄 Invoice</button></td></tr>';
      } else if (ev.isSale) {
        return '<tr><td>' + ev.date + '</td><td><strong>' + ev.desc + '</strong></td><td>₹ ' + ev.bill + '</td><td style="color:green; font-weight:600;">₹ ' + ev.paid + '</td><td style="color:#e65100; font-weight:bold;">₹ ' + ev.cumDue + '</td><td><button class="action-btn btn-info" onclick="showInvoice(\'' + ev.saleKey + '\', ' + ev.cumDue + ')">📄 Invoice</button></td></tr>';
      }
      return '<tr style="background:#f9fdfa;"><td>' + ev.date + '</td><td><strong style="color:#1b5e20;">' + ev.desc + '</strong></td><td>₹ 0</td><td style="color:green; font-weight:700;">₹ ' + ev.paid + '</td><td style="color:#e65100; font-weight:bold;">₹ ' + ev.cumDue + '</td><td><button class="action-btn btn-info" onclick="showLedgerEntryInvoice(\'' + encodeURIComponent(custName) + '\', \'' + encodeURIComponent(ev.date) + '\', \'' + encodeURIComponent(ev.desc) + '\', 0, ' + ev.paid + ', ' + ev.cumDue + ', \'' + (ev.saleKey || '') + '\')">📄 Invoice</button></td></tr>';
    }

    function _getFilteredLedgerContext() {
      var st = window._ledgerState;
      var asc = st.allEventsAsc || [];
      var yr = st.year || 'all';
      var mn = st.month || 'all';
      var spDate = (st.specificDate || '').trim();

      var filteredAsc = [];
      var prevDue = 0;
      var periodLabel = 'সব লেনদেন (All Time)';
      var isFiltered = false;

      if (spDate) {
        isFiltered = true;
        periodLabel = 'তারিখ: ' + formatDateBR(spDate);
        asc.forEach(function(ev) {
          if (ev.isoDate && ev.isoDate < spDate) {
            prevDue = ev.cumDue;
          } else if (ev.isOpening) {
            prevDue = ev.cumDue;
          } else if (ev.isoDate === spDate) {
            filteredAsc.push(ev);
          }
        });
      } else if (yr !== 'all' && mn !== 'all') {
        isFiltered = true;
        var targetYM = yr + '-' + mn;
        periodLabel = (_ledgerMonthNamesBn[mn] || mn) + ' ' + yr;
        asc.forEach(function(ev) {
          if (ev.isOpening) {
            prevDue = ev.cumDue;
          } else if (ev.monthKey && ev.monthKey < targetYM) {
            prevDue = ev.cumDue;
          } else if (ev.monthKey === targetYM) {
            filteredAsc.push(ev);
          }
        });
      } else if (yr !== 'all') {
        isFiltered = true;
        periodLabel = 'বছর: ' + yr + ' (সব মাস)';
        asc.forEach(function(ev) {
          if (ev.isOpening) {
            prevDue = ev.cumDue;
          } else if (ev.isoDate && ev.isoDate.substring(0, 4) < yr) {
            prevDue = ev.cumDue;
          } else if (ev.isoDate && ev.isoDate.substring(0, 4) === yr) {
            filteredAsc.push(ev);
          }
        });
      } else if (mn !== 'all') {
        isFiltered = true;
        var curYr = String(new Date().getFullYear());
        var targetYM2 = curYr + '-' + mn;
        periodLabel = (_ledgerMonthNamesBn[mn] || mn) + ' ' + curYr;
        asc.forEach(function(ev) {
          if (ev.isOpening) {
            prevDue = ev.cumDue;
          } else if (ev.monthKey && ev.monthKey < targetYM2) {
            prevDue = ev.cumDue;
          } else if (ev.monthKey === targetYM2) {
            filteredAsc.push(ev);
          }
        });
      } else {
        filteredAsc = asc.slice();
        prevDue = 0;
      }

      var periodBill = 0, periodPaid = 0;
      filteredAsc.forEach(function(ev) {
        periodBill += Number(ev.bill) || 0;
        periodPaid += Number(ev.paid) || 0;
      });
      var closingDue = filteredAsc.length > 0
        ? filteredAsc[filteredAsc.length - 1].cumDue
        : (isFiltered ? prevDue : st.allTimeDue);

      return {
        isFiltered: isFiltered,
        periodLabel: periodLabel,
        prevDue: prevDue,
        periodBill: periodBill,
        periodPaid: periodPaid,
        closingDue: closingDue,
        eventsAsc: filteredAsc,
        eventsDesc: filteredAsc.slice().reverse()
      };
    }

    function _renderLedgerMonthBar() {
      var bar = getEl('ledgerMonthBar');
      if (!bar) return;
      var st = window._ledgerState;
      var html = '';
      _ledgerMonthShort.forEach(function(item) {
        var active = (!st.specificDate && st.month === item.m);
        var bg = active ? '#1b5e20' : '#e0e0e0';
        var col = active ? '#ffffff' : '#333333';
        html += '<button type="button" onclick="selectLedgerMonth(\'' + item.m + '\')" style="border:none; border-radius:16px; padding:4px 10px; font-size:11.5px; font-weight:600; cursor:pointer; background:' + bg + '; color:' + col + '; white-space:nowrap;">' + item.label + '</button>';
      });
      bar.innerHTML = html;
    }

    window.toggleLedgerMonthGroup = function(grpId, btnEl) {
      var rows = document.querySelectorAll('tr[data-ledger-grp="' + grpId + '"]');
      if (!rows || rows.length === 0) return;
      var isHidden = rows[0].style.display === 'none';
      rows.forEach(function(r) { r.style.display = isHidden ? 'table-row' : 'none'; });
      if (btnEl) {
        var cnt = btnEl.getAttribute('data-count') || rows.length;
        if (isHidden) {
          btnEl.innerText = 'সংকুচিত করুন ▲';
          btnEl.style.background = '#ffebee';
          btnEl.style.color = '#c62828';
        } else {
          btnEl.innerText = 'বিস্তারিত (' + cnt + ') ▼';
          btnEl.style.background = '#0288d1';
          btnEl.style.color = 'white';
        }
      }
    };

    window.onLedgerYearChange = function() {
      var yEl = getEl('ledgerYearFilter');
      window._ledgerState.year = yEl ? yEl.value : 'all';
      window._ledgerState.specificDate = '';
      if (getEl('ledgerDateFilter')) getEl('ledgerDateFilter').value = '';
      renderLedgerView();
    };

    window.selectLedgerMonth = function(m) {
      window._ledgerState.month = m;
      window._ledgerState.specificDate = '';
      if (getEl('ledgerDateFilter')) getEl('ledgerDateFilter').value = '';
      if (m !== 'all' && window._ledgerState.year === 'all') {
        var yrSel = getEl('ledgerYearFilter');
        var defYr = String(new Date().getFullYear());
        if (yrSel && yrSel.querySelector('option[value="' + defYr + '"]')) {
          yrSel.value = defYr;
          window._ledgerState.year = defYr;
        }
      }
      renderLedgerView();
    };

    window.onLedgerDateChange = function() {
      var dEl = getEl('ledgerDateFilter');
      var v = dEl ? dEl.value : '';
      window._ledgerState.specificDate = v;
      if (v) {
        window._ledgerState.year = v.substring(0, 4);
        window._ledgerState.month = v.substring(5, 7);
        if (getEl('ledgerYearFilter') && getEl('ledgerYearFilter').querySelector('option[value="' + window._ledgerState.year + '"]')) {
          getEl('ledgerYearFilter').value = window._ledgerState.year;
        }
      }
      renderLedgerView();
    };

    window.resetLedgerFilters = function() {
      window._ledgerState.year = 'all';
      window._ledgerState.month = 'all';
      window._ledgerState.specificDate = '';
      if (getEl('ledgerYearFilter')) getEl('ledgerYearFilter').value = 'all';
      if (getEl('ledgerDateFilter')) getEl('ledgerDateFilter').value = '';
      renderLedgerView();
    };

    window.renderLedgerView = function() {
      var st = window._ledgerState;
      var ctx = _getFilteredLedgerContext();
      _renderLedgerMonthBar();

      var badge = getEl('ledgerPeriodBadge');
      if (badge) {
        var rightInfo = ctx.isFiltered
          ? '<span style="color:#e65100;">আগের বকেয়া: ₹ ' + Math.round(ctx.prevDue).toLocaleString() + '</span>'
          : '<span style="color:#2e7d32;">মোট এন্ট্রি: ' + ctx.eventsDesc.length + 'টি</span>';
        badge.innerHTML = '<span>📅 সময়কাল: <strong>' + ctx.periodLabel + '</strong></span>' + rightInfo;
      }

      if (ctx.isFiltered) {
        if (getEl('ledgerBillLabel')) getEl('ledgerBillLabel').innerText = 'নির্বাচিত কেনাকাটা';
        if (getEl('ledgerPaidLabel')) getEl('ledgerPaidLabel').innerText = 'নির্বাচিত পরিশোধ';
        if (getEl('ledgerDueLabel')) getEl('ledgerDueLabel').innerText = 'এই সময় শেষে বাকি';
        getEl('ledgerTotalBill').innerText = '₹ ' + Math.round(ctx.periodBill).toLocaleString();
        getEl('ledgerTotalPaid').innerText = '₹ ' + Math.round(ctx.periodPaid).toLocaleString();
        getEl('ledgerTotalDue').innerText = '₹ ' + Math.round(ctx.closingDue).toLocaleString();
        if (getEl('ledgerPrevDueSub')) { getEl('ledgerPrevDueSub').style.display = 'block'; getEl('ledgerPrevDueSub').innerText = 'আগের বকেয়া: ₹ ' + Math.round(ctx.prevDue).toLocaleString(); }
        if (getEl('ledgerPaidSub')) { getEl('ledgerPaidSub').style.display = 'block'; getEl('ledgerPaidSub').innerText = 'সর্বমোট জমা: ₹ ' + Math.round(st.allTimePaid).toLocaleString(); }
        if (getEl('ledgerDueSub')) { getEl('ledgerDueSub').style.display = 'block'; getEl('ledgerDueSub').innerText = 'বর্তমান মোট বাকি: ₹ ' + Math.round(st.allTimeDue).toLocaleString(); }
      } else {
        if (getEl('ledgerBillLabel')) getEl('ledgerBillLabel').innerText = 'সর্বমোট কেনাকাটা';
        if (getEl('ledgerPaidLabel')) getEl('ledgerPaidLabel').innerText = 'মোট পরিশোধ';
        if (getEl('ledgerDueLabel')) getEl('ledgerDueLabel').innerText = 'বর্তমান মোট বকেয়া';
        getEl('ledgerTotalBill').innerText = '₹ ' + Math.round(st.allTimeBill).toLocaleString();
        getEl('ledgerTotalPaid').innerText = '₹ ' + Math.round(st.allTimePaid).toLocaleString();
        getEl('ledgerTotalDue').innerText = '₹ ' + Math.round(st.allTimeDue).toLocaleString();
        if (getEl('ledgerPrevDueSub')) getEl('ledgerPrevDueSub').style.display = 'none';
        if (getEl('ledgerPaidSub')) getEl('ledgerPaidSub').style.display = 'none';
        if (getEl('ledgerDueSub')) getEl('ledgerDueSub').style.display = 'none';
      }

      var tbody = getEl('ledgerTableBody');
      if (!tbody) return;

      if (ctx.eventsDesc.length === 0) {
        var emptyMsg = ctx.isFiltered
          ? 'নির্বাচিত সময়কালে (' + ctx.periodLabel + ') কোনো লেনদেন নেই।' + (ctx.prevDue > 0 ? ' (আগের বকেয়া: ₹ ' + Math.round(ctx.prevDue).toLocaleString() + ')' : '')
          : 'কোনো রেকর্ড নেই।';
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#888; padding:16px;">' + emptyMsg + '</td></tr>';
        return;
      }

      var useMonthGrouping = (!st.specificDate && st.month === 'all');
      var html = '';

      if (!useMonthGrouping) {
        // Direct date-wise rows for a specific month or specific date
        ctx.eventsDesc.forEach(function(ev) {
          html += _renderLedgerEventRow(ev, st.custName);
        });
        if (ctx.isFiltered && ctx.prevDue > 0) {
          html += '<tr style="background:#fff9c4;"><td>পূর্ববর্তী</td><td><strong>আগের বকেয়া (Brought Forward)</strong></td><td>-</td><td>-</td><td style="color:#e65100; font-weight:bold;">₹ ' + Math.round(ctx.prevDue).toLocaleString() + '</td><td>-</td></tr>';
        }
      } else {
        // Grouped by Month (YYYY-MM) newest-first, latest month expanded by default
        var monthOrder = [];
        var monthGroups = {};
        var openingRows = [];

        ctx.eventsDesc.forEach(function(ev) {
          if (ev.isOpening || !ev.monthKey) {
            openingRows.push(ev);
            return;
          }
          if (!monthGroups[ev.monthKey]) {
            monthGroups[ev.monthKey] = { key: ev.monthKey, rows: [], bill: 0, paid: 0, closingDue: ev.cumDue };
            monthOrder.push(ev.monthKey);
          }
          monthGroups[ev.monthKey].rows.push(ev);
          monthGroups[ev.monthKey].bill += Number(ev.bill) || 0;
          monthGroups[ev.monthKey].paid += Number(ev.paid) || 0;
        });

        monthOrder.forEach(function(mk, idx) {
          var g = monthGroups[mk];
          var parts = mk.split('-');
          var mLabel = (_ledgerMonthNamesBn[parts[1]] || parts[1]) + ' ' + parts[0];
          var grpId = 'lg-' + mk.replace(/[^0-9a-zA-Z]/g, '');
          var expanded = (idx === 0);
          var btnText = expanded ? 'সংকুচিত করুন ▲' : 'বিস্তারিত (' + g.rows.length + ') ▼';
          var btnBg = expanded ? '#ffebee' : '#0288d1';
          var btnCol = expanded ? '#c62828' : 'white';

          html += '<tr style="background:#e8f5e9; cursor:pointer; border-top:2px solid #a5d6a7;" onclick="toggleLedgerMonthGroup(\'' + grpId + '\', document.getElementById(\'btn-' + grpId + '\'))">' +
            '<td colspan="2"><strong style="color:#1b5e20;">📅 ' + mLabel + '</strong> <span class="badge" style="background:#fff; color:#1b5e20; border:1px solid #a5d6a7; margin-left:4px;">' + g.rows.length + 'টি</span></td>' +
            '<td><strong style="color:#1b5e20;">₹ ' + Math.round(g.bill).toLocaleString() + '</strong></td>' +
            '<td><strong style="color:#0288d1;">₹ ' + Math.round(g.paid).toLocaleString() + '</strong></td>' +
            '<td><strong style="color:#c62828;">₹ ' + Math.round(g.closingDue).toLocaleString() + '</strong></td>' +
            '<td style="white-space:nowrap;"><button type="button" class="action-btn" id="btn-' + grpId + '" data-count="' + g.rows.length + '" style="background:' + btnBg + '; color:' + btnCol + '; padding:4px 8px; font-size:11px; margin:0;" onclick="event.stopPropagation(); toggleLedgerMonthGroup(\'' + grpId + '\', this)">' + btnText + '</button></td>' +
            '</tr>';

          g.rows.forEach(function(ev) {
            var rowHtml = _renderLedgerEventRow(ev, st.custName);
            var injectAttr = ' data-ledger-grp="' + grpId + '"' + (expanded ? '' : ' style="display:none;"');
            if (rowHtml.indexOf('<tr style="') === 0) {
              rowHtml = '<tr data-ledger-grp="' + grpId + '" style="' + (expanded ? '' : 'display:none; ') + rowHtml.slice(11);
            } else {
              rowHtml = '<tr' + injectAttr + rowHtml.slice(3);
            }
            html += rowHtml;
          });
        });

        openingRows.forEach(function(ev) {
          html += _renderLedgerEventRow(ev, st.custName);
        });
      }

      tbody.innerHTML = html;
    };

    window.exportCustomerLedger = function(format) {
      var st = window._ledgerState;
      if (!st || !st.custName) return showAppToast('গ্রাহক তথ্য পাওয়া যায়নি!');
      var ctx = _getFilteredLedgerContext();
      if (ctx.eventsAsc.length === 0 && ctx.prevDue === 0) {
        return showAppToast('এই সময়কালে এক্সপোর্ট করার মতো কোনো লেনদেন নেই!');
      }

      var safeCust = st.custName.replace(/[\\/:*?"<>|\s]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'Customer';
      var slug = st.specificDate ? st.specificDate : ((st.year !== 'all' ? st.year : 'All') + (st.month !== 'all' ? ('_' + st.month) : ''));
      var fileName = 'Customer_Ledger_' + safeCust + '_' + slug;

      var rows = [];
      rows.push(['Date', 'Description', 'Bill (Rs)', 'Paid (Rs)', 'Balance After (Rs)']);
      if (ctx.isFiltered && ctx.prevDue > 0) {
        rows.push(['Previous', 'Opening / Brought Forward Due', 0, 0, Math.round(ctx.prevDue)]);
      }
      ctx.eventsAsc.forEach(function(ev) {
        rows.push([
          ev.date,
          String(ev.desc || '').replace(/[\r\n]+/g, ' ').replace(/,/g, ' '),
          Number(ev.bill) || 0,
          Number(ev.paid) || 0,
          Math.round(Number(ev.cumDue) || 0)
        ]);
      });

      var blob, ext;
      if (format === 'csv') {
        var csv = '\uFEFF"Nanda Dairy And Agro - Customer Ledger Statement"\r\n';
        csv += '"Customer","' + st.custName.replace(/"/g, '""') + '","Phone","' + (st.cPhone || '-') + '"\r\n';
        csv += '"Period","' + ctx.periodLabel.replace(/"/g, '""') + '","Previous Due","' + Math.round(ctx.prevDue) + '"\r\n';
        csv += '"Period Bill","' + Math.round(ctx.periodBill) + '","Period Paid","' + Math.round(ctx.periodPaid) + '","Closing Due","' + Math.round(ctx.closingDue) + '"\r\n\r\n';
        rows.forEach(function(r) {
          csv += r.map(function(c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',') + '\r\n';
        });
        blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        ext = '.csv';
      } else if (format === 'txt') {
        var txt = 'Nanda Dairy And Agro - গ্রাহক খাতা ও লেনদেন বিবরণী\r\n';
        txt += '==================================================\r\n';
        txt += 'গ্রাহক: ' + st.custName + (st.cPhone ? ' | ফোন: ' + st.cPhone : '') + '\r\n';
        txt += 'সময়কাল: ' + ctx.periodLabel + '\r\n';
        txt += 'আগের বকেয়া: Rs ' + Math.round(ctx.prevDue) + ' | বিল: Rs ' + Math.round(ctx.periodBill) + ' | জমা: Rs ' + Math.round(ctx.periodPaid) + ' | বাকি: Rs ' + Math.round(ctx.closingDue) + '\r\n';
        txt += '==================================================\r\n';
        rows.forEach(function(r) { txt += r.join(' \t ') + '\r\n'; });
        blob = new Blob(['\uFEFF' + txt], { type: 'text/plain;charset=utf-8;' });
        ext = '.txt';
      } else {
        var docHtml = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Customer Ledger</title></head><body style='font-family:sans-serif;'>" +
          "<h2 style='color:#1b5e20; margin-bottom:4px;'>Nanda Dairy And Agro — গ্রাহক খাতা ও লেনদেন বিবরণী</h2>" +
          "<p style='margin:2px 0;'><strong>গ্রাহক:</strong> " + st.custName + (st.cPhone ? " | <strong>ফোন:</strong> " + st.cPhone : "") + (st.cArea ? " | <strong>এলাকা:</strong> " + st.cArea : "") + "</p>" +
          "<p style='margin:2px 0 10px 0;'><strong>সময়কাল:</strong> " + ctx.periodLabel + " | <strong>আগের বকেয়া:</strong> ₹ " + Math.round(ctx.prevDue) + " | <strong>মোট বিল:</strong> ₹ " + Math.round(ctx.periodBill) + " | <strong>মোট জমা:</strong> ₹ " + Math.round(ctx.periodPaid) + " | <strong>সময় শেষে বাকি:</strong> ₹ " + Math.round(ctx.closingDue) + "</p>" +
          "<table border='1' style='border-collapse:collapse; width:100%; font-size:12px;'>";
        rows.forEach(function(r, idx) {
          docHtml += '<tr>';
          r.forEach(function(c) {
            if (idx === 0) docHtml += "<th style='background:#1b5e20; color:white; padding:6px;'>" + c + "</th>";
            else docHtml += "<td style='padding:5px;'>" + c + "</td>";
          });
          docHtml += '</tr>';
        });
        docHtml += '</table></body></html>';
        blob = new Blob(['\uFEFF' + docHtml], { type: 'application/msword;charset=utf-8;' });
        ext = '.doc';
      }

      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = fileName + ext;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function() { URL.revokeObjectURL(url); }, 4000);
    };

    window.showCustomerLedger = function(encName) {
      var custName = decodeURIComponent(encName).trim();
      var sameCustomer = (window._ledgerState && window._ledgerState.custName === custName && getEl('ledgerModal') && getEl('ledgerModal').style.display === 'flex');
      window.activeLedgerCustomerName = custName;
      document.body.setAttribute('data-print', 'ledger');

      var custLower = custName.toLowerCase();
      var cPhone = '', cArea = '', cAddr = '', opDue = 0;

      for (var ck in farmStore.customers) {
        var cust = farmStore.customers[ck];
        if (cust && cust.name && cust.name.trim().toLowerCase() === custLower) {
          cPhone = cust.phone || ''; cArea = cust.area || ''; cAddr = cust.addr || ''; opDue = Number(cust.openingDue) || 0;
          break;
        }
      }

      var ledgerWaBtn = getEl('ledgerWaBtn');
      if (ledgerWaBtn) {
        ledgerWaBtn.style.display = isCustomerWhatsappAllowed(custName) ? 'inline-flex' : 'none';
      }

      var events = [];
      var totalBillAmount = opDue, totalPaidAmount = 0;
      var yearSet = {};
      yearSet[String(new Date().getFullYear())] = true;

      if (opDue > 0) {
        events.push({ date: 'শুরু', isoDate: '', monthKey: '', desc: 'প্রাথমিক বকেয়া', bill: opDue, paid: 0, netDiff: opDue, isOpening: true, timestamp: 0 });
      }

      for (var k in farmStore.sales) {
        var s = farmStore.sales[k];
        if (!s) continue;
        if ((s.name || '').trim().toLowerCase() === custLower) {
          if (s.phone && !cPhone) cPhone = s.phone;
          if (s.area && !cArea) cArea = s.area;
          if (s.addr && !cAddr) cAddr = s.addr;

          var bTot = Number(s.total) || 0;
          var bCurPaid = Number(s.paid) || 0;
          var pList = getPaymentsArray(s.payments);
          var subsequentSum = 0;
          pList.forEach(function(p) { subsequentSum += (Number(p.amount) || 0); });
          var initialPaid = Math.max(0, bCurPaid - subsequentSum);

          var sIso = (s.date || '').trim();
          var sYM = sIso.length >= 7 ? sIso.substring(0, 7) : '';
          if (sIso.length >= 4) yearSet[sIso.substring(0, 4)] = true;

          if (bTot > 0 || initialPaid > 0) {
            totalBillAmount += bTot;
            totalPaidAmount += initialPaid;
            events.push({
              date: formatDateBR(s.date),
              isoDate: sIso,
              monthKey: sYM,
              desc: formatSaleItemBn(s.item, s.qty) + (s.qty && !String(formatSaleItemBn(s.item, s.qty)).includes('লিটার') ? ' (' + s.qty + ')' : ''),
              bill: bTot,
              paid: initialPaid,
              netDiff: bTot - initialPaid,
              isSale: true,
              saleKey: k,
              timestamp: parseDateToTime(s.date)
            });
          }

          pList.forEach(function(p, pIdx) {
            var pAmt = Number(p.amount) || 0;
            totalPaidAmount += pAmt;
            var pIso = ((p.date || s.date) || '').trim();
            var pYM = pIso.length >= 7 ? pIso.substring(0, 7) : '';
            if (pIso.length >= 4) yearSet[pIso.substring(0, 4)] = true;
            events.push({
              date: formatDateBR(p.date || s.date),
              isoDate: pIso,
              monthKey: pYM,
              desc: '💳 বকেয়া জমা (' + (p.note || 'ক্যাশ') + ')',
              bill: 0,
              paid: pAmt,
              netDiff: -pAmt,
              isPayment: true,
              payObj: p,
              saleKey: k,
              timestamp: parseDateToTime(p.date || s.date) + (pIdx + 1)
            });
          });
        }
      }

      events.sort(function(a, b) { return a.timestamp - b.timestamp; });
      var runningBalance = 0;
      events.forEach(function(ev) { runningBalance += ev.netDiff; ev.cumDue = Math.max(0, runningBalance); });

      window._ledgerState.custName = custName;
      window._ledgerState.cPhone = cPhone;
      window._ledgerState.cArea = cArea;
      window._ledgerState.cAddr = cAddr;
      window._ledgerState.opDue = opDue;
      window._ledgerState.allEventsAsc = events;
      window._ledgerState.allTimeBill = totalBillAmount;
      window._ledgerState.allTimePaid = totalPaidAmount;
      window._ledgerState.allTimeDue = Math.max(0, totalBillAmount - totalPaidAmount);

      if (!sameCustomer) {
        window._ledgerState.year = 'all';
        window._ledgerState.month = 'all';
        window._ledgerState.specificDate = '';
      }

      var yrSel = getEl('ledgerYearFilter');
      if (yrSel) {
        var years = Object.keys(yearSet).sort(function(a, b) { return b.localeCompare(a); });
        var optHtml = '<option value="all">সব বছর</option>';
        years.forEach(function(y) { optHtml += '<option value="' + y + '">' + y + '</option>'; });
        yrSel.innerHTML = optHtml;
        yrSel.value = window._ledgerState.year;
      }
      if (getEl('ledgerDateFilter')) getEl('ledgerDateFilter').value = window._ledgerState.specificDate || '';

      getEl('ledgerCustSub').innerHTML = 'গ্রাহক: <strong>' + custName + '</strong> ' + (cPhone ? '| 📞 ' + cPhone : '') + (!isCustomerWhatsappAllowed(custName) ? ' <span class="badge" style="background:#eceff1; color:#607d8b;">🔕 WhatsApp বন্ধ</span>' : '');

      if (getEl('ledgerPayDate')) getEl('ledgerPayDate').value = new Date().toISOString().split('T')[0];
      if (getEl('ledgerPayAmount')) getEl('ledgerPayAmount').value = '';
      if (getEl('ledgerPayNote')) getEl('ledgerPayNote').value = '';

      renderLedgerView();
      getEl('ledgerModal').style.display = 'flex';
    };

    window.closeLedger = function() {
      getEl('ledgerModal').style.display = 'none';
      window.activeLedgerCustomerName = '';
      document.body.removeAttribute('data-print');
    };

    window.saveCustomerPayment = function() {
      var amt = parseFloat(getEl('ledgerPayAmount').value) || 0;
      if (amt <= 0) return showAppToast('জমার পরিমাণ দিন!');
      var pDate = getEl('ledgerPayDate').value || new Date().toISOString().split('T')[0];
      var pNote = (getEl('ledgerPayNote').value || 'নগদ জমা').trim();
      var custName = window.activeLedgerCustomerName;
      if (!custName) return showAppToast('গ্রাহক নির্বাচন ত্রুটি!');

      var unpaidSales = [];
      for (var k in farmStore.sales) {
        var s = farmStore.sales[k];
        if (s && (s.name || '').trim().toLowerCase() === custName.toLowerCase()) {
          var sTot = Number(s.total) || 0;
          var sPd = Number(s.paid) || 0;
          var actualDue = sTot - sPd; 
          if (actualDue > 0) {
            unpaidSales.push({ key: k, data: s, actualDue: actualDue });
          }
        }
      }
      unpaidSales.sort(function(a, b) { 
        return parseDateToTime(a.data.date) - parseDateToTime(b.data.date); 
      });

      var paymentId = 'PAY-' + Date.now();
      var rem = amt;

      unpaidSales.forEach(function(item) {
        if (rem <= 0) return;
        var curDue = item.actualDue;
        var curPaid = Number(item.data.paid) || 0;
        var payAmount = Math.min(rem, curDue);
        rem -= payAmount;
        
        var pList = getPaymentsArray(item.data.payments);
        pList.push({ id: paymentId, date: pDate, amount: payAmount, note: pNote });
        
        var newPaid = curPaid + payAmount;
        var newDue = Math.max(0, (Number(item.data.total) || 0) - newPaid);
        
        if (db) {
          db.ref('sales/' + item.key).update({ paid: newPaid, due: newDue, payments: pList });
        }
      });

      if (rem > 0) {
        var advRecord = { 
          date: pDate, 
          name: custName, 
          phone: '', area: '', addr: '', 
          item: 'অগ্রিম/অতিরিক্ত জমা (' + pNote + ')', 
          qty: 1, rate: 0, total: 0, 
          paid: rem, due: 0, 
          isPayment: true, 
          payments: [{ id: paymentId, date: pDate, amount: rem, note: pNote }] 
        };
        if (db) db.ref('sales').push(advRecord);
      }

      showAppToast('পেমেন্ট সফলভাবে জমা হয়েছে!');
      getEl('ledgerPayAmount').value = ''; 
      getEl('ledgerPayNote').value = '';
    };

    window.showInvoice = function(k, balanceAfterEntry) {
      var d = farmStore.sales[k];
      if (!d) return;
      document.body.setAttribute('data-print', 'invoice');
      getEl('invMainDocTitle').innerText = 'ইনভয়েস (ক্যাশ মেমো)';
      var liveDue = (typeof balanceAfterEntry === 'number') ? balanceAfterEntry : (getCustomerLiveBalances()[(d.name || '').trim().toLowerCase()]?.currentDue || 0);
      var dueLabel = (typeof balanceAfterEntry === 'number') ? 'এই লেনদেনের পর বাকি' : 'মোট বকেয়া';
      var custObj = findCustomerByName(d.name);
      var cPhone = d.phone || (custObj ? custObj.phone : '') || '';
      getEl('invoiceDetails').innerHTML = '<div style="display:flex; justify-content:space-between; margin-bottom:12px;"><div><strong>গ্রাহক:</strong> ' + d.name + '<br>মোবাইল: ' + (cPhone || '-') + '</div><div style="text-align:right;">তারিখ: ' + formatDateBR(d.date) + '<br>ইনভয়েস: #NDA-' + k.substring(1, 6).toUpperCase() + '</div></div><table class="invoice-table" style="border:1px solid #ddd; width:100%; min-width:unset;"><thead><tr style="background:#e8f5e9;"><th>পণ্য</th><th>পরিমাণ</th><th>দর</th><th style="text-align:right;">মোট</th></tr></thead><tbody><tr><td>' + d.item + '</td><td>' + d.qty + '</td><td>₹ ' + d.rate + '</td><td style="text-align:right; font-weight:bold;">₹ ' + d.total + '</td></tr></tbody></table><div style="text-align:right; margin-top:10px;">চালান মূল্য: ₹ ' + d.total + '<br>নগদ পরিশোধ: ₹ ' + d.paid + '<br><span style="color:red; font-weight:bold;">' + dueLabel + ': ₹ ' + liveDue + '</span></div>';

      setInvoiceWhatsAppPayload({
        name: d.name,
        phone: cPhone,
        text: 'নমস্কার ' + d.name + ',\n*Nanda Dairy And Agro* - ইনভয়েস (' + formatDateBR(d.date) + ')\n• পণ্য: ' + (d.item || 'দুধ') + ' (' + (d.qty || 1) + ' × ₹' + (d.rate || 0) + ')\n• চালান মূল্য: ₹' + (d.total || 0) + '\n• পরিশোধ: ₹' + (d.paid || 0) + '\n• *' + dueLabel + ': ₹' + liveDue + '*\n\nধন্যবাদ!'
      });

      getEl('invoiceModal').style.display = 'flex';
    };

    window.showLedgerEntryInvoice = function(encCust, encDate, encDesc, billAmt, paidAmt, balanceAfter, saleKey) {
      var custName = decodeURIComponent(encCust);
      var dtStr = decodeURIComponent(encDate);
      var descStr = decodeURIComponent(encDesc);
      var cPhone = '';
      for (var ck in farmStore.customers) {
        var c = farmStore.customers[ck];
        if (c && (c.name || '').trim().toLowerCase() === custName.trim().toLowerCase()) {
          cPhone = c.phone || '';
          break;
        }
      }
      document.body.setAttribute('data-print', 'invoice');
      getEl('invMainDocTitle').innerText = paidAmt > 0 ? 'পেমেন্ট রসিদ / PAYMENT RECEIPT' : 'বকেয়া বিবরণী / STATEMENT';
      var refNo = saleKey ? ('#NDA-' + saleKey.substring(1, 6).toUpperCase()) : ('#REC-' + Date.now().toString().slice(-5));
      getEl('invoiceDetails').innerHTML =
        '<div style="display:flex; justify-content:space-between; margin-bottom:12px;">' +
          '<div><strong>গ্রাহক:</strong> ' + custName + '<br>মোবাইল: ' + (cPhone || '-') + '</div>' +
          '<div style="text-align:right;">তারিখ: ' + dtStr + '<br>রসিদ নং: ' + refNo + '</div>' +
        '</div>' +
        '<table class="invoice-table" style="border:1px solid #ddd; width:100%; min-width:unset;">' +
          '<thead><tr style="background:#e8f5e9;"><th>বিবরণ</th><th style="text-align:right;">বিলের পরিমাণ</th><th style="text-align:right;">পরিশোধ (জমা)</th></tr></thead>' +
          '<tbody><tr><td>' + descStr + '</td><td style="text-align:right;">₹ ' + billAmt + '</td><td style="text-align:right; color:green; font-weight:bold;">₹ ' + paidAmt + '</td></tr></tbody>' +
        '</table>' +
        '<div style="text-align:right; margin-top:10px; line-height:1.8;">' +
          (billAmt > 0 ? 'বিলের পরিমাণ: ₹ ' + billAmt + '<br>' : '') +
          'নগদ জমা / পরিশোধ: <strong style="color:green;">₹ ' + paidAmt + '</strong><br>' +
          '<span style="color:red; font-weight:bold;">এই লেনদেনের পর বাকি: ₹ ' + balanceAfter + '</span>' +
        '</div>';

      setInvoiceWhatsAppPayload({
        name: custName,
        phone: cPhone,
        text: 'নমস্কার ' + custName + ',\n*Nanda Dairy And Agro* - পেমেন্ট রসিদ (' + dtStr + ')\n• বিবরণ: ' + descStr + '\n• জমা/পরিশোধ: ₹' + paidAmt + '\n• *বর্তমান বাকি: ₹' + balanceAfter + '*\n\nধন্যবাদ!'
      });

      getEl('invoiceModal').style.display = 'flex';
    };

    window.closeInvoice = function() {
      getEl('invoiceModal').style.display = 'none';
      setInvoiceWhatsAppPayload(null);
      if (getEl('ledgerModal') && getEl('ledgerModal').style.display === 'flex') {
        document.body.setAttribute('data-print', 'ledger');
      } else {
        document.body.removeAttribute('data-print');
      }
    };

    var eCatKey = null;
    function editCattle(k) {
      var d = farmStore.cattle[k]; if (!d) return; eCatKey = k;
      getEl('cowTag').value = d.tag || ''; getEl('cowBreed').value = d.breed || ''; getEl('cowBreedType').value = d.breedType || '';
      getEl('cowGeneration').value = d.generation || 'F1'; getEl('cowDob').value = d.dob || ''; getEl('cowWeight').value = d.weight || '';
      getEl('cowLactation').value = d.lactation || ''; getEl('cowStatus').value = d.status || 'Milking'; getEl('cowMilkDay').value = d.milkDay || '';
      getEl('cowSire').value = d.sire || ''; getEl('cowDam').value = d.dam || ''; getEl('cowExpCalving').value = d.expCalving || '';
      if (getEl('cowPurchasePrice')) getEl('cowPurchasePrice').value = d.purchasePrice || '';
      if (getEl('cowSalePrice')) getEl('cowSalePrice').value = d.salePrice || '';
      getEl('cowSubmitBtn').innerText = 'Update Cattle'; getEl('cowCancelBtn').style.display = 'inline-flex';
      switchTab('cattle', document.querySelector('nav button:nth-child(2)'));
    }
    function cancelCattleEdit() {
      eCatKey = null; ['cowTag','cowBreed','cowBreedType','cowDob','cowWeight','cowLactation','cowMilkDay','cowSire','cowDam','cowExpCalving','cowPurchasePrice','cowSalePrice'].forEach(function(i){ if(getEl(i)) getEl(i).value=''; });
      getEl('cowSubmitBtn').innerText = 'Save Cattle'; getEl('cowCancelBtn').style.display = 'none';
    }
    function saveCattle() {
      var tag = (getEl('cowTag').value || '').trim(); if (!tag) return showAppToast('Tag ID দিন!');
      var data = {
        tag: tag, breed: getEl('cowBreed').value, breedType: getEl('cowBreedType').value,
        generation: getEl('cowGeneration').value, dob: getEl('cowDob').value,
        weight: parseFloat(getEl('cowWeight').value)||0, lactation: parseFloat(getEl('cowLactation').value)||0,
        status: getEl('cowStatus').value, milkDay: parseFloat(getEl('cowMilkDay').value)||0,
        sire: getEl('cowSire').value, dam: getEl('cowDam').value, expCalving: getEl('cowExpCalving').value,
        purchasePrice: parseFloat(getEl('cowPurchasePrice') ? getEl('cowPurchasePrice').value : 0) || 0,
        salePrice: parseFloat(getEl('cowSalePrice') ? getEl('cowSalePrice').value : 0) || 0
      };
      if (db) eCatKey ? db.ref('cattle/' + eCatKey).update(data) : db.ref('cattle').push(data);
      cancelCattleEdit();
    }

    var eBrKey = null;
    function editBreeding(k) {
      var d = farmStore.breeding[k]; if (!d) return; eBrKey = k;
      getEl('brCowTag').value = d.tag || ''; 
      getEl('brAiDate').value = d.aiDate || ''; 
      getEl('brHeatSigns').value = d.heatSigns || '-';
      getEl('brSemenId').value = d.semenId || ''; 
      getEl('brCompany').value = d.company || ''; 
      getEl('brAiCost').value = d.aiCost || ''; 
      getEl('brPdDate').value = d.pdDate || '';
      getEl('brStatus').value = d.status || 'Pending'; 
      getEl('brExpCalvingDate').value = d.expCalvingDate || d.calvingDate || ''; 
      getEl('brActCalvingDate').value = d.actCalvingDate || '';
      getEl('brNote').value = d.note || '';
      getEl('brSubmitBtn').innerText = 'Update Breeding'; 
      getEl('brCancelBtn').style.display = 'inline-flex';
      switchTab('breeding', document.querySelector('nav button:nth-child(3)'));
    }
    function cancelBreedingEdit() {
      eBrKey = null; 
      ['brCowTag','brSemenId','brCompany','brAiCost','brPdDate','brExpCalvingDate','brActCalvingDate','brNote'].forEach(function(id){ if(getEl(id)) getEl(id).value=''; });
      if(getEl('brHeatSigns')) getEl('brHeatSigns').value = '-';
      getEl('brStatus').value = 'Pending'; 
      getEl('brSubmitBtn').innerText = 'Save Breeding Record'; 
      getEl('brCancelBtn').style.display = 'none';
    }
    window.onBreedingSemenOrCowChange = function() {
      var semVal = (getEl('brSemenId') ? getEl('brSemenId').value : '').trim();
      var cowTag = (getEl('brCowTag') ? getEl('brCowTag').value : '').trim();
      var warnBox = getEl('brInbreedingWarningBox');

      var matchedSemen = null;
      if (semVal) {
        var sLow = semVal.toLowerCase();
        for (var sk in farmStore.semen) {
          var sm = farmStore.semen[sk];
          if (sm && ((sm.batch || '').trim().toLowerCase() === sLow || (sm.bullName || '').trim().toLowerCase() === sLow)) {
            matchedSemen = sm;
            break;
          }
        }
      }

      if (matchedSemen) {
        if (getEl('brCompany')) getEl('brCompany').value = matchedSemen.source || '';
        if (getEl('brAiCost') && matchedSemen.cost) getEl('brAiCost').value = matchedSemen.cost;
      }

      if (warnBox) {
        var warnMsg = '';
        if (cowTag && semVal) {
          var cow = findCattleByTag(cowTag);
          if (cow && cow.sire) {
            var sireLow = cow.sire.trim().toLowerCase();
            var bullLow = matchedSemen && matchedSemen.bullName ? matchedSemen.bullName.trim().toLowerCase() : '';
            var batchLow = semVal.toLowerCase();
            if (sireLow && (sireLow === batchLow || (bullLow && sireLow === bullLow) || batchLow.includes(sireLow))) {
              warnMsg = '⚠️ ইনব্রিডিং সতর্কতা (Inbreeding Alert): গাভী ' + cowTag + '-এর বাবা (' + cow.sire + ') ও নির্বাচিত সিমেন/ষাঁড় একই ব্লাড-লাইনের হতে পারে! অনুগ্রহ করে যাচাই করুন।';
            }
          }
        }
        warnBox.innerHTML = warnMsg ? '<div style="background:#ffebee; color:#c62828; border:1px solid #ef9a9a; border-radius:8px; padding:10px; margin-bottom:12px; font-size:12.5px; font-weight:600;">' + warnMsg + '</div>' : '';
      }
    };

    window.syncAutoExpense = function(sourceRefId, expObj) {
      if (!db || !sourceRefId) return;
      var existingKey = null;
      for (var ek in farmStore.expenses) {
        if (farmStore.expenses[ek] && farmStore.expenses[ek].sourceRef === sourceRefId) {
          existingKey = ek;
          break;
        }
      }
      var amt = parseFloat(expObj.amount) || 0;
      if (amt <= 0) {
        if (existingKey) db.ref('expenses/' + existingKey).remove();
        return;
      }
      var payload = {
        date: expObj.date || new Date().toISOString().split('T')[0],
        category: expObj.category || 'Other',
        title: expObj.title || 'Auto Expense',
        amount: parseFloat(amt.toFixed(2)),
        paidAmount: parseFloat(amt.toFixed(2)),
        dueAmount: 0,
        vendor: expObj.vendor || '',
        payMode: expObj.payMode || 'Cash',
        status: 'Paid',
        sourceRef: sourceRefId
      };
      if (existingKey) {
        db.ref('expenses/' + existingKey).update(payload);
      } else {
        db.ref('expenses').push(payload);
      }
    };

    window.adjustSemenStockByIdentifier = function(semId, delta) {
      if (!db || !semId || !delta || !farmStore.semen) return false;
      var sLow = String(semId).trim().toLowerCase();
      if (!sLow) return false;
      for (var sk in farmStore.semen) {
        var sm = farmStore.semen[sk];
        if (sm && ((sm.batch || '').trim().toLowerCase() === sLow || (sm.bullName || '').trim().toLowerCase() === sLow)) {
          var cur = Number(sm.count) || 0;
          var next = Math.max(0, cur + delta);
          if (delta < 0 && cur <= 0) return false;
          var upd = { count: next };
          var al = Number(sm.alertLevel) || 0;
          if (next > 0 && (al <= 0 || next > al)) {
            upd.alertDismissed = false;
            sm.alertDismissed = false;
          }
          sm.count = next;
          db.ref('semen/' + sk).update(upd);
          return true;
        }
      }
      return false;
    };

    function saveBreeding() {
      var tag = (getEl('brCowTag').value || '').trim(); if (!tag) return showAppToast('Cattle ID দিন!');
      var semId = (getEl('brSemenId').value || '').trim();
      var data = { 
        tag: tag, 
        aiDate: getEl('brAiDate').value, 
        heatSigns: getEl('brHeatSigns').value,
        semenId: semId, 
        company: getEl('brCompany').value, 
        aiCost: parseFloat(getEl('brAiCost').value)||0, 
        pdDate: getEl('brPdDate').value, 
        status: getEl('brStatus').value, 
        expCalvingDate: getEl('brExpCalvingDate').value, 
        actCalvingDate: getEl('brActCalvingDate').value,
        note: getEl('brNote').value || ''
      };
      if (db) {
        var brId = eBrKey;
        if (eBrKey) {
          var prevBr = (farmStore.breeding && farmStore.breeding[eBrKey]) ? farmStore.breeding[eBrKey] : null;
          var oldSemId = (prevBr && prevBr.semenId) ? String(prevBr.semenId).trim() : '';
          db.ref('breeding/' + eBrKey).update(data);
          if (oldSemId.toLowerCase() !== semId.toLowerCase()) {
            if (oldSemId) adjustSemenStockByIdentifier(oldSemId, 1);
            if (semId) adjustSemenStockByIdentifier(semId, -1);
          }
        } else {
          var pushedRef = db.ref('breeding').push(data);
          brId = pushedRef.key;
          if (semId) {
            adjustSemenStockByIdentifier(semId, -1);
          }
        }
        syncAutoExpense('breeding_' + brId, {
          date: data.aiDate || new Date().toISOString().split('T')[0],
          category: 'Medicine & Health',
          title: 'AI / Breeding Expense (Tag: ' + tag + ')' + (semId ? ' - ' + semId : ''),
          amount: data.aiCost,
          vendor: data.company || ''
        });
      }
      var shouldOpenCalfPopup = (data.status === 'Calved') && !(eBrKey && farmStore.breeding && farmStore.breeding[eBrKey] && farmStore.breeding[eBrKey].calfRegistered);
      var savedBrId = brId || eBrKey || '';
      var savedTag = tag;
      var savedActDt = data.actCalvingDate || '';
      var savedSem = semId || '';
      showAppToast('Breeding রেকর্ড ও খরচ সফলভাবে সেভ হয়েছে!');
      if (getEl('brInbreedingWarningBox')) getEl('brInbreedingWarningBox').innerHTML = '';
      cancelBreedingEdit();
      if (shouldOpenCalfPopup && typeof openCalvingActionModal === 'function') {
        setTimeout(function() {
          openCalvingActionModal('breeding', savedBrId, encodeURIComponent(savedTag), savedActDt, savedSem);
        }, 150);
      }
    }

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
    function editMilk(k) {
      var d = farmStore.milk[k]; if (!d) return; eMlkKey = k;
      getEl('milkDate').value = d.date || ''; getEl('milkCowTag').value = d.cow || ''; getEl('milkSession').value = d.session || 'Morning'; getEl('milkLiters').value = d.liters || '';
      if (getEl('milkFat')) getEl('milkFat').value = d.fat || '';
      if (getEl('milkSnf')) getEl('milkSnf').value = d.snf || '';
      if (getEl('milkClr')) getEl('milkClr').value = d.clr || '';
      getEl('milkSubmitBtn').innerText = 'Update Milk'; getEl('milkCancelBtn').style.display = 'inline-flex';
      switchTab('milk', document.querySelector('nav button:nth-child(6)'));
    }
    function cancelMilkEdit() {
      eMlkKey = null; getEl('milkCowTag').value = ''; getEl('milkLiters').value = '';
      if (getEl('milkFat')) getEl('milkFat').value = '';
      if (getEl('milkSnf')) getEl('milkSnf').value = '';
      if (getEl('milkClr')) getEl('milkClr').value = '';
      getEl('milkSubmitBtn').innerText = 'Save Milk Record'; getEl('milkCancelBtn').style.display = 'none';
    }
    function saveMilk() {
      var lit = parseFloat(getEl('milkLiters').value) || 0; if (!lit) return showAppToast('দুধের পরিমাণ দিন!');
      var cowTag = (getEl('milkCowTag').value || '').trim(); if (!cowTag) return showAppToast('Tag ID দিন!');
      var data = {
        date: getEl('milkDate').value,
        cow: cowTag,
        session: getEl('milkSession').value,
        liters: lit,
        fat: parseFloat(getEl('milkFat') ? getEl('milkFat').value : 0) || 0,
        snf: parseFloat(getEl('milkSnf') ? getEl('milkSnf').value : 0) || 0,
        clr: parseFloat(getEl('milkClr') ? getEl('milkClr').value : 0) || 0
      };
      if (db) eMlkKey ? db.ref('milk/' + eMlkKey).update(data) : db.ref('milk').push(data);
      cancelMilkEdit();
    }

    var eSaleKey = null;
    function calcSale() {
      var q = parseFloat(getEl('saleQty').value) || 0;
      var r = parseFloat(getEl('saleRate').value) || 0;
      if (q > 0 || r > 0) {
        getEl('saleTotal').value = q * r;
      }
    }
    
    function editSale(k) {
      var d = farmStore.sales[k]; if (!d) return; eSaleKey = k;
      getEl('saleDate').value = d.date || ''; 
      getEl('saleCustomer').value = d.name || ''; 
      getEl('salePhone').value = d.phone || '';
      getEl('saleArea').value = d.area || ''; 
      getEl('saleAddr').value = d.addr || ''; 
      var _it = String(d.item || '').trim(); getEl('saleItem').value = (!_it || _it.toLowerCase() === 'liquid milk' || _it.includes('তরল দুধ') || _it === 'দুধ') ? 'তরল দুধ' : _it;
      
      var qVal = parseFloat(d.qty) || 1;
      var tVal = parseFloat(d.total) || 0;
      var rVal = parseFloat(d.rate) || (qVal > 0 ? tVal / qVal : 0);
      var paidVal = parseFloat(d.paid) || 0;

      getEl('saleQty').value = qVal; 
      getEl('saleRate').value = rVal; 
      getEl('saleTotal').value = tVal;
      getEl('salePaid').value = paidVal; 
      
      var prevDueInput = getEl('salePrevDue');
      if(prevDueInput) prevDueInput.value = 0;

      getEl('saleSubmitBtn').innerText = 'Update Sale'; 
      getEl('saleCancelBtn').style.display = 'inline-flex';
      switchTab('sales', document.querySelector('nav button:nth-child(7)'));
      getEl('saleCustomer').scrollIntoView({ behavior: 'smooth' });
      onSaleCustomerInput(); 
    }

    function cancelSaleEdit() {
      eSaleKey = null;
      ['saleCustomer','salePhone','saleArea','saleAddr','saleQty','saleRate','saleTotal','salePaid','salePrevDue'].forEach(function(i){ if(getEl(i)) getEl(i).value=''; });
      if (getEl('salePrevDue')) getEl('salePrevDue').value = '0';
      getEl('saleSubmitBtn').innerText = 'Save Sale';
      getEl('saleCancelBtn').style.display = 'none';
      var lbl = document.getElementById('lblSaleCustomer');
      if(lbl) lbl.innerHTML = 'Customer Name *';
    }

    function saveSale() {
      var name = (getEl('saleCustomer').value || '').trim(); 
      if (!name) return showAppToast('Customer Name দিন!');
      
      var q = parseFloat(getEl('saleQty').value) || 0;
      var r = parseFloat(getEl('saleRate').value) || 0;
      var totalVal = q * r;
      if (totalVal === 0) {
        totalVal = parseFloat(getEl('saleTotal').value) || 0;
      }
      var paidVal = parseFloat(getEl('salePaid').value) || 0;
      var dueVal = Math.max(0, totalVal - paidVal);

      var existingPayments = [];
      if (eSaleKey && farmStore.sales[eSaleKey] && farmStore.sales[eSaleKey].payments) {
        existingPayments = farmStore.sales[eSaleKey].payments;
      }

      var data = { 
        date: getEl('saleDate').value, 
        name: name, 
        phone: (getEl('salePhone').value || '').trim(), 
        area: (getEl('saleArea').value || '').trim(), 
        addr: (getEl('saleAddr').value || '').trim(), 
        item: getEl('saleItem').value, 
        qty: q, 
        rate: r, 
        total: totalVal, 
        paid: paidVal, 
        due: dueVal, 
        payments: existingPayments 
      };

      if (db) {
        if (eSaleKey) {
          db.ref('sales/' + eSaleKey).update(data);
        } else {
          db.ref('sales').push(data);
        }
      }
      cancelSaleEdit();
    }

    var eCustKey = null;
    function editCustomer(k) {
      var d = farmStore.customers[k]; if (!d) return; eCustKey = k;
      getEl('custName').value = d.name || ''; getEl('custPhone').value = d.phone || ''; getEl('custArea').value = d.area || '';
      getEl('custAddress').value = d.addr || ''; getEl('custDailyDemand').value = d.demand || '';
      if (getEl('custMilkRate')) getEl('custMilkRate').value = d.milkRate || '';
      if (getEl('custOpeningDue')) getEl('custOpeningDue').value = d.openingDue || 0;
      if (getEl('custType')) getEl('custType').value = d.type || 'Regular Retailer';
      if (getEl('custShift')) getEl('custShift').value = d.shift || 'Morning';
      if (getEl('custWhatsappOpt')) getEl('custWhatsappOpt').value = d.whatsappOpt || 'allowed';
      getEl('custSubmitBtn').innerText = 'Update Customer'; getEl('custCancelBtn').style.display = 'inline-flex';
      switchTab('customers', document.querySelector('nav button:nth-child(8)'));
    }
    function cancelCustomerEdit() {
      eCustKey = null; ['custName','custPhone','custArea','custAddress','custDailyDemand','custMilkRate','custOpeningDue'].forEach(function(i){ if(getEl(i)) getEl(i).value=''; });
      if (getEl('custWhatsappOpt')) getEl('custWhatsappOpt').value = 'allowed';
      getEl('custSubmitBtn').innerText = 'Save Customer'; getEl('custCancelBtn').style.display = 'none';
    }
    function saveCustomer() {
      var name = (getEl('custName').value || '').trim(); if (!name) return showAppToast('নাম দিন!');
      var data = {
        name: name,
        phone: (getEl('custPhone').value || '').trim(),
        area: (getEl('custArea').value || '').trim(),
        addr: (getEl('custAddress').value || '').trim(),
        demand: parseFloat(getEl('custDailyDemand').value)||0,
        milkRate: parseFloat(getEl('custMilkRate')?.value)||0,
        openingDue: parseFloat(getEl('custOpeningDue')?.value)||0,
        type: getEl('custType')?.value||'Regular Retailer',
        shift: getEl('custShift')?.value||'Morning',
        whatsappOpt: getEl('custWhatsappOpt')?.value||'allowed'
      };
      if (db) eCustKey ? db.ref('customers/' + eCustKey).update(data) : db.ref('customers').push(data);
      cancelCustomerEdit();
    }

    var eOrdKey = null;
    function editOrder(k) {
      var d = farmStore.orders[k]; if (!d) return; eOrdKey = k;
      getEl('orderDate').value = d.date || ''; getEl('orderCustomer').value = d.customer || d.name || ''; getEl('orderPhone').value = d.phone || '';
      getEl('orderArea').value = d.area || ''; if (getEl('orderShift')) getEl('orderShift').value = d.shift || 'Morning';
      getEl('orderItems').value = d.items || ''; getEl('orderTotal').value = d.total || '';
      getEl('orderPaid').value = d.paid || ''; getEl('orderStatus').value = d.status || 'Pending';
      getEl('orderSubmitBtn').innerText = 'Update Order'; getEl('orderCancelBtn').style.display = 'inline-flex';
      switchTab('orders', document.querySelector('nav button:nth-child(9)'));
      getEl('orderCustomer').scrollIntoView({ behavior: 'smooth' });
    }

    function cancelOrderEdit() {
      eOrdKey = null; 
      ['orderCustomer','orderPhone','orderArea','orderItems','orderTotal','orderPaid'].forEach(function(i){ if(getEl(i)) getEl(i).value=''; });
      if (getEl('orderShift')) getEl('orderShift').value = 'Morning';
      getEl('orderStatus').value = 'Pending'; 
      getEl('orderSubmitBtn').innerText = 'Save Order'; 
      getEl('orderCancelBtn').style.display = 'none';
    }
    
    function saveOrder() {
      var cust = (getEl('orderCustomer').value || '').trim(); 
      var items = (getEl('orderItems').value || '').trim();
      if (!cust || !items) return showAppToast('নাম ও বিবরণ দিন!');
      
      var status = getEl('orderStatus').value; 
      var total = parseFloat(getEl('orderTotal').value) || 0; 
      var paid = parseFloat(getEl('orderPaid').value) || 0;
      var deliveryDate = getEl('orderDate').value;
      var phone = (getEl('orderPhone') ? getEl('orderPhone').value : '').trim();
      var area = (getEl('orderArea') ? getEl('orderArea').value : '').trim();
      var shift = getEl('orderShift') ? getEl('orderShift').value : 'Morning';

      for (var ck in farmStore.customers) {
        var cObj = farmStore.customers[ck];
        if (cObj && cObj.name && cObj.name.trim().toLowerCase() === cust.toLowerCase()) {
          if (!phone && cObj.phone) phone = cObj.phone;
          if (!area && cObj.area) area = cObj.area.trim();
          break;
        }
      }

      if (db) {
        if (eOrdKey) {
          db.ref('orders/' + eOrdKey).remove();
          
          if (status === 'Delivered') {
            if (total > 0) {
              db.ref('sales').push({ 
                date: deliveryDate, name: cust, phone: phone, area: area, addr: '', 
                item: items, qty: 1, rate: total, total: total, paid: paid, 
                due: Math.max(0, total - paid), payments: [] 
              });
            }
          } 
          else if (status === 'Pending') {
            db.ref('orders').push({ 
              date: deliveryDate, customer: cust, phone: phone, area: area, shift: shift,
              items: items, total: total, paid: paid, status: status 
            });
          }
          eOrdKey = null; 
        } else {
          if (status === 'Delivered') {
            if (total > 0) {
              db.ref('sales').push({ 
                date: deliveryDate, name: cust, phone: phone, area: area, addr: '', 
                item: items, qty: 1, rate: total, total: total, paid: paid, 
                due: Math.max(0, total - paid), payments: [] 
              });
            }
          } else if (status === 'Pending') {
            db.ref('orders').push({ 
              date: deliveryDate, customer: cust, phone: phone, area: area, shift: shift,
              items: items, total: total, paid: paid, status: status 
            });
          }
        }
      }
      cancelOrderEdit();
    }

    var eFeedKey = null;
    function editFeed(k) {
      var d = farmStore.feed[k]; if (!d) return; eFeedKey = k;
      if (getEl('feedDate')) getEl('feedDate').value = d.date || '';
      if (getEl('feedType')) getEl('feedType').value = d.type || 'Cattle Feed / Pellets';
      if (getEl('feedQty')) getEl('feedQty').value = d.qty || '';
      if (getEl('feedCost')) getEl('feedCost').value = d.cost || '';
      if (getEl('feedNote')) getEl('feedNote').value = d.note || '';
      if (getEl('feedSubmitBtn')) getEl('feedSubmitBtn').innerText = 'Update Feed';
      if (getEl('feedCancelBtn')) getEl('feedCancelBtn').style.display = 'inline-flex';
      switchTab('feed', document.querySelector('nav button:nth-child(10)'));
    }
    function cancelFeedEdit() {
      eFeedKey = null;
      ['feedQty','feedCost','feedNote'].forEach(function(i){ if(getEl(i)) getEl(i).value=''; });
      if (getEl('feedSubmitBtn')) getEl('feedSubmitBtn').innerText = 'Save Feed Record';
      if (getEl('feedCancelBtn')) getEl('feedCancelBtn').style.display = 'none';
    }
    function saveFeed() {
      var dt = getEl('feedDate') ? getEl('feedDate').value : '';
      var type = getEl('feedType') ? getEl('feedType').value : '';
      var qty = (getEl('feedQty') ? getEl('feedQty').value : '').trim();
      var cost = parseFloat(getEl('feedCost') ? getEl('feedCost').value : 0) || 0;
      var note = (getEl('feedNote') ? getEl('feedNote').value : '').trim();

      if (!dt || !qty || cost <= 0) return showAppToast('তারিখ, পরিমাণ ও মোট খরচ দিন!');

      var data = { date: dt, type: type, qty: qty, cost: cost, note: note };
      if (db) {
        if (eFeedKey) {
          db.ref('feed/' + eFeedKey).update(data);
        } else {
          db.ref('feed').push(data);
        }
      }
      cancelFeedEdit();
    }

    window.currentFeedYear = "";
    window.currentFeedMonth = "";
    window.specificFeedDate = "";

    window.initFeedFilters = function() {
      if (!window.currentFeedYear) {
        var d = new Date();
        window.currentFeedYear = d.getFullYear().toString();
        window.currentFeedMonth = ('0' + (d.getMonth() + 1)).slice(-2);
      }
      var yearSelect = getEl('feedFilterYear');
      if (yearSelect && yearSelect.options.length === 0) {
        var curY = new Date().getFullYear();
        for (var i = 0; i < 5; i++) {
          var y = (curY - i).toString();
          yearSelect.options.add(new Option(y, y));
        }
        yearSelect.value = window.currentFeedYear;
      }
      renderFeedMonthTabs();
    };

    window.renderFeedMonthTabs = function() {
      var tabsContainer = getEl('feedMonthTabs');
      if (!tabsContainer) return;
      var months = [
        { val: '01', name: 'Jan' }, { val: '02', name: 'Feb' }, { val: '03', name: 'Mar' },
        { val: '04', name: 'Apr' }, { val: '05', name: 'May' }, { val: '06', name: 'Jun' },
        { val: '07', name: 'Jul' }, { val: '08', name: 'Aug' }, { val: '09', name: 'Sep' },
        { val: '10', name: 'Oct' }, { val: '11', name: 'Nov' }, { val: '12', name: 'Dec' }
      ];
      var html = '';
      months.forEach(function(m) {
        var isActive = (m.val === window.currentFeedMonth) && !window.specificFeedDate;
        var bg = isActive ? 'var(--primary)' : '#e0e0e0';
        var color = isActive ? 'white' : '#333';
        html += '<button onclick="setFeedMonth(\'' + m.val + '\')" style="padding:6px 14px; border:none; border-radius:20px; font-size:12px; font-weight:bold; cursor:pointer; background:' + bg + '; color:' + color + '; min-width:60px; transition:0.2s;">' + m.name + '</button>';
      });
      tabsContainer.innerHTML = html;
    };

    window.setFeedMonth = function(mVal) {
      window.currentFeedMonth = mVal;
      window.specificFeedDate = "";
      if (getEl('feedFilterDate')) getEl('feedFilterDate').value = "";
      renderFeedMonthTabs();
      renderFeedTable();
    };

    window.applyFeedFilter = function() {
      if (getEl('feedFilterYear')) window.currentFeedYear = getEl('feedFilterYear').value;
      var d = getEl('feedFilterDate') ? getEl('feedFilterDate').value : "";
      if (d) {
        window.specificFeedDate = d;
        var dateObj = new Date(d);
        window.currentFeedYear = dateObj.getFullYear().toString();
        window.currentFeedMonth = ('0' + (dateObj.getMonth() + 1)).slice(-2);
        if (getEl('feedFilterYear')) getEl('feedFilterYear').value = window.currentFeedYear;
      } else {
        window.specificFeedDate = "";
      }
      renderFeedMonthTabs();
      renderFeedTable();
    };

    window.clearFeedDateFilter = function() {
      if (getEl('feedFilterDate')) getEl('feedFilterDate').value = "";
      if (getEl('feedSearchTag')) getEl('feedSearchTag').value = "";
      window.specificFeedDate = "";
      renderFeedMonthTabs();
      renderFeedTable();
    };

    window.exportFeed = function(format) {
      if (!window.currentFeedYear) initFeedFilters();
      var targetYear = window.currentFeedYear;
      var targetMonth = window.currentFeedMonth;
      var targetDate = window.specificFeedDate;
      var searchTag = (getEl('feedSearchTag') ? getEl('feedSearchTag').value : '').trim().toLowerCase();

      var exportData = [];
      exportData.push(["Date", "Cattle Tag", "Cattle Feed (kg)", "Rate (Rs/kg)", "Green Fodder (kg)", "Dry Fodder (kg)", "Supplement (Rs)", "Total Cost (Rs)"]);

      var list = [];
      for (var k in farmStore.feedRations) {
        var r = farmStore.feedRations[k];
        if (!r || !r.date) continue;
        var match = false;
        if (targetDate) {
          if (r.date === targetDate) match = true;
        } else {
          if (r.date.substring(0, 4) === targetYear && r.date.substring(5, 7) === targetMonth) match = true;
        }
        if (match && (!searchTag || (r.cowTag || '').toLowerCase().includes(searchTag))) {
          list.push(r);
        }
      }

      list.sort(function(a, b) { return parseDateToTime(b.date) - parseDateToTime(a.date); });

      if (list.length === 0) {
        return showAppToast('বর্তমান ভিউতে এক্সপোর্ট করার মতো কোনো খাদ্য রেকর্ড নেই!');
      }

      list.forEach(function(r) {
        exportData.push([
          formatDateBR(r.date),
          r.cowTag || '-',
          r.pellet || 0,
          r.avgCostPerKg || 0,
          r.greenFodder || 0,
          r.dryFodder || 0,
          r.suppCost || 0,
          r.totalCost || 0
        ]);
      });

      var fileName = "Feed_Record_" + (targetDate ? targetDate : (targetYear + "_" + targetMonth));

      if (format === 'csv') {
        var csvContent = "data:text/csv;charset=utf-8,\uFEFF";
        exportData.forEach(function(rowArray) { csvContent += rowArray.join(",") + "\r\n"; });
        var link = document.createElement("a");
        link.setAttribute("href", encodeURI(csvContent));
        link.setAttribute("download", fileName + ".csv");
        document.body.appendChild(link); link.click(); document.body.removeChild(link);
      } else if (format === 'txt') {
        var txtContent = "data:text/plain;charset=utf-8,\uFEFF";
        exportData.forEach(function(rowArray) { txtContent += rowArray.join(" \t ") + "\r\n"; });
        var link = document.createElement("a");
        link.setAttribute("href", encodeURI(txtContent));
        link.setAttribute("download", fileName + ".txt");
        document.body.appendChild(link); link.click(); document.body.removeChild(link);
      } else if (format === 'doc') {
        var docHtml = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Feed Record</title></head><body><h2 style='color:#1b5e20;'>Nanda Dairy And Agro - Cattle Feeding Record</h2><p><strong>Period/Date:</strong> " + (targetDate ? targetDate : (targetMonth + "/" + targetYear)) + "</p><table border='1' style='border-collapse:collapse; width:100%; text-align:left; font-family:sans-serif; font-size:12px;'>";
        exportData.forEach(function(rowArray, idx) {
          docHtml += "<tr>";
          rowArray.forEach(function(cell) {
            if (idx === 0) docHtml += "<th style='padding:6px; background:#e8f5e9;'>" + cell + "</th>";
            else docHtml += "<td style='padding:6px;'>" + cell + "</td>";
          });
          docHtml += "</tr>";
        });
        docHtml += "</table></body></html>";
        var blob = new Blob(['\ufeff', docHtml], { type: 'application/msword' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url; link.download = fileName + ".doc";
        document.body.appendChild(link); link.click(); document.body.removeChild(link);
      }
    };

    window.toggleSubFeed = function(subId, btnEl) {
      var row = getEl(subId);
      if (!row) return;
      var countMatch = btnEl.innerText.match(/\d+/);
      var count = countMatch ? countMatch[0] : '';
      if (row.style.display === 'none') {
        row.style.display = 'table-row';
        btnEl.innerText = 'সংকুচিত করুন ▲';
        btnEl.style.background = '#ffebee';
        btnEl.style.color = '#c62828';
      } else {
        row.style.display = 'none';
        btnEl.innerText = 'বিস্তারিত (' + count + ') ▼';
        btnEl.style.background = '#0288d1';
        btnEl.style.color = 'white';
      }
    };

    window.showCattleMonthlyFeedBill = function(encTag) {
      var tag = decodeURIComponent(encTag).trim();
      if (!window.currentFeedYear) initFeedFilters();
      var yr = window.currentFeedYear;
      var mn = window.currentFeedMonth;
      var prefix = yr + '-' + mn;
      var tagUp = tag.toUpperCase();
      var cowInfo = findCattleByTag(tag);

      var items = [];
      var totPellet = 0, totGreen = 0, totDry = 0, totSupp = 0, totCost = 0;
      for (var k in farmStore.feedRations) {
        var r = farmStore.feedRations[k];
        if (!r || (r.cowTag || '').trim().toUpperCase() !== tagUp) continue;
        if ((r.date || '').startsWith(prefix)) {
          items.push(r);
          totPellet += Number(r.pellet) || 0;
          totGreen += Number(r.greenFodder) || 0;
          totDry += Number(r.dryFodder) || 0;
          totSupp += Number(r.suppCost) || 0;
          totCost += Number(r.totalCost) || 0;
        }
      }

      if (items.length === 0) {
        return showAppToast(mn + '/' + yr + ' মাসে ' + tag + '-এর কোনো খাদ্য রেকর্ড পাওয়া যায়নি।');
      }

      var monthMilkL = 0;
      for (var mk in farmStore.milk) {
        var m = farmStore.milk[mk];
        if (m && (m.cow || '').trim().toUpperCase() === tagUp && (m.date || '').startsWith(prefix)) {
          monthMilkL += Number(m.liters) || 0;
        }
      }
      var costPerLiter = monthMilkL > 0 ? (totCost / monthMilkL).toFixed(2) : '0.00';

      items.sort(function(a, b) { return parseDateToTime(a.date) - parseDateToTime(b.date); });

      document.body.setAttribute('data-print', 'invoice');
      setInvoiceWhatsAppPayload(null);
      getEl('invMainDocTitle').innerText = 'মাসিক গরুর খাদ্য বিল / MONTHLY CATTLE FEED STATEMENT (' + mn + '/' + yr + ')';

      var rowsHtml = '';
      items.forEach(function(it) {
        rowsHtml += '<tr><td>' + formatDateBR(it.date) + '</td><td>' + (it.pellet || 0) + ' kg (₹' + (it.avgCostPerKg || 0) + ')</td><td>' + (it.greenFodder || 0) + ' / ' + (it.dryFodder || 0) + ' kg</td><td>₹ ' + (it.suppCost || 0) + '</td><td style="text-align:right; font-weight:bold;">₹ ' + (it.totalCost || 0) + '</td></tr>';
      });

      getEl('invoiceDetails').innerHTML =
        '<div style="display:flex; justify-content:space-between; margin-bottom:12px;">' +
          '<div><strong>Cattle Tag ID:</strong> 🐄 ' + tag + '<br>জাত: ' + (cowInfo ? (cowInfo.breed || '-') : '-') + ' | স্ট্যাটাস: ' + (cowInfo ? (cowInfo.status || '-') : '-') + '</div>' +
          '<div style="text-align:right;">বিলের মাস: <strong>' + mn + '/' + yr + '</strong><br>মোট এন্ট্রি: ' + items.length + ' টি</div>' +
        '</div>' +
        '<table class="invoice-table" style="border:1px solid #ddd; width:100%; min-width:unset;">' +
          '<thead><tr style="background:#e8f5e9;"><th>তারিখ</th><th>ফিড (রেট)</th><th>ঘাস / খড়</th><th>সাপ্লিমেন্ট</th><th style="text-align:right;">মোট খরচ</th></tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
        '<div style="text-align:right; margin-top:12px; line-height:1.8;">' +
          'মোট ফিড: <strong>' + totPellet.toFixed(1) + ' kg</strong> | কাঁচা ঘাস: <strong>' + totGreen.toFixed(1) + ' kg</strong> | খড়: <strong>' + totDry.toFixed(1) + ' kg</strong><br>' +
          'এই মাসে দুধ উৎপাদন: <strong>' + monthMilkL.toFixed(1) + ' L</strong> (প্রতি লিটার খাদ্য খরচ: <strong>₹ ' + costPerLiter + '</strong>)<br>' +
          '<span style="color:#1b5e20; font-weight:bold; font-size:16px;">মাসিক সর্বমোট খাদ্য খরচ: ₹ ' + totCost.toFixed(2) + '</span>' +
        '</div>';

      getEl('invoiceModal').style.display = 'flex';
    };

    function renderFeedTable() {
      var body = getEl('rationTableBody');
      if (!body) return;

      if (!window.currentFeedYear) {
        initFeedFilters();
      }

      var targetYear = window.currentFeedYear;
      var targetMonth = window.currentFeedMonth;
      var targetDate = window.specificFeedDate;
      var searchTag = (getEl('feedSearchTag') ? getEl('feedSearchTag').value : '').trim().toLowerCase();

      var monthMilkMap = {};
      var milkPrefix = targetYear + '-' + targetMonth;
      for (var mk in farmStore.milk) {
        var m = farmStore.milk[mk];
        if (!m || !m.cow || !m.date) continue;
        var mMatch = targetDate ? (m.date === targetDate) : m.date.startsWith(milkPrefix);
        if (mMatch) {
          var mTag = m.cow.trim().toUpperCase();
          monthMilkMap[mTag] = (monthMilkMap[mTag] || 0) + (Number(m.liters) || 0);
        }
      }

      var groupedMap = {};
      for (var k in farmStore.feedRations) {
        var r = farmStore.feedRations[k];
        if (!r || !r.date) continue;
        var dateMatch = false;
        if (targetDate) {
          if (r.date === targetDate) dateMatch = true;
        } else {
          if (r.date.substring(0, 4) === targetYear && r.date.substring(5, 7) === targetMonth) {
            dateMatch = true;
          }
        }
        if (!dateMatch) continue;

        var rawTag = (r.cowTag || '-').trim();
        if (searchTag && !rawTag.toLowerCase().includes(searchTag)) continue;

        var gKey = rawTag.toUpperCase();
        if (!groupedMap[gKey]) {
          groupedMap[gKey] = {
            tag: rawTag,
            totalPellet: 0,
            totalGreen: 0,
            totalDry: 0,
            totalCost: 0,
            entries: []
          };
        }
        groupedMap[gKey].totalPellet += Number(r.pellet) || 0;
        groupedMap[gKey].totalGreen += Number(r.greenFodder) || 0;
        groupedMap[gKey].totalDry += Number(r.dryFodder) || 0;
        groupedMap[gKey].totalCost += Number(r.totalCost) || 0;
        groupedMap[gKey].entries.push({ key: k, data: r });
      }

      var keys = Object.keys(groupedMap).sort(function(a, b) {
        return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
      });

      if (keys.length === 0) {
        body.innerHTML = '';
        if (getEl('rationNoData')) getEl('rationNoData').style.display = 'block';
        return;
      }
      if (getEl('rationNoData')) getEl('rationNoData').style.display = 'none';

      var html = '';
      keys.forEach(function(gKey, idx) {
        var g = groupedMap[gKey];
        var subId = 'sub_feed_' + idx;
        var totalEntries = g.entries.length;
        var hasMultiple = totalEntries > 1;
        var milkL = monthMilkMap[gKey] || 0;
        var costPerL = milkL > 0 ? ('₹ ' + (g.totalCost / milkL).toFixed(2) + '/L') : '-';
        var milkInfo = milkL > 0 ? ('<strong>' + milkL.toFixed(1) + ' L</strong><br><small style="color:#0288d1;">খরচ: ' + costPerL + '</small>') : '<span style="color:#888;">০ L</span>';

        var actionCol = '';
        if (!hasMultiple) {
          var singleKey = g.entries[0].key;
          actionCol = '<div style="display:flex; gap:6px; flex-wrap:nowrap;">' +
            '<button class="action-btn" style="background:#2e7d32; color:white; padding:4px 8px; font-size:11px; margin:0;" onclick="showCattleMonthlyFeedBill(\'' + encodeURIComponent(g.tag) + '\')">মাসিক বিল</button>' +
            '<button class="action-btn btn-info" style="padding:4px 8px; font-size:11px; margin:0;" onclick="editRation(\'' + singleKey + '\')">Edit</button>' +
            '<button class="action-btn btn-danger" style="padding:4px 8px; font-size:11px; margin:0;" onclick="deleteRecord(\'feedRations\',\'' + singleKey + '\')">Delete</button>' +
          '</div>';
        } else {
          actionCol = '<div style="display:flex; gap:6px; flex-wrap:nowrap;">' +
            '<button class="action-btn btn-info" onclick="toggleSubFeed(\'' + subId + '\', this)" style="padding:4px 8px; font-size:11px; margin:0;">বিস্তারিত (' + totalEntries + ') ▼</button>' +
            '<button class="action-btn" style="background:#2e7d32; color:white; padding:4px 8px; font-size:11px; margin:0;" onclick="showCattleMonthlyFeedBill(\'' + encodeURIComponent(g.tag) + '\')">মাসিক বিল</button>' +
          '</div>';
        }

        html += '<tr style="background:#fafafa; border-top:2px solid #e0e0e0;">' +
          '<td><a href="javascript:void(0)" onclick="showCattleMonthlyFeedBill(\'' + encodeURIComponent(g.tag) + '\')" style="color:var(--primary); font-weight:bold; text-decoration:underline;" title="মাসিক বিল দেখতে ক্লিক করুন">🐄 ' + g.tag + '</a></td>' +
          '<td><strong>' + g.totalPellet.toFixed(1) + ' kg</strong></td>' +
          '<td>' + g.totalGreen.toFixed(1) + ' / ' + g.totalDry.toFixed(1) + ' kg</td>' +
          '<td style="color:green; font-weight:bold;">₹ ' + g.totalCost.toFixed(2) + '</td>' +
          '<td>' + milkInfo + '</td>' +
          '<td><span class="badge badge-success">' + totalEntries + ' টি</span></td>' +
          '<td>' + actionCol + '</td>' +
        '</tr>';

        if (hasMultiple) {
          g.entries.sort(function(a, b) { return parseDateToTime(b.data.date) - parseDateToTime(a.data.date); });
          html += '<tr id="' + subId + '" style="display:none; background:#f1f8e9;"><td colspan="7" style="padding:10px 15px;">' +
            '<div style="font-size:12px; font-weight:bold; color:#2e7d32; margin-bottom:8px;">📋 ' + g.tag + '-এর তারিখভিত্তিক খাদ্য তালিকা:</div>' +
            '<div style="overflow-x:auto;"><table style="width:100%; font-size:12px; background:white; border:1px solid #c8e6c9; border-collapse:collapse;">' +
              '<tr style="background:#e8f5e9;"><th style="padding:6px; border:1px solid #c8e6c9;">তারিখ</th><th style="padding:6px; border:1px solid #c8e6c9;">ফিড (kg)</th><th style="padding:6px; border:1px solid #c8e6c9;">রেট (₹)</th><th style="padding:6px; border:1px solid #c8e6c9;">ঘাস / খড় (kg)</th><th style="padding:6px; border:1px solid #c8e6c9;">সাপ্লিমেন্ট (₹)</th><th style="padding:6px; border:1px solid #c8e6c9;">মোট খরচ (₹)</th><th style="padding:6px; border:1px solid #c8e6c9;">অ্যাকশন</th></tr>';

          g.entries.forEach(function(itemObj) {
            var d = itemObj.data;
            html += '<tr>' +
              '<td style="padding:6px; border:1px solid #c8e6c9;">' + formatDateBR(d.date) + '</td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9;">' + (d.pellet || 0) + ' kg</td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9;">₹ ' + (d.avgCostPerKg || 0) + '</td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9;">' + (d.greenFodder || 0) + ' / ' + (d.dryFodder || 0) + ' kg</td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9;">₹ ' + (d.suppCost || 0) + '</td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9; color:green; font-weight:bold;">₹ ' + (d.totalCost || 0) + '</td>' +
              '<td style="padding:6px; border:1px solid #c8e6c9; white-space:nowrap;">' +
                '<button class="action-btn btn-info" style="padding:3px 7px; font-size:11px;" onclick="editRation(\'' + itemObj.key + '\')">Edit</button> ' +
                '<button class="action-btn btn-danger" style="padding:3px 7px; font-size:11px;" onclick="deleteRecord(\'feedRations\',\'' + itemObj.key + '\')">Delete</button>' +
              '</td>' +
            '</tr>';
          });
          html += '</table></div></td></tr>';
        }
      });
      body.innerHTML = html;
    }

    var renderRationTable = renderFeedTable;

    window.currentExpYear = "";
    window.currentExpMonth = "";
    window.specificExpDate = "";

    window.initExpenseFilters = function() {
      if (!window.currentExpYear) {
        var d = new Date();
        window.currentExpYear = d.getFullYear().toString();
        window.currentExpMonth = ('0' + (d.getMonth() + 1)).slice(-2);
      }
      var yearSelect = getEl('expFilterYear');
      if (yearSelect && yearSelect.options.length === 0) {
        var curY = new Date().getFullYear();
        for (var i = 0; i < 5; i++) {
          var y = (curY - i).toString();
          yearSelect.options.add(new Option(y, y));
        }
        yearSelect.value = window.currentExpYear;
      }
      renderExpenseMonthTabs();
    };

    window.renderExpenseMonthTabs = function() {
      var tabsContainer = getEl('expMonthTabs');
      if (!tabsContainer) return;
      var months = [
        { val: '01', name: 'Jan' }, { val: '02', name: 'Feb' }, { val: '03', name: 'Mar' },
        { val: '04', name: 'Apr' }, { val: '05', name: 'May' }, { val: '06', name: 'Jun' },
        { val: '07', name: 'Jul' }, { val: '08', name: 'Aug' }, { val: '09', name: 'Sep' },
        { val: '10', name: 'Oct' }, { val: '11', name: 'Nov' }, { val: '12', name: 'Dec' }
      ];
      var html = '';
      months.forEach(function(m) {
        var isActive = (m.val === window.currentExpMonth) && !window.specificExpDate;
        var bg = isActive ? 'var(--primary)' : '#e0e0e0';
        var color = isActive ? 'white' : '#333';
        html += '<button onclick="setExpenseMonth(\'' + m.val + '\')" style="padding:6px 14px; border:none; border-radius:20px; font-size:12px; font-weight:bold; cursor:pointer; background:' + bg + '; color:' + color + '; min-width:60px; transition:0.2s;">' + m.name + '</button>';
      });
      tabsContainer.innerHTML = html;
    };

    window.setExpenseMonth = function(mVal) {
      window.currentExpMonth = mVal;
      window.specificExpDate = "";
      if (getEl('expFilterDate')) getEl('expFilterDate').value = "";
      renderExpenseMonthTabs();
      renderGroupedExpenseTable();
    };

    window.applyExpenseFilter = function() {
      if (getEl('expFilterYear')) window.currentExpYear = getEl('expFilterYear').value;
      var d = getEl('expFilterDate') ? getEl('expFilterDate').value : "";
      if (d) {
        window.specificExpDate = d;
        var dateObj = new Date(d);
        window.currentExpYear = dateObj.getFullYear().toString();
        window.currentExpMonth = ('0' + (dateObj.getMonth() + 1)).slice(-2);
        if (getEl('expFilterYear')) getEl('expFilterYear').value = window.currentExpYear;
      } else {
        window.specificExpDate = "";
      }
      renderExpenseMonthTabs();
      renderGroupedExpenseTable();
    };

    window.clearExpenseDateFilter = function() {
      if (getEl('expFilterDate')) getEl('expFilterDate').value = "";
      window.specificExpDate = "";
      renderExpenseMonthTabs();
      renderGroupedExpenseTable();
    };

    window.saveMonthlyBudget = function() {
      var val = parseFloat(getEl('expMonthlyBudgetInput') ? getEl('expMonthlyBudgetInput').value : 0) || 0;
      try { localStorage.setItem('nanda_exp_monthly_budget', val); } catch(e) {}
      renderGroupedExpenseTable();
    };

    window.getExpensePaidAndDue = function(e) {
      var tot = Number(e.amount) || 0;
      var paid = 0;
      if (e.paidAmount !== undefined && e.paidAmount !== null && e.paidAmount !== '') {
        paid = Number(e.paidAmount) || 0;
      } else {
        paid = (e.status === 'Unpaid') ? 0 : tot;
      }
      paid = Math.min(tot, Math.max(0, paid));
      var due = Math.max(0, tot - paid);
      return { total: tot, paid: paid, due: due };
    };

    window.autoCalcExpDue = function() {
      var tot = parseFloat(getEl('expAmount') ? getEl('expAmount').value : 0) || 0;
      var paidRaw = getEl('expPaid') ? getEl('expPaid').value : '';
      var paid = (paidRaw === '') ? tot : (parseFloat(paidRaw) || 0);
      if (paid > tot) paid = tot;
      var due = Math.max(0, tot - paid);
      if (getEl('expDue')) getEl('expDue').value = due;
      var stEl = getEl('expStatus');
      if (stEl && tot > 0) {
        if (due === 0) stEl.value = 'Paid';
        else if (paid > 0) stEl.value = 'Partial';
        else stEl.value = 'Unpaid';
      }
    };

    window.onExpStatusManualChange = function() {
      var st = getEl('expStatus') ? getEl('expStatus').value : 'Paid';
      var tot = parseFloat(getEl('expAmount') ? getEl('expAmount').value : 0) || 0;
      if (st === 'Paid') {
        if (getEl('expPaid')) getEl('expPaid').value = tot || '';
        if (getEl('expDue')) getEl('expDue').value = 0;
      } else if (st === 'Unpaid') {
        if (getEl('expPaid')) getEl('expPaid').value = 0;
        if (getEl('expDue')) getEl('expDue').value = tot;
      }
    };

    window.markExpensePaid = function(expKey) {
      var e = farmStore.expenses ? farmStore.expenses[expKey] : null;
      if (db && expKey && e) {
        db.ref('expenses/' + expKey).update({ status: 'Paid', paidAmount: Number(e.amount) || 0, dueAmount: 0 });
        showAppToast('খরচটি সম্পূর্ণ পরিশোধিত (Paid) হিসেবে চিহ্নিত করা হয়েছে।');
      }
    };

    window.repeatFixedExpenses = function() {
      if (!window.currentExpYear) initExpenseFilters();
      var yr = parseInt(window.currentExpYear);
      var mn = parseInt(window.currentExpMonth);
      var prevMn = mn - 1;
      var prevYr = yr;
      if (prevMn === 0) { prevMn = 12; prevYr = yr - 1; }
      var prevPrefix = prevYr + '-' + ('0' + prevMn).slice(-2);
      var todayISO = new Date().toISOString().split('T')[0];

      var copied = 0;
      for (var k in farmStore.expenses) {
        var e = farmStore.expenses[k];
        if (!e || !(e.date || '').startsWith(prevPrefix)) continue;
        if (e.category === 'Labour Salary' || e.category === 'Electricity / Utilities') {
          if (db) {
            db.ref('expenses').push({
              date: todayISO,
              category: e.category,
              title: e.title + ' (কপি)',
              amount: Number(e.amount) || 0,
              vendor: e.vendor || '',
              payMode: e.payMode || 'Cash',
              status: 'Paid'
            });
          }
          copied++;
        }
      }
      if (copied === 0) showAppToast('আগের মাসে কোনো বেতন বা বিদ্যুৎ বিল পাওয়া যায়নি।');
      else showAppToast(copied + ' টি স্থায়ী খরচ আজকের তারিখে কপি করা হয়েছে!');
    };

    window.showMonthlyExpenseStatement = function() {
      if (!window.currentExpYear) initExpenseFilters();
      var yr = window.currentExpYear;
      var mn = window.currentExpMonth;
      var prefix = yr + '-' + mn;
      var items = [];
      var catTotals = {};
      var grandTotal = 0;

      for (var k in farmStore.expenses) {
        var e = farmStore.expenses[k];
        if (e && (e.date || '').startsWith(prefix)) {
          items.push(e);
          var c = e.category || 'Other';
          var amt = Number(e.amount) || 0;
          catTotals[c] = (catTotals[c] || 0) + amt;
          grandTotal += amt;
        }
      }
      if (items.length === 0) {
        return showAppToast(mn + '/' + yr + ' মাসে কোনো খরচের রেকর্ড পাওয়া যায়নি।');
      }
      items.sort(function(a, b) { return parseDateToTime(a.date) - parseDateToTime(b.date); });

      document.body.setAttribute('data-print', 'invoice');
      setInvoiceWhatsAppPayload(null);
      getEl('invMainDocTitle').innerText = 'মাসিক খরচ রিপোর্ট / MONTHLY EXPENSE STATEMENT (' + mn + '/' + yr + ')';

      var catRows = '';
      for (var cat in catTotals) {
        var pct = grandTotal > 0 ? ((catTotals[cat] / grandTotal) * 100).toFixed(1) : '0.0';
        catRows += '<tr><td><strong>' + cat + '</strong></td><td>' + pct + '%</td><td style="text-align:right; font-weight:bold;">₹ ' + catTotals[cat].toLocaleString() + '</td></tr>';
      }

      var detRows = '';
      items.forEach(function(it) {
        detRows += '<tr><td>' + formatDateBR(it.date) + '</td><td>' + (it.category || '-') + '</td><td>' + (it.title || '-') + (it.vendor ? ' (' + it.vendor + ')' : '') + '</td><td>' + (it.payMode || 'Cash') + '</td><td style="text-align:right; font-weight:bold;">₹ ' + (Number(it.amount) || 0) + '</td></tr>';
      });

      getEl('invoiceDetails').innerHTML =
        '<div style="margin-bottom:12px;"><strong>খাত-ভিত্তিক সারসংক্ষেপ (Category Summary):</strong></div>' +
        '<table class="invoice-table" style="border:1px solid #ddd; width:100%; min-width:unset; margin-bottom:16px;">' +
          '<thead><tr style="background:#ffebee;"><th>খাত</th><th>অংশ (%)</th><th style="text-align:right;">মোট খরচ</th></tr></thead>' +
          '<tbody>' + catRows + '</tbody>' +
        '</table>' +
        '<div style="margin-bottom:8px;"><strong>তারিখভিত্তিক বিস্তারিত তালিকা:</strong></div>' +
        '<table class="invoice-table" style="border:1px solid #ddd; width:100%; min-width:unset;">' +
          '<thead><tr style="background:#f5f5f5;"><th>তারিখ</th><th>খাত</th><th>বিবরণ ও দোকান</th><th>মাধ্যম</th><th style="text-align:right;">টাকা</th></tr></thead>' +
          '<tbody>' + detRows + '</tbody>' +
        '</table>' +
        '<div style="text-align:right; margin-top:14px; font-size:16px; color:#c62828; font-weight:bold;">মাসিক সর্বমোট খরচ: ₹ ' + grandTotal.toLocaleString() + '</div>';

      getEl('invoiceModal').style.display = 'flex';
    };

    window.exportExpenses = function(format) {
      if (!window.currentExpYear) initExpenseFilters();
      var targetYear = window.currentExpYear;
      var targetMonth = window.currentExpMonth;
      var targetDate = window.specificExpDate;
      var catFilter = (getEl('expFilterCategory') ? getEl('expFilterCategory').value : '').trim();
      var searchQ = (getEl('expSearchInput') ? getEl('expSearchInput').value : '').trim().toLowerCase();

      var exportData = [];
      exportData.push(["Date", "Category", "Description", "Vendor/Paid To", "Payment Mode", "Status", "Amount (Rs)"]);

      var list = [];
      for (var k in farmStore.expenses) {
        var e = farmStore.expenses[k];
        if (!e || !e.date) continue;
        var match = false;
        if (targetDate) {
          if (e.date === targetDate) match = true;
        } else {
          if (e.date.substring(0, 4) === targetYear && e.date.substring(5, 7) === targetMonth) {
            match = true;
          }
        }
        if (match && (!catFilter || e.category === catFilter)) {
          var txt = ((e.title || '') + ' ' + (e.vendor || '')).toLowerCase();
          if (!searchQ || txt.includes(searchQ)) list.push(e);
        }
      }

      list.sort(function(a, b) { return parseDateToTime(b.date) - parseDateToTime(a.date); });

      if (list.length === 0) {
        showAppToast('বর্তমান ভিউতে এক্সপোর্ট করার মতো কোনো খরচের ডেটা নেই!');
        return;
      }

      list.forEach(function(e) {
        exportData.push([
          formatDateBR(e.date),
          (e.category || '-').replace(/,/g, ' '),
          (e.title || '-').replace(/,/g, ' '),
          (e.vendor || '-').replace(/,/g, ' '),
          (e.payMode || 'Cash').replace(/,/g, ' '),
          (e.status || 'Paid'),
          Number(e.amount) || 0
        ]);
      });

      var fileName = "Expense_Record_" + (targetDate ? targetDate : (targetYear + "_" + targetMonth));

      if (format === 'csv') {
        var csvContent = "data:text/csv;charset=utf-8,\uFEFF";
        exportData.forEach(function(rowArray) {
          csvContent += rowArray.join(",") + "\r\n";
        });
        var encodedUri = encodeURI(csvContent);
        var link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", fileName + ".csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else if (format === 'txt') {
        var txtContent = "data:text/plain;charset=utf-8,\uFEFF";
        exportData.forEach(function(rowArray) {
          txtContent += rowArray.join(" \t ") + "\r\n";
        });
        var encodedUri = encodeURI(txtContent);
        var link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", fileName + ".txt");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else if (format === 'doc') {
        var docHtml = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Expense Record</title></head><body><h2 style='color:#1b5e20;'>Nanda Dairy And Agro - Expense Record</h2><p><strong>Period/Date:</strong> " + (targetDate ? targetDate : (targetMonth + "/" + targetYear)) + "</p><table border='1' style='border-collapse:collapse; width:100%; text-align:left; font-family:sans-serif;'>";
        exportData.forEach(function(rowArray, idx) {
          docHtml += "<tr>";
          rowArray.forEach(function(cell) {
            if (idx === 0) docHtml += "<th style='padding:8px; background:#ffebee;'>" + cell + "</th>";
            else docHtml += "<td style='padding:8px;'>" + cell + "</td>";
          });
          docHtml += "</tr>";
        });
        docHtml += "</table></body></html>";
        var blob = new Blob(['\ufeff', docHtml], { type: 'application/msword' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = fileName + ".doc";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    };

    window.toggleExpenseDate = function(safeDt) {
      var row = getEl('exp-det-' + safeDt); var btn = getEl('exp-btn-' + safeDt);
      if (row) {
        if (row.style.display === 'none' || !row.style.display) { row.style.display = 'table-row'; if(btn) btn.innerText = 'সংকুচিত করুন ▲'; }
        else { row.style.display = 'none'; if(btn) btn.innerText = 'বিস্তারিত দেখুন ▼'; }
      }
    };

    var eExpKey = null;
    function editExpense(k) {
      var d = farmStore.expenses[k]; if (!d) return; eExpKey = k;
      var pdInfo = getExpensePaidAndDue(d);
      getEl('expDate').value = d.date || ''; getEl('expCategory').value = d.category || 'Other';
      getEl('expTitle').value = d.title || ''; getEl('expAmount').value = d.amount || '';
      if (getEl('expPaid')) getEl('expPaid').value = pdInfo.paid;
      if (getEl('expDue')) getEl('expDue').value = pdInfo.due;
      if (getEl('expVendor')) getEl('expVendor').value = d.vendor || '';
      if (getEl('expPayMode')) getEl('expPayMode').value = d.payMode || 'Cash';
      if (getEl('expStatus')) getEl('expStatus').value = d.status || (pdInfo.due === 0 ? 'Paid' : (pdInfo.paid > 0 ? 'Partial' : 'Unpaid'));
      getEl('expSubmitBtn').innerText = 'Update Expense'; getEl('expCancelBtn').style.display = 'inline-flex';
      switchTab('expenses', document.querySelectorAll('nav button')[10]);
    }
    function cancelExpenseEdit() {
      eExpKey = null; getEl('expTitle').value = ''; getEl('expAmount').value = '';
      if (getEl('expPaid')) getEl('expPaid').value = '';
      if (getEl('expDue')) getEl('expDue').value = '0';
      if (getEl('expVendor')) getEl('expVendor').value = '';
      if (getEl('expPayMode')) getEl('expPayMode').value = 'Cash';
      if (getEl('expStatus')) getEl('expStatus').value = 'Paid';
      getEl('expSubmitBtn').innerText = 'Save Expense'; getEl('expCancelBtn').style.display = 'none';
    }
    function saveExpense() {
      var title = (getEl('expTitle').value || '').trim(), amt = parseFloat(getEl('expAmount').value)||0, dt = getEl('expDate').value;
      if (!title || !amt || !dt) return showAppToast('সকল তথ্য দিন!');
      var paidRaw = getEl('expPaid') ? getEl('expPaid').value : '';
      var paidAmt = (paidRaw === '') ? amt : (parseFloat(paidRaw) || 0);
      if (paidAmt > amt) paidAmt = amt;
      var dueAmt = Math.max(0, amt - paidAmt);
      var statusVal = dueAmt === 0 ? 'Paid' : (paidAmt > 0 ? 'Partial' : 'Unpaid');

      var data = {
        date: dt,
        category: getEl('expCategory').value,
        title: title,
        amount: amt,
        paidAmount: paidAmt,
        dueAmount: dueAmt,
        vendor: getEl('expVendor') ? getEl('expVendor').value.trim() : '',
        payMode: getEl('expPayMode') ? getEl('expPayMode').value : 'Cash',
        status: statusVal
      };
      if (db) eExpKey ? db.ref('expenses/' + eExpKey).update(data) : db.ref('expenses').push(data);
      showAppToast('খরচ সফলভাবে সেভ হয়েছে!');
      cancelExpenseEdit();
    }

    function renderGroupedExpenseTable() {
      var body = getEl('expenseGroupTableBody');
      if (!body) return;

      if (!window.currentExpYear) {
        initExpenseFilters();
      }

      var targetYear = window.currentExpYear;
      var targetMonth = window.currentExpMonth;
      var targetDate = window.specificExpDate;
      var catFilter = (getEl('expFilterCategory') ? getEl('expFilterCategory').value : '').trim();
      var searchQ = (getEl('expSearchInput') ? getEl('expSearchInput').value : '').trim().toLowerCase();

      var dateGroups = {}, totalExpAll = 0;
      var monthTotal = 0;
      var catSum = { 'Feed & Fodder': 0, 'Medicine & Health': 0, 'Labour Salary': 0, 'Electricity / Utilities': 0, 'Other': 0 };

      for (var k in farmStore.expenses) {
        var e = farmStore.expenses[k];
        if (!e) continue;
        var dtISO = (e.date || '').trim();
        var dtBR = formatDateBR(dtISO) || 'Unknown';
        var amt = Number(e.amount) || 0;
        totalExpAll += amt;

        var inPeriod = false;
        if (targetDate) {
          if (dtISO === targetDate) inPeriod = true;
        } else if (dtISO) {
          if (dtISO.substring(0, 4) === targetYear && dtISO.substring(5, 7) === targetMonth) {
            inPeriod = true;
          }
        }

        if (inPeriod) {
          monthTotal += amt;
          var catKey = catSum.hasOwnProperty(e.category) ? e.category : 'Other';
          catSum[catKey] += amt;

          var catMatch = !catFilter || (e.category === catFilter);
          var srchTxt = ((e.title || '') + ' ' + (e.vendor || '')).toLowerCase();
          var srchMatch = !searchQ || srchTxt.includes(searchQ);

          if (catMatch && srchMatch) {
            var pdObj = getExpensePaidAndDue(e);
            if (!dateGroups[dtBR]) dateGroups[dtBR] = { date: dtBR, dateISO: dtISO, total: 0, unpaid: 0, items: [] };
            dateGroups[dtBR].total += amt;
            dateGroups[dtBR].unpaid += pdObj.due;
            dateGroups[dtBR].items.push({ key: k, data: e });
          }
        }
      }

      var catGrid = getEl('expCategorySummaryGrid');
      if (catGrid) {
        var cgHtml = '';
        Object.keys(catSum).forEach(function(cName) {
          var cPct = monthTotal > 0 ? ((catSum[cName] / monthTotal) * 100).toFixed(1) : '0.0';
          cgHtml += '<div style="background:#f8faf9; border:1px solid #e0e0e0; border-left:4px solid var(--primary); border-radius:8px; padding:8px 10px;">' +
            '<div style="font-size:11px; color:#555; font-weight:600; display:flex; justify-content:space-between;"><span>' + cName + '</span><span style="color:var(--primary);">' + cPct + '%</span></div>' +
            '<div style="font-size:15px; font-weight:700; color:#c62828; margin-top:2px;">₹ ' + catSum[cName].toLocaleString() + '</div>' +
          '</div>';
        });
        catGrid.innerHTML = cgHtml;
      }

      var bInput = getEl('expMonthlyBudgetInput');
      var savedBudget = 0;
      try { savedBudget = parseFloat(localStorage.getItem('nanda_exp_monthly_budget')) || 0; } catch(ex) {}
      if (bInput && !bInput.value && savedBudget > 0) bInput.value = savedBudget;
      var activeBudget = parseFloat(bInput ? bInput.value : 0) || savedBudget;
      var bTextEl = getEl('expBudgetStatusText');
      if (bTextEl) {
        if (activeBudget > 0) {
          var pct = Math.round((monthTotal / activeBudget) * 100);
          if (pct >= 100) {
            bTextEl.innerHTML = '<span style="color:#c62828;">⚠️ বাজেট অতিক্রান্ত! (₹ ' + monthTotal.toLocaleString() + ' / ₹ ' + activeBudget.toLocaleString() + ' — ' + pct + '%)</span>';
          } else if (pct >= 80) {
            bTextEl.innerHTML = '<span style="color:#e65100;">⏳ বাজেটের ' + pct + '% ব্যবহৃত (₹ ' + monthTotal.toLocaleString() + ' / ₹ ' + activeBudget.toLocaleString() + ')</span>';
          } else {
            bTextEl.innerHTML = '<span style="color:#2e7d32;">✔ বাজেটের মধ্যে আছে (' + pct + '% — ₹ ' + monthTotal.toLocaleString() + ' / ₹ ' + activeBudget.toLocaleString() + ')</span>';
          }
        } else {
          bTextEl.innerText = 'নির্বাচিত মাসের মোট খরচ: ₹ ' + monthTotal.toLocaleString();
        }
      }

      if (getEl('dash-total-exp') && (!window.currentDashMonth || (window.currentDashMonth === 'ALL' && !window.specificDashDate))) {
        getEl('dash-total-exp').innerText = '₹ ' + totalExpAll.toLocaleString();
      }
      if (getEl('rep-expenses')) getEl('rep-expenses').innerText = '₹ ' + totalExpAll.toLocaleString();
      calcNet();
      renderVendorDueTable();
      renderLabourTable();

      var sortedDates = Object.keys(dateGroups).sort(function(a, b) { return parseDateToTime(dateGroups[b].dateISO) - parseDateToTime(dateGroups[a].dateISO); });
      if (sortedDates.length === 0) {
        body.innerHTML = '';
        if (getEl('expenseNoData')) getEl('expenseNoData').style.display = 'block';
        return;
      }
      if (getEl('expenseNoData')) getEl('expenseNoData').style.display = 'none';

      var html = '';
      sortedDates.forEach(function(dt) {
        var group = dateGroups[dt], safeDt = dt.replace(/[^a-zA-Z0-9]/g, '_');
        var unpaidBadge = group.unpaid > 0 ? '<span class="badge badge-danger">₹ ' + group.unpaid.toLocaleString() + ' বাকি</span>' : '<span class="badge badge-success">পরিশোধ</span>';
        html += '<tr style="background:#fff; cursor:pointer;" onclick="toggleExpenseDate(\'' + safeDt + '\')"><td><strong>📅 ' + dt + '</strong></td><td><strong style="color:var(--danger);">₹ ' + group.total.toLocaleString() + '</strong></td><td>' + unpaidBadge + '</td><td>' + group.items.length + ' টি এন্ট্রি</td><td><button class="action-btn btn-info" id="exp-btn-' + safeDt + '" onclick="event.stopPropagation(); toggleExpenseDate(\'' + safeDt + '\')">বিস্তারিত দেখুন ▼</button></td></tr>';
        html += '<tr id="exp-det-' + safeDt + '" style="display:none; background:#fff8f8;"><td colspan="5" style="padding:12px;"><div style="background:white; border:1px solid #ffcdd2; border-radius:8px; padding:12px;"><table style="width:100%; font-size:12px;"><thead><tr style="background:#ffebee;"><th>খাত</th><th>বিবরণ ও দোকান</th><th>মাধ্যম ও স্ট্যাটাস</th><th>টাকা</th><th>অ্যাকশন</th></tr></thead><tbody>';
        group.items.forEach(function(item) {
          var d = item.data;
          var pd = getExpensePaidAndDue(d);
          var stBadge = '';
          if (pd.due > 0) {
            var lblTxt = pd.paid > 0 ? 'Partial (বাকি ₹' + pd.due + ')' : 'Unpaid (বাকি ₹' + pd.due + ')';
            stBadge = '<span class="badge badge-danger">' + lblTxt + '</span> <button class="action-btn" style="background:#2e7d32; color:white; padding:2px 6px; font-size:10px;" onclick="markExpensePaid(\'' + item.key + '\')">✔ পূর্ণ পরিশোধ</button>';
          } else {
            stBadge = '<span class="badge badge-success">Paid</span>';
          }
          var amtCol = '<strong style="color:var(--danger);">₹ ' + pd.total + '</strong>' + (pd.due > 0 ? '<br><small style="color:green;">জমা: ₹' + pd.paid + '</small>' : '');
          html += '<tr><td>' + (d.category || '-') + '</td><td><strong>' + (d.title || '-') + '</strong>' + (d.vendor ? '<br><small style="color:#666;">দোকান/ব্যক্তি: ' + d.vendor + '</small>' : '') + '</td><td>' + (d.payMode || 'Cash') + '<br>' + stBadge + '</td><td>' + amtCol + '</td><td><button class="action-btn btn-info" onclick="editExpense(\'' + item.key + '\')">Edit</button><button class="action-btn btn-danger" onclick="deleteRecord(\'expenses\',\'' + item.key + '\')">Delete</button></td></tr>';
        });
        html += '</tbody></table></div></td></tr>';
      });
      body.innerHTML = html;
    }

    window.renderVendorDueTable = function() {
      var body = getEl('vendorDueTableBody');
      var badge = getEl('totalVendorDueBadge');
      var noData = getEl('vendorDueNoData');
      var vList = getEl('vendorNameList');

      var vendorMap = {};
      var allVendorsSet = {};
      var grandDue = 0;

      for (var k in farmStore.expenses) {
        var e = farmStore.expenses[k];
        if (!e) continue;
        var vName = (e.vendor || '').trim();
        if (vName) allVendorsSet[vName] = true;
        var pd = getExpensePaidAndDue(e);
        if (pd.due > 0) {
          var dispName = vName || 'অজানা দোকান / ব্যক্তি';
          var vKey = dispName.toLowerCase();
          if (!vendorMap[vKey]) {
            vendorMap[vKey] = { name: dispName, totalBill: 0, totalPaid: 0, totalDue: 0, items: [] };
          }
          vendorMap[vKey].totalBill += pd.total;
          vendorMap[vKey].totalPaid += pd.paid;
          vendorMap[vKey].totalDue += pd.due;
          vendorMap[vKey].items.push({ key: k, data: e, pd: pd });
          grandDue += pd.due;
        }
      }

      if (vList) {
        var dlHtml = '';
        Object.keys(allVendorsSet).sort().forEach(function(vn) {
          dlHtml += '<option value="' + vn + '">';
        });
        vList.innerHTML = dlHtml;
      }

      if (badge) {
        badge.innerText = 'মোট বাকি: ₹ ' + grandDue.toLocaleString();
        badge.className = grandDue > 0 ? 'badge badge-danger' : 'badge badge-success';
      }

      if (!body) return;
      var vKeys = Object.keys(vendorMap);
      if (vKeys.length === 0) {
        body.innerHTML = '';
        if (noData) noData.style.display = 'block';
        return;
      }
      if (noData) noData.style.display = 'none';

      vKeys.sort(function(a, b) { return vendorMap[b].totalDue - vendorMap[a].totalDue; });

      var html = '';
      vKeys.forEach(function(vk) {
        var v = vendorMap[vk];
        html += '<tr>' +
          '<td><strong>🏪 ' + v.name + '</strong> <small style="color:#666;">(' + v.items.length + 'টি বিল)</small></td>' +
          '<td>₹ ' + v.totalBill.toLocaleString() + '</td>' +
          '<td style="color:green; font-weight:600;">₹ ' + v.totalPaid.toLocaleString() + '</td>' +
          '<td style="color:#c62828; font-weight:bold; font-size:14px;">₹ ' + v.totalDue.toLocaleString() + '</td>' +
          '<td><button class="action-btn" style="background:#1b5e20; color:white; padding:6px 12px;" onclick="openVendorPayModal(\'' + encodeURIComponent(v.name) + '\', ' + v.totalDue + ')">💳 বাকি পরিশোধ</button></td>' +
        '</tr>';
      });
      body.innerHTML = html;
    };

    window._activePayVendorName = '';
    window.openVendorPayModal = function(encName, totalDue) {
      var vName = decodeURIComponent(encName);
      window._activePayVendorName = vName;
      if (getEl('vendorPayModalDesc')) {
        getEl('vendorPayModalDesc').innerHTML = 'দোকান / ব্যক্তি: <strong>' + vName + '</strong><br>বর্তমান মোট বাকি: <strong style="color:#c62828;">₹ ' + Number(totalDue).toLocaleString() + '</strong>';
      }
      if (getEl('vendorPayDate')) getEl('vendorPayDate').value = new Date().toISOString().split('T')[0];
      if (getEl('vendorPayAmount')) getEl('vendorPayAmount').value = totalDue;
      if (getEl('vendorPayModal')) getEl('vendorPayModal').style.display = 'flex';
    };

    window.closeVendorPayModal = function() {
      window._activePayVendorName = '';
      if (getEl('vendorPayModal')) getEl('vendorPayModal').style.display = 'none';
    };

    window.confirmVendorPayment = function() {
      var vName = window._activePayVendorName;
      var amt = parseFloat(getEl('vendorPayAmount') ? getEl('vendorPayAmount').value : 0) || 0;
      var payMode = getEl('vendorPayMode') ? getEl('vendorPayMode').value : 'Cash';
      if (!vName || amt <= 0) return showAppToast('সঠিক টাকার পরিমাণ দিন!');

      var vLower = vName.toLowerCase();
      var unpaidList = [];
      for (var k in farmStore.expenses) {
        var e = farmStore.expenses[k];
        if (!e) continue;
        var eVendor = ((e.vendor || '').trim() || 'অজানা দোকান / ব্যক্তি').toLowerCase();
        if (eVendor === vLower) {
          var pd = getExpensePaidAndDue(e);
          if (pd.due > 0) {
            unpaidList.push({ key: k, data: e, pd: pd });
          }
        }
      }
      unpaidList.sort(function(a, b) { return parseDateToTime(a.data.date) - parseDateToTime(b.data.date); });

      var rem = amt;
      unpaidList.forEach(function(item) {
        if (rem <= 0) return;
        var payNow = Math.min(rem, item.pd.due);
        rem -= payNow;
        var newPaid = item.pd.paid + payNow;
        var newDue = Math.max(0, item.pd.total - newPaid);
        var newStatus = newDue === 0 ? 'Paid' : 'Partial';
        if (db) {
          db.ref('expenses/' + item.key).update({
            paidAmount: newPaid,
            dueAmount: newDue,
            status: newStatus,
            payMode: payMode
          });
        }
      });

      closeVendorPayModal();
      showAppToast(vName + '-কে ₹ ' + amt.toLocaleString() + ' সফলভাবে পরিশোধ করা হয়েছে!');
    };

    window.saveLabour = function() {
      var name = (getEl('labName') ? getEl('labName').value : '').trim();
      var salary = parseFloat(getEl('labSalary') ? getEl('labSalary').value : 0) || 0;
      if (!name || salary <= 0) return showAppToast('কর্মচারীর নাম ও মাসিক বেতন দিন!');
      var data = {
        name: name,
        phone: getEl('labPhone') ? getEl('labPhone').value.trim() : '',
        salary: salary,
        joinDate: getEl('labJoinDate') ? getEl('labJoinDate').value : ''
      };
      if (db) db.ref('labours').push(data);
      ['labName','labPhone','labSalary'].forEach(function(id) { if (getEl(id)) getEl(id).value = ''; });
      showAppToast('কর্মচারী সফলভাবে সেভ হয়েছে!');
    };

    window.saveLabourPayment = function() {
      var wKey = getEl('labPayWorker') ? getEl('labPayWorker').value : '';
      var dt = getEl('labPayDate') ? getEl('labPayDate').value : '';
      var pType = getEl('labPayType') ? getEl('labPayType').value : 'Advance';
      var amt = parseFloat(getEl('labPayAmount') ? getEl('labPayAmount').value : 0) || 0;
      var note = getEl('labPayNote') ? getEl('labPayNote').value.trim() : '';

      if (!wKey || !dt || amt <= 0) return showAppToast('কর্মচারী, তারিখ ও টাকার পরিমাণ দিন!');
      var wObj = farmStore.labours ? farmStore.labours[wKey] : null;
      var wName = wObj ? wObj.name : 'Labour';

      if (db) {
        db.ref('labourPayments').push({
          workerKey: wKey,
          workerName: wName,
          date: dt,
          type: pType,
          amount: amt,
          note: note
        });
        db.ref('expenses').push({
          date: dt,
          category: 'Labour Salary',
          title: (pType === 'Advance' ? 'অগ্রিম (Advance): ' : 'বেতন (Salary): ') + wName + (note ? ' - ' + note : ''),
          amount: amt,
          vendor: wName,
          payMode: 'Cash',
          status: 'Paid'
        });
      }
      if (getEl('labPayAmount')) getEl('labPayAmount').value = '';
      if (getEl('labPayNote')) getEl('labPayNote').value = '';
      showAppToast(wName + '-এর ' + pType + ' সেভ ও খরচে যোগ করা হয়েছে!');
    };

    // Feature 8: Daily Labour Attendance (P / H / A)
    window.markLabourAttendance = function(workerKey, status) {
      var dt = (getEl('labAttDate') && getEl('labAttDate').value) ? getEl('labAttDate').value : new Date().toISOString().split('T')[0];
      if (!workerKey || !dt) return;
      if (db) {
        db.ref('labourAttendance/' + dt + '/' + workerKey).set(status);
      } else {
        if (!farmStore.labourAttendance[dt]) farmStore.labourAttendance[dt] = {};
        farmStore.labourAttendance[dt][workerKey] = status;
        renderLabourAttendancePanel();
        renderLabourTable();
      }
      showAppToast('হাজিরা (' + status + ') সেভ হয়েছে!');
    };

    window.renderLabourAttendancePanel = function() {
      var panel = getEl('labourAttendancePanel');
      if (!panel) return;
      var dt = (getEl('labAttDate') && getEl('labAttDate').value) ? getEl('labAttDate').value : new Date().toISOString().split('T')[0];
      var dayRec = (farmStore.labourAttendance && farmStore.labourAttendance[dt]) ? farmStore.labourAttendance[dt] : {};
      var keys = Object.keys(farmStore.labours || {});
      if (keys.length === 0) {
        panel.innerHTML = '<div style="grid-column:1/-1; color:#666; font-size:12.5px;">হাজিরা নেওয়ার জন্য আগে কর্মচারী সেভ করুন।</div>';
        return;
      }
      panel.innerHTML = keys.map(function(lk) {
        var w = farmStore.labours[lk];
        if (!w) return '';
        var cur = dayRec[lk] || '';
        return '<div style="background:white; border:1px solid #bbdefb; border-radius:8px; padding:10px; display:flex; justify-content:space-between; align-items:center; gap:8px;">' +
          '<div><strong style="font-size:13px;">👷 ' + w.name + '</strong><br><small style="color:#666;">' + (cur ? ('স্ট্যাটাস: ' + cur) : 'হাজিরা বাকি') + '</small></div>' +
          '<div style="white-space:nowrap;">' +
            '<button type="button" class="att-btn ' + (cur === 'P' ? 'active-P' : '') + '" onclick="markLabourAttendance(\'' + lk + '\', \'P\')">P</button>' +
            '<button type="button" class="att-btn ' + (cur === 'H' ? 'active-H' : '') + '" onclick="markLabourAttendance(\'' + lk + '\', \'H\')">H</button>' +
            '<button type="button" class="att-btn ' + (cur === 'A' ? 'active-A' : '') + '" onclick="markLabourAttendance(\'' + lk + '\', \'A\')">A</button>' +
          '</div>' +
        '</div>';
      }).join('');
    };

    window.toggleLabourHistory = function(subId, btnEl) {
      var row = getEl(subId);
      if (!row) return;
      if (row.style.display === 'none') {
        row.style.display = 'table-row';
        btnEl.innerText = 'সংকুচিত ▲';
      } else {
        row.style.display = 'none';
        btnEl.innerText = 'ইতিহাস ▼';
      }
    };

    window.renderLabourTable = function() {
      var body = getEl('labourTableBody');
      var sel = getEl('labPayWorker');
      if (!body) return;

      if (!window.currentExpYear) initExpenseFilters();
      var prefix = window.currentExpYear + '-' + window.currentExpMonth;
      var daysInMonth = new Date(parseInt(window.currentExpYear), parseInt(window.currentExpMonth), 0).getDate() || 30;

      renderLabourAttendancePanel();

      if (sel) {
        var curVal = sel.value;
        var optHtml = '<option value="">কর্মচারী বেছে নিন</option>';
        for (var lk in farmStore.labours) {
          var lb = farmStore.labours[lk];
          if (lb && lb.name) optHtml += '<option value="' + lk + '">' + lb.name + ' (₹ ' + (lb.salary || 0) + ')</option>';
        }
        sel.innerHTML = optHtml;
        if (curVal) sel.value = curVal;
      }

      var keys = Object.keys(farmStore.labours || {});
      if (keys.length === 0) {
        body.innerHTML = '';
        if (getEl('labourNoData')) getEl('labourNoData').style.display = 'block';
        return;
      }
      if (getEl('labourNoData')) getEl('labourNoData').style.display = 'none';

      var html = '';
      keys.forEach(function(lk, idx) {
        var w = farmStore.labours[lk];
        if (!w) return;
        var monAdv = 0, monSal = 0, historyList = [];
        for (var pk in farmStore.labourPayments) {
          var p = farmStore.labourPayments[pk];
          if (p && p.workerKey === lk) {
            if ((p.date || '').startsWith(prefix)) {
              if (p.type === 'Advance') monAdv += Number(p.amount) || 0;
              else monSal += Number(p.amount) || 0;
            }
            historyList.push({ key: pk, data: p });
          }
        }

        // Monthly Attendance summary
        var pCnt = 0, hCnt = 0, aCnt = 0;
        for (var attDt in farmStore.labourAttendance) {
          if (attDt.startsWith(prefix) && farmStore.labourAttendance[attDt] && farmStore.labourAttendance[attDt][lk]) {
            var st = farmStore.labourAttendance[attDt][lk];
            if (st === 'P') pCnt++;
            else if (st === 'H') hCnt++;
            else if (st === 'A') aCnt++;
          }
        }
        var totalMarked = pCnt + hCnt + aCnt;
        var effDays = pCnt + (hCnt * 0.5);
        var baseSalary = Number(w.salary) || 0;
        var estEarned = totalMarked > 0 ? Math.round((baseSalary / daysInMonth) * effDays) : baseSalary;
        var remPayable = Math.max(0, estEarned - (monAdv + monSal));
        var subId = 'sub_lab_' + idx;

        var attDisplay = totalMarked > 0
          ? ('<span class="badge badge-success">P:' + pCnt + '</span> <span class="badge badge-warning">H:' + hCnt + '</span> <span class="badge badge-danger">A:' + aCnt + '</span><br><small style="color:#555;">মোট দিন: ' + effDays + '</small>')
          : '<span style="color:#888;">হাজিরা নেই</span>';

        html += '<tr style="background:#fafafa;">' +
          '<td><strong>👷 ' + w.name + '</strong>' + (w.phone ? '<br><small style="color:#666;">📞 ' + w.phone + '</small>' : '') + '</td>' +
          '<td><strong>₹ ' + baseSalary.toLocaleString() + '</strong></td>' +
          '<td>' + attDisplay + '</td>' +
          '<td style="color:#0277bd; font-weight:bold;">₹ ' + estEarned.toLocaleString() + (totalMarked === 0 ? '<br><small style="color:#888;">(পূর্ণ বেতন)</small>' : '') + '</td>' +
          '<td><span style="color:#e65100;">অগ্রিম: ₹' + monAdv.toLocaleString() + '</span><br><span style="color:#2e7d32;">বেতন: ₹' + monSal.toLocaleString() + '</span></td>' +
          '<td style="color:#c62828; font-weight:bold;">₹ ' + remPayable.toLocaleString() + '</td>' +
          '<td>' +
            '<button class="action-btn btn-info" onclick="toggleLabourHistory(\'' + subId + '\', this)">ইতিহাস ▼</button>' +
            '<button class="action-btn btn-danger" onclick="deleteRecord(\'labours\',\'' + lk + '\')">Delete</button>' +
          '</td>' +
        '</tr>';

        historyList.sort(function(a, b) { return parseDateToTime(b.data.date) - parseDateToTime(a.data.date); });
        html += '<tr id="' + subId + '" style="display:none; background:#fffdf9;"><td colspan="7" style="padding:10px 14px;">' +
          '<table style="width:100%; font-size:12px; background:white; border:1px solid #ffe0b2;">' +
            '<thead><tr style="background:#fff3e0;"><th>তারিখ</th><th>ধরন</th><th>টাকা</th><th>নোট</th><th>অ্যাকশন</th></tr></thead><tbody>';
        if (historyList.length === 0) {
          html += '<tr><td colspan="5" style="text-align:center; color:#888;">কোনো পেমেন্ট ইতিহাস নেই।</td></tr>';
        } else {
          historyList.forEach(function(h) {
            html += '<tr><td>' + formatDateBR(h.data.date) + '</td><td><span class="badge ' + (h.data.type === 'Advance' ? 'badge-warning' : 'badge-success') + '">' + h.data.type + '</span></td><td><strong>₹ ' + h.data.amount + '</strong></td><td>' + (h.data.note || '-') + '</td><td><button class="action-btn btn-danger" style="padding:2px 6px; font-size:10px;" onclick="deleteRecord(\'labourPayments\',\'' + h.key + '\')">Delete</button></td></tr>';
          });
        }
        html += '</tbody></table></td></tr>';
      });
      body.innerHTML = html;
    };

    var eStkKey = null;
    function editStock(k) {
      var d = farmStore.stock[k]; if (!d) return; eStkKey = k;
      getEl('stkName').value = d.name || '';
      if (getEl('stkCategory')) getEl('stkCategory').value = d.category || 'Feed & Fodder';
      getEl('stkQty').value = d.qty || '';
      getEl('stkUnit').value = d.unit || 'kg';
      if (getEl('stkCost')) getEl('stkCost').value = d.unitCost || '';
      getEl('stkAlert').value = d.alertLevel || '';
      if (getEl('stkExpiry')) getEl('stkExpiry').value = d.expiry || '';
      getEl('stkSubmitBtn').innerText = 'Update Stock'; getEl('stkCancelBtn').style.display = 'inline-flex';
      switchTab('stock', document.querySelectorAll('nav button')[11]);
    }
    function cancelStockEdit() {
      eStkKey = null; getEl('stkName').value = ''; getEl('stkQty').value = ''; getEl('stkAlert').value = '';
      if (getEl('stkCost')) getEl('stkCost').value = '';
      if (getEl('stkExpiry')) getEl('stkExpiry').value = '';
      getEl('stkSubmitBtn').innerText = 'Save Stock'; getEl('stkCancelBtn').style.display = 'none';
    }
    function saveStock() {
      var name = (getEl('stkName').value || '').trim(); if (!name) return showAppToast('নাম দিন!');
      var qty = parseFloat(getEl('stkQty').value) || 0;
      var unitCost = parseFloat(getEl('stkCost') ? getEl('stkCost').value : 0) || 0;
      var category = getEl('stkCategory') ? getEl('stkCategory').value : 'Feed & Fodder';
      var expiry = getEl('stkExpiry') ? getEl('stkExpiry').value : '';
      var data = {
        name: name,
        category: category,
        qty: qty,
        unit: getEl('stkUnit').value,
        unitCost: unitCost,
        alertLevel: parseFloat(getEl('stkAlert').value) || 0,
        expiry: expiry
      };
      if (db) {
        if (eStkKey) {
          db.ref('stock/' + eStkKey).update(data);
        } else {
          db.ref('stock').push(data);
          if (qty > 0) {
            db.ref('stockLogs').push({
              date: new Date().toISOString().split('T')[0],
              itemName: name,
              category: category,
              type: 'In',
              qty: qty,
              unit: data.unit,
              unitCost: unitCost,
              totalValue: parseFloat((qty * unitCost).toFixed(2)),
              vendor: '',
              note: 'প্রাথমিক স্টক এন্ট্রি'
            });
          }
        }
      }
      showAppToast('স্টক সফলভাবে সেভ হয়েছে!');
      cancelStockEdit();
    }

    window.renderStockTable = function() {
      var body = getEl('stockTableBody');
      var sumGrid = getEl('stockSummaryGrid');
      if (!body) return;

      var catFilter = (getEl('stkFilterCategory') ? getEl('stkFilterCategory').value : '').trim();
      var searchQ = (getEl('stkSearchInput') ? getEl('stkSearchInput').value : '').trim().toLowerCase();

      var totalItems = 0, totalValuation = 0, lowCount = 0, expCount = 0;
      var html = '';

      for (var k in farmStore.stock) {
        var d = farmStore.stock[k];
        if (!d) continue;
        totalItems++;
        var qty = Number(d.qty) || 0;
        var uCost = Number(d.unitCost) || 0;
        var val = qty * uCost;
        totalValuation += val;

        var isLow = qty <= (Number(d.alertLevel) || 0);
        if (isLow) lowCount++;

        var expBadge = '-';
        if (d.expiry) {
          var eDiff = getDaysDifferenceFromToday(d.expiry);
          if (eDiff !== null && eDiff < 0) {
            expCount++;
            expBadge = '<span class="badge badge-danger">' + formatDateBR(d.expiry) + ' (Expired)</span>';
          } else if (eDiff !== null && eDiff <= 30) {
            expCount++;
            expBadge = '<span class="badge badge-warning">' + formatDateBR(d.expiry) + ' (' + eDiff + 'd)</span>';
          } else {
            expBadge = formatDateBR(d.expiry);
          }
        }

        var cat = d.category || 'Feed & Fodder';
        if (catFilter && cat !== catFilter) continue;
        if (searchQ && !(d.name || '').toLowerCase().includes(searchQ)) continue;

        html += '<tr>' +
          '<td><strong>' + (d.name || '-') + '</strong><br><small style="color:#666;">' + cat + '</small></td>' +
          '<td style="color:' + (isLow ? 'red' : '#1b5e20') + '; font-weight:bold;">' + qty + ' ' + (d.unit || '') + (isLow ? ' <span class="badge badge-danger">Low</span>' : '') + '</td>' +
          '<td>₹ ' + uCost + ' / ' + (d.unit || '') + '<br><strong style="color:#0288d1;">মোট: ₹ ' + Math.round(val).toLocaleString() + '</strong></td>' +
          '<td>' + expBadge + '</td>' +
          '<td>' + (d.alertLevel || 0) + '</td>' +
          '<td style="white-space:nowrap;">' +
            '<button class="action-btn" style="background:#2e7d32; color:white;" onclick="openStockMoveModal(\'' + k + '\', \'In\')">+ In</button>' +
            '<button class="action-btn btn-warning" onclick="openStockMoveModal(\'' + k + '\', \'Out\')">- Out</button>' +
            '<button class="action-btn btn-info" onclick="editStock(\'' + k + '\')">Edit</button>' +
            '<button class="action-btn btn-danger" onclick="deleteRecord(\'stock\',\'' + k + '\')">Delete</button>' +
          '</td>' +
        '</tr>';
      }
      body.innerHTML = html || '<tr><td colspan="6" style="text-align:center; color:#888;">কোনো স্টক আইটেম পাওয়া যায়নি।</td></tr>';

      if (sumGrid) {
        sumGrid.innerHTML =
          '<div style="background:#e8f5e9; padding:10px; border-radius:8px; border-left:4px solid #1b5e20;"><small style="color:#555;">মোট আইটেম</small><div style="font-size:18px; font-weight:bold; color:#1b5e20;">' + totalItems + ' টি</div></div>' +
          '<div style="background:#e3f2fd; padding:10px; border-radius:8px; border-left:4px solid #0288d1;"><small style="color:#555;">মোট স্টক মূল্য</small><div style="font-size:18px; font-weight:bold; color:#0288d1;">₹ ' + Math.round(totalValuation).toLocaleString() + '</div></div>' +
          '<div style="background:#fff3e0; padding:10px; border-radius:8px; border-left:4px solid #f57c00;"><small style="color:#555;">লো স্টক (Low)</small><div style="font-size:18px; font-weight:bold; color:#e65100;">' + lowCount + ' টি</div></div>' +
          '<div style="background:#ffebee; padding:10px; border-radius:8px; border-left:4px solid #d32f2f;"><small style="color:#555;">মেয়াদ শেষ / আসন্ন</small><div style="font-size:18px; font-weight:bold; color:#c62828;">' + expCount + ' টি</div></div>';
      }

      // Feature: Feed Stock Days-Left Forecast
      var fBanner = getEl('feedForecastBanner');
      if (fBanner) {
        var feedStockKg = 0;
        for (var fsk in farmStore.stock) {
          var fst = farmStore.stock[fsk];
          if (!fst) continue;
          var nmL = String(fst.name || '').toLowerCase();
          if (nmL.includes('cattle feed') || nmL.includes('pellet') || nmL.includes('ফিড') || (fst.category === 'Feed & Fodder' && fst.unit === 'kg')) {
            feedStockKg += (Number(fst.qty) || 0);
          }
        }
        var dayFeedMap = {};
        for (var rtk in farmStore.feedRations) {
          var rt = farmStore.feedRations[rtk];
          if (rt && rt.date && Number(rt.pellet) > 0) {
            dayFeedMap[rt.date] = (dayFeedMap[rt.date] || 0) + (Number(rt.pellet) || 0);
          }
        }
        var recentDays = Object.keys(dayFeedMap).sort().reverse().slice(0, 14);
        var avgDailyFeed = 0;
        if (recentDays.length > 0) {
          var sumF = 0;
          recentDays.forEach(function(dKey) { sumF += dayFeedMap[dKey]; });
          avgDailyFeed = sumF / recentDays.length;
        }
        if (feedStockKg > 0 && avgDailyFeed > 0) {
          var daysLeft = Math.floor(feedStockKg / avgDailyFeed);
          var fBg = daysLeft <= 5 ? '#ffebee' : (daysLeft <= 10 ? '#fff3e0' : '#e8f5e9');
          var fCol = daysLeft <= 5 ? '#c62828' : (daysLeft <= 10 ? '#e65100' : '#1b5e20');
          fBanner.innerHTML = '<div style="background:' + fBg + '; border:1px solid ' + fCol + '; border-radius:8px; padding:10px 14px; font-size:13px; color:' + fCol + '; font-weight:600; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">' +
            '<span>🌾 গো-খাদ্য পূর্বাভাস (Feed Forecast): বর্তমান ফিড স্টক <strong>' + feedStockKg.toFixed(1) + ' kg</strong> (দৈনিক গড় খরচ: ' + avgDailyFeed.toFixed(1) + ' kg/দিন)</span>' +
            '<span>⏳ আনুমানিক চলবে: <strong style="font-size:14.5px;">প্রায় ' + daysLeft + ' দিন</strong></span>' +
          '</div>';
        } else {
          fBanner.innerHTML = '';
        }
      }
    };

    window._activeStockMove = null;
    window.openStockMoveModal = function(stkKey, moveType) {
      var d = farmStore.stock[stkKey];
      if (!d) return;
      window._activeStockMove = { key: stkKey, type: moveType };
      getEl('stkMoveTitle').innerText = moveType === 'In' ? '➕ নতুন স্টক যোগ (Stock In)' : '➖ স্টক ব্যবহার (Stock Out)';
      getEl('stkMoveDesc').innerHTML = 'আইটেম: <strong>' + d.name + '</strong> | বর্তমান স্টক: <strong>' + (d.qty || 0) + ' ' + (d.unit || '') + '</strong>';
      getEl('stkMoveDate').value = new Date().toISOString().split('T')[0];
      getEl('stkMoveQty').value = '';
      getEl('stkMoveCost').value = d.unitCost || 0;
      getEl('stkMoveTotal').value = 0;
      getEl('stkMoveVendor').value = '';
      getEl('stkMovePaid').value = '';
      getEl('stkMoveNote').value = '';
      getEl('stkMoveVendorWrap').style.display = moveType === 'In' ? 'block' : 'none';
      getEl('stockMoveModal').style.display = 'flex';
    };

    window.closeStockMoveModal = function() {
      window._activeStockMove = null;
      if (getEl('stockMoveModal')) getEl('stockMoveModal').style.display = 'none';
    };

    window.calcStockMoveTotal = function() {
      var q = parseFloat(getEl('stkMoveQty') ? getEl('stkMoveQty').value : 0) || 0;
      var c = parseFloat(getEl('stkMoveCost') ? getEl('stkMoveCost').value : 0) || 0;
      if (getEl('stkMoveTotal')) getEl('stkMoveTotal').value = (q * c).toFixed(2);
    };

    window.confirmStockMove = function() {
      if (!window._activeStockMove) return;
      var k = window._activeStockMove.key;
      var mType = window._activeStockMove.type;
      var d = farmStore.stock[k];
      if (!d) return;

      var dt = getEl('stkMoveDate').value || new Date().toISOString().split('T')[0];
      var qty = parseFloat(getEl('stkMoveQty').value) || 0;
      var uCost = parseFloat(getEl('stkMoveCost').value) || 0;
      var note = getEl('stkMoveNote').value.trim();
      if (qty <= 0) return showAppToast('সঠিক পরিমাণ দিন!');

      var curQty = Number(d.qty) || 0;
      var newQty = mType === 'In' ? (curQty + qty) : Math.max(0, curQty - qty);
      var totalVal = parseFloat((qty * uCost).toFixed(2));

      if (db) {
        var updObj = { qty: parseFloat(newQty.toFixed(2)) };
        if (mType === 'In' && uCost > 0) updObj.unitCost = uCost;
        db.ref('stock/' + k).update(updObj);

        var vendor = getEl('stkMoveVendor').value.trim();
        db.ref('stockLogs').push({
          date: dt,
          itemName: d.name,
          category: d.category || 'Feed & Fodder',
          type: mType,
          qty: qty,
          unit: d.unit || '',
          unitCost: uCost,
          totalValue: totalVal,
          vendor: vendor,
          note: note
        });

        if (mType === 'In' && getEl('stkMoveAutoExp') && getEl('stkMoveAutoExp').checked && totalVal > 0) {
          var paidRaw = getEl('stkMovePaid').value;
          var paidAmt = (paidRaw === '') ? totalVal : Math.min(totalVal, parseFloat(paidRaw) || 0);
          var dueAmt = Math.max(0, totalVal - paidAmt);
          var expCat = (d.category === 'Medicine & Vaccine') ? 'Medicine & Health' : ((d.category === 'Feed & Fodder') ? 'Feed & Fodder' : 'Other');
          db.ref('expenses').push({
            date: dt,
            category: expCat,
            title: 'Stock Purchase: ' + d.name + ' (' + qty + ' ' + (d.unit || '') + ')',
            amount: totalVal,
            paidAmount: paidAmt,
            dueAmount: dueAmt,
            vendor: vendor,
            payMode: dueAmt > 0 ? 'Credit (বাকি)' : 'Cash',
            status: dueAmt === 0 ? 'Paid' : (paidAmt > 0 ? 'Partial' : 'Unpaid')
          });
        }
      }
      closeStockMoveModal();
      showAppToast('স্টক ' + (mType === 'In' ? 'যোগ' : 'ব্যবহার') + ' সফলভাবে আপডেট হয়েছে!');
    };

    window.exportStockCurrent = function(format) {
      var exportData = [];
      exportData.push(["Item Name", "Category", "Quantity", "Unit", "Unit Cost (Rs)", "Total Value (Rs)", "Expiry Date", "Alert Level"]);
      var grandTotal = 0;
      for (var k in farmStore.stock) {
        var d = farmStore.stock[k];
        if (!d) continue;
        var q = Number(d.qty) || 0;
        var c = Number(d.unitCost) || 0;
        var v = q * c;
        grandTotal += v;
        exportData.push([
          (d.name || '-').replace(/,/g, ' '),
          (d.category || 'Feed & Fodder').replace(/,/g, ' '),
          q,
          d.unit || '-',
          c,
          v.toFixed(2),
          formatDateBR(d.expiry),
          d.alertLevel || 0
        ]);
      }
      if (exportData.length <= 1) return showAppToast('এক্সপোর্ট করার মতো কোনো স্টক নেই!');
      exportData.push(["TOTAL STOCK VALUE", "", "", "", "", grandTotal.toFixed(2), "", ""]);

      var fileName = "Current_Stock_Valuation_" + new Date().toISOString().split('T')[0];
      if (format === 'csv') {
        var csv = "data:text/csv;charset=utf-8,\uFEFF" + exportData.map(function(r){ return r.join(","); }).join("\r\n");
        var a = document.createElement("a"); a.href = encodeURI(csv); a.download = fileName + ".csv"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'txt') {
        var txt = "data:text/plain;charset=utf-8,\uFEFF" + exportData.map(function(r){ return r.join(" \t "); }).join("\r\n");
        var a = document.createElement("a"); a.href = encodeURI(txt); a.download = fileName + ".txt"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'doc') {
        var h = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Current Stock</title></head><body><h2 style='color:#1b5e20;'>Nanda Dairy And Agro - Current Stock & Valuation</h2><table border='1' style='border-collapse:collapse; width:100%; font-family:sans-serif; font-size:12px;'>";
        exportData.forEach(function(r, idx) {
          h += "<tr>" + r.map(function(cell){ return idx === 0 ? "<th style='padding:6px; background:#e8f5e9;'>"+cell+"</th>" : "<td style='padding:6px;'>"+cell+"</td>"; }).join("") + "</tr>";
        });
        h += "</table></body></html>";
        var blob = new Blob(['\ufeff', h], { type: 'application/msword' });
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fileName + ".doc"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      }
    };

    window.currentStkLogYear = "";
    window.currentStkLogMonth = "";
    window.specificStkLogDate = "";

    window.initStockLogFilters = function() {
      if (!window.currentStkLogYear) {
        var d = new Date();
        window.currentStkLogYear = d.getFullYear().toString();
        window.currentStkLogMonth = ('0' + (d.getMonth() + 1)).slice(-2);
      }
      var ys = getEl('stkLogFilterYear');
      if (ys && ys.options.length === 0) {
        var curY = new Date().getFullYear();
        for (var i = 0; i < 5; i++) {
          var y = (curY - i).toString();
          ys.options.add(new Option(y, y));
        }
        ys.value = window.currentStkLogYear;
      }
      renderStockLogMonthTabs();
    };

    window.renderStockLogMonthTabs = function() {
      var tc = getEl('stkLogMonthTabs');
      if (!tc) return;
      var months = [{val:'01',name:'Jan'},{val:'02',name:'Feb'},{val:'03',name:'Mar'},{val:'04',name:'Apr'},{val:'05',name:'May'},{val:'06',name:'Jun'},{val:'07',name:'Jul'},{val:'08',name:'Aug'},{val:'09',name:'Sep'},{val:'10',name:'Oct'},{val:'11',name:'Nov'},{val:'12',name:'Dec'}];
      tc.innerHTML = months.map(function(m) {
        var act = (m.val === window.currentStkLogMonth) && !window.specificStkLogDate;
        return '<button onclick="setStockLogMonth(\'' + m.val + '\')" style="padding:6px 14px; border:none; border-radius:20px; font-size:12px; font-weight:bold; cursor:pointer; background:' + (act ? 'var(--primary)' : '#e0e0e0') + '; color:' + (act ? 'white' : '#333') + '; min-width:60px;">' + m.name + '</button>';
      }).join('');
    };

    window.setStockLogMonth = function(mVal) {
      window.currentStkLogMonth = mVal;
      window.specificStkLogDate = "";
      if (getEl('stkLogFilterDate')) getEl('stkLogFilterDate').value = "";
      renderStockLogMonthTabs();
      renderStockLogTable();
    };

    window.applyStockLogFilter = function() {
      if (getEl('stkLogFilterYear')) window.currentStkLogYear = getEl('stkLogFilterYear').value;
      var d = getEl('stkLogFilterDate') ? getEl('stkLogFilterDate').value : "";
      if (d) {
        window.specificStkLogDate = d;
        var doj = new Date(d);
        window.currentStkLogYear = doj.getFullYear().toString();
        window.currentStkLogMonth = ('0' + (doj.getMonth() + 1)).slice(-2);
        if (getEl('stkLogFilterYear')) getEl('stkLogFilterYear').value = window.currentStkLogYear;
      } else {
        window.specificStkLogDate = "";
      }
      renderStockLogMonthTabs();
      renderStockLogTable();
    };

    window.clearStockLogDateFilter = function() {
      if (getEl('stkLogFilterDate')) getEl('stkLogFilterDate').value = "";
      window.specificStkLogDate = "";
      renderStockLogMonthTabs();
      renderStockLogTable();
    };

    window.renderStockLogTable = function() {
      var body = getEl('stockLogTableBody');
      if (!body) return;
      if (!window.currentStkLogYear) initStockLogFilters();

      var yr = window.currentStkLogYear, mn = window.currentStkLogMonth, dt = window.specificStkLogDate;
      var list = [];
      for (var k in farmStore.stockLogs) {
        var l = farmStore.stockLogs[k];
        if (!l || !l.date) continue;
        var match = dt ? (l.date === dt) : (l.date.substring(0, 4) === yr && l.date.substring(5, 7) === mn);
        if (match) list.push({ key: k, data: l });
      }
      list.sort(function(a, b) { return parseDateToTime(b.data.date) - parseDateToTime(a.data.date); });

      if (list.length === 0) {
        body.innerHTML = '';
        if (getEl('stockLogNoData')) getEl('stockLogNoData').style.display = 'block';
        return;
      }
      if (getEl('stockLogNoData')) getEl('stockLogNoData').style.display = 'none';

      body.innerHTML = list.map(function(item) {
        var d = item.data;
        var badge = d.type === 'In' ? '<span class="badge badge-success">+ Stock In</span>' : '<span class="badge badge-warning">- Stock Out</span>';
        return '<tr>' +
          '<td>' + formatDateBR(d.date) + '</td>' +
          '<td><strong>' + (d.itemName || '-') + '</strong><br><small style="color:#666;">' + (d.category || '-') + '</small></td>' +
          '<td>' + badge + '</td>' +
          '<td><strong>' + (d.qty || 0) + ' ' + (d.unit || '') + '</strong></td>' +
          '<td>₹ ' + (d.totalValue || 0) + '</td>' +
          '<td>' + (d.vendor ? 'দোকান: ' + d.vendor + '<br>' : '') + '<small style="color:#555;">' + (d.note || '-') + '</small></td>' +
          '<td><button class="action-btn btn-danger" onclick="deleteRecord(\'stockLogs\',\'' + item.key + '\')">Delete</button></td>' +
        '</tr>';
      }).join('');
    };

    window.exportStockLogs = function(format) {
      if (!window.currentStkLogYear) initStockLogFilters();
      var yr = window.currentStkLogYear, mn = window.currentStkLogMonth, dt = window.specificStkLogDate;
      var exportData = [["Date", "Item Name", "Category", "Type", "Quantity", "Unit", "Total Value (Rs)", "Vendor", "Note"]];
      var list = [];
      for (var k in farmStore.stockLogs) {
        var l = farmStore.stockLogs[k];
        if (!l || !l.date) continue;
        var match = dt ? (l.date === dt) : (l.date.substring(0, 4) === yr && l.date.substring(5, 7) === mn);
        if (match) list.push(l);
      }
      if (list.length === 0) return showAppToast('এই মাস বা তারিখে এক্সপোর্ট করার মতো কোনো স্টক লেনদেন নেই!');
      list.sort(function(a, b) { return parseDateToTime(b.date) - parseDateToTime(a.date); });
      list.forEach(function(d) {
        exportData.push([formatDateBR(d.date), (d.itemName||'-').replace(/,/g,' '), (d.category||'-').replace(/,/g,' '), d.type||'In', d.qty||0, d.unit||'-', d.totalValue||0, (d.vendor||'-').replace(/,/g,' '), (d.note||'-').replace(/,/g,' ')]);
      });
      var fileName = "Stock_History_" + (dt ? dt : (yr + "_" + mn));
      if (format === 'csv') {
        var csv = "data:text/csv;charset=utf-8,\uFEFF" + exportData.map(function(r){ return r.join(","); }).join("\r\n");
        var a = document.createElement("a"); a.href = encodeURI(csv); a.download = fileName + ".csv"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'txt') {
        var txt = "data:text/plain;charset=utf-8,\uFEFF" + exportData.map(function(r){ return r.join(" \t "); }).join("\r\n");
        var a = document.createElement("a"); a.href = encodeURI(txt); a.download = fileName + ".txt"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'doc') {
        var h = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Stock History</title></head><body><h2 style='color:#1b5e20;'>Nanda Dairy And Agro - Stock Movement History</h2><table border='1' style='border-collapse:collapse; width:100%; font-family:sans-serif; font-size:12px;'>";
        exportData.forEach(function(r, idx) {
          h += "<tr>" + r.map(function(cell){ return idx === 0 ? "<th style='padding:6px; background:#e8f5e9;'>"+cell+"</th>" : "<td style='padding:6px;'>"+cell+"</td>"; }).join("") + "</tr>";
        });
        h += "</table></body></html>";
        var blob = new Blob(['\ufeff', h], { type: 'application/msword' });
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fileName + ".doc"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      }
    };

    var eSemKey = null;
    function editSemen(k) {
      var d = farmStore.semen[k]; if (!d) return; eSemKey = k;
      if (getEl('semDate')) getEl('semDate').value = d.date || new Date().toISOString().split('T')[0];
      getEl('semBatch').value = d.batch || '';
      if (getEl('semBullName')) getEl('semBullName').value = d.bullName || '';
      getEl('semBreed').value = d.breed || '';
      getEl('semSource').value = d.source || '';
      if (getEl('semType')) getEl('semType').value = d.type || 'Conventional';
      getEl('semCount').value = d.count || '';
      if (getEl('semCost')) getEl('semCost').value = d.cost || '';
      if (getEl('semAlert')) getEl('semAlert').value = d.alertLevel || '';
      getEl('semSubmitBtn').innerText = 'Update Semen'; getEl('semCancelBtn').style.display = 'inline-flex';
      switchTab('semen', document.querySelectorAll('nav button')[12]);
    }
    function cancelSemenEdit() {
      eSemKey = null;
      ['semBatch','semBullName','semBreed','semSource','semCount','semCost','semAlert'].forEach(function(i){ if(getEl(i)) getEl(i).value=''; });
      if (getEl('semDate')) getEl('semDate').value = new Date().toISOString().split('T')[0];
      if (getEl('semType')) getEl('semType').value = 'Conventional';
      getEl('semSubmitBtn').innerText = 'Save Semen'; getEl('semCancelBtn').style.display = 'none';
    }
    function saveSemen() {
      var b = (getEl('semBatch').value || '').trim(); if (!b) return showAppToast('Batch No দিন!');
      var dt = (getEl('semDate') ? getEl('semDate').value : '') || new Date().toISOString().split('T')[0];
      var data = {
        date: dt,
        batch: b,
        bullName: getEl('semBullName') ? getEl('semBullName').value.trim() : '',
        breed: getEl('semBreed').value.trim(),
        source: getEl('semSource').value.trim(),
        type: getEl('semType') ? getEl('semType').value : 'Conventional',
        count: parseFloat(getEl('semCount').value) || 0,
        cost: parseFloat(getEl('semCost') ? getEl('semCost').value : 0) || 0,
        alertLevel: parseFloat(getEl('semAlert') ? getEl('semAlert').value : 0) || 0
      };
      if (data.count > 0 && (data.alertLevel <= 0 || data.count > data.alertLevel)) {
        data.alertDismissed = false;
      }
      if (db) {
        if (eSemKey) {
          db.ref('semen/' + eSemKey).update(data);
        } else {
          db.ref('semen').push(data);
        }
      }
      showAppToast('সিমেন স্টক সেভ হয়েছে! (AI করার সময় খরচ Expenses-এ যুক্ত হবে)');
      cancelSemenEdit();
    }

    window.currentSemYear = "";
    window.currentSemMonth = "ALL";
    window.specificSemDate = "";

    window.initSemenFilters = function() {
      if (!window.currentSemYear) {
        window.currentSemYear = new Date().getFullYear().toString();
      }
      var ys = getEl('semFilterYear');
      if (ys && ys.options.length === 0) {
        var curY = new Date().getFullYear();
        for (var i = 0; i < 5; i++) {
          var y = (curY - i).toString();
          ys.options.add(new Option(y, y));
        }
        ys.value = window.currentSemYear;
      }
      renderSemenMonthTabs();
    };

    window.renderSemenMonthTabs = function() {
      var tc = getEl('semMonthTabs');
      if (!tc) return;
      var months = [
        {val:'ALL',name:'সব (All)'},{val:'01',name:'Jan'},{val:'02',name:'Feb'},{val:'03',name:'Mar'},{val:'04',name:'Apr'},
        {val:'05',name:'May'},{val:'06',name:'Jun'},{val:'07',name:'Jul'},{val:'08',name:'Aug'},
        {val:'09',name:'Sep'},{val:'10',name:'Oct'},{val:'11',name:'Nov'},{val:'12',name:'Dec'}
      ];
      tc.innerHTML = months.map(function(m) {
        var act = (m.val === window.currentSemMonth) && !window.specificSemDate;
        return '<button onclick="setSemenMonth(\'' + m.val + '\')" style="padding:6px 14px; border:none; border-radius:20px; font-size:12px; font-weight:bold; cursor:pointer; background:' + (act ? 'var(--primary)' : '#e0e0e0') + '; color:' + (act ? 'white' : '#333') + '; min-width:60px;">' + m.name + '</button>';
      }).join('');
    };

    window.setSemenMonth = function(mVal) {
      window.currentSemMonth = mVal;
      window.specificSemDate = "";
      if (getEl('semFilterDate')) getEl('semFilterDate').value = "";
      renderSemenMonthTabs();
      renderSemenTable();
    };

    window.applySemenFilter = function() {
      if (getEl('semFilterYear')) window.currentSemYear = getEl('semFilterYear').value;
      var d = getEl('semFilterDate') ? getEl('semFilterDate').value : "";
      if (d) {
        window.specificSemDate = d;
        var doj = new Date(d);
        window.currentSemYear = doj.getFullYear().toString();
        window.currentSemMonth = ('0' + (doj.getMonth() + 1)).slice(-2);
        if (getEl('semFilterYear')) getEl('semFilterYear').value = window.currentSemYear;
      } else {
        window.specificSemDate = "";
      }
      renderSemenMonthTabs();
      renderSemenTable();
    };

    window.clearSemenDateFilter = function() {
      if (getEl('semFilterDate')) getEl('semFilterDate').value = "";
      window.specificSemDate = "";
      window.currentSemMonth = "ALL";
      renderSemenMonthTabs();
      renderSemenTable();
    };

    window.getFilteredSemenList = function() {
      if (!window.currentSemYear) initSemenFilters();
      var yr = window.currentSemYear, mn = window.currentSemMonth, dt = window.specificSemDate;
      var typeFilter = (getEl('semFilterType') ? getEl('semFilterType').value : '').trim();
      var breedFilter = (getEl('semFilterBreed') ? getEl('semFilterBreed').value : '').trim().toLowerCase();
      var searchQ = (getEl('semSearchInput') ? getEl('semSearchInput').value : '').trim().toLowerCase();

      var res = [];
      for (var k in farmStore.semen) {
        var d = farmStore.semen[k];
        if (!d) continue;
        var sDate = (d.date || '').trim();
        var dateMatch = true;
        if (dt) {
          dateMatch = (sDate === dt);
        } else if (mn !== 'ALL') {
          dateMatch = (sDate.substring(0, 4) === yr && sDate.substring(5, 7) === mn);
        }
        if (!dateMatch) continue;

        var sType = d.type || 'Conventional';
        if (typeFilter && sType !== typeFilter) continue;
        if (breedFilter && (d.breed || '').trim().toLowerCase() !== breedFilter) continue;
        var txt = ((d.batch || '') + ' ' + (d.bullName || '') + ' ' + (d.breed || '') + ' ' + (d.source || '')).toLowerCase();
        if (searchQ && !txt.includes(searchQ)) continue;

        res.push({ key: k, data: d });
      }
      res.sort(function(a, b) { return parseDateToTime(b.data.date) - parseDateToTime(a.data.date); });
      return res;
    };

    window.showMonthlySemenStatement = function() {
      var list = getFilteredSemenList();
      if (list.length === 0) return showAppToast('বর্তমান ভিউতে প্রিন্ট করার মতো কোনো সিমেন রেকর্ড নেই!');
      var statsMap = getSemenStatsMap();
      var yr = window.currentSemYear, mn = window.currentSemMonth, dt = window.specificSemDate;
      var periodLabel = dt ? formatDateBR(dt) : (mn === 'ALL' ? 'সকল সময় (All Time)' : (mn + '/' + yr));

      document.body.setAttribute('data-print', 'invoice');
      setInvoiceWhatsAppPayload(null);
      getEl('invMainDocTitle').innerText = 'সিমেন স্টক ও সাফল্যের রিপোর্ট / SEMEN STATEMENT (' + periodLabel + ')';

      var totStraws = 0, conv = 0, sexed = 0, totVal = 0;
      var rows = '';
      list.forEach(function(item) {
        var d = item.data;
        var cnt = Number(d.count) || 0;
        var cost = Number(d.cost) || 0;
        totStraws += cnt;
        totVal += (cnt * cost);
        if ((d.type || 'Conventional') === 'Sexed Sorted') sexed += cnt;
        else conv += cnt;
        var bKey = (d.batch || '').trim().toLowerCase();
        var bullKey = (d.bullName || '').trim().toLowerCase();
        var stObj = statsMap[bKey] || (bullKey ? statsMap[bullKey] : null) || { totalAI: 0, success: 0, failed: 0 };
        var rate = stObj.totalAI > 0 ? Math.round((stObj.success / stObj.totalAI) * 100) + '%' : '-';
        rows += '<tr><td>' + formatDateBR(d.date) + '</td><td><strong>' + (d.batch||'-') + '</strong>' + (d.bullName ? ' ('+d.bullName+')' : '') + '</td><td>' + (d.breed||'-') + '<br><small>' + (d.source||'-') + '</small></td><td>' + (d.type||'Conventional') + '</td><td>' + cnt + '</td><td>' + rate + ' (' + stObj.success + '/' + stObj.totalAI + ')</td></tr>';
      });

      getEl('invoiceDetails').innerHTML =
        '<div style="display:flex; justify-content:space-between; background:#f1f8e9; padding:10px; border-radius:8px; margin-bottom:12px;">' +
          '<div><strong>মোট স্ট্র:</strong> ' + totStraws + ' টি (Conv: ' + conv + ', Sexed: ' + sexed + ')</div>' +
          '<div><strong>মোট স্টক মূল্য:</strong> ₹ ' + Math.round(totVal).toLocaleString() + '</div>' +
        '</div>' +
        '<table class="invoice-table" style="border:1px solid #ddd; width:100%; min-width:unset;">' +
          '<thead><tr style="background:#e8f5e9;"><th>তারিখ</th><th>ব্যাচ ও ষাঁড়</th><th>ব্রিড ও কোম্পানি</th><th>ধরন</th><th>স্ট্র</th><th>সাফল্যের হার</th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table>';

      getEl('invoiceModal').style.display = 'flex';
    };

    window.getSemenStatsMap = function() {
      var stats = {};
      for (var bk in farmStore.breeding) {
        var br = farmStore.breeding[bk];
        if (!br || !br.semenId) continue;
        var key = br.semenId.trim().toLowerCase();
        if (!stats[key]) stats[key] = { totalAI: 0, success: 0, failed: 0 };
        stats[key].totalAI++;
        var st = String(br.status || '').toLowerCase();
        if (st === 'pregnant' || st === 'calved') stats[key].success++;
        else if (st === 'failed') stats[key].failed++;
      }
      return stats;
    };

    window.renderSemenTable = function() {
      var body = getEl('semenTableBody');
      var sumGrid = getEl('semenSummaryGrid');
      var batchDL = getEl('semenBatchList');
      var breedFilterEl = getEl('semFilterBreed');
      if (!body) return;

      var statsMap = getSemenStatsMap();
      if (!window.currentSemYear) initSemenFilters();
      var totalStraws = 0, convStraws = 0, sexedStraws = 0, totalValue = 0, lowBatches = 0, totAI = 0, totSucc = 0;
      var uniqueBreeds = {};
      var dlHtml = '';

      for (var kAll in farmStore.semen) {
        var dAll = farmStore.semen[kAll];
        if (!dAll) continue;
        var cntAll = Number(dAll.count) || 0;
        if (dAll.breed) uniqueBreeds[dAll.breed.trim()] = true;
        if (dAll.batch) {
          dlHtml += '<option value="' + dAll.batch + '">' + (dAll.bullName ? dAll.bullName + ' - ' : '') + (dAll.breed || '') + ' (' + (dAll.source || '') + ') [Stock: ' + cntAll + ']</option>';
        }
      }

      var filteredList = getFilteredSemenList();
      var html = '';
      filteredList.forEach(function(item) {
        var k = item.key, d = item.data;
        var cnt = Number(d.count) || 0;
        var cost = Number(d.cost) || 0;
        var al = Number(d.alertLevel) || 0;
        totalStraws += cnt;
        if ((d.type || 'Conventional') === 'Sexed Sorted') sexedStraws += cnt;
        else convStraws += cnt;
        totalValue += (cnt * cost);
        if ((al > 0 && cnt <= al) || cnt <= 0) lowBatches++;

        var bKey = (d.batch || '').trim().toLowerCase();
        var bullKey = (d.bullName || '').trim().toLowerCase();
        var stObj = statsMap[bKey] || (bullKey ? statsMap[bullKey] : null) || { totalAI: 0, success: 0, failed: 0 };
        totAI += stObj.totalAI;
        totSucc += stObj.success;

        var sType = d.type || 'Conventional';
        var ratePct = stObj.totalAI > 0 ? Math.round((stObj.success / stObj.totalAI) * 100) + '%' : '-';
        var isOut = cnt <= 0;
        var isLow = !isOut && (al > 0 && cnt <= al);
        var stockBadge = isOut ? ' <span class="badge badge-danger">❌ শেষ (Out of Stock)</span>' : (isLow ? ' <span class="badge badge-danger">Low</span>' : '');
        var typeBadge = sType === 'Sexed Sorted' ? '<span class="badge" style="background:#f3e5f5; color:#7b1fa2;">Sexed Sorted</span>' : '<span class="badge badge-success">Conventional</span>';

        html += '<tr>' +
          '<td>' + formatDateBR(d.date) + '</td>' +
          '<td><strong>' + (d.batch || '-') + '</strong>' + (d.bullName ? '<br><small style="color:#1b5e20;">🐂 ' + d.bullName + '</small>' : '') + '</td>' +
          '<td><strong>' + (d.breed || '-') + '</strong><br><small style="color:#666;">🏢 ' + (d.source || '-') + '</small></td>' +
          '<td>' + typeBadge + '</td>' +
          '<td><strong style="color:' + ((isOut || isLow) ? 'red' : '#1b5e20') + ';">' + cnt + ' Straws</strong>' + stockBadge + (cost > 0 ? '<br><small style="color:#555;">₹ ' + cost + '/straw</small>' : '') + '</td>' +
          '<td><strong>' + ratePct + '</strong><br><small style="color:#555;">AI: ' + stObj.totalAI + ' | Preg: ' + stObj.success + ' | Fail: ' + stObj.failed + '</small></td>' +
          '<td><button class="action-btn btn-info" onclick="editSemen(\'' + k + '\')">Edit</button><button class="action-btn btn-danger" onclick="deleteRecord(\'semen\',\'' + k + '\')">Delete</button></td>' +
        '</tr>';
      });

      if (batchDL) batchDL.innerHTML = dlHtml;
      if (breedFilterEl) {
        var curB = breedFilterEl.value;
        var bOpt = '<option value="">সকল ব্রিড (Breed)</option>';
        Object.keys(uniqueBreeds).sort().forEach(function(brName) {
          bOpt += '<option value="' + brName + '" ' + (curB.toLowerCase() === brName.toLowerCase() ? 'selected' : '') + '>' + brName + '</option>';
        });
        breedFilterEl.innerHTML = bOpt;
      }

      body.innerHTML = html || '<tr><td colspan="7" style="text-align:center; color:#888;">কোনো সিমেন স্টক রেকর্ড নেই।</td></tr>';

      var overallRate = totAI > 0 ? Math.round((totSucc / totAI) * 100) + '%' : '0%';
      if (sumGrid) {
        sumGrid.innerHTML =
          '<div style="background:#e8f5e9; padding:10px; border-radius:8px; border-left:4px solid #1b5e20;"><small style="color:#555;">মোট সিমেন স্ট্র</small><div style="font-size:18px; font-weight:bold; color:#1b5e20;">' + totalStraws + ' টি</div></div>' +
          '<div style="background:#f1f8e9; padding:10px; border-radius:8px; border-left:4px solid #2e7d32;"><small style="color:#555;">Conventional স্ট্র</small><div style="font-size:18px; font-weight:bold; color:#2e7d32;">' + convStraws + ' টি</div></div>' +
          '<div style="background:#f3e5f5; padding:10px; border-radius:8px; border-left:4px solid #7b1fa2;"><small style="color:#555;">Sexed Sorted স্ট্র</small><div style="font-size:18px; font-weight:bold; color:#7b1fa2;">' + sexedStraws + ' টি</div></div>' +
          '<div style="background:#e3f2fd; padding:10px; border-radius:8px; border-left:4px solid #0288d1;"><small style="color:#555;">মোট সিমেন মূল্য</small><div style="font-size:18px; font-weight:bold; color:#0288d1;">₹ ' + Math.round(totalValue).toLocaleString() + '</div></div>' +
          '<div style="background:#fff3e0; padding:10px; border-radius:8px; border-left:4px solid #f57c00;"><small style="color:#555;">লো স্ট্র ও সাফল্য</small><div style="font-size:14px; font-weight:bold; color:#e65100; margin-top:4px;">Low: ' + lowBatches + ' | হার: ' + overallRate + '</div></div>';
      }
    };

    window.exportSemen = function(format) {
      var statsMap = getSemenStatsMap();
      var filteredList = getFilteredSemenList();
      var exportData = [["Date", "Batch No", "Bull Name", "Breed", "Company/Source", "Type", "Straw Count", "Cost/Straw (Rs)", "Total AI", "Pregnant/Calved", "Success Rate"]];
      filteredList.forEach(function(item) {
        var d = item.data;
        var bKey = (d.batch || '').trim().toLowerCase();
        var bullKey = (d.bullName || '').trim().toLowerCase();
        var stObj = statsMap[bKey] || (bullKey ? statsMap[bullKey] : null) || { totalAI: 0, success: 0, failed: 0 };
        var rate = stObj.totalAI > 0 ? Math.round((stObj.success / stObj.totalAI) * 100) + '%' : '0%';
        exportData.push([
          formatDateBR(d.date), (d.batch||'-').replace(/,/g,' '), (d.bullName||'-').replace(/,/g,' '), (d.breed||'-').replace(/,/g,' '),
          (d.source||'-').replace(/,/g,' '), d.type||'Conventional', d.count||0, d.cost||0, stObj.totalAI, stObj.success, rate
        ]);
      });
      if (exportData.length <= 1) return showAppToast('এক্সপোর্ট করার মতো কোনো সিমেন রেকর্ড নেই!');
      var fileName = "Semen_Stock_Report_" + new Date().toISOString().split('T')[0];
      if (format === 'csv') {
        var csv = "data:text/csv;charset=utf-8,\uFEFF" + exportData.map(function(r){ return r.join(","); }).join("\r\n");
        var a = document.createElement("a"); a.href = encodeURI(csv); a.download = fileName + ".csv"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'txt') {
        var txt = "data:text/plain;charset=utf-8,\uFEFF" + exportData.map(function(r){ return r.join(" \t "); }).join("\r\n");
        var a = document.createElement("a"); a.href = encodeURI(txt); a.download = fileName + ".txt"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'doc') {
        var h = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Semen Report</title></head><body><h2 style='color:#1b5e20;'>Nanda Dairy And Agro - Semen Stock & Conception Rate</h2><table border='1' style='border-collapse:collapse; width:100%; font-family:sans-serif; font-size:12px;'>";
        exportData.forEach(function(r, idx) {
          h += "<tr>" + r.map(function(cell){ return idx === 0 ? "<th style='padding:6px; background:#e8f5e9;'>"+cell+"</th>" : "<td style='padding:6px;'>"+cell+"</td>"; }).join("") + "</tr>";
        });
        h += "</table></body></html>";
        var blob = new Blob(['\ufeff', h], { type: 'application/msword' });
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fileName + ".doc"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      }
    };

    var eHlthKey = null;
    function editHealth(k) {
      var d = farmStore.health[k]; if (!d) return; eHlthKey = k;
      getEl('hlthDate').value = d.date || '';
      getEl('hlthCowTag').value = d.cowTag || '';
      getEl('hlthType').value = d.type || 'General Treatment';
      if (getEl('hlthDisease')) getEl('hlthDisease').value = d.disease || '';
      if (getEl('hlthVet')) getEl('hlthVet').value = d.vet || '';
      if (getEl('hlthMedicine')) getEl('hlthMedicine').value = d.medicine || '';
      if (getEl('hlthWithdrawalDays')) getEl('hlthWithdrawalDays').value = d.withdrawalDays || '0';
      if (getEl('hlthStatus')) getEl('hlthStatus').value = d.status || 'Under Treatment';
      getEl('hlthDesc').value = d.desc || '';
      if (getEl('hlthCost')) getEl('hlthCost').value = d.cost || '';
      getEl('hlthNextDate').value = d.nextDate || '';
      getEl('hlthSubmitBtn').innerText = 'Update Health'; getEl('hlthCancelBtn').style.display = 'inline-flex';
      switchTab('health', document.querySelectorAll('nav button')[13]);
    }
    function cancelHealthEdit() {
      eHlthKey = null;
      ['hlthCowTag','hlthDisease','hlthVet','hlthMedicine','hlthWithdrawalDays','hlthDesc','hlthCost','hlthNextDate'].forEach(function(i){ if(getEl(i)) getEl(i).value=''; });
      if (getEl('hlthStatus')) getEl('hlthStatus').value = 'Under Treatment';
      getEl('hlthSubmitBtn').innerText = 'Save Health Record'; getEl('hlthCancelBtn').style.display = 'none';
    }
    function saveHealth() {
      var tag = (getEl('hlthCowTag').value || '').trim(); if (!tag) return showAppToast('Tag দিন!');
      var hCost = parseFloat(getEl('hlthCost') ? getEl('hlthCost').value : 0) || 0;
      var statusVal = getEl('hlthStatus') ? getEl('hlthStatus').value : 'Under Treatment';
      var diseaseVal = getEl('hlthDisease') ? getEl('hlthDisease').value.trim() : '';
      var vetVal = getEl('hlthVet') ? getEl('hlthVet').value.trim() : '';
      var medVal = getEl('hlthMedicine') ? getEl('hlthMedicine').value.trim() : '';
      var data = {
        date: getEl('hlthDate').value || new Date().toISOString().split('T')[0],
        cowTag: tag,
        type: getEl('hlthType').value,
        disease: diseaseVal,
        vet: vetVal,
        medicine: medVal,
        withdrawalDays: parseInt(getEl('hlthWithdrawalDays') ? getEl('hlthWithdrawalDays').value : 0) || 0,
        status: statusVal,
        desc: getEl('hlthDesc').value,
        cost: hCost,
        nextDate: getEl('hlthNextDate').value,
        alertResolved: false
      };
      if (db) {
        var hId = eHlthKey;
        if (eHlthKey) {
          db.ref('health/' + eHlthKey).update(data);
        } else {
          hId = db.ref('health').push(data).key;
        }
        var cKey = findCattleKeyByTag(tag);
        if (cKey && farmStore.cattle[cKey]) {
          var curStat = String(farmStore.cattle[cKey].status || '');
          if (statusVal === 'Under Treatment' && curStat !== 'Sick') {
            db.ref('cattle/' + cKey).update({ status: 'Sick' });
          } else if (statusVal === 'Recovered' && curStat === 'Sick') {
            db.ref('cattle/' + cKey).update({ status: 'Milking' });
          }
        }
        syncAutoExpense('health_' + hId, {
          date: data.date,
          category: 'Medicine & Health',
          title: 'Health (' + (diseaseVal || data.type) + ') - Tag: ' + tag,
          amount: hCost,
          vendor: vetVal
        });
      }
      showAppToast('স্বাস্থ্য রেকর্ড ও খরচ সেভ হয়েছে!');
      cancelHealthEdit();
    }

    // Feature 10: Cattle Insurance & Loan Tracker CRUD
    var eInsKey = null;
    window.editInsuranceLoan = function(k) {
      var d = farmStore.insuranceLoans ? farmStore.insuranceLoans[k] : null;
      if (!d) return;
      eInsKey = k;
      if (getEl('insType')) getEl('insType').value = d.type || 'Cattle Insurance';
      if (getEl('insCowTag')) getEl('insCowTag').value = d.cowTag || '';
      if (getEl('insPolicyNo')) getEl('insPolicyNo').value = d.policyNo || '';
      if (getEl('insProvider')) getEl('insProvider').value = d.provider || '';
      if (getEl('insAmount')) getEl('insAmount').value = d.amount || '';
      if (getEl('insStartDate')) getEl('insStartDate').value = d.startDate || '';
      if (getEl('insDueDate')) getEl('insDueDate').value = d.dueDate || '';
      if (getEl('insStatus')) getEl('insStatus').value = d.status || 'Active';
      if (getEl('insNote')) getEl('insNote').value = d.note || '';
      if (getEl('insSubmitBtn')) getEl('insSubmitBtn').innerText = 'Update Insurance / Loan';
      if (getEl('insCancelBtn')) getEl('insCancelBtn').style.display = 'inline-flex';
      switchTab('health', document.querySelectorAll('nav button')[13]);
      if (getEl('insPolicyNo')) getEl('insPolicyNo').scrollIntoView({ behavior: 'smooth' });
    };

    window.cancelInsuranceEdit = function() {
      eInsKey = null;
      ['insCowTag', 'insPolicyNo', 'insProvider', 'insAmount', 'insDueDate', 'insNote'].forEach(function(id) { if (getEl(id)) getEl(id).value = ''; });
      if (getEl('insStatus')) getEl('insStatus').value = 'Active';
      if (getEl('insSubmitBtn')) getEl('insSubmitBtn').innerText = 'Save Insurance / Loan';
      if (getEl('insCancelBtn')) getEl('insCancelBtn').style.display = 'none';
    };

    window.saveInsuranceLoan = function() {
      var tag = (getEl('insCowTag') ? getEl('insCowTag').value : '').trim();
      var pol = (getEl('insPolicyNo') ? getEl('insPolicyNo').value : '').trim();
      var dueDt = getEl('insDueDate') ? getEl('insDueDate').value : '';
      if (!tag || !pol || !dueDt) return showAppToast('Tag/বিবরণ, পলিসি/লোন নম্বর এবং মেয়াদ/কিস্তির তারিখ দিন!');
      var data = {
        type: getEl('insType') ? getEl('insType').value : 'Cattle Insurance',
        cowTag: tag,
        policyNo: pol,
        provider: getEl('insProvider') ? getEl('insProvider').value.trim() : '',
        amount: parseFloat(getEl('insAmount') ? getEl('insAmount').value : 0) || 0,
        startDate: getEl('insStartDate') ? getEl('insStartDate').value : '',
        dueDate: dueDt,
        status: getEl('insStatus') ? getEl('insStatus').value : 'Active',
        note: getEl('insNote') ? getEl('insNote').value.trim() : ''
      };
      if (db) {
        if (eInsKey) db.ref('insuranceLoans/' + eInsKey).update(data);
        else db.ref('insuranceLoans').push(data);
      } else {
        farmStore.insuranceLoans[eInsKey || ('ins_' + Date.now())] = data;
        renderInsuranceTable();
        renderDashboardAlerts();
      }
      showAppToast('বীমা / লোন তথ্য সফলভাবে সেভ হয়েছে!');
      cancelInsuranceEdit();
    };

    window.markInsuranceRenewed = function(k) {
      if (db && k) {
        db.ref('insuranceLoans/' + k).update({ status: 'Renewed' });
      } else if (farmStore.insuranceLoans[k]) {
        farmStore.insuranceLoans[k].status = 'Renewed';
        renderInsuranceTable();
        renderDashboardAlerts();
      }
      showAppToast('বীমা/লোন নবায়ন/পরিশোধ সম্পন্ন হিসেবে চিহ্নিত হয়েছে!');
    };

    window.renderInsuranceTable = function() {
      var body = getEl('insuranceTableBody');
      if (!body) return;
      var list = [];
      for (var k in farmStore.insuranceLoans) {
        if (farmStore.insuranceLoans[k]) list.push({ key: k, data: farmStore.insuranceLoans[k] });
      }
      list.sort(function(a, b) { return parseDateToTime(a.data.dueDate) - parseDateToTime(b.data.dueDate); });

      if (list.length === 0) {
        body.innerHTML = '';
        if (getEl('insuranceNoData')) getEl('insuranceNoData').style.display = 'block';
        return;
      }
      if (getEl('insuranceNoData')) getEl('insuranceNoData').style.display = 'none';

      body.innerHTML = list.map(function(item) {
        var d = item.data, k = item.key;
        var stBadge = d.status === 'Active' ? '<span class="badge badge-warning">Active</span>' : '<span class="badge badge-success">' + (d.status || 'Closed') + '</span>';
        return '<tr>' +
          '<td><strong>' + (d.type || 'Insurance') + '</strong></td>' +
          '<td><strong>' + (d.cowTag || '-') + '</strong>' + (d.note ? '<br><small style="color:#666;">' + d.note + '</small>' : '') + '</td>' +
          '<td><code>' + (d.policyNo || '-') + '</code></td>' +
          '<td>' + (d.provider || '-') + '</td>' +
          '<td><strong>₹ ' + (Number(d.amount) || 0).toLocaleString() + '</strong></td>' +
          '<td><span class="badge badge-danger">' + formatDateBR(d.dueDate) + '</span></td>' +
          '<td>' + stBadge + '</td>' +
          '<td>' +
            (d.status === 'Active' ? '<button class="action-btn" style="background:#2e7d32; color:white;" onclick="markInsuranceRenewed(\'' + k + '\')">✔ Done</button>' : '') +
            '<button class="action-btn btn-info" onclick="editInsuranceLoan(\'' + k + '\')">Edit</button>' +
            '<button class="action-btn btn-danger" onclick="deleteRecord(\'insuranceLoans\',\'' + k + '\')">Delete</button>' +
          '</td>' +
        '</tr>';
      }).join('');
    };

    window.currentHlthYear = "";
    window.currentHlthMonth = "ALL";
    window.specificHlthDate = "";

    window.initHealthFilters = function() {
      if (!window.currentHlthYear) {
        window.currentHlthYear = new Date().getFullYear().toString();
      }
      var ys = getEl('hlthFilterYear');
      if (ys && ys.options.length === 0) {
        var curY = new Date().getFullYear();
        for (var i = 0; i < 5; i++) {
          var y = (curY - i).toString();
          ys.options.add(new Option(y, y));
        }
        ys.value = window.currentHlthYear;
      }
      renderHealthMonthTabs();
    };

    window.renderHealthMonthTabs = function() {
      var tc = getEl('hlthMonthTabs');
      if (!tc) return;
      var months = [
        {val:'ALL',name:'ALL DATA'},{val:'01',name:'Jan'},{val:'02',name:'Feb'},{val:'03',name:'Mar'},{val:'04',name:'Apr'},
        {val:'05',name:'May'},{val:'06',name:'Jun'},{val:'07',name:'Jul'},{val:'08',name:'Aug'},
        {val:'09',name:'Sep'},{val:'10',name:'Oct'},{val:'11',name:'Nov'},{val:'12',name:'Dec'}
      ];
      tc.innerHTML = months.map(function(m) {
        var act = (m.val === window.currentHlthMonth) && !window.specificHlthDate;
        return '<button onclick="setHealthMonth(\'' + m.val + '\')" style="padding:6px 14px; border:none; border-radius:20px; font-size:12px; font-weight:bold; cursor:pointer; background:' + (act ? 'var(--primary)' : '#e0e0e0') + '; color:' + (act ? 'white' : '#333') + '; min-width:60px;">' + m.name + '</button>';
      }).join('');
    };

    window.setHealthMonth = function(mVal) {
      window.currentHlthMonth = mVal;
      window.specificHlthDate = "";
      if (getEl('hlthFilterDate')) getEl('hlthFilterDate').value = "";
      renderHealthMonthTabs();
      renderHealthTable();
    };

    window.applyHealthFilter = function() {
      if (getEl('hlthFilterYear')) window.currentHlthYear = getEl('hlthFilterYear').value;
      var d = getEl('hlthFilterDate') ? getEl('hlthFilterDate').value : "";
      if (d) {
        window.specificHlthDate = d;
        var doj = new Date(d);
        window.currentHlthYear = doj.getFullYear().toString();
        window.currentHlthMonth = ('0' + (doj.getMonth() + 1)).slice(-2);
        if (getEl('hlthFilterYear')) getEl('hlthFilterYear').value = window.currentHlthYear;
      } else {
        window.specificHlthDate = "";
      }
      renderHealthMonthTabs();
      renderHealthTable();
    };

    window.clearHealthDateFilter = function() {
      if (getEl('hlthFilterDate')) getEl('hlthFilterDate').value = "";
      if (getEl('hlthSearchInput')) getEl('hlthSearchInput').value = "";
      window.specificHlthDate = "";
      window.currentHlthMonth = "ALL";
      renderHealthMonthTabs();
      renderHealthTable();
    };

    window.getFilteredHealthList = function() {
      if (!window.currentHlthYear) initHealthFilters();
      var yr = window.currentHlthYear, mn = window.currentHlthMonth, dt = window.specificHlthDate;
      var searchQ = (getEl('hlthSearchInput') ? getEl('hlthSearchInput').value : '').trim().toLowerCase();
      var res = [];
      for (var k in farmStore.health) {
        var d = farmStore.health[k];
        if (!d) continue;
        var hDt = (d.date || '').trim();
        var match = dt ? (hDt === dt) : (mn === 'ALL' ? true : (hDt.substring(0,4) === yr && hDt.substring(5,7) === mn));
        if (!match) continue;
        var txt = ((d.cowTag||'') + ' ' + (d.type||'') + ' ' + (d.disease||'') + ' ' + (d.vet||'') + ' ' + (d.medicine||'')).toLowerCase();
        if (searchQ && !txt.includes(searchQ)) continue;
        res.push({ key: k, data: d });
      }
      res.sort(function(a, b) { return parseDateToTime(b.data.date) - parseDateToTime(a.data.date); });
      return res;
    };

    window.renderHealthTable = function() {
      var body = getEl('healthTableBody');
      if (!body) return;
      var list = getFilteredHealthList();
      if (list.length === 0) {
        body.innerHTML = '';
        if (getEl('healthNoData')) getEl('healthNoData').style.display = 'block';
        return;
      }
      if (getEl('healthNoData')) getEl('healthNoData').style.display = 'none';
      body.innerHTML = list.map(function(item) {
        var d = item.data, k = item.key;
        var stBadge = (d.status === 'Under Treatment') ? '<span class="badge badge-danger">Under Treatment</span>' : '<span class="badge badge-success">' + (d.status || 'Recovered') + '</span>';
        var wInfo = (Number(d.withdrawalDays) > 0) ? '<br><small style="color:#c62828;">Withdrawal: ' + d.withdrawalDays + 'd</small>' : '';
        return '<tr>' +
          '<td>' + formatDateBR(d.date) + '</td>' +
          '<td><strong>🐄 ' + (d.cowTag || '-') + '</strong></td>' +
          '<td><strong>' + (d.type || '-') + '</strong>' + (d.disease ? '<br><small style="color:#c62828;">' + d.disease + '</small>' : '') + '</td>' +
          '<td>' + (d.vet ? '👨⚕️ ' + d.vet + '<br>' : '') + '<small style="color:#1b5e20;">' + (d.medicine || d.desc || '-') + '</small>' + wInfo + '</td>' +
          '<td>' + stBadge + '</td>' +
          '<td>' + formatDateBR(d.nextDate) + '</td>' +
          '<td>₹ ' + (d.cost || 0) + '</td>' +
          '<td><button class="action-btn btn-info" onclick="editHealth(\'' + k + '\')">Edit</button><button class="action-btn btn-danger" onclick="deleteRecord(\'health\',\'' + k + '\')">Delete</button></td>' +
        '</tr>';
      }).join('');
    };

    window.showMonthlyHealthReport = function() {
      var list = getFilteredHealthList();
      if (list.length === 0) return showAppToast('বর্তমান ভিউতে প্রিন্ট করার মতো কোনো স্বাস্থ্য রেকর্ড নেই!');
      var periodLabel = window.specificHlthDate ? formatDateBR(window.specificHlthDate) : (window.currentHlthMonth === 'ALL' ? 'ALL DATA' : (window.currentHlthMonth + '/' + window.currentHlthYear));
      document.body.setAttribute('data-print', 'invoice');
      setInvoiceWhatsAppPayload(null);
      getEl('invMainDocTitle').innerText = 'মাসিক স্বাস্থ্য ও চিকিৎসা রিপোর্ট / HEALTH REPORT (' + periodLabel + ')';
      var totCost = 0;
      var rows = list.map(function(item) {
        var d = item.data;
        totCost += Number(d.cost) || 0;
        return '<tr><td>' + formatDateBR(d.date) + '</td><td><strong>' + (d.cowTag||'-') + '</strong></td><td>' + (d.disease||d.type||'-') + '</td><td>' + (d.vet||'-') + ' / ' + (d.medicine||'-') + '</td><td>' + (d.status||'Recovered') + '</td><td style="text-align:right;">₹ ' + (d.cost||0) + '</td></tr>';
      }).join('');
      getEl('invoiceDetails').innerHTML =
        '<table class="invoice-table" style="border:1px solid #ddd; width:100%; min-width:unset;">' +
          '<thead><tr style="background:#e8f5e9;"><th>তারিখ</th><th>Tag ID</th><th>রোগ/ধরন</th><th>ডাক্তার ও ওষুধ</th><th>স্ট্যাটাস</th><th style="text-align:right;">খরচ</th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table>' +
        '<div style="text-align:right; margin-top:12px; font-weight:bold; color:#c62828;">মোট চিকিৎসা খরচ: ₹ ' + totCost.toLocaleString() + '</div>';
      getEl('invoiceModal').style.display = 'flex';
    };

    window.exportHealth = function(format) {
      var list = getFilteredHealthList();
      if (list.length === 0) return showAppToast('এক্সপোর্ট করার মতো কোনো স্বাস্থ্য রেকর্ড নেই!');
      var exportData = [["Date", "Tag ID", "Type", "Disease", "Vet", "Medicine", "Withdrawal (Days)", "Status", "Next Dose", "Cost (Rs)"]];
      list.forEach(function(item) {
        var d = item.data;
        exportData.push([
          formatDateBR(d.date), d.cowTag||'-', (d.type||'-').replace(/,/g,' '), (d.disease||'-').replace(/,/g,' '),
          (d.vet||'-').replace(/,/g,' '), (d.medicine||'-').replace(/,/g,' '), d.withdrawalDays||0,
          d.status||'Recovered', formatDateBR(d.nextDate), d.cost||0
        ]);
      });
      var fileName = "Health_Report_" + (window.specificHlthDate ? window.specificHlthDate : (window.currentHlthYear + "_" + window.currentHlthMonth));
      if (format === 'csv') {
        var csv = "data:text/csv;charset=utf-8,\uFEFF" + exportData.map(function(r){ return r.join(","); }).join("\r\n");
        var a = document.createElement("a"); a.href = encodeURI(csv); a.download = fileName + ".csv"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'txt') {
        var txt = "data:text/plain;charset=utf-8,\uFEFF" + exportData.map(function(r){ return r.join(" \t "); }).join("\r\n");
        var a = document.createElement("a"); a.href = encodeURI(txt); a.download = fileName + ".txt"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'doc') {
        var h = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Health Report</title></head><body><h2 style='color:#1b5e20;'>Nanda Dairy And Agro - Health & Treatment Report</h2><table border='1' style='border-collapse:collapse; width:100%; font-family:sans-serif; font-size:12px;'>";
        exportData.forEach(function(r, idx) {
          h += "<tr>" + r.map(function(cell){ return idx === 0 ? "<th style='padding:6px; background:#e8f5e9;'>"+cell+"</th>" : "<td style='padding:6px;'>"+cell+"</td>"; }).join("") + "</tr>";
        });
        h += "</table></body></html>";
        var blob = new Blob(['\ufeff', h], { type: 'application/msword' });
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fileName + ".doc"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      }
    };

    function downloadBackup() {
      if (!db) return showAppToast('ডাটাবেস নেই!');
      db.ref('/').once('value', function(snap) {
        var todayISO = new Date().toISOString().split('T')[0];
        var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(snap.val(), null, 2));
        var a = document.createElement('a');
        a.setAttribute("href", dataStr);
        a.setAttribute("download", "Nanda_Dairy_Backup_" + todayISO + ".json");
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        try { localStorage.setItem('nanda_last_backup_ts', new Date().toISOString()); } catch (e) {}
        renderBackupSummary();
        renderDashboardAlerts();
        showAppToast('সম্পূর্ণ JSON ব্যাকআপ সফলভাবে ডাউনলোড হয়েছে!');
      });
    }

    window.currentBkYear = "";
    window.currentBkMonth = "ALL";
    window.specificBkDate = "";

    window.initBackupFilters = function() {
      if (!window.currentBkYear) {
        window.currentBkYear = new Date().getFullYear().toString();
      }
      var ys = getEl('bkFilterYear');
      if (ys && ys.options.length === 0) {
        var curY = new Date().getFullYear();
        for (var i = 0; i < 5; i++) {
          var y = (curY - i).toString();
          ys.options.add(new Option(y, y));
        }
        ys.value = window.currentBkYear;
      }
      renderBackupMonthTabs();
    };

    window.renderBackupMonthTabs = function() {
      var tc = getEl('bkMonthTabs');
      if (!tc) return;
      var months = [
        {val:'ALL',name:'ALL DATA'},{val:'01',name:'Jan'},{val:'02',name:'Feb'},{val:'03',name:'Mar'},{val:'04',name:'Apr'},
        {val:'05',name:'May'},{val:'06',name:'Jun'},{val:'07',name:'Jul'},{val:'08',name:'Aug'},
        {val:'09',name:'Sep'},{val:'10',name:'Oct'},{val:'11',name:'Nov'},{val:'12',name:'Dec'}
      ];
      tc.innerHTML = months.map(function(m) {
        var act = (m.val === window.currentBkMonth) && !window.specificBkDate;
        return '<button onclick="setBackupMonth(\'' + m.val + '\')" style="padding:6px 14px; border:none; border-radius:20px; font-size:12px; font-weight:bold; cursor:pointer; background:' + (act ? 'var(--primary)' : '#e0e0e0') + '; color:' + (act ? 'white' : '#333') + '; min-width:60px; transition:0.2s;">' + m.name + '</button>';
      }).join('');
    };

    window.setBackupMonth = function(mVal) {
      window.currentBkMonth = mVal;
      window.specificBkDate = "";
      if (getEl('bkFilterDate')) getEl('bkFilterDate').value = "";
      renderBackupMonthTabs();
      renderBackupSummary();
    };

    window.applyBackupFilter = function() {
      if (getEl('bkFilterYear')) window.currentBkYear = getEl('bkFilterYear').value;
      var d = getEl('bkFilterDate') ? getEl('bkFilterDate').value : "";
      if (d) {
        window.specificBkDate = d;
        var doj = new Date(d);
        window.currentBkYear = doj.getFullYear().toString();
        window.currentBkMonth = ('0' + (doj.getMonth() + 1)).slice(-2);
        if (getEl('bkFilterYear')) getEl('bkFilterYear').value = window.currentBkYear;
      } else {
        window.specificBkDate = "";
      }
      renderBackupMonthTabs();
      renderBackupSummary();
    };

    window.clearBackupDateFilter = function() {
      if (getEl('bkFilterDate')) getEl('bkFilterDate').value = "";
      window.specificBkDate = "";
      window.currentBkMonth = "ALL";
      renderBackupMonthTabs();
      renderBackupSummary();
    };

    window.getFilteredBackupDataset = function() {
      if (!window.currentBkYear) initBackupFilters();
      var yr = window.currentBkYear, mn = window.currentBkMonth, dt = window.specificBkDate;
      var isAll = (!dt && mn === 'ALL');
      var matchDate = function(dStr) {
        if (isAll) return true;
        if (!dStr) return false;
        if (dt) return String(dStr).trim() === dt;
        return String(dStr).trim().substring(0, 4) === yr && String(dStr).trim().substring(5, 7) === mn;
      };
      var matchSearch = function() { return true; };
      var areaFilter = '';

      var out = {
        periodLabel: dt ? formatDateBR(dt) : (isAll ? 'ALL DATA' : (mn + '/' + yr)),
        fileTag: dt ? dt : (isAll ? 'ALL' : (yr + '_' + mn)),
        cattle: {}, milk: {}, customers: {}, sales: {}, expenses: {},
        orders: {}, stock: {}, breeding: {}, health: {}, insuranceLoans: {},
        feedRations: {}, vaccine: {}, deworm: {}, semen: {}
      };

      for (var ck in farmStore.cattle) {
        var c = farmStore.cattle[ck];
        if (c && matchSearch(c)) out.cattle[ck] = c;
      }
      for (var mk in farmStore.milk) {
        var m = farmStore.milk[mk];
        if (m && matchDate(m.date) && matchSearch(m)) out.milk[mk] = m;
      }
      for (var kuk in farmStore.customers) {
        var cu = farmStore.customers[kuk];
        if (!cu) continue;
        var aMatch = !areaFilter || String(cu.area || '').trim().toLowerCase() === areaFilter;
        if (aMatch && matchSearch(cu)) out.customers[kuk] = cu;
      }
      for (var sk in farmStore.sales) {
        var sl = farmStore.sales[sk];
        if (!sl) continue;
        var sArea = String(sl.area || sl.addr || '').trim().toLowerCase();
        var sAreaMatch = !areaFilter || sArea === areaFilter;
        if (matchDate(sl.date) && sAreaMatch && matchSearch(sl)) out.sales[sk] = sl;
      }
      for (var ek in farmStore.expenses) {
        var ex = farmStore.expenses[ek];
        if (ex && matchDate(ex.date) && matchSearch(ex)) out.expenses[ek] = ex;
      }
      for (var ok in farmStore.orders) {
        var od = farmStore.orders[ok];
        if (!od) continue;
        var oAreaMatch = !areaFilter || String(od.area || '').trim().toLowerCase() === areaFilter;
        if (matchDate(od.date) && oAreaMatch && matchSearch(od)) out.orders[ok] = od;
      }
      for (var stk in farmStore.stock) {
        var st = farmStore.stock[stk];
        if (st && matchSearch(st)) out.stock[stk] = st;
      }
      for (var bk in farmStore.breeding) {
        var br = farmStore.breeding[bk];
        if (br && matchDate(br.aiDate) && matchSearch(br)) out.breeding[bk] = br;
      }
      for (var hk in farmStore.health) {
        var hl = farmStore.health[hk];
        if (hl && matchDate(hl.date) && matchSearch(hl)) out.health[hk] = hl;
      }
      for (var ik in farmStore.insuranceLoans) {
        var ins = farmStore.insuranceLoans[ik];
        if (ins && (isAll || matchDate(ins.dueDate) || matchDate(ins.startDate)) && matchSearch(ins)) out.insuranceLoans[ik] = ins;
      }
      for (var fk in farmStore.feedRations) {
        var fr = farmStore.feedRations[fk];
        if (fr && matchDate(fr.date) && matchSearch(fr)) out.feedRations[fk] = fr;
      }
      for (var vk in farmStore.vaccine) {
        var vc = farmStore.vaccine[vk];
        if (vc && matchDate(vc.date) && matchSearch(vc)) out.vaccine[vk] = vc;
      }
      for (var dk in farmStore.deworm) {
        var dw = farmStore.deworm[dk];
        if (dw && matchDate(dw.date) && matchSearch(dw)) out.deworm[dk] = dw;
      }
      for (var smk in farmStore.semen) {
        var sm = farmStore.semen[smk];
        if (sm && (isAll || matchDate(sm.date)) && matchSearch(sm)) out.semen[smk] = sm;
      }

      return out;
    };

    window.renderBackupSummary = function() {
      if (!window.currentBkYear) initBackupFilters();

      var banner = getEl('backupStatusBanner');
      if (banner) {
        var lastTs = null;
        try { lastTs = localStorage.getItem('nanda_last_backup_ts'); } catch (e) {}
        if (lastTs) {
          var dtObj = new Date(lastTs);
          var daysAgo = Math.floor((Date.now() - dtObj.getTime()) / (1000 * 60 * 60 * 24));
          var dateStr = dtObj.toLocaleDateString('bn-BD') + ' (' + dtObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) + ')';
          banner.innerHTML = '<div style="background:#e8f5e9; border-left:4px solid #2e7d32; padding:10px 14px; border-radius:8px; font-size:13px; color:#1b5e20; font-weight:600;">✔ সর্বশেষ JSON ব্যাকআপ: ' + dateStr + ' (' + (daysAgo === 0 ? 'আজ' : daysAgo + ' দিন আগে') + ')</div>';
        } else {
          banner.innerHTML = '<div style="background:#f4fbf5; border-left:4px solid #2e7d32; padding:10px 14px; border-radius:8px; font-size:13px; color:#1b5e20; font-weight:600;">ℹ️ যেকোনো বছর, মাস বা নির্দিষ্ট তারিখের ডাটা ফিল্টার করে JSON, Excel (CSV), Word বা Text ফরম্যাটে ডাউনলোড করুন।</div>';
        }
      }

      var ds = getFilteredBackupDataset();
      var titleEl = getEl('backupSummaryTitle');
      if (titleEl) titleEl.innerText = '📊 ডাটাবেস রেকর্ড সারসংক্ষেপ (' + ds.periodLabel + '):';

      var milkL = 0; for (var mk in ds.milk) milkL += Number(ds.milk[mk].liters) || 0;
      var salesAmt = 0; for (var sk2 in ds.sales) { if (!(ds.sales[sk2].isPayment && Number(ds.sales[sk2].total) === 0)) salesAmt += Number(ds.sales[sk2].total) || 0; }
      var expAmt = 0; for (var ek in ds.expenses) expAmt += Number(ds.expenses[ek].amount) || 0;

      var grid = getEl('backupDbSummaryGrid');
      if (grid) {
        var cnt = function(obj) { return obj ? Object.keys(obj).length : 0; };
        var cards = [
          { lbl: '🐄 Cattle', val: cnt(ds.cattle) + ' টি', sub: '', col: '#1b5e20' },
          { lbl: '🥛 Milk', val: cnt(ds.milk) + ' টি', sub: milkL.toFixed(1) + ' L', col: '#0288d1' },
          { lbl: '👥 Customers', val: cnt(ds.customers) + ' জন', sub: '', col: '#2e7d32' },
          { lbl: '💰 Sales', val: cnt(ds.sales) + ' টি', sub: '₹ ' + Math.round(salesAmt).toLocaleString(), col: '#f57c00' },
          { lbl: '🧾 Expenses', val: cnt(ds.expenses) + ' টি', sub: '₹ ' + Math.round(expAmt).toLocaleString(), col: '#c62828' },
          { lbl: '📦 Stock Items', val: cnt(ds.stock) + ' টি', sub: '', col: '#6a1b9a' },
          { lbl: '🧬 Breeding', val: cnt(ds.breeding) + ' টি', sub: '', col: '#00838f' },
          { lbl: '🛡️ Insurance/Loan', val: cnt(ds.insuranceLoans) + ' টি', sub: '', col: '#0277bd' }
        ];
        grid.innerHTML = cards.map(function(c) {
          return '<div style="background:#f8faf9; border:1px solid #e0e0e0; border-left:4px solid ' + c.col + '; border-radius:8px; padding:9px 10px;">' +
            '<div style="font-size:11px; color:#555; font-weight:600;">' + c.lbl + '</div>' +
            '<div style="font-size:16px; font-weight:bold; color:' + c.col + ';">' + c.val + '</div>' +
            (c.sub ? '<div style="font-size:11px; color:#444; font-weight:600;">' + c.sub + '</div>' : '') +
          '</div>';
        }).join('');
      }
    };

    window.downloadFilteredBackupJson = function() {
      var ds = getFilteredBackupDataset();
      var payload = {
        meta: { farm: 'Nanda Dairy And Agro', period: ds.periodLabel, exportedAt: new Date().toISOString() },
        cattle: ds.cattle, milk: ds.milk, customers: ds.customers, sales: ds.sales,
        expenses: ds.expenses, orders: ds.orders, stock: ds.stock, breeding: ds.breeding,
        health: ds.health, insuranceLoans: ds.insuranceLoans, feedRations: ds.feedRations,
        vaccine: ds.vaccine, deworm: ds.deworm, semen: ds.semen
      };
      var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(payload, null, 2));
      var a = document.createElement('a');
      a.setAttribute("href", dataStr);
      a.setAttribute("download", "Nanda_Dairy_Backup_" + ds.fileTag + ".json");
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      showAppToast(ds.periodLabel + ' এর JSON ব্যাকআপ ডাউনলোড হয়েছে!');
    };

    window.exportBackupFiltered = function(format) {
      var ds = getFilteredBackupDataset();
      var milkL = 0; for (var mk in ds.milk) milkL += Number(ds.milk[mk].liters) || 0;
      var salesAmt = 0; for (var sk in ds.sales) { if (!(ds.sales[sk].isPayment && Number(ds.sales[sk].total) === 0)) salesAmt += Number(ds.sales[sk].total) || 0; }
      var expAmt = 0; for (var ek in ds.expenses) expAmt += Number(ds.expenses[ek].amount) || 0;

      var rows = [
        ['Section', 'Details / Count', 'Total Value / Qty'],
        ['Period', ds.periodLabel, 'Nanda Dairy And Agro'],
        ['Cattle', Object.keys(ds.cattle).length + ' Cattle', '-'],
        ['Milk Production', Object.keys(ds.milk).length + ' Entries', milkL.toFixed(1) + ' L'],
        ['Customers', Object.keys(ds.customers).length + ' Customers', '-'],
        ['Sales', Object.keys(ds.sales).length + ' Entries', 'Rs ' + Math.round(salesAmt)],
        ['Expenses', Object.keys(ds.expenses).length + ' Entries', 'Rs ' + Math.round(expAmt)],
        ['Net Profit / Loss', ds.periodLabel, 'Rs ' + Math.round(salesAmt - expAmt)],
        ['Breeding Records', Object.keys(ds.breeding).length + ' Entries', '-'],
        ['Health Records', Object.keys(ds.health).length + ' Entries', '-'],
        ['Insurance / Loan', Object.keys(ds.insuranceLoans).length + ' Entries', '-']
      ];

      var fileName = "Nanda_Dairy_Backup_Report_" + ds.fileTag;
      if (format === 'csv') {
        var csv = "data:text/csv;charset=utf-8," + rows.map(function(r){ return r.join(","); }).join("\r\n");
        var a = document.createElement("a"); a.href = encodeURI(csv); a.download = fileName + ".csv"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'txt') {
        var txt = "data:text/plain;charset=utf-8," + rows.map(function(r){ return r.join(" \t "); }).join("\r\n");
        var a = document.createElement("a"); a.href = encodeURI(txt); a.download = fileName + ".txt"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'doc') {
        var h = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Backup Report</title></head><body><h2 style='color:#1b5e20;'>Nanda Dairy And Agro - Backup Summary (" + ds.periodLabel + ")</h2><table border='1' style='border-collapse:collapse; width:100%; font-family:sans-serif; font-size:12.5px;'>";
        rows.forEach(function(r, idx) {
          h += "<tr>" + r.map(function(cell){ return idx === 0 ? "<th style='padding:7px; background:#e8f5e9;'>" + cell + "</th>" : "<td style='padding:7px;'>" + cell + "</td>"; }).join("") + "</tr>";
        });
        h += "</table></body></html>";
        var blob = new Blob(['', h], { type: 'application/msword' });
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fileName + ".doc"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      }
      showAppToast(ds.periodLabel + ' রিপোর্ট (' + format.toUpperCase() + ') ডাউনলোড হয়েছে!');
    };

    window.exportFullFarmCsv = function(section) {
      var ds = getFilteredBackupDataset();
      var rows = [];
      var clean = function(v) { return String(v === undefined || v === null ? '-' : v).replace(/,/g, ' ').replace(/\r?\n/g, ' '); };

      if (section === 'cattle') {
        rows.push(['Tag ID','Breed','Type','Gen','DOB','Weight(kg)','Lactation','Status','Sire','Dam','Purchase Price(Rs)','Sale Price(Rs)']);
        for (var ck in ds.cattle) {
          var c = ds.cattle[ck];
          rows.push([clean(c.tag), clean(c.breed), clean(c.breedType), clean(c.generation), formatDateBR(c.dob), c.weight||0, c.lactation||0, clean(c.status), clean(c.sire), clean(c.dam), c.purchasePrice||0, c.salePrice||0]);
        }
      } else if (section === 'milk') {
        rows.push(['Date','Cow Tag','Session','Liters','Fat%','SNF%','CLR']);
        for (var mk in ds.milk) {
          var m = ds.milk[mk];
          rows.push([formatDateBR(m.date), clean(m.cow), clean(m.session), m.liters||0, m.fat||'-', m.snf||'-', m.clr||'-']);
        }
      } else if (section === 'sales') {
        rows.push(['Date','Customer','Phone','Area','Item','Qty','Rate(Rs)','Total(Rs)','Paid(Rs)','Due(Rs)']);
        for (var sk in ds.sales) {
          var sl = ds.sales[sk];
          if (sl.isPayment && Number(sl.total) === 0) continue;
          rows.push([formatDateBR(sl.date), clean(sl.name), clean(sl.phone), clean(sl.area), clean(sl.item), sl.qty||1, sl.rate||0, sl.total||0, sl.paid||0, Math.max(0,(Number(sl.total)||0)-(Number(sl.paid)||0))]);
        }
      } else if (section === 'customers') {
        rows.push(['Name','Phone','Area','Address','Daily Demand(L)','Custom Rate(Rs/L)','Opening Due(Rs)','Type','Shift','WhatsApp']);
        for (var kuk in ds.customers) {
          var cu = ds.customers[kuk];
          rows.push([clean(cu.name), clean(cu.phone), clean(cu.area), clean(cu.addr), cu.demand||0, cu.milkRate||50, cu.openingDue||0, clean(cu.type), clean(cu.shift), cu.whatsappOpt==='blocked'?'Disabled':'Allowed']);
        }
      } else if (section === 'expenses') {
        rows.push(['Date','Category','Description','Vendor','Mode','Status','Amount(Rs)','Paid(Rs)','Due(Rs)']);
        for (var ek in ds.expenses) {
          var ex = ds.expenses[ek];
          var pd = getExpensePaidAndDue(ex);
          rows.push([formatDateBR(ex.date), clean(ex.category), clean(ex.title), clean(ex.vendor), clean(ex.payMode||'Cash'), clean(ex.status||'Paid'), pd.total, pd.paid, pd.due]);
        }
      } else {
        exportBackupFiltered('csv');
        return;
      }

      if (rows.length <= 1) return showAppToast(ds.periodLabel + ' এ এক্সপোর্ট করার মতো কোনো ' + section.toUpperCase() + ' ডাটা নেই!');
      var csv = "data:text/csv;charset=utf-8," + rows.map(function(rw){ return rw.join(","); }).join("\r\n");
      var link = document.createElement("a");
      link.setAttribute("href", encodeURI(csv));
      link.setAttribute("download", "Nanda_Dairy_" + section.toUpperCase() + "_" + ds.fileTag + ".csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showAppToast(section.toUpperCase() + ' (' + ds.periodLabel + ') CSV ফাইল ডাউনলোড হয়েছে!');
    };

    window.toggleCustomerPause = function(cKey) {
      if (!cKey || !farmStore.customers || !farmStore.customers[cKey]) return;
      var cust = farmStore.customers[cKey];
      var nextState = !cust.deliveryPaused;
      cust.deliveryPaused = nextState;
      if (db) {
        db.ref('customers/' + cKey).update({ deliveryPaused: nextState });
      }
      if (nextState) {
        showAppToast('⏸️ ' + (cust.name || 'গ্রাহক') + '-এর ডেলিভারি সাময়িকভাবে বন্ধ (Pause) করা হয়েছে।');
      } else {
        showAppToast('▶️ ' + (cust.name || 'গ্রাহক') + '-এর ডেলিভারি পুনরায় চালু করা হয়েছে!');
        if (typeof checkAndGenerateDailyOrders === 'function') checkAndGenerateDailyOrders();
      }
      renderOrdersTable();
    };

    window.listenAllData = function() {
      if (!db) return;
      checkAndGenerateDailyOrders();

      db.ref('cattle').on('value', function(snap) {
        farmStore.cattle = {};
        snap.forEach(function(c){ farmStore.cattle[c.key] = c.val(); });
        renderCattleTable();
        renderDashboardAlerts();
      });
      db.ref('milk').on('value', function(snap) { farmStore.milk = {}; snap.forEach(function(c){ farmStore.milk[c.key] = c.val(); }); renderGroupedMilkTable(); renderCattleTable(); renderAllCharts(); renderDashboardSummary(); renderReportsSummary(); });
      window.toggleSubBreeding = function(subId, btnEl) {
        var row = document.getElementById(subId);
        if (!row) return;
        var count = (btnEl && btnEl.getAttribute('data-count')) || '';
        if (!count && btnEl) {
          var m = btnEl.innerText.match(/\d+/);
          count = m ? m[0] : '';
        }
        if (row.style.display === 'none') {
          row.style.display = 'table-row';
          if (btnEl) {
            btnEl.innerText = 'সংকুচিত করুন ▲';
            btnEl.style.background = '#ffebee';
            btnEl.style.color = '#c62828';
          }
        } else {
          row.style.display = 'none';
          if (btnEl) {
            btnEl.innerText = 'বিস্তারিত (' + count + ') ▼';
            btnEl.style.background = '#0288d1';
            btnEl.style.color = 'white';
          }
        }
      };

      function renderBreedingTable() {
        var body = getEl('breedingTableBody');
        if (!body) return;
        var groups = {};
        var totalCount = 0;
        for (var k in farmStore.breeding) {
          var d = farmStore.breeding[k];
          if (!d) continue;
          totalCount++;
          var rawTag = (d.tag || 'অজানা').trim();
          var gKey = rawTag.toUpperCase();
          if (!groups[gKey]) {
            groups[gKey] = { tag: rawTag, records: [], totalCost: 0 };
          }
          groups[gKey].records.push({ key: k, data: d });
          groups[gKey].totalCost += Number(d.aiCost) || 0;
        }
        if (getEl('breedingNoData')) getEl('breedingNoData').style.display = totalCount === 0 ? 'block' : 'none';
        if (totalCount === 0) {
          body.innerHTML = '';
          return;
        }

        var groupList = Object.keys(groups).map(function(gk) {
          var g = groups[gk];
          g.records.sort(function(a, b) {
            var da = (a.data.aiDate || '');
            var db2 = (b.data.aiDate || '');
            if (db2 !== da) return db2.localeCompare(da);
            return b.key.localeCompare(a.key);
          });
          return g;
        });

        groupList.sort(function(a, b) {
          var da = (a.records[0] && a.records[0].data.aiDate) || '';
          var db2 = (b.records[0] && b.records[0].data.aiDate) || '';
          return db2.localeCompare(da);
        });

        var html = '';
        groupList.forEach(function(g, idx) {
          var latest = g.records[0].data;
          var latestKey = g.records[0].key;
          var subId = 'br-sub-' + idx;
          var recCount = g.records.length;
          var st = latest.status || 'Pending';
          var badgeClass = (st === 'Pregnant' || st === 'Calved') ? 'badge-success' : (st === 'Failed' ? 'badge-danger' : 'badge-warning');
          var calvInfo = '';
          if (latest.actCalvingDate) {
            calvInfo = '<br><small style="color:#1b5e20;">প্রসব: ' + formatDateBR(latest.actCalvingDate) + '</small>';
          } else if (latest.expCalvingDate || latest.calvingDate) {
            calvInfo = '<br><small style="color:#555;">সম্ভাব্য: ' + formatDateBR(latest.expCalvingDate || latest.calvingDate) + '</small>';
          }
          var pendingCalfRec = g.records.find(function(r) { return r.data.status === 'Calved' && !r.data.calfRegistered; });
          var quickCalfBtn = pendingCalfRec
            ? '<button class="action-btn" style="background:#2e7d32; color:white; padding:4px 8px; font-size:11px; margin-right:4px;" onclick="event.stopPropagation(); openCalvingActionModal(\'breeding\',\'' + pendingCalfRec.key + '\',\'' + encodeURIComponent(pendingCalfRec.data.tag || '') + '\',\'' + (pendingCalfRec.data.actCalvingDate || '') + '\',\'' + encodeURIComponent(pendingCalfRec.data.semenId || '') + '\')">🐮 বাছুর যোগ</button>'
            : '';

          html += '<tr style="background:#fff; cursor:pointer;" onclick="toggleSubBreeding(\'' + subId + '\', document.getElementById(\'br-btn-' + idx + '\'))">' +
            '<td><strong>🐄 ' + g.tag + '</strong></td>' +
            '<td>' + formatDateBR(latest.aiDate) + '</td>' +
            '<td><strong>' + (latest.semenId || '-') + '</strong>' + (latest.company ? '<br><small style="color:#666;">' + latest.company + '</small>' : '') + '</td>' +
            '<td><span class="badge" style="background:#e3f2fd; color:#0d47a1;">' + recCount + ' বার AI</span><br><small style="color:#e65100; font-weight:700;">₹ ' + Math.round(g.totalCost).toLocaleString() + '</small></td>' +
            '<td><span class="badge ' + badgeClass + '">' + st + '</span>' + calvInfo + '</td>' +
            '<td style="white-space:nowrap;">' + quickCalfBtn + '<button class="action-btn btn-info" id="br-btn-' + idx + '" data-count="' + recCount + '" onclick="event.stopPropagation(); toggleSubBreeding(\'' + subId + '\', this)" style="padding:5px 10px; font-size:11.5px; margin:0;">বিস্তারিত (' + recCount + ') ▼</button></td>' +
            '</tr>';

          var subRows = '';
          g.records.forEach(function(item) {
            var k = item.key, d = item.data;
            var bc = (d.status === 'Pregnant' || d.status === 'Calved') ? 'badge-success' : (d.status === 'Failed' ? 'badge-danger' : 'badge-warning');
            subRows += '<tr>' +
              '<td>' + formatDateBR(d.aiDate) + '</td>' +
              '<td><span class="badge badge-warning">' + (d.heatSigns || '-') + '</span></td>' +
              '<td>' + (d.semenId || '-') + '</td>' +
              '<td>' + (d.company || '-') + '</td>' +
              '<td>₹ ' + (d.aiCost || 0) + '</td>' +
              '<td>' + formatDateBR(d.pdDate) + '</td>' +
              '<td><span class="badge ' + bc + '">' + (d.status || 'Pending') + '</span></td>' +
              '<td>' + formatDateBR(d.expCalvingDate || d.calvingDate) + '</td>' +
              '<td>' + formatDateBR(d.actCalvingDate) + '</td>' +
              '<td>' + (d.note || '-') + '</td>' +
              '<td style="white-space:nowrap;">' +
                ((d.status === 'Calved' && !d.calfRegistered) ? '<button class="action-btn" style="background:#2e7d32; color:white;" onclick="openCalvingActionModal(\'breeding\',\'' + k + '\',\'' + encodeURIComponent(d.tag || '') + '\',\'' + (d.actCalvingDate || '') + '\',\'' + encodeURIComponent(d.semenId || '') + '\')">🐮 বাছুর যোগ</button>' : '') +
                '<button class="action-btn btn-info" onclick="editBreeding(\'' + k + '\')">Edit</button>' +
                '<button class="action-btn btn-danger" onclick="deleteRecord(\'breeding\',\'' + k + '\')">Delete</button>' +
              '</td>' +
              '</tr>';
          });

          html += '<tr id="' + subId + '" style="display:none; background:#f8faf9;">' +
            '<td colspan="6" style="padding:10px 12px; border-left:4px solid #1b5e20;">' +
              '<div style="font-size:12.5px; font-weight:700; color:#1b5e20; margin-bottom:8px;">🧬 ' + g.tag + ' — সম্পূর্ণ প্রজনন ইতিহাস (' + recCount + 'টি রেকর্ড)</div>' +
              '<div class="table-container" style="margin:0;">' +
                '<table style="font-size:12px; background:#fff;">' +
                  '<thead><tr style="background:#e8f5e9;"><th>AI Date</th><th>Heat Signs</th><th>Semen/Bull</th><th>Company</th><th>AI Cost</th><th>Pregnancy Test</th><th>Result</th><th>Exp. Calving</th><th>Actual Calving</th><th>Note</th><th>Action</th></tr></thead>' +
                  '<tbody>' + subRows + '</tbody>' +
                '</table>' +
              '</div>' +
            '</td></tr>';
        });
        body.innerHTML = html;
      }

      db.ref('breeding').on('value', function(snap) {
        farmStore.breeding = {};
        snap.forEach(function(c) {
          farmStore.breeding[c.key] = c.val();
        });
        renderBreedingTable();
        renderSemenTable();
        renderDashboardAlerts();
      });

      db.ref('vaccine').on('value', function(snap) {
        farmStore.vaccine = {}; snap.forEach(function(c){ farmStore.vaccine[c.key] = c.val(); });
        renderVaccineTable();
        renderDashboardAlerts();
      });
      db.ref('deworm').on('value', function(snap) {
        farmStore.deworm = {}; snap.forEach(function(c){ farmStore.deworm[c.key] = c.val(); });
        renderDewormTable();
        renderDashboardAlerts();
      });

      db.ref('sales').on('value', function(snap) {
        farmStore.sales = {}; snap.forEach(function(c){ farmStore.sales[c.key] = c.val(); });
        renderSalesTable();
        renderDashboardSummary();
        renderAllCharts();
        if (window.activeLedgerCustomerName && getEl('ledgerModal') && getEl('ledgerModal').style.display !== 'none') {
           showCustomerLedger(encodeURIComponent(window.activeLedgerCustomerName));
        }
      });

      db.ref('customers').on('value', function(snap) {
        farmStore.customers = {}; var body = getEl('customerTableBody'); if (body) body.innerHTML = '';
        var nameOpt = '', areaOpt = '', areaSet = {};
        snap.forEach(function(c) {
          var d = c.val(), k = c.key; farmStore.customers[k] = d;
          if (d.name) nameOpt += '<option value="' + d.name + '">' + (d.phone ? d.name + ' (' + d.phone + ')' : d.name) + '</option>';
          if (d.area && !areaSet[d.area]) { areaSet[d.area] = true; areaOpt += '<option value="' + d.area + '">'; }
          var waBadge = (d.whatsappOpt === 'blocked') ? '<br><span class="badge badge-danger" style="font-size:10px;">🔕 WA বন্ধ</span>' : '<br><span class="badge badge-success" style="font-size:10px;">💬 WA চালু</span>';
          var rateDisplay = (Number(d.milkRate) > 0) ? '<br><small style="color:#1b5e20; font-weight:700;">₹ ' + d.milkRate + '/L</small>' : '<br><small style="color:#777;">₹ 50/L (Default)</small>';
          var pauseBadge = d.deliveryPaused ? '<br><span class="badge" style="background:#fff3e0; color:#e65100; border:1px solid #ffb74d; font-size:10px;">⏸️ ডেলিভারি Pause (ছুটি)</span>' : '';
          var pauseBtn = d.deliveryPaused
            ? '<button class="action-btn" style="background:#2e7d32; color:white;" onclick="toggleCustomerPause(\'' + k + '\')">▶️ চালু করুন</button>'
            : '<button class="action-btn btn-warning" onclick="toggleCustomerPause(\'' + k + '\')">⏸️ Pause</button>';
          if (body) body.innerHTML += '<tr style="' + (d.deliveryPaused ? 'background:#fff8e1;' : '') + '"><td><strong>' + (d.name || '-') + '</strong>' + pauseBadge + '</td><td>' + (d.phone || '-') + waBadge + '</td><td>' + (d.area ? '<span class="badge badge-warning">' + d.area + '</span>' : '-') + '</td><td>' + (d.addr || '-') + '</td><td>' + (d.demand || 0) + ' L' + rateDisplay + '</td><td>₹ ' + (d.openingDue || 0) + '</td><td><span style="font-size:11px; background:#e3f2fd; padding:2px 6px;">' + (d.type || 'Retail') + '</span> / <span style="font-size:11px; color:#1b5e20;">' + (d.shift || 'Morning') + '</span></td><td>' + pauseBtn + '<button class="action-btn btn-info" onclick="editCustomer(\'' + k + '\')">Edit</button><button class="action-btn btn-danger" onclick="deleteRecord(\'customers\',\'' + k + '\')">Delete</button></td></tr>';
        });
        if (getEl('customerNameList')) getEl('customerNameList').innerHTML = nameOpt;
        if (getEl('customerAreaList')) getEl('customerAreaList').innerHTML = areaOpt;
        renderSalesTable();
        renderOrdersTable();
      });

      db.ref('orders').on('value', function(snap) {
        farmStore.orders = {};
        snap.forEach(function(c) {
          farmStore.orders[c.key] = c.val();
        });
        renderOrdersTable();
      });

      db.ref('feed').on('value', function(snap) {
        farmStore.feed = {};
        snap.forEach(function(c) {
          farmStore.feed[c.key] = c.val();
        });
        renderFeedTable();
      });

      db.ref('feedRations').on('value', function(snap) {
        farmStore.feedRations = {};
        snap.forEach(function(c) {
          farmStore.feedRations[c.key] = c.val();
        });
        renderRationTable();
        renderStockTable();
      });

      db.ref('expenses').on('value', function(snap) {
        farmStore.expenses = {}; snap.forEach(function(c){ farmStore.expenses[c.key] = c.val(); });
        renderGroupedExpenseTable();
        renderAllCharts();
      });
      db.ref('labours').on('value', function(snap) {
        farmStore.labours = {}; snap.forEach(function(c){ farmStore.labours[c.key] = c.val(); });
        renderLabourTable();
      });
      db.ref('labourPayments').on('value', function(snap) {
        farmStore.labourPayments = {}; snap.forEach(function(c){ farmStore.labourPayments[c.key] = c.val(); });
        renderLabourTable();
      });
      db.ref('labourAttendance').on('value', function(snap) {
        farmStore.labourAttendance = snap.val() || {};
        renderLabourTable();
      });

      db.ref('stock').on('value', function(snap) {
        farmStore.stock = {};
        snap.forEach(function(c) { farmStore.stock[c.key] = c.val(); });
        renderStockTable();
        renderStockAutocomplete();
        renderDashboardAlerts();
      });
      db.ref('stockLogs').on('value', function(snap) {
        farmStore.stockLogs = {};
        snap.forEach(function(c) { farmStore.stockLogs[c.key] = c.val(); });
        renderStockLogTable();
      });

      db.ref('semen').on('value', function(snap) {
        farmStore.semen = {};
        snap.forEach(function(c) { farmStore.semen[c.key] = c.val(); });
        renderSemenTable();
        renderDashboardAlerts();
      });

      db.ref('health').on('value', function(snap) {
        farmStore.health = {};
        snap.forEach(function(c) { farmStore.health[c.key] = c.val(); });
        renderHealthTable();
        renderDashboardAlerts();
      });

      db.ref('insuranceLoans').on('value', function(snap) {
        farmStore.insuranceLoans = {};
        snap.forEach(function(c) { farmStore.insuranceLoans[c.key] = c.val(); });
        renderInsuranceTable();
        renderDashboardAlerts();
      });
    };

    window.calcCattleAgeText = function(dobStr) {
      if (!dobStr || dobStr === '-') return '';
      var dob = new Date(dobStr);
      if (isNaN(dob.getTime())) return '';
      var now = new Date();
      var months = (now.getFullYear() - dob.getFullYear()) * 12 + (now.getMonth() - dob.getMonth());
      if (now.getDate() < dob.getDate()) months--;
      if (months < 0) return '';
      var yrs = Math.floor(months / 12);
      var remM = months % 12;
      if (yrs > 0 && remM > 0) return yrs + ' বছর ' + remM + ' মাস';
      if (yrs > 0) return yrs + ' বছর';
      return remM + ' মাস';
    };

    window.currentDashYear = "";
    window.currentDashMonth = "";
    window.specificDashDate = "";

    function _getDashLocalTodayISO() {
      var d = new Date();
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    }

    window.initDashFilters = function() {
      var now = new Date();
      if (!window.currentDashYear) {
        window.currentDashYear = now.getFullYear().toString();
      }
      if (!window.currentDashMonth) {
        window.currentDashMonth = ('0' + (now.getMonth() + 1)).slice(-2);
      }
      var ys = getEl('dashFilterYear');
      if (ys && ys.options.length === 0) {
        var curY = now.getFullYear();
        for (var i = 0; i < 5; i++) {
          var y = (curY - i).toString();
          ys.options.add(new Option(y, y));
        }
        ys.value = window.currentDashYear;
      }
      renderDashMonthTabs();
    };

    window.renderDashMonthTabs = function() {
      var tc = getEl('dashMonthTabs');
      if (!tc) return;
      var months = [
        {val:'ALL',name:'ALL DATA'},{val:'01',name:'Jan'},{val:'02',name:'Feb'},{val:'03',name:'Mar'},{val:'04',name:'Apr'},
        {val:'05',name:'May'},{val:'06',name:'Jun'},{val:'07',name:'Jul'},{val:'08',name:'Aug'},
        {val:'09',name:'Sep'},{val:'10',name:'Oct'},{val:'11',name:'Nov'},{val:'12',name:'Dec'}
      ];
      tc.innerHTML = months.map(function(m) {
        var act = (m.val === window.currentDashMonth) && !window.specificDashDate;
        return '<button onclick="setDashMonth(\'' + m.val + '\')" style="padding:6px 14px; border:none; border-radius:20px; font-size:12px; font-weight:bold; cursor:pointer; background:' + (act ? 'var(--primary)' : '#e0e0e0') + '; color:' + (act ? 'white' : '#333') + '; min-width:60px;">' + m.name + '</button>';
      }).join('');
    };

    window.setDashMonth = function(mVal) {
      window.currentDashMonth = mVal;
      window.specificDashDate = "";
      if (getEl('dashFilterDate')) getEl('dashFilterDate').value = "";
      renderDashMonthTabs();
      renderDashboardSummary();
      renderAllCharts();
    };

    window.applyDashFilter = function() {
      if (getEl('dashFilterYear')) window.currentDashYear = getEl('dashFilterYear').value;
      var d = getEl('dashFilterDate') ? getEl('dashFilterDate').value : "";
      if (d) {
        window.specificDashDate = d;
        var doj = new Date(d);
        window.currentDashYear = doj.getFullYear().toString();
        window.currentDashMonth = ('0' + (doj.getMonth() + 1)).slice(-2);
        if (getEl('dashFilterYear')) getEl('dashFilterYear').value = window.currentDashYear;
      } else {
        window.specificDashDate = "";
      }
      renderDashMonthTabs();
      renderDashboardSummary();
      renderAllCharts();
    };

    window.clearDashDateFilter = function() {
      var now = new Date();
      if (getEl('dashFilterDate')) getEl('dashFilterDate').value = "";
      window.specificDashDate = "";
      window.currentDashYear = now.getFullYear().toString();
      window.currentDashMonth = ('0' + (now.getMonth() + 1)).slice(-2);
      if (getEl('dashFilterYear')) getEl('dashFilterYear').value = window.currentDashYear;
      renderDashMonthTabs();
      renderDashboardSummary();
      renderAllCharts();
    };

    window.getDashboardPeriodMetrics = function() {
      if (!window.currentDashYear) initDashFilters();
      var yr = window.currentDashYear, mn = window.currentDashMonth, dt = window.specificDashDate;
      var isAll = (!dt && mn === 'ALL');
      var todayISO = _getDashLocalTodayISO();

      var milkTotal = 0, todayMilkTotal = 0, milkDaysSet = {}, cowMilkMap = {}, cowDisplayMap = {}, todayCowMap = {};
      for (var mk in farmStore.milk) {
        var m = farmStore.milk[mk];
        if (!m || !m.date) continue;
        var lit = Number(m.liters) || 0;
        var rawCow = (m.cow || '').trim();
        var cUp = rawCow.toUpperCase();
        if (m.date === todayISO) todayMilkTotal += lit;
        var match = dt ? (m.date === dt) : (isAll ? (m.date === todayISO) : (m.date.substring(0,4) === yr && m.date.substring(5,7) === mn));
        if (match) {
          milkTotal += lit;
          if (cUp && lit > 0) todayCowMap[cUp] = (todayCowMap[cUp] || 0) + lit;
        }

        var periodMatch = dt ? (m.date === dt) : (isAll ? true : (m.date.substring(0,4) === yr && m.date.substring(5,7) === mn));
        if (periodMatch) {
          milkDaysSet[m.date] = true;
          if (cUp) {
            cowMilkMap[cUp] = (cowMilkMap[cUp] || 0) + lit;
            if (!cowDisplayMap[cUp]) cowDisplayMap[cUp] = rawCow;
          }
        }
      }

      var salesTotal = 0, todaySaleAmount = 0, todaySaleQty = 0, todaySaleCount = 0;
      for (var sk in farmStore.sales) {
        var sl = farmStore.sales[sk];
        if (!sl || (sl.isPayment && Number(sl.total) === 0)) continue;
        var sDt = (sl.date || '').trim();
        var sAmt = Number(sl.total) || 0;
        var sQty = parseFloat(sl.qty) || 0;
        if (sDt === todayISO) {
          todaySaleAmount += sAmt;
          todaySaleQty += sQty;
          todaySaleCount++;
        }
        var sMatch = dt ? (sDt === dt) : (isAll ? true : (sDt.substring(0,4) === yr && sDt.substring(5,7) === mn));
        if (sMatch) salesTotal += sAmt;
      }

      var expTotal = 0;
      for (var ek in farmStore.expenses) {
        var ex = farmStore.expenses[ek];
        if (!ex) continue;
        var eDt = (ex.date || '').trim();
        var eMatch = dt ? (eDt === dt) : (isAll ? true : (eDt.substring(0,4) === yr && eDt.substring(5,7) === mn));
        if (eMatch) expTotal += Number(ex.amount) || 0;
      }

      var milkingCowsCount = 0;
      for (var ck in farmStore.cattle) {
        var cw = farmStore.cattle[ck];
        if (cw && String(cw.status || '').toLowerCase() === 'milking') milkingCowsCount++;
      }
      var todayCowsCount = Object.keys(todayCowMap).length;
      var periodCowsCount = Object.keys(cowMilkMap).length;
      var periodDaysCount = Object.keys(milkDaysSet).length || 1;
      var totalPeriodMilk = 0;
      for (var tKey in cowMilkMap) totalPeriodMilk += cowMilkMap[tKey];
      var avgMilkPerCow = 0;
      if (isAll) {
        var denomToday = todayCowsCount || milkingCowsCount || 1;
        avgMilkPerCow = milkTotal / denomToday;
      } else if (dt) {
        var denomDate = todayCowsCount || periodCowsCount || milkingCowsCount || 1;
        avgMilkPerCow = milkTotal / denomDate;
      } else {
        var denomMonth = (periodCowsCount || milkingCowsCount || 1) * periodDaysCount;
        avgMilkPerCow = totalPeriodMilk / denomMonth;
      }

      var cutoffISO = '';
      if (dt) {
        cutoffISO = dt;
      } else if (!isAll) {
        var lastDay = new Date(parseInt(yr), parseInt(mn), 0).getDate();
        cutoffISO = yr + '-' + mn + '-' + ('0' + lastDay).slice(-2);
      }
      var cutoffTime = cutoffISO ? parseDateToTime(cutoffISO) : Infinity;

      var custDueMap = {};
      var todayTime = parseDateToTime(todayISO);
      for (var cuK in farmStore.customers) {
        var cu = farmStore.customers[cuK];
        if (!cu || !cu.name) continue;
        var cKey = cu.name.trim().toLowerCase();
        var opDue = Number(cu.openingDue) || 0;
        if (!custDueMap[cKey]) custDueMap[cKey] = { billed: 0, paid: 0, opDue: opDue, earliestBill: Infinity };
      }

      for (var slK in farmStore.sales) {
        var slObj = farmStore.sales[slK];
        if (!slObj || !slObj.name) continue;
        var scKey = slObj.name.trim().toLowerCase();
        if (!custDueMap[scKey]) custDueMap[scKey] = { billed: 0, paid: 0, opDue: 0, earliestBill: Infinity };

        var bTime = parseDateToTime(slObj.date);
        var bTot = Number(slObj.total) || 0;
        var bPaid = Number(slObj.paid) || 0;

        if (bTot > 0 && bTime > 0 && bTime < custDueMap[scKey].earliestBill) {
          custDueMap[scKey].earliestBill = bTime;
        }

        if (bTime <= cutoffTime) {
          if (bTot > 0) custDueMap[scKey].billed += bTot;

          var pList = getPaymentsArray(slObj.payments);
          if (pList.length > 0) {
            var subSum = 0;
            pList.forEach(function(p) {
              var pAmt = Number(p.amount) || 0;
              subSum += pAmt;
              var pTime = parseDateToTime(p.date || slObj.date);
              if (pTime <= cutoffTime) custDueMap[scKey].paid += pAmt;
            });
            var initPaid = Math.max(0, bPaid - subSum);
            custDueMap[scKey].paid += initPaid;
          } else {
            custDueMap[scKey].paid += bPaid;
          }
        }
      }

      var periodTotalDue = 0;
      for (var cdKey in custDueMap) {
        var cObj = custDueMap[cdKey];
        var effectiveBilled = cObj.billed;
        if (cObj.opDue > 0) {
          var opStart = cObj.earliestBill < Infinity ? cObj.earliestBill : todayTime;
          if (isAll || opStart <= cutoffTime) {
            effectiveBilled += cObj.opDue;
          }
        }
        periodTotalDue += Math.max(0, effectiveBilled - cObj.paid);
      }

      var cattleTagLookup = {};
      for (var ck2 in farmStore.cattle) {
        var cw2 = farmStore.cattle[ck2];
        if (cw2 && cw2.tag) cattleTagLookup[cw2.tag.trim().toUpperCase()] = ck2;
      }
      var topCows = Object.keys(cowMilkMap).map(function(tagUp) {
        var disp = cowDisplayMap[tagUp] || tagUp;
        var cKeyMatch = cattleTagLookup[tagUp] || '';
        return { tag: disp, tagUp: tagUp, liters: cowMilkMap[tagUp], cattleKey: cKeyMatch, inFarm: !!cKeyMatch };
      }).sort(function(a, b) { return b.liters - a.liters; }).slice(0, 5);

      return {
        isAll: isAll,
        periodLabel: dt ? formatDateBR(dt) : (isAll ? 'ALL DATA' : (mn + '/' + yr)),
        milkDisplay: milkTotal,
        todayMilkTotal: todayMilkTotal,
        todaySaleAmount: todaySaleAmount,
        todaySaleQty: todaySaleQty,
        todaySaleCount: todaySaleCount,
        salesTotal: salesTotal,
        expTotal: expTotal,
        netProfit: salesTotal - expTotal,
        periodDue: periodTotalDue,
        avgMilkPerCow: avgMilkPerCow,
        topCows: topCows
      };
    };

    window.renderDashboardSummary = function() {
      var m = getDashboardPeriodMetrics();
      if (getEl('dash-milk-label')) getEl('dash-milk-label').innerText = m.isAll ? "TODAY'S MILK" : "PERIOD MILK";
      if (getEl('dash-sales-label')) getEl('dash-sales-label').innerText = m.isAll ? "TOTAL SALES" : "PERIOD SALES";
      if (getEl('dash-exp-label')) getEl('dash-exp-label').innerText = m.isAll ? "TOTAL EXPENSE" : "PERIOD EXPENSE";

      if (getEl('dash-due-label')) getEl('dash-due-label').innerText = m.isAll ? "TOTAL DUE" : ("DUE AS OF " + m.periodLabel);
      if (getEl('dash-total-due')) getEl('dash-total-due').innerText = '₹ ' + m.periodDue.toLocaleString();
      if (getEl('dash-today-milk-val')) getEl('dash-today-milk-val').innerText = m.todayMilkTotal.toFixed(1) + ' L';
      if (getEl('dash-today-sale-val')) getEl('dash-today-sale-val').innerText = '₹ ' + m.todaySaleAmount.toLocaleString();
      if (getEl('dash-today-sale-sub')) getEl('dash-today-sale-sub').innerText = m.todaySaleQty.toFixed(1) + ' L বিক্রি' + (m.todaySaleCount > 0 ? (' • ' + m.todaySaleCount + 'টি এন্ট্রি') : '');
      if (getEl('dash-milk-today')) getEl('dash-milk-today').innerText = m.milkDisplay.toFixed(1) + ' L';
      if (getEl('dash-total-sales')) getEl('dash-total-sales').innerText = '₹ ' + m.salesTotal.toLocaleString();
      if (getEl('dash-total-exp')) getEl('dash-total-exp').innerText = '₹ ' + m.expTotal.toLocaleString();
      if (getEl('dash-net-profit')) {
        getEl('dash-net-profit').innerText = '₹ ' + m.netProfit.toLocaleString();
        getEl('dash-net-profit').style.color = m.netProfit >= 0 ? '#1b5e20' : '#c62828';
      }
      if (getEl('dash-avg-milk')) getEl('dash-avg-milk').innerText = m.avgMilkPerCow.toFixed(1) + ' L';

      var topEl = getEl('dashTopCowsList');
      if (topEl) {
        if (m.topCows.length === 0) {
          topEl.innerHTML = '<div style="grid-column:1/-1; color:#777; font-size:13px;">এই সময়ে কোনো দুধ উৎপাদন রেকর্ড নেই।</div>';
        } else {
          topEl.innerHTML = m.topCows.map(function(c, i) {
            var encTag = encodeURIComponent(c.tag);
            var orphanBadge = !c.inFarm ? ' <span class="badge badge-danger" style="font-size:10px; margin-left:4px;">ফার্মে নেই</span>' : '';
            var borderCol = !c.inFarm ? '#d32f2f' : '#2e7d32';
            var bgCol = !c.inFarm ? '#fff5f5' : '#f4fbf5';
            return '<div style="background:' + bgCol + '; border:1px solid #c8e6c9; border-left:4px solid ' + borderCol + '; border-radius:8px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">' +
              '<div><span style="font-size:11px; color:#666;">#' + (i+1) + '</span> <strong style="color:#1b5e20;">🐄 ' + c.tag + '</strong>' + orphanBadge + '</div>' +
              '<div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">' +
                '<strong style="color:#0288d1; font-size:14px; margin-right:4px;">' + c.liters.toFixed(1) + ' L</strong>' +
                '<button class="action-btn btn-info" style="padding:3px 7px; font-size:11px; margin:0;" onclick="editTopCowFromDash(\'' + encTag + '\')">✎ Edit</button>' +
                '<button class="action-btn btn-danger" style="padding:3px 7px; font-size:11px; margin:0;" onclick="deleteTopCowMilkRecords(\'' + encTag + '\')">🗑️ Delete</button>' +
              '</div>' +
            '</div>';
          }).join('');
        }
      }
    };

    function _ensureTopCowActionModal() {
      var m = document.getElementById('topCowActionModal');
      if (m) return m;
      m = document.createElement('div');
      m.id = 'topCowActionModal';
      m.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.55); z-index:99999; display:none; align-items:center; justify-content:center; padding:16px;';
      m.innerHTML = '<div style="background:#fff; border-radius:12px; max-width:420px; width:100%; padding:20px; box-shadow:0 10px 30px rgba(0,0,0,0.25);">' +
        '<h3 id="topCowModalTitle" style="margin:0 0 10px 0; color:#1b5e20; font-size:16px;"></h3>' +
        '<p id="topCowModalDesc" style="margin:0 0 12px 0; font-size:13px; color:#444; line-height:1.5;"></p>' +
        '<div id="topCowModalInputWrap" style="display:none; margin-bottom:14px;">' +
          '<label style="display:block; font-size:12px; font-weight:600; margin-bottom:5px; color:#333;">নতুন গরুর নাম / Tag ID:</label>' +
          '<input type="text" id="topCowRenameInput" list="cattleTagList" style="width:100%; padding:9px 10px; border:1px solid #bbb; border-radius:8px; font-size:13px;">' +
        '</div>' +
        '<div style="display:flex; gap:8px; justify-content:flex-end;">' +
          '<button type="button" class="action-btn" style="background:#757575; color:#fff; padding:8px 14px; font-size:13px;" onclick="closeTopCowActionModal()">বাতিল</button>' +
          '<button type="button" id="topCowModalConfirmBtn" class="action-btn btn-danger" style="padding:8px 14px; font-size:13px;">নিশ্চিত করুন</button>' +
        '</div>' +
      '</div>';
      document.body.appendChild(m);
      return m;
    }

    window.closeTopCowActionModal = function() {
      var m = document.getElementById('topCowActionModal');
      if (m) m.style.display = 'none';
    };

    window.editTopCowFromDash = function(encTag) {
      var tag = decodeURIComponent(encTag).trim();
      var tagUp = tag.toUpperCase();
      for (var ck in farmStore.cattle) {
        var cw = farmStore.cattle[ck];
        if (cw && (cw.tag || '').trim().toUpperCase() === tagUp) {
          switchTab('cattle', document.querySelectorAll('nav button')[1]);
          if (typeof editCattle === 'function') editCattle(ck);
          return;
        }
      }
      var m = _ensureTopCowActionModal();
      document.getElementById('topCowModalTitle').innerText = '✎ দুধের রেকর্ডের নাম পরিবর্তন';
      document.getElementById('topCowModalDesc').innerText = '"' + tag + '" বর্তমানে আপনার Cattle তালিকায় নেই। এর সব দুধের রেকর্ড অন্য কোনো গরুর নামে পরিবর্তন করতে নিচে নতুন নাম দিন:';
      document.getElementById('topCowModalInputWrap').style.display = 'block';
      var inp = document.getElementById('topCowRenameInput');
      inp.value = tag;
      var btn = document.getElementById('topCowModalConfirmBtn');
      btn.className = 'action-btn btn-info';
      btn.innerText = 'সেভ করুন';
      btn.onclick = function() {
        var cleanNew = (inp.value || '').trim();
        if (!cleanNew || cleanNew.toUpperCase() === tagUp) {
          showAppToast('দয়া করে নতুন একটি নাম লিখুন।');
          return;
        }
        var updated = 0;
        for (var mk in farmStore.milk) {
          var rec = farmStore.milk[mk];
          if (rec && (rec.cow || '').trim().toUpperCase() === tagUp) {
            rec.cow = cleanNew;
            if (db) db.ref('milk/' + mk).update({ cow: cleanNew });
            updated++;
          }
        }
        closeTopCowActionModal();
        if (typeof renderGroupedMilkTable === 'function') renderGroupedMilkTable();
        if (typeof renderDashboardSummary === 'function') renderDashboardSummary();
        if (typeof renderAllCharts === 'function') renderAllCharts();
        showAppToast('✅ "' + tag + '"-এর ' + updated + 'টি দুধের রেকর্ড "' + cleanNew + '" নামে আপডেট হয়েছে!');
      };
      m.style.display = 'flex';
      setTimeout(function() { inp.focus(); }, 50);
    };

    window.deleteTopCowMilkRecords = function(encTag) {
      var tag = decodeURIComponent(encTag).trim();
      var tagUp = tag.toUpperCase();
      var keys = [];
      var sumL = 0;
      for (var mk in farmStore.milk) {
        var rec = farmStore.milk[mk];
        if (rec && (rec.cow || '').trim().toUpperCase() === tagUp) {
          keys.push(mk);
          sumL += Number(rec.liters) || 0;
        }
      }
      if (keys.length === 0) return showAppToast('কোনো দুধের রেকর্ড পাওয়া যায়নি।');

      var m = _ensureTopCowActionModal();
      document.getElementById('topCowModalTitle').innerText = '🗑️ দুধের রেকর্ড ডিলিট নিশ্চিত করুন';
      document.getElementById('topCowModalDesc').innerText = '"' + tag + '"-এর মোট ' + keys.length + 'টি দুধের রেকর্ড (' + sumL.toFixed(1) + ' L) স্থায়ীভাবে ডিলিট করতে চান?';
      document.getElementById('topCowModalInputWrap').style.display = 'none';
      var btn = document.getElementById('topCowModalConfirmBtn');
      btn.className = 'action-btn btn-danger';
      btn.innerText = 'হ্যাঁ, সব ডিলিট করুন';
      btn.onclick = function() {
        keys.forEach(function(k) {
          delete farmStore.milk[k];
          if (db) db.ref('milk/' + k).remove();
        });
        closeTopCowActionModal();
        if (typeof renderGroupedMilkTable === 'function') renderGroupedMilkTable();
        if (typeof renderDashboardSummary === 'function') renderDashboardSummary();
        if (typeof renderAllCharts === 'function') renderAllCharts();
        showAppToast('🗑️ "' + tag + '"-এর ' + keys.length + 'টি দুধের রেকর্ড ডিলিট করা হয়েছে!');
      };
      m.style.display = 'flex';
    };

    window.exportDashboard = function(format) {
      var m = getDashboardPeriodMetrics();
      var cowCnt = getEl('dash-cow-count') ? getEl('dash-cow-count').innerText : '0';
      var totDue = getEl('dash-total-due') ? getEl('dash-total-due').innerText : '₹ 0';
      var pendOrd = getEl('dash-pending-orders') ? getEl('dash-pending-orders').innerText : '0';

      var exportData = [
        ["Metric", "Value (" + m.periodLabel + ")"],
        ["Total Cattle", cowCnt],
        ["Milk Produced (" + (m.isAll ? "Today" : "Period") + ")", m.milkDisplay.toFixed(1) + " L"],
        ["Avg Milk / Milking Cow", m.avgMilkPerCow.toFixed(1) + " L"],
        ["Total Sales", "Rs " + m.salesTotal],
        ["Total Expense", "Rs " + m.expTotal],
        ["Net Profit / Loss", "Rs " + m.netProfit],
        ["Total Customer Due", totDue.replace('₹', 'Rs')],
        ["Pending Orders", pendOrd]
      ];
      var fileName = "Dashboard_Summary_" + m.periodLabel.replace(/[\/\s]/g, '_');
      if (format === 'csv') {
        var csv = "data:text/csv;charset=utf-8,\uFEFF" + exportData.map(function(r){ return r.join(","); }).join("\r\n");
        var a = document.createElement("a"); a.href = encodeURI(csv); a.download = fileName + ".csv"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'txt') {
        var txt = "data:text/plain;charset=utf-8,\uFEFF" + exportData.map(function(r){ return r.join(" : "); }).join("\r\n");
        var a = document.createElement("a"); a.href = encodeURI(txt); a.download = fileName + ".txt"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'doc') {
        var h = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Dashboard Summary</title></head><body><h2 style='color:#1b5e20;'>Nanda Dairy And Agro - Dashboard Summary (" + m.periodLabel + ")</h2><table border='1' style='border-collapse:collapse; width:100%; font-family:sans-serif; font-size:13px;'>";
        exportData.forEach(function(r, idx) {
          h += "<tr>" + r.map(function(cell){ return idx === 0 ? "<th style='padding:8px; background:#e8f5e9;'>"+cell+"</th>" : "<td style='padding:8px;'>"+cell+"</td>"; }).join("") + "</tr>";
        });
        h += "</table></body></html>";
        var blob = new Blob(['\ufeff', h], { type: 'application/msword' });
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fileName + ".doc"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      }
    };

    window.openBulkMilkModal = function() {
      var listEl = getEl('bulkMilkList');
      if (!listEl) return;
      if (getEl('bulkMilkDate')) getEl('bulkMilkDate').value = new Date().toISOString().split('T')[0];

      var cows = [];
      for (var k in farmStore.cattle) {
        if (farmStore.cattle[k] && farmStore.cattle[k].tag) cows.push(farmStore.cattle[k]);
      }
      cows.sort(function(a, b) {
        var aM = String(a.status || '').toLowerCase() === 'milking' ? 0 : 1;
        var bM = String(b.status || '').toLowerCase() === 'milking' ? 0 : 1;
        if (aM !== bM) return aM - bM;
        return (a.tag || '').localeCompare(b.tag || '', undefined, { numeric: true, sensitivity: 'base' });
      });

      if (cows.length === 0) {
        listEl.innerHTML = '<p style="text-align:center; color:#777;">কোনো গরু রেজিস্টার করা নেই।</p>';
      } else {
        listEl.innerHTML = cows.map(function(c) {
          var isMilking = String(c.status || '').toLowerCase() === 'milking';
          return '<div style="display:flex; justify-content:space-between; align-items:center; padding:6px 4px; border-bottom:1px solid #e8f5e9;">' +
            '<div><strong>🐄 ' + c.tag + '</strong> <small style="color:#666;">(' + (c.status || '-') + ')</small></div>' +
            '<input type="number" step="0.1" class="bulk-milk-input" data-tag="' + c.tag + '" placeholder="' + (isMilking ? (c.milkDay || '0.0') : '0.0') + '" style="width:110px; padding:5px 8px; text-align:right;">' +
          '</div>';
        }).join('');
      }
      getEl('bulkMilkModal').style.display = 'flex';
    };

    window.closeBulkMilkModal = function() {
      if (getEl('bulkMilkModal')) getEl('bulkMilkModal').style.display = 'none';
    };

    window.saveBulkMilk = function() {
      var dt = getEl('bulkMilkDate') ? getEl('bulkMilkDate').value : '';
      var sess = getEl('bulkMilkSession') ? getEl('bulkMilkSession').value : 'Morning';
      if (!dt) return showAppToast('তারিখ দিন!');
      var savedCount = 0;
      document.querySelectorAll('.bulk-milk-input').forEach(function(inp) {
        var lit = parseFloat(inp.value) || 0;
        var tag = inp.getAttribute('data-tag');
        if (lit > 0 && tag && db) {
          db.ref('milk').push({ date: dt, cow: tag, session: sess, liters: lit });
          savedCount++;
        }
      });
      if (savedCount === 0) return showAppToast('অন্তত একটি গরুর দুধের পরিমাণ লিখুন!');
      closeBulkMilkModal();
      showAppToast(savedCount + ' টি গরুর দুধের এন্ট্রি সেভ হয়েছে!');
    };

    window.currentRepYear = "";
    window.currentRepMonth = "ALL";
    window.specificRepDate = "";
    window._repExpCatChartInst = null;
    window._repSalesItemChartInst = null;

    window.initReportFilters = function() {
      if (!window.currentRepYear) {
        window.currentRepYear = new Date().getFullYear().toString();
      }
      var ys = getEl('repFilterYear');
      if (ys && ys.options.length === 0) {
        var curY = new Date().getFullYear();
        for (var i = 0; i < 5; i++) {
          var y = (curY - i).toString();
          ys.options.add(new Option(y, y));
        }
        ys.value = window.currentRepYear;
      }
      renderReportMonthTabs();
    };

    window.renderReportMonthTabs = function() {
      var tc = getEl('repMonthTabs');
      if (!tc) return;
      var months = [
        {val:'ALL',name:'ALL DATA'},{val:'01',name:'Jan'},{val:'02',name:'Feb'},{val:'03',name:'Mar'},{val:'04',name:'Apr'},
        {val:'05',name:'May'},{val:'06',name:'Jun'},{val:'07',name:'Jul'},{val:'08',name:'Aug'},
        {val:'09',name:'Sep'},{val:'10',name:'Oct'},{val:'11',name:'Nov'},{val:'12',name:'Dec'}
      ];
      tc.innerHTML = months.map(function(m) {
        var act = (m.val === window.currentRepMonth) && !window.specificRepDate;
        return '<button onclick="setReportMonth(\'' + m.val + '\')" style="padding:6px 14px; border:none; border-radius:20px; font-size:12px; font-weight:bold; cursor:pointer; background:' + (act ? 'var(--primary)' : '#e0e0e0') + '; color:' + (act ? 'white' : '#333') + '; min-width:60px;">' + m.name + '</button>';
      }).join('');
    };

    window.setReportMonth = function(mVal) {
      window.currentRepMonth = mVal;
      window.specificRepDate = "";
      if (getEl('repFilterDate')) getEl('repFilterDate').value = "";
      renderReportMonthTabs();
      renderReportsSummary();
    };

    window.applyReportFilter = function() {
      if (getEl('repFilterYear')) window.currentRepYear = getEl('repFilterYear').value;
      var d = getEl('repFilterDate') ? getEl('repFilterDate').value : "";
      if (d) {
        window.specificRepDate = d;
        var doj = new Date(d);
        window.currentRepYear = doj.getFullYear().toString();
        window.currentRepMonth = ('0' + (doj.getMonth() + 1)).slice(-2);
        if (getEl('repFilterYear')) getEl('repFilterYear').value = window.currentRepYear;
      } else {
        window.specificRepDate = "";
      }
      renderReportMonthTabs();
      renderReportsSummary();
    };

    window.clearReportDateFilter = function() {
      if (getEl('repFilterDate')) getEl('repFilterDate').value = "";
      window.specificRepDate = "";
      window.currentRepMonth = "ALL";
      renderReportMonthTabs();
      renderReportsSummary();
    };

    window.getReportPeriodData = function() {
      if (!window.currentRepYear) initReportFilters();
      var yr = window.currentRepYear, mn = window.currentRepMonth, dt = window.specificRepDate;
      var isAll = (!dt && mn === 'ALL');

      function matchDate(dStr) {
        if (!dStr) return isAll;
        if (dt) return dStr === dt;
        if (isAll) return true;
        return dStr.substring(0, 4) === yr && dStr.substring(5, 7) === mn;
      }

      var milkL = 0, cowSet = {};
      for (var mk in farmStore.milk) {
        var m = farmStore.milk[mk];
        if (m && matchDate(m.date)) {
          milkL += Number(m.liters) || 0;
          if (m.cow) cowSet[m.cow.trim().toUpperCase()] = true;
        }
      }
      var salesTot = 0, salesByItem = {};
      for (var sk in farmStore.sales) {
        var sl = farmStore.sales[sk];
        if (sl && !(sl.isPayment && Number(sl.total) === 0) && matchDate(sl.date)) {
          var t = Number(sl.total) || 0;
          salesTot += t;
          var it = sl.item || 'Other';
          salesByItem[it] = (salesByItem[it] || 0) + t;
        }
      }
      var expTot = 0, expByCat = {};
      for (var ek in farmStore.expenses) {
        var ex = farmStore.expenses[ek];
        if (ex && matchDate(ex.date)) {
          var a = Number(ex.amount) || 0;
          expTot += a;
          var cat = ex.category || 'Other';
          expByCat[cat] = (expByCat[cat] || 0) + a;
        }
      }

      var cowRoiMap = {};
      for (var ck in farmStore.cattle) {
        var cw = farmStore.cattle[ck];
        if (cw && cw.tag) {
          cowRoiMap[cw.tag.trim().toUpperCase()] = { tag: cw.tag.trim(), breed: cw.breed || '-', milkL: 0, feedCost: 0, medCost: 0 };
        }
      }
      for (var mk2 in farmStore.milk) {
        var m2 = farmStore.milk[mk2];
        if (m2 && m2.cow && matchDate(m2.date)) {
          var tu = m2.cow.trim().toUpperCase();
          if (!cowRoiMap[tu]) cowRoiMap[tu] = { tag: m2.cow.trim(), breed: '-', milkL: 0, feedCost: 0, medCost: 0 };
          cowRoiMap[tu].milkL += Number(m2.liters) || 0;
        }
      }
      for (var fk in farmStore.feedRations) {
        var fr = farmStore.feedRations[fk];
        if (fr && fr.cowTag && matchDate(fr.date)) {
          var tu2 = fr.cowTag.trim().toUpperCase();
          if (!cowRoiMap[tu2]) cowRoiMap[tu2] = { tag: fr.cowTag.trim(), breed: '-', milkL: 0, feedCost: 0, medCost: 0 };
          cowRoiMap[tu2].feedCost += Number(fr.totalCost) || 0;
        }
      }
      for (var vk in farmStore.vaccine) {
        var vc = farmStore.vaccine[vk];
        if (vc && vc.tag && matchDate(vc.date)) {
          var tu3 = vc.tag.trim().toUpperCase();
          if (cowRoiMap[tu3]) cowRoiMap[tu3].medCost += Number(vc.cost) || 0;
        }
      }
      for (var dk in farmStore.deworm) {
        var dw = farmStore.deworm[dk];
        if (dw && dw.tag && matchDate(dw.date)) {
          var tu4 = dw.tag.trim().toUpperCase();
          if (cowRoiMap[tu4]) cowRoiMap[tu4].medCost += Number(dw.cost) || 0;
        }
      }
      for (var bk in farmStore.breeding) {
        var br = farmStore.breeding[bk];
        if (br && br.tag && matchDate(br.aiDate)) {
          var tu5 = br.tag.trim().toUpperCase();
          if (cowRoiMap[tu5]) cowRoiMap[tu5].medCost += Number(br.aiCost) || 0;
        }
      }
      for (var hk in farmStore.health) {
        var hl = farmStore.health[hk];
        if (hl && hl.cowTag && matchDate(hl.date)) {
          var tu6 = hl.cowTag.trim().toUpperCase();
          if (cowRoiMap[tu6]) cowRoiMap[tu6].medCost += Number(hl.cost) || 0;
        }
      }

      var cowRoiList = Object.values(cowRoiMap).map(function(c) {
        var inc = c.milkL * 50;
        return { tag: c.tag, breed: c.breed, milkL: c.milkL, income: inc, feedCost: c.feedCost, medCost: c.medCost, net: inc - (c.feedCost + c.medCost) };
      }).sort(function(a, b) { return b.net - a.net; });

      var refY = parseInt(yr), refM = (mn === 'ALL') ? (new Date().getMonth() + 1) : parseInt(mn);
      var curPrefix = refY + '-' + ('0' + refM).slice(-2);
      var prevM = refM - 1, prevY = refY;
      if (prevM === 0) { prevM = 12; prevY = refY - 1; }
      var prevPrefix = prevY + '-' + ('0' + prevM).slice(-2);

      function getMonthTotals(pfx) {
        var ml = 0, sl = 0, ex = 0;
        for (var k1 in farmStore.milk) if (farmStore.milk[k1] && (farmStore.milk[k1].date||'').startsWith(pfx)) ml += Number(farmStore.milk[k1].liters)||0;
        for (var k2 in farmStore.sales) if (farmStore.sales[k2] && !(farmStore.sales[k2].isPayment && Number(farmStore.sales[k2].total)===0) && (farmStore.sales[k2].date||'').startsWith(pfx)) sl += Number(farmStore.sales[k2].total)||0;
        for (var k3 in farmStore.expenses) if (farmStore.expenses[k3] && (farmStore.expenses[k3].date||'').startsWith(pfx)) ex += Number(farmStore.expenses[k3].amount)||0;
        return { milk: ml, sales: sl, profit: sl - ex };
      }
      var curMo = getMonthTotals(curPrefix), prevMo = getMonthTotals(prevPrefix);

      var custBalances = getCustomerLiveBalances();
      var custDueTot = 0;
      for (var cbk in custBalances) custDueTot += custBalances[cbk].currentDue;
      var vendDueTot = 0;
      for (var ek2 in farmStore.expenses) {
        if (farmStore.expenses[ek2]) vendDueTot += getExpensePaidAndDue(farmStore.expenses[ek2]).due;
      }
      var stkVal = 0;
      for (var stkK in farmStore.stock) {
        var stO = farmStore.stock[stkK];
        if (stO) stkVal += (Number(stO.qty)||0) * (Number(stO.unitCost)||0);
      }
      var cattleCapital = 0;
      for (var capK in farmStore.cattle) {
        var capC = farmStore.cattle[capK];
        if (capC && String(capC.status || '').toLowerCase() !== 'sold/transferred') {
          cattleCapital += (Number(capC.purchasePrice) || 0);
        }
      }
      var availSemenTot = 0, availConv = 0, availSexed = 0;
      for (var semK in farmStore.semen) {
        var smO = farmStore.semen[semK];
        if (smO) {
          var c = Number(smO.count) || 0;
          stkVal += c * (Number(smO.cost) || 0);
          availSemenTot += c;
          if ((smO.type || 'Conventional') === 'Sexed Sorted') availSexed += c;
          else availConv += c;
        }
      }

      var cowCnt = Object.keys(cowSet).length || 1;
      return {
        label: dt ? formatDateBR(dt) : (isAll ? 'ALL DATA' : (mn + '/' + yr)),
        milkL: milkL,
        avgPerCow: milkL / cowCnt,
        salesTot: salesTot,
        expTot: expTot,
        netProfit: salesTot - expTot,
        salesByItem: salesByItem,
        expByCat: expByCat,
        cowRoiList: cowRoiList,
        curMo: curMo,
        prevMo: prevMo,
        custDueTot: custDueTot,
        vendDueTot: vendDueTot,
        stkVal: stkVal,
        cattleCapital: cattleCapital,
        availSemenTot: availSemenTot,
        availConv: availConv,
        availSexed: availSexed
      };
    };

    function formatMomBadge(curVal, prevVal) {
      if (!prevVal) return '<span style="color:#777;">গত মাস: ০</span>';
      var diffPct = Math.round(((curVal - prevVal) / Math.abs(prevVal)) * 100);
      if (diffPct >= 0) return '<span style="color:#1b5e20; font-weight:600;">▲ ' + diffPct + '% (গত মাসের তুলনায়)</span>';
      return '<span style="color:#c62828; font-weight:600;">▼ ' + Math.abs(diffPct) + '% (গত মাসের তুলনায়)</span>';
    }

    window.renderReportsSummary = function() {
      var r = getReportPeriodData();
      if (getEl('rep-milk')) getEl('rep-milk').innerText = r.milkL.toFixed(1) + ' L';
      if (getEl('rep-avg-cow')) getEl('rep-avg-cow').innerText = 'গড়: ' + r.avgPerCow.toFixed(1) + ' L/গরু';
      if (getEl('rep-sales')) getEl('rep-sales').innerText = '₹ ' + r.salesTot.toLocaleString();
      if (getEl('rep-expenses')) getEl('rep-expenses').innerText = '₹ ' + r.expTot.toLocaleString();
      var pEl = getEl('rep-profit');
      if (pEl) {
        pEl.innerText = '₹ ' + r.netProfit.toLocaleString();
        pEl.style.color = r.netProfit >= 0 ? 'green' : 'red';
      }

      if (getEl('rep-mom-milk')) getEl('rep-mom-milk').innerHTML = formatMomBadge(r.curMo.milk, r.prevMo.milk);
      if (getEl('rep-mom-sales')) getEl('rep-mom-sales').innerHTML = formatMomBadge(r.curMo.sales, r.prevMo.sales);
      if (getEl('rep-mom-profit')) getEl('rep-mom-profit').innerHTML = formatMomBadge(r.curMo.profit, r.prevMo.profit);

      var bsEl = getEl('repBalanceSheetGrid');
      if (bsEl) {
        bsEl.innerHTML =
          '<div style="background:#e8f5e9; padding:10px; border-radius:8px;"><small style="color:#555;">গ্রাহকের কাছে পাওনা (Receivable)</small><div style="font-size:16px; font-weight:bold; color:#1b5e20;">₹ ' + Math.round(r.custDueTot).toLocaleString() + '</div></div>' +
          '<div style="background:#ffebee; padding:10px; border-radius:8px;"><small style="color:#555;">দোকানদারের বাকি (Payable)</small><div style="font-size:16px; font-weight:bold; color:#c62828;">₹ ' + Math.round(r.vendDueTot).toLocaleString() + '</div></div>' +
          '<div style="background:#e3f2fd; padding:10px; border-radius:8px;"><small style="color:#555;">মোট স্টক ও সিমেন সম্পদ</small><div style="font-size:16px; font-weight:bold; color:#0288d1;">₹ ' + Math.round(r.stkVal).toLocaleString() + '</div></div>' +
          '<div style="background:#f3e5f5; padding:10px; border-radius:8px;"><small style="color:#555;">মোট ব্যবহারযোগ্য সিমেন স্ট্র</small><div style="font-size:16px; font-weight:bold; color:#7b1fa2;">' + r.availSemenTot + ' টি</div><small style="color:#555;">Conv: ' + r.availConv + ' | Sexed: ' + r.availSexed + '</small></div>' +
          '<div style="background:#e8f5e9; padding:10px; border-radius:8px;"><small style="color:#555;">🐄 মোট গরু মূলধন (Cattle Asset)</small><div style="font-size:16px; font-weight:bold; color:#1b5e20;">₹ ' + Math.round(r.cattleCapital || 0).toLocaleString() + '</div></div>';
      }

      var roiBody = getEl('reportCowRoiTableBody');
      if (roiBody) {
        if (r.cowRoiList.length === 0) {
          roiBody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#888;">কোনো গরুর ডাটা নেই।</td></tr>';
        } else {
          roiBody.innerHTML = r.cowRoiList.map(function(c, i) {
            return '<tr>' +
              '<td>' + (i + 1) + '</td>' +
              '<td><strong>🐄 ' + c.tag + '</strong> <small style="color:#666;">(' + c.breed + ')</small></td>' +
              '<td><strong>' + c.milkL.toFixed(1) + ' L</strong></td>' +
              '<td style="color:#0288d1;">₹ ' + Math.round(c.income).toLocaleString() + '</td>' +
              '<td style="color:#e65100;">₹ ' + Math.round(c.feedCost).toLocaleString() + '</td>' +
              '<td style="color:#c2185b;">₹ ' + Math.round(c.medCost).toLocaleString() + '</td>' +
              '<td style="font-weight:bold; color:' + (c.net >= 0 ? '#1b5e20' : '#c62828') + ';">₹ ' + Math.round(c.net).toLocaleString() + '</td>' +
            '</tr>';
          }).join('');
        }
      }

      if (typeof Chart !== 'undefined') {
        var expCanvas = getEl('reportExpenseCatChart');
        if (expCanvas) {
          if (window._repExpCatChartInst) window._repExpCatChartInst.destroy();
          var eKeys = Object.keys(r.expByCat);
          window._repExpCatChartInst = new Chart(expCanvas.getContext('2d'), {
            type: 'doughnut',
            data: {
              labels: eKeys.length ? eKeys : ['No Data'],
              datasets: [{ data: eKeys.length ? eKeys.map(function(k){ return r.expByCat[k]; }) : [1], backgroundColor: ['#ef5350', '#ffa726', '#ab47bc', '#29b6f6', '#78909c'] }]
            },
            options: { responsive: true, maintainAspectRatio: false }
          });
        }
        var salCanvas = getEl('reportSalesItemChart');
        if (salCanvas) {
          if (window._repSalesItemChartInst) window._repSalesItemChartInst.destroy();
          var sKeys = Object.keys(r.salesByItem);
          window._repSalesItemChartInst = new Chart(salCanvas.getContext('2d'), {
            type: 'doughnut',
            data: {
              labels: sKeys.length ? sKeys : ['No Data'],
              datasets: [{ data: sKeys.length ? sKeys.map(function(k){ return r.salesByItem[k]; }) : [1], backgroundColor: ['#2e7d32', '#66bb6a', '#ffb300', '#0288d1', '#8d6e63'] }]
            },
            options: { responsive: true, maintainAspectRatio: false }
          });
        }
      }
    };

    window.showProfitLossStatement = function() {
      var r = getReportPeriodData();
      document.body.setAttribute('data-print', 'invoice');
      setInvoiceWhatsAppPayload(null);
      getEl('invMainDocTitle').innerText = 'লাভ-ক্ষতি ও পারফরম্যান্স রিপোর্ট / P&L STATEMENT (' + r.label + ')';

      var sRows = Object.keys(r.salesByItem).map(function(k) {
        return '<tr><td>' + k + '</td><td style="text-align:right;">₹ ' + r.salesByItem[k].toLocaleString() + '</td></tr>';
      }).join('') || '<tr><td colspan="2">কোনো বিক্রি নেই</td></tr>';

      var eRows = Object.keys(r.expByCat).map(function(k) {
        return '<tr><td>' + k + '</td><td style="text-align:right;">₹ ' + r.expByCat[k].toLocaleString() + '</td></tr>';
      }).join('') || '<tr><td colspan="2">কোনো খরচ নেই</td></tr>';

      getEl('invoiceDetails').innerHTML =
        '<div style="background:#f1f8e9; padding:10px; border-radius:8px; margin-bottom:12px;">' +
          '<strong>মোট দুধ উৎপাদন:</strong> ' + r.milkL.toFixed(1) + ' লিটার (গড়: ' + r.avgPerCow.toFixed(1) + ' L/গরু) | ' +
          '<strong>গ্রাহক পাওনা:</strong> ₹ ' + Math.round(r.custDueTot).toLocaleString() + ' | <strong>দোকান বাকি:</strong> ₹ ' + Math.round(r.vendDueTot).toLocaleString() +
        '</div>' +
        '<div class="pl-two-col">' +
          '<div><strong>বিক্রি / আয় (Sales):</strong><table class="invoice-table" style="width:100%; min-width:unset; margin-top:6px;"><tbody>' + sRows + '</tbody><tfoot><tr style="background:#e8f5e9;"><th>মোট আয়</th><th style="text-align:right;">₹ ' + r.salesTot.toLocaleString() + '</th></tr></tfoot></table></div>' +
          '<div><strong>খরচ (Expenses):</strong><table class="invoice-table" style="width:100%; min-width:unset; margin-top:6px;"><tbody>' + eRows + '</tbody><tfoot><tr style="background:#ffebee;"><th>মোট খরচ</th><th style="text-align:right;">₹ ' + r.expTot.toLocaleString() + '</th></tr></tfoot></table></div>' +
        '</div>' +
        '<div style="text-align:right; margin-top:16px; font-size:17px; font-weight:bold; color:' + (r.netProfit >= 0 ? '#1b5e20' : '#c62828') + ';">নিট লাভ / ক্ষতি (Net Profit): ₹ ' + r.netProfit.toLocaleString() + '</div>';

      getEl('invoiceModal').style.display = 'flex';
    };

    window.exportReports = function(format) {
      var r = getReportPeriodData();
      var exportData = [
        ["Farm P&L Report", r.label],
        ["Total Milk Produced", r.milkL.toFixed(1) + " L"],
        ["Avg Milk per Cow", r.avgPerCow.toFixed(1) + " L"],
        ["Total Sales Revenue", "Rs " + r.salesTot],
        ["Total Expenses", "Rs " + r.expTot],
        ["Net Profit / Loss", "Rs " + r.netProfit],
        ["Customer Receivable Due", "Rs " + Math.round(r.custDueTot)],
        ["Vendor Payable Due", "Rs " + Math.round(r.vendDueTot)],
        ["Stock & Semen Valuation", "Rs " + Math.round(r.stkVal)],
        ["Available Semen Straws", r.availSemenTot + " (Conv: " + r.availConv + " / Sexed: " + r.availSexed + ")"],
        ["---", "---"],
        ["Cow Tag", "Milk (L) / Est Income (Rs) / Feed Cost (Rs) / Med Cost (Rs) / Net Profit (Rs)"]
      ];
      r.cowRoiList.forEach(function(c) {
        exportData.push([c.tag + " (" + c.breed + ")", c.milkL.toFixed(1) + " L / Rs " + Math.round(c.income) + " / Rs " + Math.round(c.feedCost) + " / Rs " + Math.round(c.medCost) + " / Rs " + Math.round(c.net)]);
      });
      var fileName = "Farm_Analytics_Report_" + r.label.replace(/[\/\s]/g, '_');
      if (format === 'csv') {
        var csv = "data:text/csv;charset=utf-8,\uFEFF" + exportData.map(function(row){ return row.join(","); }).join("\r\n");
        var a = document.createElement("a"); a.href = encodeURI(csv); a.download = fileName + ".csv"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'txt') {
        var txt = "data:text/plain;charset=utf-8,\uFEFF" + exportData.map(function(row){ return row.join(" : "); }).join("\r\n");
        var a = document.createElement("a"); a.href = encodeURI(txt); a.download = fileName + ".txt"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else if (format === 'doc') {
        var h = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Farm Report</title></head><body><h2 style='color:#1b5e20;'>Nanda Dairy And Agro - Analytics & P&L Report (" + r.label + ")</h2><table border='1' style='border-collapse:collapse; width:100%; font-family:sans-serif; font-size:12px;'>";
        exportData.forEach(function(row, idx) {
          h += "<tr>" + row.map(function(cell){ return idx === 0 ? "<th style='padding:6px; background:#e8f5e9;'>"+cell+"</th>" : "<td style='padding:6px;'>"+cell+"</td>"; }).join("") + "</tr>";
        });
        h += "</table></body></html>";
        var blob = new Blob(['\ufeff', h], { type: 'application/msword' });
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fileName + ".doc"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      }
    };

    function calcNet() {
      var s = parseFloat((getEl('rep-sales') ? getEl('rep-sales').innerText : '0').replace(/[^0-9.-]+/g, "")) || 0;
      var e = parseFloat((getEl('rep-expenses') ? getEl('rep-expenses').innerText : '0').replace(/[^0-9.-]+/g, "")) || 0;
      var net = s - e;
      var pEl = getEl('rep-profit');
      if (pEl) {
        pEl.innerText = '₹ ' + net.toLocaleString();
        pEl.style.color = net >= 0 ? 'green' : 'red';
      }
      if (typeof renderDashboardSummary === 'function') renderDashboardSummary();
      if (typeof renderReportsSummary === 'function') renderReportsSummary();
    }
  


/* ============================================================================
   Modular Auto-Enhancer: Ensures Login, Cattle Profile Modal & PDF Export
   work seamlessly even when paired with an older modular index.html
   ============================================================================ */
(function() {
  function enhanceModularDom() {
    // 1. Dynamically load html2pdf.js if not included in modular index.html
    if (typeof window.html2pdf === 'undefined' && !document.querySelector('script[src*="html2pdf"]')) {
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      s.async = true;
      document.head.appendChild(s);
    }

    // 2. Auto-wire Login anti-autofill & Enter/OK cursor focus if modular HTML is older
    var idEl = document.getElementById('loginId');
    var passEl = document.getElementById('loginPass');
    if (idEl && !idEl.getAttribute('data-nanda-wired')) {
      idEl.setAttribute('data-nanda-wired', '1');
      idEl.setAttribute('autocomplete', 'off');
      idEl.setAttribute('enterkeyhint', 'next');
      idEl.addEventListener('input', function() { if (typeof window.clearLoginError === 'function') window.clearLoginError(); });
      idEl.addEventListener('keydown', function(e) { if (typeof window.handleLoginIdKey === 'function') window.handleLoginIdKey(e); });
    }
    if (passEl && !passEl.getAttribute('data-nanda-wired')) {
      passEl.setAttribute('data-nanda-wired', '1');
      passEl.setAttribute('autocomplete', 'new-password');
      passEl.setAttribute('enterkeyhint', 'go');
      passEl.setAttribute('readonly', 'readonly');
      var unlock = function() { passEl.removeAttribute('readonly'); };
      passEl.addEventListener('focus', unlock);
      passEl.addEventListener('touchstart', unlock);
      passEl.addEventListener('input', function() { if (typeof window.clearLoginError === 'function') window.clearLoginError(); });
      passEl.addEventListener('keydown', function(e) { if (typeof window.handleLoginPassKey === 'function') window.handleLoginPassKey(e); });
    }

    // 3. Auto-upgrade #cattleFeedModal with Filter Bar & Export Buttons if modular HTML lacks #cowProfYear
    var modal = document.getElementById('cattleFeedModal');
    if (modal && !document.getElementById('cowProfYear')) {
      var card = modal.querySelector('.feed-modal-card');
      if (card) {
        card.style.maxWidth = '960px';
        card.innerHTML =
          '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">' +
            '<h2 id="modalCattleTitle" style="color:var(--primary); margin:0; border:none; padding:0; font-size:17px;">🐄 গরুর সম্পূর্ণ প্রোফাইল ও রিপোর্ট</h2>' +
            '<div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">' +
              '<button class="action-btn" style="background:#6a1b9a; color:white; padding:6px 10px; border-radius:6px;" onclick="printCattleProfileCard()">🖨️ প্রিন্ট</button>' +
              '<button class="action-btn" style="background:#c62828; color:white; padding:6px 10px; border-radius:6px;" onclick="downloadCattleProfilePDF()">📥 PDF</button>' +
              '<button class="action-btn" style="background:#25D366; color:white; padding:6px 10px; border-radius:6px;" onclick="shareCattleProfileWhatsApp()">💬 WhatsApp</button>' +
              '<button class="action-btn" style="background:#1d6f42; color:white; padding:6px 10px; border-radius:6px;" onclick="exportCattleProfile(\'csv\')">📥 Excel (CSV)</button>' +
              '<button class="action-btn" style="background:#2b579a; color:white; padding:6px 10px; border-radius:6px;" onclick="exportCattleProfile(\'doc\')">📥 Word</button>' +
              '<button class="action-btn" style="background:#424242; color:white; padding:6px 10px; border-radius:6px;" onclick="exportCattleProfile(\'txt\')">📥 Text</button>' +
              '<button class="action-btn btn-danger" style="padding:6px 10px; border-radius:6px;" onclick="closeCattleFeedModal()">✕ বন্ধ করুন</button>' +
            '</div>' +
          '</div>' +
          '<div style="background:#f4fbf5; padding:10px 12px; border-radius:8px; border:1px solid #c8e6c9; margin-bottom:10px;">' +
            '<div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center;">' +
              '<div style="display:flex; align-items:center; gap:6px;">' +
                '<label style="font-size:12px; font-weight:bold; color:var(--primary);">বছর নির্বাচন:</label>' +
                '<select id="cowProfYear" onchange="applyCowProfileFilter(\'year\')" style="padding:5px 8px; border-radius:6px; border:1px solid #bbb; font-weight:bold; width:auto;"></select>' +
              '</div>' +
              '<div style="display:flex; align-items:center; gap:6px;">' +
                '<label style="font-size:12px; font-weight:bold; color:var(--primary);">নির্দিষ্ট তারিখ:</label>' +
                '<input type="date" id="cowProfDate" onchange="applyCowProfileFilter(\'date\')" style="padding:5px; border-radius:6px; border:1px solid #bbb; width:auto;">' +
              '</div>' +
              '<div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">' +
                '<label style="font-size:12px; font-weight:bold; color:var(--primary);">📅 Custom Date:</label>' +
                '<input type="date" id="cowProfFrom" onchange="applyCowProfileFilter(\'custom\')" style="padding:5px; border-radius:6px; border:1px solid #bbb; width:auto;">' +
                '<span style="font-size:12px; font-weight:bold; color:#555;">থেকে</span>' +
                '<input type="date" id="cowProfTo" onchange="applyCowProfileFilter(\'custom\')" style="padding:5px; border-radius:6px; border:1px solid #bbb; width:auto;">' +
              '</div>' +
              '<button class="action-btn btn-warning" onclick="clearCowProfileFilter()" style="padding:6px 12px;">Clear/Reset</button>' +
            '</div>' +
            '<div id="cowProfMonthTabs" style="display:flex; gap:6px; overflow-x:auto; margin-top:10px; padding-bottom:4px; -webkit-overflow-scrolling:touch; white-space:nowrap;"></div>' +
          '</div>' +
          '<div id="modalCattleContent" style="font-size:13px; line-height:1.65; margin-bottom:10px;"></div>';
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhanceModularDom);
  } else {
    enhanceModularDom();
  }
})();


// ============================================================================
// সুষম গো-খাদ্য ও খামার খরচ ক্যালকুলেটর (Balanced Feed Calculator Module)
// ============================================================================
(function() {
  var BFC_STORAGE_KEY = 'cattle_feed_app_v1';
  var BFC_FEED_NAMES = [
    '১. কাল্ফ স্টার্টার (২০–৯০ দিন পর্যন্ত)',
    '২. হিফার ফীড (৯০ দিন– বাচ্চা দেওয়ার ১ মাস আগে পর্যন্ত)',
    '৩. ট্রানজিশন ফীড বাচ্চা দেওয়ার (২০–২৫ দিন আগে থেকে)',
    '৪. দুধেল গরুর ফীড (২৫+ কেজি দুধ দেয় যে গরু)',
    '৫. কমন ফীড (সবার জন্য)'
  ];

  var BFC_DEFAULT_STATE = {
    batchKg: 100,
    making: { grind: 0, mix: 0, bag: 0 },
    extras: { grass: 0, straw: 0, mineral: 0, salt: 0 },
    milkPrice: 0,
    ingredients: [
      { name: 'সরষে খোল',         group: 'প্রোটিন',      cp: 36.0, cf: 10.0, tdn: 72.0, price: 39.5, active: 'আছে', base: [0, 12, 5, 10, 12] },
      { name: 'বাদাম খোল',        group: 'প্রোটিন',      cp: 42.0, cf: 9.0,  tdn: 75.0, price: 59.0, active: 'আছে', base: [10, 0, 5, 9, 4] },
      { name: 'ভুট্টা',            group: 'শক্তি',        cp: 9.0,  cf: 2.5,  tdn: 85.0, price: 35.0, active: 'আছে', base: [40, 25, 38, 38, 30] },
      { name: 'গমের ভুসি',        group: 'ফাইবার ও ডাল', cp: 14.5, cf: 10.5, tdn: 68.0, price: 38.0, active: 'আছে', base: [10, 14, 10, 8, 12] },
      { name: 'ছোলা ডালের ভূষি',   group: 'ফাইবার ও ডাল', cp: 17.5, cf: 15.0, tdn: 72.0, price: 41.0, active: 'আছে', base: [8, 0, 0, 6, 0] },
      { name: 'অড়হর ডালের ভূষি',  group: 'ফাইবার ও ডাল', cp: 17.0, cf: 16.0, tdn: 70.0, price: 36.0, active: 'আছে', base: [0, 6, 5, 0, 4] },
      { name: 'মসুর ডালের ভূষি',   group: 'ফাইবার ও ডাল', cp: 17.5, cf: 14.0, tdn: 70.0, price: 27.0, active: 'আছে', base: [7, 12, 10, 5, 10] },
      { name: 'মটর ডাল খোসা',     group: 'ফাইবার ও ডাল', cp: 12.0, cf: 26.0, tdn: 62.0, price: 31.0, active: 'আছে', base: [0, 6, 5, 0, 4] },
      { name: 'কলাই ডালের ভূষি',   group: 'ফাইবার ও ডাল', cp: 16.0, cf: 16.0, tdn: 68.0, price: 24.0, active: 'আছে', base: [0, 16, 14, 8, 13] },
      { name: 'খেসারি ডালের ভূষি', group: 'ফাইবার ও ডাল', cp: 18.0, cf: 15.0, tdn: 68.0, price: 32.0, active: 'আছে', base: [0, 5, 0, 0, 3] },
      { name: 'মুগ ডালের ভূষি',    group: 'ফাইবার ও ডাল', cp: 18.0, cf: 14.0, tdn: 70.0, price: 41.0, active: 'আছে', base: [5, 0, 0, 0, 0] },
      { name: 'সয়াবিনের ভূষি',    group: 'প্রোটিন',      cp: 45.0, cf: 6.5,  tdn: 78.0, price: 60.0, active: 'আছে', base: [20, 4, 8, 16, 8] },
      { name: 'চাল খুদ / ভাঙা চাল', group: 'শক্তি',       cp: 8.0,  cf: 1.0,  tdn: 84.0, price: 26.0, active: 'নেই', base: [15, 12, 15, 15, 15] },
      { name: 'গম ভাঙা',           group: 'শক্তি',        cp: 12.0, cf: 2.5,  tdn: 82.0, price: 29.0, active: 'নেই', base: [15, 12, 15, 15, 15] },
      { name: 'বাজরা / জোয়ার',     group: 'শক্তি',        cp: 10.5, cf: 2.5,  tdn: 80.0, price: 30.0, active: 'নেই', base: [10, 10, 12, 12, 12] },
      { name: 'চিটাগুড় (Molasses)', group: 'শক্তি',       cp: 3.0,  cf: 0.0,  tdn: 75.0, price: 22.0, active: 'নেই', base: [3, 4, 4, 4, 4] },
      { name: 'তিলের খোল',         group: 'প্রোটিন',      cp: 40.0, cf: 7.0,  tdn: 76.0, price: 48.0, active: 'নেই', base: [8, 8, 6, 10, 8] },
      { name: 'তুলাবীজ / বিনোলা খোল', group: 'প্রোটিন',   cp: 28.0, cf: 18.0, tdn: 70.0, price: 36.0, active: 'নেই', base: [0, 8, 6, 10, 8] },
      { name: 'ভুট্টার DDGS',      group: 'প্রোটিন',      cp: 29.0, cf: 8.0,  tdn: 80.0, price: 34.0, active: 'নেই', base: [6, 8, 6, 10, 8] },
      { name: 'তিসির খোল',         group: 'প্রোটিন',      cp: 32.0, cf: 9.0,  tdn: 74.0, price: 45.0, active: 'নেই', base: [10, 6, 5, 8, 6] },
      { name: 'চালের কুঁড়ো (Rice Polish)', group: 'ফাইবার ও ডাল', cp: 12.0, cf: 9.0, tdn: 72.0, price: 24.0, active: 'নেই', base: [8, 14, 10, 8, 12] },
      { name: 'ডি-অয়েলড রাইস ব্রান (DORB)', group: 'ফাইবার ও ডাল', cp: 14.0, cf: 13.0, tdn: 62.0, price: 18.0, active: 'নেই', base: [0, 14, 10, 8, 12] }
    ],
    cows: [
      { name: 'গরু-০১', type: 'দুধেল গরু', milk: 25 }
    ]
  };

  function cloneState(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeBfcState(raw) {
    var def = cloneState(BFC_DEFAULT_STATE);
    if (!raw || typeof raw !== 'object') return def;
    var mergedIngs = Array.isArray(raw.ingredients) && raw.ingredients.length ? raw.ingredients.slice() : def.ingredients.slice();
    var existingNames = {};
    for (var i = 0; i < mergedIngs.length; i++) {
      if (mergedIngs[i] && mergedIngs[i].name) existingNames[String(mergedIngs[i].name).trim()] = true;
    }
    for (var j = 0; j < def.ingredients.length; j++) {
      var dIng = def.ingredients[j];
      if (!existingNames[String(dIng.name).trim()]) {
        mergedIngs.push(dIng);
      }
    }
    return {
      batchKg: (+raw.batchKg > 0) ? +raw.batchKg : def.batchKg,
      making: {
        grind: +(raw.making && raw.making.grind) || 0,
        mix: +(raw.making && raw.making.mix) || 0,
        bag: +(raw.making && raw.making.bag) || 0
      },
      extras: {
        grass: +(raw.extras && raw.extras.grass) || 0,
        straw: +(raw.extras && raw.extras.straw) || 0,
        mineral: +(raw.extras && raw.extras.mineral) || 0,
        salt: +(raw.extras && raw.extras.salt) || 0
      },
      milkPrice: +raw.milkPrice || 0,
      ingredients: mergedIngs,
      cows: Array.isArray(raw.cows) ? raw.cows : def.cows
    };
  }

  var bfcState = cloneState(BFC_DEFAULT_STATE);
  try {
    var savedLocal = localStorage.getItem(BFC_STORAGE_KEY);
    if (savedLocal) bfcState = normalizeBfcState(JSON.parse(savedLocal));
  } catch (e) {}

  window.bfcState = bfcState;
  var bfcFirebaseTimer = null;
  var bfcFirebaseBound = false;
  var bfcLastLocalEdit = 0;

  function bfcSyncToCloud() {
    bfcLastLocalEdit = Date.now();
    try { localStorage.setItem(BFC_STORAGE_KEY, JSON.stringify(bfcState)); } catch (e) {}
    if (typeof db !== 'undefined' && db) {
      clearTimeout(bfcFirebaseTimer);
      bfcFirebaseTimer = setTimeout(function() {
        try { db.ref('balancedFeedCalc').set(bfcState); } catch (e) {}
      }, 500);
    }
  }

  function bfcBindFirebase() {
    if (bfcFirebaseBound) return;
    if (typeof db === 'undefined' || !db) return;
    bfcFirebaseBound = true;
    try {
      db.ref('balancedFeedCalc').on('value', function(snap) {
        if (Date.now() - bfcLastLocalEdit < 2000) return;
        var val = snap.val();
        if (val && typeof val === 'object') {
          bfcState = normalizeBfcState(val);
          window.bfcState = bfcState;
          try { localStorage.setItem(BFC_STORAGE_KEY, JSON.stringify(bfcState)); } catch (e) {}
          bfcRenderAll(true);
        } else {
          try { db.ref('balancedFeedCalc').set(bfcState); } catch (e) {}
        }
      });
    } catch (e) {}
  }

  function bfcEsc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  window.bfcScrollToCalc = function() {
    var card = document.getElementById('bfcCard');
    if (card) {
      try { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { card.scrollIntoView(); }
    }
  };

  window.bfcOpenTab = function(tabName, btn) {
    var panels = ['prices', 'batch', 'cows'];
    for (var i = 0; i < panels.length; i++) {
      var p = document.getElementById('bfc-panel-' + panels[i]);
      if (p) {
        if (panels[i] === tabName) p.classList.remove('bfc-hidden');
        else p.classList.add('bfc-hidden');
      }
      var tb = document.getElementById('bfc-tbtn-' + panels[i]);
      if (tb) tb.classList.remove('active');
    }
    if (btn && btn.classList) btn.classList.add('active');
    else {
      var ab = document.getElementById('bfc-tbtn-' + tabName);
      if (ab) ab.classList.add('active');
    }
    if (tabName === 'batch') window.bfcRenderBatch();
    if (tabName === 'cows') window.bfcRenderCows();
  };

  var BFC_GROUP_TARGETS = [
    { 'প্রোটিন': 30, 'শক্তি': 40, 'ফাইবার ও ডাল': 30 },
    { 'প্রোটিন': 16, 'শক্তি': 25, 'ফাইবার ও ডাল': 59 },
    { 'প্রোটিন': 18, 'শক্তি': 38, 'ফাইবার ও ডাল': 44 },
    { 'প্রোটিন': 35, 'শক্তি': 38, 'ফাইবার ও ডাল': 27 },
    { 'প্রোটিন': 24, 'শক্তি': 30, 'ফাইবার ও ডাল': 46 }
  ];

  window.bfcCalculateFormula = function(feedIdx) {
    var ings = bfcState.ingredients || [];
    var groupTargetMap = BFC_GROUP_TARGETS[feedIdx] || BFC_GROUP_TARGETS[3];
    var groupActive = {};

    for (var i = 0; i < ings.length; i++) {
      var item = ings[i];
      var b = (item.base && item.base[feedIdx]) ? +item.base[feedIdx] : 0;
      if (item.active === 'আছে') {
        groupActive[item.group] = (groupActive[item.group] || 0) + b;
      }
    }

    var rawPcts = [];
    var totalRaw = 0;
    for (var j = 0; j < ings.length; j++) {
      var it = ings[j];
      var bVal = (it.base && it.base[feedIdx]) ? +it.base[feedIdx] : 0;
      var rp = 0;
      var gTarget = (groupTargetMap[it.group] !== undefined) ? groupTargetMap[it.group] : 0;
      if (it.active === 'আছে' && groupActive[it.group] > 0 && gTarget > 0) {
        rp = bVal * (gTarget / groupActive[it.group]);
      }
      rawPcts.push(rp);
      totalRaw += rp;
    }

    var makingPerKg = (+bfcState.making.grind || 0) + (+bfcState.making.mix || 0) + (+bfcState.making.bag || 0);
    var batchKg = (+bfcState.batchKg > 0) ? +bfcState.batchKg : 100;
    var rawCostPerKg = 0, cp = 0, cf = 0, tdn = 0;
    var targetCp = 0, targetCf = 0, targetTdn = 0;
    var baseCoreCount = Math.min(12, BFC_DEFAULT_STATE.ingredients.length);
    for (var t = 0; t < baseCoreCount; t++) {
      var cIng = BFC_DEFAULT_STATE.ingredients[t];
      var cPct = (cIng.base && cIng.base[feedIdx]) ? +cIng.base[feedIdx] : 0;
      targetCp += (cPct / 100) * (+cIng.cp || 0);
      targetCf += (cPct / 100) * (+cIng.cf || 0);
      targetTdn += (cPct / 100) * (+cIng.tdn || 0);
    }

    var rows = [];
    for (var k = 0; k < ings.length; k++) {
      var ing = ings[k];
      var basePct = (ing.base && ing.base[feedIdx]) ? +ing.base[feedIdx] : 0;
      var finalPct = totalRaw > 0 ? (rawPcts[k] / totalRaw) * 100 : 0;
      var wt = (finalPct / 100) * batchKg;
      var price = +ing.price || 0;
      var cost = wt * price;

      rawCostPerKg += (finalPct / 100) * price;
      cp += (finalPct / 100) * (+ing.cp || 0);
      cf += (finalPct / 100) * (+ing.cf || 0);
      tdn += (finalPct / 100) * (+ing.tdn || 0);

      rows.push({
        name: ing.name,
        group: ing.group,
        cp: +ing.cp || 0,
        cf: +ing.cf || 0,
        tdn: +ing.tdn || 0,
        price: price,
        active: ing.active,
        basePct: basePct,
        finalPct: finalPct,
        wt: wt,
        cost: cost
      });
    }

    rows.sort(function(a, b) {
      return (+b.price || 0) - (+a.price || 0);
    });

    return {
      rows: rows,
      rawCostPerKg: rawCostPerKg,
      makingPerKg: makingPerKg,
      totalCostPerKg: rawCostPerKg + makingPerKg,
      totalBatchCost: (rawCostPerKg + makingPerKg) * batchKg,
      cp: cp, cf: cf, tdn: tdn,
      targetCp: targetCp, targetCf: targetCf, targetTdn: targetTdn
    };
  };

  window.bfcUpdateIngredientPrice = function(idx, val, shouldResort) {
    if (!bfcState.ingredients[idx]) return;
    bfcState.ingredients[idx].price = +val || 0;
    bfcSyncToCloud();
    if (shouldResort) window.bfcRenderPrices(false);
    window.bfcRenderBatch();
    window.bfcRenderCows();
  };

  window.bfcUpdateIngredientActive = function(idx, val) {
    if (!bfcState.ingredients[idx]) return;
    bfcState.ingredients[idx].active = val;
    bfcSyncToCloud();
    window.bfcRenderPrices(false);
    window.bfcRenderBatch();
    window.bfcRenderCows();
  };

  window.bfcRenderPrices = function(syncInputs) {
    var tbody = document.getElementById('bfc-ingredient-body');
    if (!tbody) return;
    var sorted = [];
    for (var s = 0; s < bfcState.ingredients.length; s++) {
      sorted.push({ item: bfcState.ingredients[s], origIdx: s });
    }
    sorted.sort(function(a, b) {
      var diff = (+b.item.price || 0) - (+a.item.price || 0);
      return diff !== 0 ? diff : (a.origIdx - b.origIdx);
    });
    var html = '';
    for (var i = 0; i < sorted.length; i++) {
      var item = sorted[i].item;
      var origIdx = sorted[i].origIdx;
      var cls = item.active === 'আছে' ? 'bfc-status-ok' : 'bfc-status-no';
      html += '<tr>' +
        '<td class="bfc-left"><b>' + bfcEsc(item.name) + '</b></td>' +
        '<td class="bfc-center">' + bfcEsc(item.group) + '</td>' +
        '<td>' + (+item.cp).toFixed(1) + '%</td>' +
        '<td>' + (+item.cf).toFixed(1) + '%</td>' +
        '<td>' + (+item.tdn).toFixed(1) + '%</td>' +
        '<td><input class="bfc-inp" type="number" step="0.5" value="' + (+item.price || 0) + '" oninput="bfcUpdateIngredientPrice(' + origIdx + ', this.value, false)" onchange="bfcUpdateIngredientPrice(' + origIdx + ', this.value, true)" /></td>' +
        '<td class="bfc-center">' +
          '<select class="' + cls + '" onchange="bfcUpdateIngredientActive(' + origIdx + ', this.value)">' +
            '<option value="আছে"' + (item.active === 'আছে' ? ' selected' : '') + '>আছে</option>' +
            '<option value="নেই"' + (item.active === 'নেই' ? ' selected' : '') + '>নেই</option>' +
          '</select>' +
        '</td>' +
      '</tr>';
    }
    tbody.innerHTML = html;

    if (syncInputs !== false) {
      var setVal = function(id, v) {
        var el = document.getElementById(id);
        if (el && document.activeElement !== el) el.value = v;
      };
      setVal('bfc-cost-grind', bfcState.making.grind);
      setVal('bfc-cost-mix', bfcState.making.mix);
      setVal('bfc-cost-bag', bfcState.making.bag);
      setVal('bfc-cost-grass', bfcState.extras.grass);
      setVal('bfc-cost-straw', bfcState.extras.straw);
      setVal('bfc-cost-mineral', bfcState.extras.mineral);
      setVal('bfc-cost-salt', bfcState.extras.salt);
      setVal('bfc-batch-kg', bfcState.batchKg);
      setVal('bfc-milk-price', bfcState.milkPrice);
    }
  };

  window.bfcRenderBatch = function() {
    var selEl = document.getElementById('bfc-feed-select');
    var kpiEl = document.getElementById('bfc-batch-kpis');
    var tbody = document.getElementById('bfc-batch-body');
    if (!selEl || !kpiEl || !tbody) return;

    var feedIdx = +selEl.value || 0;
    var f = window.bfcCalculateFormula(feedIdx);

    kpiEl.innerHTML =
      '<div class="bfc-kpi"><small>মোট মেকিং কষ্ট/কেজি</small><strong>' + f.totalCostPerKg.toFixed(2) + ' টাকা</strong></div>' +
      '<div class="bfc-kpi"><small>কাঁচামাল খরচ/কেজি</small><strong>' + f.rawCostPerKg.toFixed(2) + ' টাকা</strong></div>' +
      '<div class="bfc-kpi"><small>প্রোটিন CP (টার্গেট ' + f.targetCp.toFixed(1) + '%)</small><strong>' + f.cp.toFixed(1) + '%</strong></div>' +
      '<div class="bfc-kpi"><small>ফাইবার CF (টার্গেট ' + f.targetCf.toFixed(1) + '%)</small><strong>' + f.cf.toFixed(1) + '%</strong></div>' +
      '<div class="bfc-kpi"><small>এনার্জি TDN (টার্গেট ' + f.targetTdn.toFixed(1) + '%)</small><strong>' + f.tdn.toFixed(1) + '%</strong></div>';

    var rowsHtml = '';
    for (var i = 0; i < f.rows.length; i++) {
      var r = f.rows[i];
      rowsHtml += '<tr style="opacity:' + (r.active === 'আছে' ? '1' : '0.45') + '">' +
        '<td class="bfc-left">' + bfcEsc(r.name) + '</td>' +
        '<td class="bfc-center">' + bfcEsc(r.group) + '</td>' +
        '<td>' + (+r.price).toFixed(2) + '</td>' +
        '<td>' + r.basePct.toFixed(1) + '%</td>' +
        '<td><b>' + r.finalPct.toFixed(1) + '%</b></td>' +
        '<td><b>' + r.wt.toFixed(2) + '</b></td>' +
        '<td>' + r.cost.toFixed(2) + '</td>' +
      '</tr>';
    }
    rowsHtml += '<tr class="bfc-total-row">' +
      '<td class="bfc-left" colspan="4">মোট (মেকিং চার্জসহ: ' + f.makingPerKg.toFixed(2) + ' টাকা/কেজি)</td>' +
      '<td>100.0%</td>' +
      '<td>' + (+bfcState.batchKg || 0).toFixed(2) + '</td>' +
      '<td>' + f.totalBatchCost.toFixed(2) + '</td>' +
    '</tr>';
    tbody.innerHTML = rowsHtml;
  };

  function bfcGetCowFeedRate(type) {
    var map = {
      'কাল্ফ (২০–৯০ দিন)': 0,
      'হিফার': 1,
      'ট্রানজিশন গরু': 2,
      'দুধেল গরু': 3,
      'শুকনো গরু': 4
    };
    var idx = (map[type] !== undefined) ? map[type] : 4;
    return window.bfcCalculateFormula(idx).totalCostPerKg;
  }

  function bfcGetCowRation(type, milk) {
    milk = +milk || 0;
    if (type === 'দুধেল গরু') return { conc: 1.5 + milk / 2.5, grass: milk >= 20 ? 25 : 20, straw: 4, minSalt: 150 };
    if (type === 'কাল্ফ (২০–৯০ দিন)') return { conc: 1.25, grass: 2, straw: 1, minSalt: 20 };
    if (type === 'হিফার') return { conc: 2.5, grass: 15, straw: 3, minSalt: 50 };
    if (type === 'ট্রানজিশন গরু') return { conc: 3.5, grass: 18, straw: 3.5, minSalt: 60 };
    return { conc: 2.0, grass: 15, straw: 4, minSalt: 40 };
  }

  window.bfcUpdateCow = function(idx, field, val) {
    if (!bfcState.cows[idx]) return;
    if (field === 'milk') bfcState.cows[idx].milk = +val || 0;
    else bfcState.cows[idx][field] = val;
    bfcSyncToCloud();
    window.bfcRenderCows();
  };

  window.bfcRenderCows = function() {
    var tbody = document.getElementById('bfc-cow-body');
    var kpiEl = document.getElementById('bfc-cow-kpis');
    if (!tbody || !kpiEl) return;

    var totMilk = 0, totConc = 0, totCost = 0, totRev = 0;
    var types = ['দুধেল গরু', 'কাল্ফ (২০–৯০ দিন)', 'হিফার', 'ট্রানজিশন গরু', 'শুকনো গরু'];
    var html = '';

    for (var i = 0; i < bfcState.cows.length; i++) {
      var cow = bfcState.cows[i];
      var r = bfcGetCowRation(cow.type, cow.milk);
      var rate = bfcGetCowFeedRate(cow.type);
      var cost = (r.conc * rate)
        + (r.grass * (+bfcState.extras.grass || 0))
        + (r.straw * (+bfcState.extras.straw || 0))
        + ((r.minSalt / 1000) * (((+bfcState.extras.mineral || 0) + (+bfcState.extras.salt || 0)) / 2));
      var rev = cow.type === 'দুধেল গরু' ? (+cow.milk || 0) * (+bfcState.milkPrice || 0) : 0;
      var profit = rev - cost;

      totMilk += cow.type === 'দুধেল গরু' ? (+cow.milk || 0) : 0;
      totConc += r.conc;
      totCost += cost;
      totRev += rev;

      var opts = '';
      for (var t = 0; t < types.length; t++) {
        opts += '<option value="' + types[t] + '"' + (cow.type === types[t] ? ' selected' : '') + '>' + types[t] + '</option>';
      }

      html += '<tr>' +
        '<td class="bfc-left"><input class="bfc-inp bfc-left" type="text" value="' + bfcEsc(cow.name) + '" onchange="bfcUpdateCow(' + i + ', \'name\', this.value)" /></td>' +
        '<td class="bfc-center"><select class="bfc-sel bfc-left" onchange="bfcUpdateCow(' + i + ', \'type\', this.value)">' + opts + '</select></td>' +
        '<td><input class="bfc-inp" type="number" step="0.5" value="' + (+cow.milk || 0) + '" onchange="bfcUpdateCow(' + i + ', \'milk\', this.value)" /></td>' +
        '<td><b>' + r.conc.toFixed(2) + '</b></td>' +
        '<td>' + r.grass.toFixed(1) + '</td>' +
        '<td>' + r.straw.toFixed(1) + '</td>' +
        '<td>' + r.minSalt + '</td>' +
        '<td><b>' + cost.toFixed(2) + '</b></td>' +
        '<td>' + rev.toFixed(2) + '</td>' +
        '<td style="color:' + (profit >= 0 ? '#166534' : '#991b1b') + ';"><b>' + profit.toFixed(2) + '</b></td>' +
        '<td class="bfc-center"><button type="button" class="bfc-btn-del" onclick="bfcRemoveCow(' + i + ')">✕</button></td>' +
      '</tr>';
    }
    tbody.innerHTML = html;

    var netP = totRev - totCost;
    kpiEl.innerHTML =
      '<div class="bfc-kpi"><small>মোট গরু</small><strong>' + bfcState.cows.length + ' টি</strong></div>' +
      '<div class="bfc-kpi"><small>দৈনিক মোট দুধ</small><strong>' + totMilk.toFixed(1) + ' কেজি</strong></div>' +
      '<div class="bfc-kpi"><small>দৈনিক দানা ফিড</small><strong>' + totConc.toFixed(2) + ' কেজি</strong></div>' +
      '<div class="bfc-kpi"><small>দৈনিক খাদ্য খরচ</small><strong>' + totCost.toFixed(2) + ' টাকা</strong></div>' +
      '<div class="bfc-kpi"><small>দৈনিক লাভ/ক্ষতি</small><strong style="color:' + (netP >= 0 ? '#166534' : '#991b1b') + ';">' + netP.toFixed(2) + ' টাকা</strong></div>';
  };

  window.bfcAddCow = function() {
    var num = bfcState.cows.length + 1;
    bfcState.cows.push({ name: 'গরু-' + (num < 10 ? '0' + num : num), type: 'দুধেল গরু', milk: 20 });
    bfcSyncToCloud();
    window.bfcRenderCows();
  };

  window.bfcRemoveCow = function(idx) {
    bfcState.cows.splice(idx, 1);
    bfcSyncToCloud();
    window.bfcRenderCows();
  };

  window.bfcImportFarmCows = function() {
    if (!window.farmStore || !window.farmStore.cattle) {
      if (typeof showAppToast === 'function') showAppToast('ফার্মের কোনো গরু পাওয়া যায়নি!');
      return;
    }
    var existingMap = {};
    for (var i = 0; i < bfcState.cows.length; i++) {
      existingMap[String(bfcState.cows[i].name || '').trim().toLowerCase()] = true;
    }
    var added = 0;
    for (var k in window.farmStore.cattle) {
      var c = window.farmStore.cattle[k];
      if (!c || !c.tag) continue;
      var stLow = String(c.status || '').toLowerCase();
      if (stLow === 'sold' || stLow === 'dead') continue;
      var tagKey = String(c.tag).trim().toLowerCase();
      if (existingMap[tagKey]) continue;
      var bfcType = 'দুধেল গরু';
      if (stLow.indexOf('calf') !== -1) bfcType = 'কাল্ফ (২০–৯০ দিন)';
      else if (stLow.indexOf('heifer') !== -1) bfcType = 'হিফার';
      else if (stLow.indexOf('preg') !== -1) bfcType = 'ট্রানজিশন গরু';
      else if (stLow.indexOf('dry') !== -1) bfcType = 'শুকনো গরু';
      var estMilk = +c.dailyMilk || +c.estMilk || (bfcType === 'দুধেল গরু' ? 12 : 0);
      bfcState.cows.push({ name: String(c.tag).trim(), type: bfcType, milk: estMilk });
      existingMap[tagKey] = true;
      added++;
    }
    if (added > 0) {
      bfcSyncToCloud();
      window.bfcRenderCows();
      if (typeof showAppToast === 'function') showAppToast('✅ ফার্ম থেকে ' + added + 'টি গরু যোগ করা হয়েছে!');
    } else {
      if (typeof showAppToast === 'function') showAppToast('সব সক্রিয় গরু ইতিমধ্যেই তালিকায় রয়েছে!');
    }
  };

  window.bfcSaveFromInputs = function() {
    var getN = function(id, fallback) {
      var el = document.getElementById(id);
      return el ? (+el.value || 0) : fallback;
    };
    bfcState.making.grind = getN('bfc-cost-grind', bfcState.making.grind);
    bfcState.making.mix = getN('bfc-cost-mix', bfcState.making.mix);
    bfcState.making.bag = getN('bfc-cost-bag', bfcState.making.bag);
    bfcState.extras.grass = getN('bfc-cost-grass', bfcState.extras.grass);
    bfcState.extras.straw = getN('bfc-cost-straw', bfcState.extras.straw);
    bfcState.extras.mineral = getN('bfc-cost-mineral', bfcState.extras.mineral);
    bfcState.extras.salt = getN('bfc-cost-salt', bfcState.extras.salt);
    bfcState.batchKg = getN('bfc-batch-kg', bfcState.batchKg) || 100;
    bfcState.milkPrice = getN('bfc-milk-price', bfcState.milkPrice);

    bfcSyncToCloud();
    window.bfcRenderBatch();
    window.bfcRenderCows();
  };

  window.bfcExportBatch = function(type) {
    var selEl = document.getElementById('bfc-feed-select');
    var feedIdx = selEl ? (+selEl.value || 0) : 3;
    var feedLabel = BFC_FEED_NAMES[feedIdx] || 'Balanced_Feed';
    var f = window.bfcCalculateFormula(feedIdx);
    var batchKg = (+bfcState.batchKg || 100);
    var fileName = 'Balanced_Feed_Batch_' + batchKg + 'kg';

    if (type === 'csv') {
      var csv = '\uFEFF"Nanda Dairy And Agro - সুষম গো-খাদ্য ব্যাচ ফর্মুলা"\n';
      csv += '"ফিডের ধরন","' + feedLabel + '","ব্যাচ ওজন (কেজি)","' + batchKg + '"\n';
      csv += '"মোট খরচ/কেজি","' + f.totalCostPerKg.toFixed(2) + '","CP (%)","' + f.cp.toFixed(1) + '","CF (%)","' + f.cf.toFixed(1) + '","TDN (%)","' + f.tdn.toFixed(1) + '"\n\n';
      csv += '"উপাদানের নাম","গ্রুপ","অবস্থা","দর (টাকা)","মূল (%)","অটো (%)","ব্যাচ ওজন (কেজি)","ব্যাচ খরচ (টাকা)"\n';
      for (var i = 0; i < f.rows.length; i++) {
        var r = f.rows[i];
        csv += '"' + r.name + '","' + r.group + '","' + r.active + '",' + r.price.toFixed(2) + ',' + r.basePct.toFixed(1) + ',' + r.finalPct.toFixed(1) + ',' + r.wt.toFixed(2) + ',' + r.cost.toFixed(2) + '\n';
      }
      csv += '"মোট (মেকিং চার্জসহ: ' + f.makingPerKg.toFixed(2) + ' টাকা/কেজি)","","","","","100.0",' + batchKg.toFixed(2) + ',' + f.totalBatchCost.toFixed(2) + '\n';
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName + '.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    } else if (type === 'txt') {
      var txt = '=== Nanda Dairy And Agro - সুষম গো-খাদ্য ব্যাচ ক্যালকুলেটর ===\n';
      txt += 'ফিড: ' + feedLabel + ' | ব্যাচ: ' + batchKg + ' কেজি\n';
      txt += 'মোট খরচ/কেজি: ' + f.totalCostPerKg.toFixed(2) + ' টাকা | কাঁচামাল/কেজি: ' + f.rawCostPerKg.toFixed(2) + ' টাকা\n';
      txt += 'CP: ' + f.cp.toFixed(1) + '% | CF: ' + f.cf.toFixed(1) + '% | TDN: ' + f.tdn.toFixed(1) + '%\n';
      txt += '---------------------------------------------------------\n';
      for (var j = 0; j < f.rows.length; j++) {
        var r2 = f.rows[j];
        txt += r2.name + ' (' + r2.group + ', ' + r2.active + ') -> ' + r2.finalPct.toFixed(1) + '% | ' + r2.wt.toFixed(2) + ' kg | ' + r2.cost.toFixed(2) + ' টাকা\n';
      }
      txt += '---------------------------------------------------------\n';
      txt += 'মোট ব্যাচ খরচ (মেকিং চার্জসহ): ' + f.totalBatchCost.toFixed(2) + ' টাকা\n';
      var tBlob = new Blob(['\uFEFF' + txt], { type: 'text/plain;charset=utf-8;' });
      var a2 = document.createElement('a'); a2.href = URL.createObjectURL(tBlob); a2.download = fileName + '.txt'; document.body.appendChild(a2); a2.click(); document.body.removeChild(a2);
    } else if (type === 'doc') {
      var rowsH = '';
      for (var k = 0; k < f.rows.length; k++) {
        var r3 = f.rows[k];
        rowsH += '<tr><td>' + bfcEsc(r3.name) + '</td><td>' + bfcEsc(r3.group) + '</td><td>' + bfcEsc(r3.active) + '</td><td>' + r3.price.toFixed(2) + '</td><td>' + r3.basePct.toFixed(1) + '%</td><td><b>' + r3.finalPct.toFixed(1) + '%</b></td><td><b>' + r3.wt.toFixed(2) + '</b></td><td>' + r3.cost.toFixed(2) + '</td></tr>';
      }
      var docHtml = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:Segoe UI,sans-serif;} table{width:100%;border-collapse:collapse;font-size:12px;} th,td{border:1px solid #333;padding:6px;} th{background:#1b4332;color:#fff;}</style></head><body>' +
        '<h2>Nanda Dairy And Agro - সুষম গো-খাদ্য ব্যাচ ফর্মুলা</h2>' +
        '<p><b>ফিড:</b> ' + bfcEsc(feedLabel) + ' | <b>ব্যাচ ওজন:</b> ' + batchKg + ' কেজি | <b>মোট খরচ/কেজি:</b> ' + f.totalCostPerKg.toFixed(2) + ' টাকা</p>' +
        '<p><b>CP:</b> ' + f.cp.toFixed(1) + '% | <b>CF:</b> ' + f.cf.toFixed(1) + '% | <b>TDN:</b> ' + f.tdn.toFixed(1) + '%</p>' +
        '<table><thead><tr><th>উপাদান</th><th>গ্রুপ</th><th>অবস্থা</th><th>দর</th><th>মূল %</th><th>অটো %</th><th>ওজন (কেজি)</th><th>খরচ (টাকা)</th></tr></thead><tbody>' + rowsH +
        '<tr style="background:#e0f2fe;font-weight:bold;"><td colspan="5">মোট (মেকিং চার্জসহ: ' + f.makingPerKg.toFixed(2) + ' টাকা/কেজি)</td><td>100.0%</td><td>' + batchKg.toFixed(2) + '</td><td>' + f.totalBatchCost.toFixed(2) + '</td></tr></tbody></table></body></html>';
      var dBlob = new Blob(['\uFEFF' + docHtml], { type: 'application/msword;charset=utf-8;' });
      var a3 = document.createElement('a'); a3.href = URL.createObjectURL(dBlob); a3.download = fileName + '.doc'; document.body.appendChild(a3); a3.click(); document.body.removeChild(a3);
    }
  };

  window.bfcExportCows = function(type) {
    var fileName = 'Cow_Feed_Milk_Profit_Calc';
    var totMilk = 0, totConc = 0, totCost = 0, totRev = 0;
    var list = [];
    for (var i = 0; i < bfcState.cows.length; i++) {
      var cow = bfcState.cows[i];
      var r = bfcGetCowRation(cow.type, cow.milk);
      var rate = bfcGetCowFeedRate(cow.type);
      var cost = (r.conc * rate) + (r.grass * (+bfcState.extras.grass || 0)) + (r.straw * (+bfcState.extras.straw || 0)) + ((r.minSalt / 1000) * (((+bfcState.extras.mineral || 0) + (+bfcState.extras.salt || 0)) / 2));
      var rev = cow.type === 'দুধেল গরু' ? (+cow.milk || 0) * (+bfcState.milkPrice || 0) : 0;
      var profit = rev - cost;
      totMilk += cow.type === 'দুধেল গরু' ? (+cow.milk || 0) : 0;
      totConc += r.conc; totCost += cost; totRev += rev;
      list.push({ cow: cow, r: r, cost: cost, rev: rev, profit: profit });
    }

    if (type === 'csv') {
      var csv = '\uFEFF"গরুর নাম/ট্যাগ","ধরন","দুধ (কেজি)","দানা (কেজি)","ঘাস (কেজি)","খড় (কেজি)","মিনারেল+লবণ (গ্রা.)","দৈনিক খরচ (টাকা)","আয় (টাকা)","লাভ/ক্ষতি (টাকা)"\n';
      for (var j = 0; j < list.length; j++) {
        var x = list[j];
        csv += '"' + x.cow.name + '","' + x.cow.type + '",' + (+x.cow.milk || 0) + ',' + x.r.conc.toFixed(2) + ',' + x.r.grass.toFixed(1) + ',' + x.r.straw.toFixed(1) + ',' + x.r.minSalt + ',' + x.cost.toFixed(2) + ',' + x.rev.toFixed(2) + ',' + x.profit.toFixed(2) + '\n';
      }
      csv += '"মোট (' + list.length + 'টি গরু)","",' + totMilk.toFixed(1) + ',' + totConc.toFixed(2) + ',"","","",' + totCost.toFixed(2) + ',' + totRev.toFixed(2) + ',' + (totRev - totCost).toFixed(2) + '\n';
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName + '.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    } else if (type === 'txt') {
      var txt = '=== Nanda Dairy And Agro - প্রতি গরুর খাদ্য ও দুধের হিসাব ===\n';
      txt += 'মোট গরু: ' + list.length + ' টি | মোট দুধ: ' + totMilk.toFixed(1) + ' কেজি | মোট খরচ: ' + totCost.toFixed(2) + ' টাকা | লাভ/ক্ষতি: ' + (totRev - totCost).toFixed(2) + ' টাকা\n\n';
      for (var k = 0; k < list.length; k++) {
        var y = list[k];
        txt += y.cow.name + ' (' + y.cow.type + ') | দুধ: ' + (+y.cow.milk || 0) + ' kg | দানা: ' + y.r.conc.toFixed(2) + ' kg | খরচ: ' + y.cost.toFixed(2) + ' | আয়: ' + y.rev.toFixed(2) + ' | লাভ/ক্ষতি: ' + y.profit.toFixed(2) + '\n';
      }
      var tBlob = new Blob(['\uFEFF' + txt], { type: 'text/plain;charset=utf-8;' });
      var a2 = document.createElement('a'); a2.href = URL.createObjectURL(tBlob); a2.download = fileName + '.txt'; document.body.appendChild(a2); a2.click(); document.body.removeChild(a2);
    } else if (type === 'doc') {
      var rH = '';
      for (var m = 0; m < list.length; m++) {
        var z = list[m];
        rH += '<tr><td>' + bfcEsc(z.cow.name) + '</td><td>' + bfcEsc(z.cow.type) + '</td><td>' + (+z.cow.milk || 0) + '</td><td>' + z.r.conc.toFixed(2) + '</td><td>' + z.r.grass.toFixed(1) + '</td><td>' + z.r.straw.toFixed(1) + '</td><td>' + z.r.minSalt + '</td><td>' + z.cost.toFixed(2) + '</td><td>' + z.rev.toFixed(2) + '</td><td><b>' + z.profit.toFixed(2) + '</b></td></tr>';
      }
      var docHtml = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:Segoe UI,sans-serif;} table{width:100%;border-collapse:collapse;font-size:12px;} th,td{border:1px solid #333;padding:6px;} th{background:#1b4332;color:#fff;}</style></head><body>' +
        '<h2>Nanda Dairy And Agro - প্রতি গরুর খাদ্য ও দুধের হিসাব</h2>' +
        '<p><b>মোট গরু:</b> ' + list.length + ' টি | <b>মোট দুধ:</b> ' + totMilk.toFixed(1) + ' কেজি | <b>দৈনিক খরচ:</b> ' + totCost.toFixed(2) + ' টাকা | <b>দৈনিক লাভ/ক্ষতি:</b> ' + (totRev - totCost).toFixed(2) + ' টাকা</p>' +
        '<table><thead><tr><th>গরু/ট্যাগ</th><th>ধরন</th><th>দুধ</th><th>দানা</th><th>ঘাস</th><th>খড়</th><th>মিনারেল+লবণ</th><th>খরচ</th><th>আয়</th><th>লাভ/ক্ষতি</th></tr></thead><tbody>' + rH + '</tbody></table></body></html>';
      var dBlob = new Blob(['\uFEFF' + docHtml], { type: 'application/msword;charset=utf-8;' });
      var a3 = document.createElement('a'); a3.href = URL.createObjectURL(dBlob); a3.download = fileName + '.doc'; document.body.appendChild(a3); a3.click(); document.body.removeChild(a3);
    }
  };

  function bfcRenderAll(syncInputs) {
    window.bfcRenderPrices(syncInputs);
    window.bfcRenderBatch();
    window.bfcRenderCows();
  }

  window.initBalancedFeedCalc = function() {
    if (!document.getElementById('bfcScopedStyle')) {
      var st = document.createElement('style');
      st.id = 'bfcScopedStyle';
      st.textContent = "\n    /* === সুষম গো-খাদ্য ও খামার খরচ ক্যালকুলেটর (Balanced Feed Calculator - Scoped) === */\n    #bfcCard .bfc-hdr { background: linear-gradient(135deg, #1b4332, #2d6a4f); color: #fff; padding: 14px 16px; border-radius: 10px; margin-bottom: 12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; }\n    #bfcCard .bfc-hdr h3 { margin: 0; font-size: 16px; color: #fff; }\n    #bfcCard .bfc-hdr p { margin: 4px 0 0; font-size: 12px; opacity: .92; color: #e8f5e9; }\n    #bfcCard .bfc-tabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px; }\n    #bfcCard .bfc-tab-btn { flex: 1; min-width: 125px; padding: 9px 10px; border: 1px solid #c8d8ce; background: #fff; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 12.5px; color: #1b4332; transition: 0.15s; }\n    #bfcCard .bfc-tab-btn.active { background: #2d6a4f; color: #fff; border-color: #2d6a4f; }\n    #bfcCard .bfc-panel { display: block; }\n    #bfcCard .bfc-panel.bfc-hidden { display: none; }\n    #bfcCard .bfc-note { font-size: 12px; background: #fef9c3; color: #713f12; padding: 8px 10px; border-radius: 6px; border: 1px solid #fde047; margin-bottom: 10px; }\n    #bfcCard .bfc-controls { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end; margin-bottom: 12px; }\n    #bfcCard .bfc-field { display: flex; flex-direction: column; gap: 4px; min-width: 135px; flex: 1; max-width: 220px; }\n    #bfcCard .bfc-field label { font-size: 11.5px; font-weight: 700; color: #1b4332; }\n    #bfcCard .bfc-table-wrap { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }\n    #bfcCard table.bfc-table { width: 100%; border-collapse: collapse; font-size: 12.5px; min-width: 620px; }\n    #bfcCard table.bfc-table th, #bfcCard table.bfc-table td { border: 1px solid #d1dbd5; padding: 6px 8px; text-align: right; }\n    #bfcCard table.bfc-table th { background: #1b4332; color: #fff; font-weight: 600; white-space: nowrap; }\n    #bfcCard table.bfc-table th.bfc-left, #bfcCard table.bfc-table td.bfc-left { text-align: left; }\n    #bfcCard table.bfc-table th.bfc-center, #bfcCard table.bfc-table td.bfc-center { text-align: center; }\n    #bfcCard table.bfc-table tr:nth-child(even) td { background: #f8fbf9; }\n    #bfcCard table.bfc-table tr.bfc-total-row td { background: #e0f2fe !important; font-weight: 700; color: #0c4a6e; }\n    #bfcCard input.bfc-inp, #bfcCard select.bfc-sel { width: 100%; padding: 5px 7px; border: 1px solid #d97706; background: #fff8db; border-radius: 5px; font-weight: 600; font-size: 12.5px; text-align: right; color: #1f2937; }\n    #bfcCard input.bfc-inp.bfc-left, #bfcCard select.bfc-sel.bfc-left { text-align: left; }\n    #bfcCard select.bfc-status-ok { background: #dcfce7; color: #166534; border: 1px solid #86efac; text-align: center; font-weight: 700; border-radius: 5px; padding: 5px 6px; width: 100%; }\n    #bfcCard select.bfc-status-no { background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; text-align: center; font-weight: 700; border-radius: 5px; padding: 5px 6px; width: 100%; }\n    #bfcCard .bfc-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 8px; margin-bottom: 12px; }\n    #bfcCard .bfc-kpi { background: #e8f5e9; border: 1px solid #b7dfc0; border-radius: 8px; padding: 9px 10px; text-align: center; }\n    #bfcCard .bfc-kpi small { display: block; font-size: 11px; color: #374151; margin-bottom: 3px; }\n    #bfcCard .bfc-kpi strong { font-size: 15px; color: #1b4332; }\n    #bfcCard .bfc-btn-del { background: #b91c1c; color: #fff; border: none; padding: 4px 8px; border-radius: 5px; font-size: 12px; cursor: pointer; font-weight: 700; }\n";
      document.head.appendChild(st);
    }
    var tabFeed = document.getElementById('tab-feed');
    if (tabFeed && !document.getElementById('bfcJumpBtn')) {
      var bulkBtn = tabFeed.querySelector('button[onclick*="openBulkFeedModal"]');
      if (bulkBtn && bulkBtn.parentNode) {
        var jBtn = document.createElement('button');
        jBtn.id = 'bfcJumpBtn';
        jBtn.type = 'button';
        jBtn.className = 'btn';
        jBtn.style.cssText = 'background:#1b4332; color:#fff;';
        jBtn.textContent = '🧮 সুষম গো-খাদ্য ক্যালকুলেটর';
        jBtn.onclick = function() { window.bfcScrollToCalc(); };
        bulkBtn.parentNode.appendChild(jBtn);
      }
    }
    if (tabFeed && !document.getElementById('bfcCard')) {
      var wrap = document.createElement('div');
      wrap.innerHTML = "\n        <!-- নতুন ফিচার: সুষম গো-খাদ্য ও খামার খরচ ক্যালকুলেটর -->\n        <div class=\"card\" id=\"bfcCard\">\n          <div class=\"bfc-hdr\">\n            <div>\n              <h3>🧮 সুষম গো-খাদ্য ও খামার খরচ ক্যালকুলেটর</h3>\n              <p>বাজারদর পরিবর্তন, আছে/নেই অটো-ব্যালান্সিং, মেকিং কষ্ট ও প্রতি গরুর আলাদা দুধের হিসাব</p>\n            </div>\n          </div>\n\n          <div class=\"bfc-tabs\">\n            <button type=\"button\" class=\"bfc-tab-btn active\" id=\"bfc-tbtn-prices\" onclick=\"bfcOpenTab('prices', this)\">১. বাজারদর ও আছে/নেই</button>\n            <button type=\"button\" class=\"bfc-tab-btn\" id=\"bfc-tbtn-batch\" onclick=\"bfcOpenTab('batch', this)\">২. অটো ব্যাচ ক্যালকুলেটর</button>\n            <button type=\"button\" class=\"bfc-tab-btn\" id=\"bfc-tbtn-cows\" onclick=\"bfcOpenTab('cows', this)\">৩. প্রতি গরুর হিসাব ও দুধ</button>\n          </div>\n\n          <!-- BFC TAB 1: PRICES & TOGGLE -->\n          <div id=\"bfc-panel-prices\" class=\"bfc-panel\">\n            <h3 style=\"font-size:14px; color:#1b4332; margin:0 0 8px;\">কাঁচামালের বাজারদর ও পুষ্টিমান (২২টি উপাদান)</h3>\n            <div class=\"bfc-table-wrap\">\n              <table class=\"bfc-table\">\n                <thead>\n                  <tr>\n                    <th class=\"bfc-left\">উপাদানের নাম</th>\n                    <th class=\"bfc-center\">পুষ্টি-গ্রুপ</th>\n                    <th>CP (%)</th>\n                    <th>CF (%)</th>\n                    <th>TDN (%)</th>\n                    <th>দর (টাকা/কেজি)</th>\n                    <th class=\"bfc-center\">অবস্থা</th>\n                  </tr>\n                </thead>\n                <tbody id=\"bfc-ingredient-body\"></tbody>\n              </table>\n            </div>\n\n            <h3 style=\"font-size:14px; color:#1b4332; margin:16px 0 8px;\">মেকিং চার্জ (টাকা/কেজি) ও অন্যান্য উপাদান</h3>\n            <div class=\"bfc-controls\">\n              <div class=\"bfc-field\"><label>ভাঙানো চার্জ</label><input class=\"bfc-inp\" type=\"number\" step=\"0.1\" id=\"bfc-cost-grind\" oninput=\"bfcSaveFromInputs()\" /></div>\n              <div class=\"bfc-field\"><label>মিক্সিং ও লেবার</label><input class=\"bfc-inp\" type=\"number\" step=\"0.1\" id=\"bfc-cost-mix\" oninput=\"bfcSaveFromInputs()\" /></div>\n              <div class=\"bfc-field\"><label>বস্তা ও পরিবহন</label><input class=\"bfc-inp\" type=\"number\" step=\"0.1\" id=\"bfc-cost-bag\" oninput=\"bfcSaveFromInputs()\" /></div>\n              <div class=\"bfc-field\"><label>সবুজ ঘাস (টাকা/কেজি)</label><input class=\"bfc-inp\" type=\"number\" step=\"0.1\" id=\"bfc-cost-grass\" oninput=\"bfcSaveFromInputs()\" /></div>\n              <div class=\"bfc-field\"><label>শুকনো খড় (টাকা/কেজি)</label><input class=\"bfc-inp\" type=\"number\" step=\"0.1\" id=\"bfc-cost-straw\" oninput=\"bfcSaveFromInputs()\" /></div>\n              <div class=\"bfc-field\"><label>মিনারেল (টাকা/কেজি)</label><input class=\"bfc-inp\" type=\"number\" step=\"1\" id=\"bfc-cost-mineral\" oninput=\"bfcSaveFromInputs()\" /></div>\n              <div class=\"bfc-field\"><label>লবণ (টাকা/কেজি)</label><input class=\"bfc-inp\" type=\"number\" step=\"1\" id=\"bfc-cost-salt\" oninput=\"bfcSaveFromInputs()\" /></div>\n            </div>\n          </div>\n\n          <!-- BFC TAB 2: AUTO-REBALANCING BATCH CALCULATOR -->\n          <div id=\"bfc-panel-batch\" class=\"bfc-panel bfc-hidden\">\n            <div class=\"bfc-controls\" style=\"justify-content:space-between;\">\n              <div style=\"display:flex; flex-wrap:wrap; gap:10px; flex:1;\">\n                <div class=\"bfc-field\" style=\"max-width:170px;\">\n                  <label>কত কেজি মিক্স করবেন?</label>\n                  <input class=\"bfc-inp\" type=\"number\" min=\"1\" step=\"1\" id=\"bfc-batch-kg\" oninput=\"bfcSaveFromInputs()\" />\n                </div>\n                <div class=\"bfc-field\" style=\"min-width:260px; max-width:430px;\">\n                  <label>কোন ফিড দেখবেন?</label>\n                  <select class=\"bfc-sel bfc-left\" id=\"bfc-feed-select\" onchange=\"bfcRenderBatch()\">\n                    <option value=\"0\">১. কাল্ফ স্টার্টার (২০–৯০ দিন পর্যন্ত)</option>\n                    <option value=\"1\">২. হিফার ফীড (৯০ দিন– বাচ্চা দেওয়ার ১ মাস আগে পর্যন্ত)</option>\n                    <option value=\"2\">৩. ট্রানজিশন ফীড বাচ্চা দেওয়ার (২০–২৫ দিন আগে থেকে)</option>\n                    <option value=\"3\" selected>৪. দুধেল গরুর ফীড (২৫+ কেজি দুধ দেয় যে গরু)</option>\n                    <option value=\"4\">৫. কমন ফীড (সবার জন্য)</option>\n                  </select>\n                </div>\n              </div>\n              <div style=\"display:flex; gap:6px; flex-wrap:wrap;\">\n                <button type=\"button\" class=\"action-btn\" style=\"background:#1d6f42; color:white; padding:6px 10px; border-radius:6px;\" onclick=\"bfcExportBatch('csv')\">📥 Excel (CSV)</button>\n                <button type=\"button\" class=\"action-btn\" style=\"background:#2b579a; color:white; padding:6px 10px; border-radius:6px;\" onclick=\"bfcExportBatch('doc')\">📥 Word</button>\n                <button type=\"button\" class=\"action-btn\" style=\"background:#424242; color:white; padding:6px 10px; border-radius:6px;\" onclick=\"bfcExportBatch('txt')\">📥 Text</button>\n              </div>\n            </div>\n\n            <div class=\"bfc-kpi-grid\" id=\"bfc-batch-kpis\"></div>\n\n            <div class=\"bfc-table-wrap\">\n              <table class=\"bfc-table\">\n                <thead>\n                  <tr>\n                    <th class=\"bfc-left\">উপাদানের নাম</th>\n                    <th class=\"bfc-center\">গ্রুপ</th>\n                    <th>দর (টাকা)</th>\n                    <th>মূল (%)</th>\n                    <th>অটো (%)</th>\n                    <th>ব্যাচ ওজন (কেজি)</th>\n                    <th>ব্যাচ খরচ (টাকা)</th>\n                  </tr>\n                </thead>\n                <tbody id=\"bfc-batch-body\"></tbody>\n              </table>\n            </div>\n          </div>\n\n          <!-- BFC TAB 3: INDIVIDUAL COW & MILK RECORD -->\n          <div id=\"bfc-panel-cows\" class=\"bfc-panel bfc-hidden\">\n            <div class=\"bfc-controls\" style=\"justify-content:space-between;\">\n              <div style=\"display:flex; flex-wrap:wrap; gap:10px; align-items:flex-end;\">\n                <div class=\"bfc-field\" style=\"max-width:190px;\">\n                  <label>দুধের বিক্রয়মূল্য (টাকা/কেজি)</label>\n                  <input class=\"bfc-inp\" type=\"number\" step=\"0.5\" id=\"bfc-milk-price\" oninput=\"bfcSaveFromInputs()\" />\n                </div>\n                <button type=\"button\" class=\"btn\" style=\"padding:7px 12px; font-size:12.5px;\" onclick=\"bfcAddCow()\">+ নতুন গরু যোগ করুন</button>\n                <button type=\"button\" class=\"btn btn-info\" style=\"padding:7px 12px; font-size:12.5px;\" onclick=\"bfcImportFarmCows()\">🐄 ফার্মের গরু লোড করুন</button>\n              </div>\n              <div style=\"display:flex; gap:6px; flex-wrap:wrap;\">\n                <button type=\"button\" class=\"action-btn\" style=\"background:#1d6f42; color:white; padding:6px 10px; border-radius:6px;\" onclick=\"bfcExportCows('csv')\">📥 Excel (CSV)</button>\n                <button type=\"button\" class=\"action-btn\" style=\"background:#2b579a; color:white; padding:6px 10px; border-radius:6px;\" onclick=\"bfcExportCows('doc')\">📥 Word</button>\n                <button type=\"button\" class=\"action-btn\" style=\"background:#424242; color:white; padding:6px 10px; border-radius:6px;\" onclick=\"bfcExportCows('txt')\">📥 Text</button>\n              </div>\n            </div>\n\n            <div class=\"bfc-kpi-grid\" id=\"bfc-cow-kpis\"></div>\n\n            <div class=\"bfc-table-wrap\">\n              <table class=\"bfc-table\">\n                <thead>\n                  <tr>\n                    <th class=\"bfc-left\">গরুর নাম / ট্যাগ</th>\n                    <th class=\"bfc-center\">ধরন</th>\n                    <th>দুধ (কেজি)</th>\n                    <th>দানা (কেজি)</th>\n                    <th>ঘাস (কেজি)</th>\n                    <th>খড় (কেজি)</th>\n                    <th>মিনারেল+লবণ (গ্রা.)</th>\n                    <th>দৈনিক খরচ (টাকা)</th>\n                    <th>আয় (টাকা)</th>\n                    <th>লাভ/ক্ষতি (টাকা)</th>\n                    <th class=\"bfc-center\">মুছুন</th>\n                  </tr>\n                </thead>\n                <tbody id=\"bfc-cow-body\"></tbody>\n              </table>\n            </div>\n          </div>\n        </div>\n";
      while (wrap.firstChild) tabFeed.appendChild(wrap.firstChild);
    }
    bfcRenderAll(true);
    bfcBindFirebase();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initBalancedFeedCalc);
  } else {
    setTimeout(window.initBalancedFeedCalc, 80);
  }
})();
