// ============================================================
// edit-form.js - جديد - سطر واحد لكل حركة
// كل حركة = سطر واحد - رقم حركة واحد - بلا زوج
// التصريف: currency+amount = بعنا - currency2+amount2 = اشترينا
// الحوالة: client_id = مرسل - client_id2 = مستقبل - currency2+amount2 = مستقبل
// ============================================================
(function () {
  if (window.__editFormLoaded) return;
  window.__editFormLoaded = true;

  function _getAll() {
    if (typeof window.getAllLocalTransactions === 'function') return window.getAllLocalTransactions();
    try { return JSON.parse(localStorage.getItem('local_transactions') || '[]'); } catch (e) { return []; }
  }
  function _saveAll(a) {
    if (typeof window.saveAllLocalTransactions === 'function') return window.saveAllLocalTransactions(a);
    try { localStorage.setItem('local_transactions', JSON.stringify(a)); } catch (e) {}
  }
  function _parse(v) {
    if (typeof window.parseAmount === 'function') return window.parseAmount(v);
    var n = parseFloat(String(v || '').replace(/,/g, ''));
    return isNaN(n) ? 0 : n;
  }
  function _amt(t) {
    if (typeof window.getAmount === 'function') return window.getAmount(t);
    return _parse(t.amount || t.wared || t.sader || 0);
  }
  function _isIn(t) {
    if (typeof window.isInType === 'function') return window.isInType(t);
    return Number(t.wared || t.incoming || 0) > 0;
  }
  function _isCanc(t) {
    if (typeof window.isCancelled === 'function') return window.isCancelled(t);
    return !!(t && (t.cancelled || t.status === 'cancelled'));
  }
  function _moveNo(t) {
    if (typeof window.getMoveNo === 'function') return window.getMoveNo(t);
    return t.moveNo || t.move_no || '-';
  }
  function _fees(t) { return _parse(t.fees != null ? t.fees : (t.fee || 0)); }
  function _alert(m) {
    if (typeof window.showAlertMsg === 'function') return window.showAlertMsg(m);
    alert(m); return Promise.resolve();
  }
  function _check() { if (typeof window.showCheck === 'function') return window.showCheck(); }
  function _reload() {
    window.datesInit = false;
    if (typeof window.loadTransactions === 'function') return window.loadTransactions();
    location.reload();
  }
  function _clients() {
    try { var l = JSON.parse(localStorage.getItem('local_clients') || '[]'); if (Array.isArray(l) && l.length) return l; } catch (e) {}
    try { return JSON.parse(localStorage.getItem('clients') || '[]'); } catch (e) { return []; }
  }
  function _currs() {
    if (typeof window.getMyCurrencies === 'function') return window.getMyCurrencies();
    try { var m = JSON.parse(localStorage.getItem('my_currencies') || '[]'); if (m.length) return m; } catch (e) {}
    return [{ name: 'دولار أمريكي', code: 'USD' },{ name: 'ليرة سورية', code: 'SYP' },{ name: 'ليرة تركية', code: 'TRY' }];
  }
  function _normCurr(c){
    var s = String(c || '').trim();
    if(!s) return '';
    if(s === '$') return 'USD';
    if(s === 'TRY' || s.indexOf('تركي') !== -1 || s.indexOf('TRY') !== -1) return 'TRY';
    if(s === 'SYP' || s.indexOf('سوري') !== -1 || s.indexOf('SYP') !== -1) return 'SYP';
    if(s === 'USD' || s.indexOf('دولار') !== -1 || s.indexOf('USD') !== -1) return 'USD';
    if(s === 'EUR' || s.indexOf('يورو') !== -1 || s.indexOf('EUR') !== -1 || s.indexOf('€') !== -1) return 'EUR';
    if(s === 'JOD' || s.indexOf('أردني') !== -1 || s.indexOf('JOD') !== -1) return 'JOD';
    return s.toUpperCase();
  }
  function _currName(code){
    var list = _currs();
    for(var i=0;i<list.length;i++){ if(_normCurr(list[i].code||list[i].v||list[i].name)===code) return list[i].name||list[i].t||code; }
    if(code==='EUR') return 'يورو';
    if(code==='JOD') return 'دينار أردني';
    if(code==='USD') return 'دولار أمريكي';
    if(code==='SYP') return 'ليرة سورية';
    if(code==='TRY') return 'ليرة تركية';
    return code;
  }
  function _currOpts(sel, extraCodes) {
    var seen = {}; var html = '';
    _currs().forEach(function (c) {
      var raw = (typeof c === 'string') ? c : (c.code || c.v || c.name || c.t || '');
      var code = _normCurr(raw);
      if(!code || seen[code]) return;
      seen[code] = 1;
      var name = (typeof c === 'string') ? code : (c.name || c.t || code);
      html += '<option value="' + code + '">' + name + ' - ' + code + '</option>';
    });
    (extraCodes || []).forEach(function(code){
      code = _normCurr(code);
      if(code && !seen[code]){ seen[code] = 1; html += '<option value="' + code + '">' + _currName(code) + ' - ' + code + '</option>'; }
    });
    sel.innerHTML = html;
  }
  function _clientOpts(sel, selected) {
    sel.innerHTML = _clients().map(function (c) { return '<option value="' + c.id + '">' + (c.name || c.fullName || 'بدون اسم') + '</option>'; }).join('');
    if (selected != null && selected !== '') sel.value = String(selected);
  }
  // ===== رقم حركة واحد - ما بيتكرر =====
  function _nextMoveNo(){
    var all = _getAll(); var mx = 10000;
    all.forEach(function(t){ var n = parseInt(String(_moveNo(t)||'').replace(/\D/g,''),10); if(n>mx) mx=n; });
    return String(mx+1);
  }
  window.nextMoveNo = _nextMoveNo;

  // ===== تحويل القديم - سطرين بنفس الرقم - لسطر واحد - مرة وحدة =====
  // بيتشغل لحالو أول ما يفتح الملف - مشان ما يضيع شي قديم
  function _migratePairs(){
    try{
      if(localStorage.getItem('migrated_to_single_line_v1')==='1') return;
      var all = _getAll(); if(!all.length) { localStorage.setItem('migrated_to_single_line_v1','1'); return; }
      var byNo = {}; var out = []; var changed = false;
      all.forEach(function(t){
        var mn = String(_moveNo(t)||'');
        // بس السطور اللي الها زوج بنفس الرقم - تصريف / حوالة قديمة
        if(mn && mn!=='-' && (t.exchangeId||t.exGroup||t.hawalaId||t.hawalaGroup||t.hawGroup||t.pairId||t.groupId||t.linkId)){
          if(!byNo[mn]) byNo[mn]=[];
          byNo[mn].push(t);
        } else out.push(t);
      });
      Object.keys(byNo).forEach(function(mn){
        var g = byNo[mn];
        if(g.length<2){ out.push(g[0]); return; }
        changed = true;
        var outT = null, inT = null;
        g.forEach(function(t){ if(_isIn(t)) inT=t; else outT=t; });
        if(!outT) outT=g[0]; if(!inT) inT=g[1];
        var merged = Object.assign({}, outT);
        merged.moveNo = mn; merged.move_no = mn;
        merged.currency = _normCurr(outT.currency||'USD'); merged.amount = _amt(outT);
        merged.currency2 = _normCurr(inT.currency||'SYP'); merged.amount2 = _amt(inT);
        merged.curr2 = merged.currency2; merged.toCurrency = merged.currency2;
        merged.rate = merged.amount ? (merged.amount2/merged.amount) : (outT.rate||inT.rate||0);
        merged.fees = _fees(outT); merged.fees2 = _fees(inT);
        merged.client_id = outT.client_id!=null?outT.client_id:outT.clientId;
        merged.clientId = merged.client_id;
        merged.client_id2 = inT.client_id!=null?inT.client_id:inT.clientId;
        merged.clientId2 = merged.client_id2;
        // نوع الحركة من البيان
        var bay = String(outT.bayan||inT.bayan||'');
        if(bay.indexOf('تصريف')!==-1){ merged.formType='tasrif'; merged.moveType='tasrif'; merged.type='tasrif'; }
        else if(bay.indexOf('حوالة')!==-1){ merged.formType='hawala'; merged.moveType='hawala'; merged.type='hawala'; }
        // زبون = 0
        if(String(merged.client_id)==='0'||outT.source==='zaboun'||outT.isZaboun){ merged.source='zaboun'; merged.isZaboun=true; }
        merged.wared = 0; merged.sader = 0; merged.incoming = 0; merged.outgoing = 0;
        delete merged.exchangeId; delete merged.exGroup; delete merged.pairId; delete merged.groupId; delete merged.linkId; delete merged.hawalaId; delete merged.hawalaGroup; delete merged.hawGroup;
        out.push(merged);
      });
      if(changed){ _saveAll(out); }
      localStorage.setItem('migrated_to_single_line_v1','1');
    }catch(e){}
  }
  _migratePairs();

  function _isTaslim(t) {
    if (!t) return false;
    if (typeof window.isTaslimTx === 'function') return window.isTaslimTx(t);
    return t.fromTaslim === true || t.isTaslim === true || t.source === 'taslim' || t.formType === 'taslim' || t.moveType === 'taslim' || t.type === 'taslim';
  }
  function _isLocked(t) {
    if (typeof window.isLockedTx === 'function') return window.isLockedTx(t);
    return _isTaslim(t) && !!(t.feesWithdrawn || t.feesPaid || t.feesSettled);
  }
  function _isHawala(t) {
    if (!t) return false;
    if (typeof window.isHawalaTx === 'function') return window.isHawalaTx(t);
    if (t.formType==='hawala'||t.moveType==='hawala'||t.type==='hawala') return true;
    var txt = String(t.bayan || '') + '|' + String(t.description || '');
    if (txt.indexOf('حوالة') !== -1) return true;
    return !!(t.hawalaId || t.hawalaGroup || t.hawGroup || t.hawala);
  }
  function _isZabounHawala(t) {
    if (!_isHawala(t)) return false;
    if (t.fromZaboun || t.isFromZaboun || t.zabounHawala) return true;
    return String(t.client_id || t.clientId) === '0';
  }
  // ===== تصريف = سطر واحد فيه currency2 - بلا زوج =====
  function _isTasrif(t) {
    if (!t) return false;
    if (t.formType==='tasrif'||t.moveType==='tasrif'||t.type==='tasrif') return true;
    if (t.is_tasrif || t.isTasrif || t.tasrif) return true;
    if (typeof window.getFormType === 'function' && window.getFormType(t) === 'exchange') return true;
    if (_isHawala(t)) return false;
    if (t.currency2||t.curr2||t.toCurrency) return true;
    return false;
  }
  function _find(id) {
    var a = _getAll();
    for (var i = 0; i < a.length; i++) if (String(a[i].id) === String(id)) return a[i];
    var f = window.allTransFull || [];
    for (var j = 0; j < f.length; j++) if (String(f[j].id) === String(id)) return f[j];
    return null;
  }
  // بلا زوج - كل سطر لحالو
  function _pair(t){ return null; }

  ['editModalGen','tasrifModal','hawalaModal','hawalaZabounModal','taslimModal'].forEach(function(id){ var old = document.getElementById(id); if(old) old.remove(); });
  document.body.insertAdjacentHTML('beforeend', `
    <div id="editModalGen" class="modal" onclick="if(event.target==this) closeEditModal()">
      <div class="modalBox"><h3>تعديل الحركة</h3>
        <div class="typeToggle"><button type="button" id="btnIn" onclick="setEditType('in')">وارد</button><button type="button" id="btnOut" onclick="setEditType('out')">صادر</button></div>
        <label>اسم العميل</label><select id="editClient"></select>
        <label>التاريخ</label><input type="date" id="editDate">
        <label>البيان</label><input id="editDesc">
        <label>العملة</label><select id="editCurrency"></select>
        <label>المبلغ</label><input type="text" inputmode="decimal" id="editAmount">
        <label>ملاحظات</label><input id="editNotes">
        <div class="modalBtns"><button onclick="saveEdit()">حفظ التعديل</button><button class="cancel" onclick="closeEditModal()">إلغاء</button></div>
      </div>
    </div>
    <div id="tasrifModal" class="modal" onclick="if(event.target==this) closeTasrifModal()">
      <div class="modalBox"><h3>تعديل تصريف</h3>
        <label>اسم العميل</label><select id="tasClient"></select>
        <div id="tasZabounNote">زبون كاش - بدون اسم عميل - بيأثر على الصناديق</div>
        <label>التاريخ</label><input type="date" id="tasDate">
        <label>من - العملة المصروفة</label><select id="tasCurr1" onchange="onTasCurrChange()"></select>
        <label>من - المبلغ</label><input type="text" inputmode="decimal" id="tasAmt1" oninput="onTasAmt1()">
        <label>الى - العملة</label><select id="tasCurr2" onchange="onTasCurrChange()"></select>
        <label>الى - المبلغ</label><input type="text" inputmode="decimal" id="tasAmt2" oninput="onTasAmt2()">
        <label>سعر التصريف</label><input type="text" inputmode="decimal" id="tasRate" oninput="onTasRate()">
        <label>ملاحظات</label><input id="tasNotes">
        <div class="modalBtns"><button onclick="saveTasrif()">حفظ التصريف</button><button class="cancel" onclick="closeTasrifModal()">إلغاء</button></div>
      </div>
    </div>
    <div id="hawalaModal" class="modal" onclick="if(event.target==this) closeHawalaModal()">
      <div class="modalBox"><h3>تعديل حوالة</h3>
        <label>التاريخ</label><input type="date" id="hawDate">
        <div class="hawSec"><h4>📤 المرسل</h4><label>اسم العميل المرسل</label><select id="hawClient1"></select><label>العملة - المرسل</label><select id="hawCurr1"></select><label>المبلغ - المرسل</label><input type="text" inputmode="decimal" id="hawAmt1"><label>الأجور - المرسل</label><input type="text" inputmode="decimal" id="hawFees1" value="0"></div>
        <div class="hawSec recv"><h4>📥 المستقبل</h4><label>اسم العميل المستقبل</label><select id="hawClient2"></select><label>العملة - المستقبل</label><select id="hawCurr2"></select><label>المبلغ - المستقبل</label><input type="text" inputmode="decimal" id="hawAmt2"><label>الأجور - المستقبل</label><input type="text" inputmode="decimal" id="hawFees2" value="0"></div>
        <label>المستلم - الاسم اذا غير العميل</label><input id="hawRecipient" placeholder="اسم المستلم">
        <label>هاتف المستلم</label><input id="hawPhone" placeholder="هاتف المستلم">
        <label>ملاحظات</label><input id="hawNotes">
        <div class="modalBtns"><button onclick="saveHawala()">حفظ الحوالة</button><button class="cancel" onclick="closeHawalaModal()">إلغاء</button></div>
      </div>
    </div>
    <div id="hawalaZabounModal" class="modal" onclick="if(event.target==this) closeHawalaZabounModal()">
      <div class="modalBox"><h3>تعديل حوالة من زبون</h3>
        <label>التاريخ</label><input type="date" id="hawZDate">
        <div class="hawSec"><h4>📤 الزبون المرسل</h4><div class="zabounLabelEdit">الزبون المرسل</div><label>العملة - المرسل</label><select id="hawZCurr1"></select><label>المبلغ - المرسل</label><input type="text" inputmode="decimal" id="hawZAmt1"><label>الأجور - المرسل</label><input type="text" inputmode="decimal" id="hawZFees1" value="0"></div>
        <div class="hawSec recv"><h4>📥 المستقبل</h4><label>اسم العميل المستقبل</label><select id="hawZClient2"></select><label>العملة - المستقبل</label><select id="hawZCurr2"></select><label>المبلغ - المستقبل</label><input type="text" inputmode="decimal" id="hawZAmt2"><label>الأجور - المستقبل</label><input type="text" inputmode="decimal" id="hawZFees2" value="0"></div>
        <label>المستلم - الاسم اذا غير العميل</label><input id="hawZRecipient" placeholder="اسم المستلم">
        <label>هاتف المستلم</label><input id="hawZPhone" placeholder="هاتف المستلم">
        <label>ملاحظات</label><input id="hawZNotes">
        <div class="modalBtns"><button onclick="saveHawalaZaboun()">حفظ الحوالة</button><button class="cancel" onclick="closeHawalaZabounModal()">إلغاء</button></div>
      </div>
    </div>
    <div id="taslimModal" class="modal" onclick="if(event.target==this) closeTaslimEdit()">
      <div class="modalBox"><h3>تعديل تسليم حوالة</h3>
        <label>اسم العميل</label><select id="eClient"></select>
        <label>نوع العملة</label><select id="eCurrency"></select>
        <label>المبلغ</label><input id="eAmount" inputmode="decimal">
        <label>الأجور</label><input id="eFees" inputmode="decimal">
        <label>المستلم</label><input id="eRecipient">
        <label>رقم الإشعار</label><input id="eEshar">
        <label>التاريخ</label><input type="date" id="eDate">
        <label>ملاحظات</label><input id="eNotes">
        <div class="modalBtns"><button onclick="saveTaslimEdit()">حفظ</button><button class="cancel" onclick="closeTaslimEdit()">إلغاء</button></div>
      </div>
    </div>
  `);
  window.editTypeVal = 'in'; window.editOrigStatus = 'active';
  window.setEditType = function (v) {
    window.editTypeVal = v;
    var bi = document.getElementById('btnIn'); var bo = document.getElementById('btnOut');
    if (bi) bi.className = v === 'in' ? 'activeIn' : '';
    if (bo) bo.className = v === 'out' ? 'activeOut' : '';
    var d = document.getElementById('editDesc');
    if (d) { var b = d.value.trim(); if (v === 'in' && b === 'صادر') d.value = 'وارد'; if (v === 'out' && b === 'وارد') d.value = 'صادر'; }
  };
  window.closeEditModal = function () { document.getElementById('editModalGen').classList.remove('show'); window.currentEditId = null; };
  window.openGenModalById = function (id) {
    var t = _find(id); if (!t) return; if (_isLocked(t)) return;
    window.currentEditId = t.id; window.editOrigStatus = _isCanc(t) ? 'cancelled' : 'active';
    if (typeof window.buildCurrMenu === 'function') window.buildCurrMenu();
    _clientOpts(document.getElementById('editClient'), t.client_id || t.clientId);
    document.getElementById('editModalGen').classList.add('show');
    document.getElementById('editDate').value = String(t.date || '').substring(0, 10);
    document.getElementById('editDesc').value = (typeof window.getUserBayan === 'function' ? window.getUserBayan(t) : (t.bayan || ''));
    var cur = _normCurr(t.currency || 'USD'); _currOpts(document.getElementById('editCurrency'), [cur]); document.getElementById('editCurrency').value = cur;
    window.editTypeVal = _isIn(t) ? 'in' : 'out';
    document.getElementById('btnIn').className = window.editTypeVal === 'in' ? 'activeIn' : '';
    document.getElementById('btnOut').className = window.editTypeVal === 'out' ? 'activeOut' : '';
    document.getElementById('editAmount').value = _amt(t) || '';
    document.getElementById('editNotes').value = (typeof window.getNotes === 'function' ? window.getNotes(t) : (t.notes || t.note || ''));
  };
  window.saveEdit = async function () {
    if (!window.currentEditId) return;
    var amt = _parse(document.getElementById('editAmount').value);
    if (!amt) { await _alert('اكتب المبلغ'); return; }
    var isIn = window.editTypeVal === 'in'; var st = window.editOrigStatus || 'active'; var newClient = document.getElementById('editClient').value;
    var p = { date: document.getElementById('editDate').value, bayan: document.getElementById('editDesc').value, description: document.getElementById('editDesc').value, currency: document.getElementById('editCurrency').value, type: isIn ? 'in' : 'out', formType: isIn ? 'in' : 'out', moveType: isIn ? 'in' : 'out', amount: amt, notes: document.getElementById('editNotes').value, note: document.getElementById('editNotes').value, wared: isIn ? amt : 0, sader: isIn ? 0 : amt, incoming: isIn ? amt : 0, outgoing: isIn ? 0 : amt, status: st, cancelled: st === 'cancelled' };
    if (newClient) { p.client_id = newClient; p.clientId = newClient; }
    var all = _getAll();
    for (var j = 0; j < all.length; j++) {
      if (String(all[j].id) === String(window.currentEditId)) { for (var k in p) all[j][k] = p[k]; }
    }
    _saveAll(all); window.closeEditModal(); await _reload(); _check();
  };

  // ===== تصريف - سطر واحد =====
  window.tasId = null; window.tasOrigStatus = 'active'; window.tasOrigClientId = null; window.tasOrigIsZaboun = false;
  window.tasId1 = null; window.tasId2 = null; // توافق قديم - ما عاد نستعملهن
  window.closeTasrifModal = function () { document.getElementById('tasrifModal').classList.remove('show'); window.tasId = null; window.tasId1 = null; window.tasId2 = null; };
  window.onTasCurrChange = function () {
    var a1 = _parse(document.getElementById('tasAmt1').value); var a2 = _parse(document.getElementById('tasAmt2').value);
    if (a1 && a2) { document.getElementById('tasRate').value = (a2 / a1).toFixed(4).replace(/0+$/, '').replace(/\.$/, ''); }
  };
  window.onTasAmt1 = function () {
    var a1 = _parse(document.getElementById('tasAmt1').value); var r = _parse(document.getElementById('tasRate').value);
    if (a1 && r) document.getElementById('tasAmt2').value = (a1 * r).toLocaleString('en-US');
  };
  window.onTasRate = function () {
    var a1 = _parse(document.getElementById('tasAmt1').value); var r = _parse(document.getElementById('tasRate').value);
    if (a1 && r) document.getElementById('tasAmt2').value = (a1 * r).toLocaleString('en-US');
  };
  window.onTasAmt2 = function () {
    var a1 = _parse(document.getElementById('tasAmt1').value); var a2 = _parse(document.getElementById('tasAmt2').value);
    if (a1 && a2) { document.getElementById('tasRate').value = (a2 / a1).toFixed(4).replace(/0+$/, '').replace(/\.$/, ''); }
  };
  window.openTasrifModalById = function (id) {
    var t = _find(id); if (!t) return;
    window.tasId = t.id; window.tasOrigStatus = _isCanc(t) ? 'cancelled' : 'active';
    var zab = (String(t.client_id || t.clientId) === '0' || t.source === 'zaboun' || t.isZaboun);
    window.tasOrigIsZaboun = zab; window.tasOrigClientId = zab ? 0 : (t.client_id || t.clientId || (window.currentClient && window.currentClient.id));
    document.getElementById('tasrifModal').classList.add('show');
    var sel = document.getElementById('tasClient');
    sel.innerHTML = '<option value="0">زبون - كاش</option>' + _clients().map(function (c) { return '<option value="' + c.id + '">' + (c.name || 'بدون اسم') + '</option>'; }).join('');
    sel.value = String(zab ? '0' : window.tasOrigClientId);
    var note = document.getElementById('tasZabounNote'); if (note) note.style.display = (String(sel.value) === '0') ? 'block' : 'none';
    sel.onchange = function () { if (note) note.style.display = (String(sel.value) === '0') ? 'block' : 'none'; };
    document.getElementById('tasDate').value = String(t.date || '').substring(0, 10);
    // سطر واحد: currency = بعنا - currency2 = اشترينا
    var c1 = _normCurr(t.currency || 'USD'); var c2 = _normCurr(t.currency2 || t.curr2 || t.toCurrency || 'SYP');
    _currOpts(document.getElementById('tasCurr1'), [c1, c2]); _currOpts(document.getElementById('tasCurr2'), [c1, c2]);
    document.getElementById('tasCurr1').value = c1; document.getElementById('tasCurr2').value = c2;
    var a1 = _amt(t); var a2 = _parse(t.amount2 || t.amt2 || t.toAmount || 0);
    document.getElementById('tasAmt1').value = a1 ? Number(a1).toLocaleString('en-US') : '';
    document.getElementById('tasAmt2').value = a2 ? Number(a2).toLocaleString('en-US') : '';
    var rate = _parse(t.rate || (a1 && a2 ? a2/a1 : 0));
    document.getElementById('tasRate').value = rate ? String(rate) : (a1 && a2 ? (a2 / a1).toFixed(4).replace(/0+$/, '').replace(/\.$/, '') : '');
    document.getElementById('tasNotes').value = t.notes || t.note || '';
  };
  window.saveTasrif = async function () {
    if (!window.tasId) return;
    var c1 = _normCurr(document.getElementById('tasCurr1').value); var c2 = _normCurr(document.getElementById('tasCurr2').value);
    if (c1 === c2) { await _alert('العملتين نفس بعض - مو تصريف'); return; }
    var amt1 = _parse(document.getElementById('tasAmt1').value); var amt2 = _parse(document.getElementById('tasAmt2').value);
    if (!amt1 || !amt2) { await _alert('اكتب المبلغين'); return; }
    var raw = document.getElementById('tasClient').value; if (raw == null || raw === '') { await _alert('اختار اسم العميل'); return; }
    var isZab = String(raw) === '0'; var st = window.tasOrigStatus || 'active'; var date = document.getElementById('tasDate').value; var notes = document.getElementById('tasNotes').value; var rate = _parse(document.getElementById('tasRate').value) || (amt2/amt1);
    var all = _getAll();
    for (var j = 0; j < all.length; j++) {
      if (String(all[j].id) === String(window.tasId)) {
        all[j].date = date;
        all[j].bayan = isZab ? 'تصريف من زبون' : 'تصريف من عميل';
        all[j].description = all[j].bayan;
        all[j].formType = 'tasrif'; all[j].moveType = 'tasrif'; all[j].type = 'tasrif';
        all[j].currency = c1; all[j].amount = amt1;
        all[j].currency2 = c2; all[j].curr2 = c2; all[j].toCurrency = c2; all[j].amount2 = amt2; all[j].amt2 = amt2; all[j].toAmount = amt2;
        all[j].rate = rate;
        all[j].notes = notes; all[j].note = notes;
        all[j].wared = 0; all[j].sader = 0; all[j].incoming = 0; all[j].outgoing = 0;
        all[j].status = st; all[j].cancelled = st === 'cancelled';
        if (isZab) { all[j].client_id = 0; all[j].clientId = 0; all[j].client_name = 'زبون'; all[j].source = 'zaboun'; all[j].isZaboun = true; }
        else { all[j].client_id = raw; all[j].clientId = raw; delete all[j].client_name; all[j].source = 'client'; all[j].isZaboun = false; }
      }
    }
    _saveAll(all); window.closeTasrifModal(); await _reload(); _check();
  };

  // ===== حوالة - سطر واحد =====
  function _hawFill(prefix, t) {
    document.getElementById(prefix + 'Date').value = String(t.date || '').substring(0, 10);
    var c1 = _normCurr(t.currency || 'USD'); var c2 = _normCurr(t.currency2 || t.curr2 || t.toCurrency || t.currency || 'SYP');
    _currOpts(document.getElementById(prefix + 'Curr1'), [c1, c2]); _currOpts(document.getElementById(prefix + 'Curr2'), [c1, c2]);
    document.getElementById(prefix + 'Curr1').value = c1; document.getElementById(prefix + 'Curr2').value = c2;
    document.getElementById(prefix + 'Amt1').value = _amt(t) || ''; document.getElementById(prefix + 'Amt2').value = _parse(t.amount2 || 0) || '';
    document.getElementById(prefix + 'Fees1').value = _fees(t) || 0; document.getElementById(prefix + 'Fees2').value = _parse(t.fees2 || t.fee2 || 0) || 0;
    var rec = t.recipient || t.recipientName || t.receiverName || ''; var ph = t.recipientPhone || t.phone || t.receiverPhone || ''; var nt = String(t.notes || t.note || '');
    if (!rec) { var m = nt.match(/المستلم\s*:\s*([^-\n]+)/); if (m) rec = m[1].trim(); }
    if (!ph) { var m2 = nt.match(/هاتف\s*:\s*([0-9+\s]+)/); if (m2) ph = m2[1].trim(); }
    document.getElementById(prefix + 'Recipient').value = rec || ''; document.getElementById(prefix + 'Phone').value = ph || ''; document.getElementById(prefix + 'Notes').value = t.notes || t.note || '';
    return t;
  }
  window.hawId = null; window.hawId1 = null; window.hawId2 = null; window.hawOrigStatus = 'active';
  window.closeHawalaModal = function () { document.getElementById('hawalaModal').classList.remove('show'); window.hawId = null; window.hawId1 = null; window.hawId2 = null; };
  window.openHawalaModalById = function (id) {
    var t = _find(id); if (!t) return; if (_isLocked(t)) return; _hawFill('haw', t);
    window.hawId = t.id; window.hawOrigStatus = _isCanc(t) ? 'cancelled' : 'active';
    _clientOpts(document.getElementById('hawClient1'), t.client_id || t.clientId);
    _clientOpts(document.getElementById('hawClient2'), t.client_id2 || t.clientId2 || t.client_id || t.clientId);
    document.getElementById('hawalaModal').classList.add('show');
  };
  window.saveHawala = async function () {
    if (!window.hawId) return;
    var amt1 = _parse(document.getElementById('hawAmt1').value); var amt2 = _parse(document.getElementById('hawAmt2').value);
    if (!amt1) { await _alert('اكتب مبلغ المرسل'); return; }
    var c1 = document.getElementById('hawClient1').value; var c2 = document.getElementById('hawClient2').value;
    if (!c1 || !c2) { await _alert('اختار المرسل والمستقبل'); return; }
    var cur1 = _normCurr(document.getElementById('hawCurr1').value); var cur2 = _normCurr(document.getElementById('hawCurr2').value);
    var f1 = _parse(document.getElementById('hawFees1').value); var f2 = _parse(document.getElementById('hawFees2').value);
    var st = window.hawOrigStatus || 'active'; var date = document.getElementById('hawDate').value; var notes = document.getElementById('hawNotes').value; var rec = document.getElementById('hawRecipient').value; var ph = document.getElementById('hawPhone').value; var bayan = rec ? 'حوالة - ' + rec : 'حوالة'; var all = _getAll();
    for (var j = 0; j < all.length; j++) {
      if (String(all[j].id) === String(window.hawId)) {
        all[j].client_id = c1; all[j].clientId = c1; all[j].client_id2 = c2; all[j].clientId2 = c2;
        all[j].date = date; all[j].bayan = bayan; all[j].description = bayan;
        all[j].formType='hawala'; all[j].moveType='hawala'; all[j].type='hawala';
        all[j].currency = cur1; all[j].amount = amt1; all[j].currency2 = cur2; all[j].curr2 = cur2; all[j].toCurrency = cur2; all[j].amount2 = amt2 || amt1; all[j].amt2 = amt2 || amt1;
        all[j].fees = f1; all[j].fee = f1; all[j].fees2 = f2; all[j].fee2 = f2;
        all[j].notes = notes; all[j].note = notes; all[j].recipient = rec; all[j].recipientName = rec; all[j].recipientPhone = ph; all[j].phone = ph;
        all[j].wared = 0; all[j].sader = 0; all[j].incoming = 0; all[j].outgoing = 0; all[j].status = st; all[j].cancelled = st === 'cancelled';
      }
    }
    _saveAll(all); window.closeHawalaModal(); await _reload(); _check();
  };

  // ===== حوالة من زبون - سطر واحد =====
  window.hawZId = null; window.hawZId1 = null; window.hawZId2 = null; window.hawZOrigStatus = 'active';
  window.closeHawalaZabounModal = function () { document.getElementById('hawalaZabounModal').classList.remove('show'); window.hawZId = null; window.hawZId1 = null; window.hawZId2 = null; };
  window.openHawalaZabounModalById = function (id) {
    var t = _find(id); if (!t) return; if (_isLocked(t)) return; _hawFill('hawZ', t);
    window.hawZId = t.id; window.hawZOrigStatus = _isCanc(t) ? 'cancelled' : 'active';
    _clientOpts(document.getElementById('hawZClient2'), t.client_id2 || t.clientId2 || '');
    document.getElementById('hawalaZabounModal').classList.add('show');
  };
  window.saveHawalaZaboun = async function () {
    if (!window.hawZId) return;
    var amt1 = _parse(document.getElementById('hawZAmt1').value); var amt2 = _parse(document.getElementById('hawZAmt2').value);
    if (!amt1) { await _alert('اكتب مبلغ المرسل'); return; }
    var c2 = document.getElementById('hawZClient2').value; if (!c2) { await _alert('اختار المستقبل'); return; }
    var cur1 = _normCurr(document.getElementById('hawZCurr1').value); var cur2 = _normCurr(document.getElementById('hawZCurr2').value);
    var f1 = _parse(document.getElementById('hawZFees1').value); var f2 = _parse(document.getElementById('hawZFees2').value);
    var st = window.hawZOrigStatus || 'active'; var date = document.getElementById('hawZDate').value; var notes = document.getElementById('hawZNotes').value; var rec = document.getElementById('hawZRecipient').value; var ph = document.getElementById('hawZPhone').value; var bayan = rec ? 'حوالة - ' + rec : 'حوالة من زبون'; var all = _getAll();
    for (var j = 0; j < all.length; j++) {
      if (String(all[j].id) === String(window.hawZId)) {
        all[j].client_id = 0; all[j].clientId = 0; all[j].clientName = 'زبون';
        all[j].client_id2 = Number(c2); all[j].clientId2 = Number(c2);
        all[j].date = date; all[j].bayan = 'حوالة من زبون'; all[j].description = 'حوالة من زبون';
        all[j].formType='hawala'; all[j].moveType='hawala'; all[j].type='hawala';
        all[j].currency = cur1; all[j].amount = amt1; all[j].currency2 = cur2; all[j].curr2 = cur2; all[j].toCurrency = cur2; all[j].amount2 = amt2 || amt1; all[j].amt2 = amt2 || amt1;
        all[j].fees = f1; all[j].fee = f1; all[j].fees2 = f2; all[j].fee2 = f2;
        all[j].notes = notes; all[j].note = notes; all[j].recipient = rec; all[j].recipientName = rec; all[j].recipientPhone = ph; all[j].phone = ph;
        all[j].wared = 0; all[j].sader = 0; all[j].incoming = 0; all[j].outgoing = 0; all[j].status = st; all[j].cancelled = st === 'cancelled'; all[j].isZaboun = true; all[j].fromZaboun = true; all[j].zabounHawala = true; all[j].source='zaboun';
      }
    }
    _saveAll(all); window.closeHawalaZabounModal(); await _reload(); _check();
  };

  // ===== تسليم - سطر واحد =====
  window.taslimEditId = null;
  window.closeTaslimModal = function () { window.taslimEditId = null; document.getElementById('taslimModal').classList.remove('show'); };
  window.closeTaslimEdit = window.closeTaslimModal;
  window.openTaslimModalById = function (id) {
    var t = _find(id); if (!t) return; if (_isLocked(t)) return; window.taslimEditId = id;
    var rawFees = _parse(t.fees != null ? t.fees : (t.fee || 0));
    var origAmt = _amt(t);
    var cur = _normCurr(t.currency || 'USD');
    _clientOpts(document.getElementById('eClient'), t.client_id || t.clientId);
    _currOpts(document.getElementById('eCurrency'), [cur]);
    document.getElementById('eCurrency').value = cur;
    document.getElementById('eAmount').value = origAmt ? Number(origAmt).toLocaleString('en-US') : '';
    document.getElementById('eFees').value = rawFees || 0;
    document.getElementById('eRecipient').value = t.recipient || ''; document.getElementById('eEshar').value = t.eshar || ''; document.getElementById('eDate').value = String(t.deliveredDate || t.date || '').substring(0, 10); document.getElementById('eNotes').value = t.notes || t.note || '';
    document.getElementById('taslimModal').classList.add('show');
  };
  window.openTaslimEdit = window.openTaslimModalById;
  window.saveTaslimEdit = async function () {
    if (!window.taslimEditId) return; var all = _getAll(); var target = null;
    for (var i = 0; i < all.length; i++) { if (String(all[i].id) === String(window.taslimEditId)) { target = all[i]; break; } }
    if (!target) return; if (_isLocked(target)) return;
    var origAmt = _parse(document.getElementById('eAmount').value);
    var newFees = _parse(document.getElementById('eFees').value);
    var curr = _normCurr(document.getElementById('eCurrency').value);
    var clientId = document.getElementById('eClient') ? document.getElementById('eClient').value : target.client_id;
    var rec = document.getElementById('eRecipient').value; var eshar = document.getElementById('eEshar').value; var d = document.getElementById('eDate').value; var notes = document.getElementById('eNotes').value;
    if (clientId) { target.client_id = clientId; target.clientId = clientId; }
    target.formType='taslim'; target.moveType='taslim'; target.type='taslim';
    target.currency = curr;
    target.amount = origAmt;
    target.deliveredAmount = origAmt; target.deliveredAmt = origAmt;
    target.fees = newFees; target.fee = newFees;
    target.sader = origAmt; target.outgoing = origAmt; target.wared = 0; target.incoming = 0;
    target.recipient = rec; target.recipientName = rec; target.eshar = eshar; if (d) { target.deliveredDate = d; target.date = d; } target.notes = notes; target.note = notes;
    // بلا تعديل على سطور تانية - كل سطر لحالو
    _saveAll(all); window.closeTaslimModal(); await _reload(); _check();
  };

  window.openEditModalById = function (id) {
    var t = _find(id); if (!t) return; if (_isLocked(t)) return;
    if (_isTaslim(t)) { window.openTaslimModalById(id); return; }
    if (_isZabounHawala(t)) { window.openHawalaZabounModalById(id); return; }
    if (_isHawala(t)) { window.openHawalaModalById(id); return; }
    if (_isTasrif(t)) { window.openTasrifModalById(id); return; }
    window.openGenModalById(id);
  };
  window.openEditSmart = window.openEditModalById;
  window.isTasrifById = function (id) { var t = _find(id); return _isTasrif(t); };
  window.isHawalaById = function (id) { var t = _find(id); return _isHawala(t); };
})();
// --- إصلاح: تصريف الزبون القديم سطرين ---
(function(){
  var _origOpen = window.openEditModalById;
  function _all(){ try{return JSON.parse(localStorage.getItem('local_transactions')||'[]')}catch(e){return[]} }
  window.openEditModalById = function(id){
    var all = _all();
    var t = null;
    for(var i=0;i<all.length;i++) if(String(all[i].id)===String(id)) t = all[i];
    if(!t) return _origOpen(id);
    var bay = String(t.bayan||'') + '|' + String(t.description||'');
    var gk = t.exchangeId || t.exGroup || t.pairId || t.groupId || '';
    var group = gk ? all.filter(function(x){ return String(x.exchangeId||x.exGroup||x.pairId||x.groupId||'')===String(gk); }) : [];
    var isTas = bay.indexOf('تصريف') !== -1 || (group.length >= 2 && bay.indexOf('حوالة') === -1);
    if(isTas && group.length >= 2){
      var sold = null, bought = null;
      group.forEach(function(x){
        var isIn = Number(x.wared||x.incoming||0) > 0 || x.type === 'in';
        if(isIn) bought = x; else sold = x;
      });
      if(sold && bought && sold.currency !== bought.currency){
        var zab = group.some(function(x){ return String(x.client_id||x.clientId)==='0' || x.source==='zaboun' || x.isZaboun; });
        var merged = Object.assign({}, sold);
        merged.formType = 'tasrif'; merged.moveType = 'tasrif'; merged.type = 'tasrif';
        merged.bayan = zab ? 'تصريف من زبون' : 'تصريف من عميل';
        merged.description = merged.bayan;
        merged.currency = sold.currency;
        merged.amount = Number(sold.amount || sold.sader || sold.outgoing || 0);
        merged.currency2 = bought.currency; merged.curr2 = bought.currency; merged.toCurrency = bought.currency;
        merged.amount2 = Number(bought.amount || bought.wared || bought.incoming || 0);
        merged.amt2 = merged.amount2; merged.toAmount = merged.amount2;
        merged.rate = merged.amount ? merged.amount2 / merged.amount : 0;
        merged.wared = 0; merged.sader = 0; merged.incoming = 0; merged.outgoing = 0;
        if(zab){ merged.client_id = 0; merged.clientId = 0; merged.client_name = 'زبون'; merged.source = 'zaboun'; merged.isZaboun = true; }
        delete merged.exchangeId; delete merged.exGroup; delete merged.pairId; delete merged.groupId;
        var rest = all.filter(function(x){ return group.indexOf(x) === -1; });
        rest.push(merged);
        if(typeof window.saveAllLocalTransactions === 'function') window.saveAllLocalTransactions(rest);
        else { localStorage.setItem('local_transactions', JSON.stringify(rest)); localStorage.setItem('transactions', JSON.stringify(rest)); }
        return _origOpen(merged.id);
      }
    }
    if(isTas && !(t.currency2 || t.curr2 || t.toCurrency)){
      t.formType = 'tasrif'; t.moveType = 'tasrif'; t.type = 'tasrif';
    }
    return _origOpen(id);
  };
  window.openEditSmart = window.openEditModalById;
})();