// form-hawala.js - فورم تعديل الحوالات - مرسل + مستقبل - نفس ترتيبة الإرسال
(function(){

// توافق مع كشف التصريف - ما كان موجود فيه
if(typeof window.isInType!=='function'){
  window.isInType=function(t){
    if(window.isIn) return window.isIn(t);
    return Number(t.wared||t.incoming||0)>0;
  };
}
if(typeof window.getAllLocalTransactions!=='function'){
  window.getAllLocalTransactions=function(){ return window.getAllRaw?window.getAllRaw():[]; };
}

var style = document.createElement('style');
style.textContent = `
#hawalaModal .modalBox{max-width:440px !important;padding:12px 14px !important;border-radius:14px !important;background:#fff !important}
#hawalaModal .modalBox h3{font-size:19px !important;margin:0 0 6px !important;color:#1e40af !important;text-align:center}
#hawalaModal .modalBox label{font-size:13px !important;margin:5px 0 1px !important}
#hawalaModal .modalBox input,#hawalaModal .modalBox select{padding:7px 8px !important;font-size:16px !important;margin:0 0 2px !important}
#hawalaModal .modalBtns{margin-top:8px !important;gap:6px !important}
#hawalaModal .modalBtns button{padding:9px !important;font-size:16px !important}
.hawSec{background:#fef3c7 !important;border-radius:10px !important;padding:8px !important;margin-top:8px !important}
.hawSec.recv{background:#dbeafe !important}
.hawSec h4{margin:0 0 4px !important;font-size:16px !important}
`;
document.head.appendChild(style);

var html = `
<div id="hawalaModal" class="modal" onclick="if(event.target==this) closeHawalaModal()">
  <div class="modalBox">
    <h3>تعديل حوالة</h3>
    <label>التاريخ</label>
    <input type="date" id="hawDate">
    <div class="hawSec">
      <h4>📤 المرسل</h4>
      <label>اسم العميل المرسل</label>
      <select id="hawClient1"></select>
      <label>العملة - المرسل</label>
      <select id="hawCurr1"></select>
      <label>المبلغ - المرسل</label>
      <input type="text" inputmode="decimal" id="hawAmt1">
      <label>الأجور - المرسل</label>
      <input type="text" inputmode="decimal" id="hawFees1" value="0">
    </div>
    <div class="hawSec recv">
      <h4>📥 المستقبل</h4>
      <label>اسم العميل المستقبل</label>
      <select id="hawClient2"></select>
      <label>العملة - المستقبل</label>
      <select id="hawCurr2"></select>
      <label>المبلغ - المستقبل</label>
      <input type="text" inputmode="decimal" id="hawAmt2">
      <label>الأجور - المستقبل</label>
      <input type="text" inputmode="decimal" id="hawFees2" value="0">
    </div>
    <label>المستلم - الاسم اذا غير العميل</label>
    <input id="hawRecipient" placeholder="اسم المستلم">
    <label>هاتف المستلم</label>
    <input id="hawPhone" placeholder="هاتف المستلم">
    <label>ملاحظات</label>
    <input id="hawNotes">
    <div class="modalBtns">
      <button onclick="saveHawala()">حفظ الحوالة</button>
      <button class="cancel" onclick="closeHawalaModal()">إلغاء</button>
    </div>
  </div>
</div>
`;
document.body.insertAdjacentHTML('beforeend', html);

window.hawId1 = null;
window.hawId2 = null;
window.hawOrigStatus = 'active';

window.getHawClients = function(){
  var list = [];
  try{ list = JSON.parse(localStorage.getItem('local_clients')||'[]'); }catch(e){ list = []; }
  if(!Array.isArray(list) || !list.length){
    try{ list = JSON.parse(localStorage.getItem('clients')||'[]'); }catch(e){ list = []; }
  }
  return Array.isArray(list) ? list : [];
};
window.buildHawClientSelect2 = function(selId, selectedId){
  var sel = document.getElementById(selId);
  var clients = window.getHawClients();
  var html = '';
  clients.forEach(function(c){
    var nm = c.name || c.fullName || c.companyName || 'بدون اسم';
    html += '<option value="'+c.id+'">'+nm+'</option>';
  });
  sel.innerHTML = html;
  if(selectedId) sel.value = selectedId;
};

window.closeHawalaModal = function(){
  document.getElementById('hawalaModal').classList.remove('show');
  window.hawId1 = null;
  window.hawId2 = null;
};

window.isHawalaTrans = function(t){
  if(!t) return false;
  var txt = String(t.bayan||'')+' | '+String(t.description||'')+' | '+String(t.notes||'')+' | '+String(t.note||'');
  if(txt.indexOf('حوالة')!==-1) return true;
  if(t.recipient || t.recipientName || t.receiverName || t.hawala || t.hawalaId || t.hawalaGroup) return true;
  if(t.formType==='hawala' || t.moveType==='hawala' || t.transKind==='hawala') return true;
  return false;
};

window.openHawalaModalById = function(id){
  var t = null;
  var _all = window.allTransFull && window.allTransFull.length ? window.allTransFull : getAllLocalTransactions();
  for(var i = 0; i < _all.length; i++){
    if(String(_all[i].id) === String(id)){ t = _all[i]; break; }
  }
  if(!t) return;
  var mn = getMoveNo(t);
  var pair = null;
  var all = getAllLocalTransactions();
  for(var i = 0; i < all.length; i++){
    if(String(all[i].id) !== String(t.id) && getMoveNo(all[i]) === mn){ pair = all[i]; break; }
  }
  var outT = t, inT = pair;
  if(pair){
    outT = isInType(t) ? pair : t;
    inT = isInType(t) ? t : pair;
    window.hawId1 = outT.id;
    window.hawId2 = inT.id;
  } else {
    window.hawId1 = t.id;
    window.hawId2 = null;
  }
  window.hawOrigStatus = isCancelled(t) ? 'cancelled' : 'active';
  document.getElementById('hawalaModal').classList.add('show');
  window.buildHawClientSelect2('hawClient1', outT.client_id || outT.clientId);
  window.buildHawClientSelect2('hawClient2', inT ? (inT.client_id || inT.clientId) : (outT.client_id || outT.clientId));
  document.getElementById('hawDate').value = (t.date || '').substring(0,10);
  var currHtml = '';
  var myCurr = [];
  try{ myCurr = JSON.parse(localStorage.getItem('my_currencies')||'[]'); }catch(e){ myCurr = []; }
  if(!myCurr || !myCurr.length){
    if(window.getMyCurrencies) { try{ myCurr = window.getMyCurrencies(); }catch(e){} }
  }
  if(!myCurr || !myCurr.length) myCurr = [{name:'دولار أمريكي',code:'USD'},{name:'ليرة سورية',code:'SYP'},{name:'ليرة تركية',code:'TRY'}];
  myCurr.forEach(function(cc){
    var code = cc.code || cc.currency || cc.id || cc.name;
    var nm = cc.name || cc.label || code;
    currHtml += '<option value="'+code+'">'+nm+'</option>';
  });
  document.getElementById('hawCurr1').innerHTML = currHtml;
  document.getElementById('hawCurr2').innerHTML = currHtml;
  document.getElementById('hawCurr1').value = outT.currency || 'USD';
  document.getElementById('hawCurr2').value = inT ? (inT.currency || 'SYP') : (outT.currency || 'SYP');
  document.getElementById('hawAmt1').value = getAmount(outT) || '';
  document.getElementById('hawAmt2').value = inT ? (getAmount(inT) || '') : '';
  document.getElementById('hawFees1').value = (window.getFees ? getFees(outT) : (outT.fees || outT.fee || 0)) || 0;
  document.getElementById('hawFees2').value = inT ? ((window.getFees ? getFees(inT) : (inT.fees || inT.fee || 0)) || 0) : 0;
  var rec = t.recipient || t.recipientName || t.receiverName || '';
  var ph = t.recipientPhone || t.phone || t.receiverPhone || '';
  var notesTxt = String(t.notes || t.note || '');
  if(!rec){
    var m = notesTxt.match(/المستلم\s*:\s*([^-\n]+)/);
    if(m) rec = m[1].trim();
  }
  if(!ph){
    var m2 = notesTxt.match(/هاتف\s*:\s*([0-9+\s]+)/);
    if(m2) ph = m2[1].trim();
  }
  document.getElementById('hawRecipient').value = rec || '';
  document.getElementById('hawPhone').value = ph || '';
  document.getElementById('hawNotes').value = t.notes || t.note || '';
};

window.saveHawala = async function(){
  if(!window.hawId1) return;
  var amt1 = parseAmount(document.getElementById('hawAmt1').value);
  var amt2 = parseAmount(document.getElementById('hawAmt2').value);
  if(!amt1){ await showAlertMsg('اكتب مبلغ المرسل'); return; }
  var client1 = document.getElementById('hawClient1').value;
  var client2 = document.getElementById('hawClient2').value;
  if(!client1 || !client2){ await showAlertMsg('اختار المرسل والمستقبل'); return; }
  var c1 = document.getElementById('hawCurr1').value;
  var c2 = document.getElementById('hawCurr2').value;
  var fees1 = parseAmount(document.getElementById('hawFees1').value);
  var fees2 = parseAmount(document.getElementById('hawFees2').value);
  var st = window.hawOrigStatus || 'active';
  var date = document.getElementById('hawDate').value;
  var notes = document.getElementById('hawNotes').value;
  var rec = document.getElementById('hawRecipient').value;
  var ph = document.getElementById('hawPhone').value;
  var bayan = rec ? 'حوالة - '+rec : 'حوالة';
  var all = getAllLocalTransactions();
  for(var j = 0; j < all.length; j++){
    if(String(all[j].id) === String(window.hawId1)){
      all[j].client_id = client1; all[j].clientId = client1;
      all[j].date = date; all[j].bayan = bayan; all[j].description = bayan;
      all[j].currency = c1; all[j].type = 'out'; all[j].amount = amt1;
      all[j].fees = fees1; all[j].fee = fees1;
      all[j].notes = notes; all[j].note = notes;
      all[j].recipient = rec; all[j].recipientName = rec;
      all[j].recipientPhone = ph; all[j].phone = ph;
      all[j].wared = 0; all[j].sader = amt1; all[j].incoming = 0; all[j].outgoing = amt1;
      all[j].status = st; all[j].cancelled = st === 'cancelled';
    }
    if(window.hawId2 && String(all[j].id) === String(window.hawId2)){
      all[j].client_id = client2; all[j].clientId = client2;
      all[j].date = date; all[j].bayan = bayan; all[j].description = bayan;
      all[j].currency = c2; all[j].type = 'in'; all[j].amount = amt2 || amt1;
      all[j].fees = fees2; all[j].fee = fees2;
      all[j].notes = notes; all[j].note = notes;
      all[j].recipient = rec; all[j].recipientName = rec;
      all[j].recipientPhone = ph; all[j].phone = ph;
      all[j].wared = amt2 || amt1; all[j].sader = 0; all[j].incoming = amt2 || amt1; all[j].outgoing = 0;
      all[j].status = st; all[j].cancelled = st === 'cancelled';
    }
  }
  saveAllLocalTransactions(all);
  closeHawalaModal();
  window.datesInit = false;
  await loadTransactions();
  showCheck();
};

})();