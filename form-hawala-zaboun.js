// form-hawala-zaboun.js - فورم تعديل حوالة من زبون لحالو
// المرسل ثابت: الزبون المرسل - المستقبل عميل
(function(){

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
#hawalaZabounModal .modalBox{max-width:440px !important;padding:12px 14px !important;border-radius:14px !important;background:#fff !important}
#hawalaZabounModal .modalBox h3{font-size:19px !important;margin:0 0 6px !important;color:#92400e !important;text-align:center}
#hawalaZabounModal .modalBox label{font-size:13px !important;margin:5px 0 1px !important}
#hawalaZabounModal .modalBox input,#hawalaZabounModal .modalBox select{padding:7px 8px !important;font-size:16px !important;margin:0 0 2px !important}
#hawalaZabounModal .modalBtns{margin-top:8px !important;gap:6px !important}
#hawalaZabounModal .modalBtns button{padding:9px !important;font-size:16px !important}
.hawSecZ{background:#fef3c7 !important;border-radius:10px !important;padding:8px !important;margin-top:8px !important}
.hawSecZ.recv{background:#dbeafe !important}
.hawSecZ h4{margin:0 0 4px !important;font-size:16px !important}
.zabounLabelEdit{background:#fef3c7;border:2px solid #f59e0b;border-radius:6px;padding:8px;text-align:center;font-size:16px;font-weight:900;color:#92400e}
`;
document.head.appendChild(style);

var html = `
<div id="hawalaZabounModal" class="modal" onclick="if(event.target==this) closeHawalaZabounModal()">
  <div class="modalBox">
    <h3>تعديل حوالة من زبون</h3>
    <label>التاريخ</label>
    <input type="date" id="hawZDate">
    <div class="hawSecZ">
      <h4>📤 الزبون المرسل</h4>
      <div class="zabounLabelEdit">الزبون المرسل</div>
      <label>العملة - المرسل</label>
      <select id="hawZCurr1"></select>
      <label>المبلغ - المرسل</label>
      <input type="text" inputmode="decimal" id="hawZAmt1">
      <label>الأجور - المرسل</label>
      <input type="text" inputmode="decimal" id="hawZFees1" value="0">
    </div>
    <div class="hawSecZ recv">
      <h4>📥 المستقبل</h4>
      <label>اسم العميل المستقبل</label>
      <select id="hawZClient2"></select>
      <label>العملة - المستقبل</label>
      <select id="hawZCurr2"></select>
      <label>المبلغ - المستقبل</label>
      <input type="text" inputmode="decimal" id="hawZAmt2">
      <label>الأجور - المستقبل</label>
      <input type="text" inputmode="decimal" id="hawZFees2" value="0">
    </div>
    <label>المستلم - الاسم اذا غير العميل</label>
    <input id="hawZRecipient" placeholder="اسم المستلم">
    <label>هاتف المستلم</label>
    <input id="hawZPhone" placeholder="هاتف المستلم">
    <label>ملاحظات</label>
    <input id="hawZNotes">
    <div class="modalBtns">
      <button onclick="saveHawalaZaboun()">حفظ الحوالة</button>
      <button class="cancel" onclick="closeHawalaZabounModal()">إلغاء</button>
    </div>
  </div>
</div>
`;
document.body.insertAdjacentHTML('beforeend', html);

window.hawZId1 = null;
window.hawZId2 = null;
window.hawZOrigStatus = 'active';

window.getHawZClients = function(){
  var list = [];
  try{ list = JSON.parse(localStorage.getItem('local_clients')||'[]'); }catch(e){ list = []; }
  if(!Array.isArray(list) || !list.length){
    try{ list = JSON.parse(localStorage.getItem('clients')||'[]'); }catch(e){ list = []; }
  }
  return Array.isArray(list) ? list : [];
};

window.closeHawalaZabounModal = function(){
  document.getElementById('hawalaZabounModal').classList.remove('show');
  window.hawZId1 = null;
  window.hawZId2 = null;
};

window.openHawalaZabounModalById = function(id){
  var all = getAllLocalTransactions();
  var t = null;
  for(var i = 0; i < all.length; i++){ if(String(all[i].id) === String(id)){ t = all[i]; break; } }
  if(!t) return;
  var gk = t.hawalaId||t.hawalaGroup||t.hawGroup||t.groupId||t.linkId||t.pairId||'';
  var pair = null;
  for(var k = 0; k < all.length; k++){
    if(String(all[k].id) === String(t.id)) continue;
    var gk2 = all[k].hawalaId||all[k].hawalaGroup||all[k].hawGroup||all[k].groupId||all[k].linkId||all[k].pairId||'';
    if(gk && gk2 && String(gk)===String(gk2)){ pair = all[k]; break; }
  }
  var outT = t, inT = pair;
  if(pair){ outT = isInType(t) ? pair : t; inT = isInType(t) ? t : pair; window.hawZId1 = outT.id; window.hawZId2 = inT.id; }
  else { window.hawZId1 = t.id; window.hawZId2 = null; }
  window.hawZOrigStatus = isCancelled(t) ? 'cancelled' : 'active';
  document.getElementById('hawalaZabounModal').classList.add('show');
  var sel = document.getElementById('hawZClient2');
  var clients = window.getHawZClients();
  var h = '';
  clients.forEach(function(c){ var nm = c.name || c.fullName || c.companyName || 'بدون اسم'; h += '<option value="'+c.id+'">'+nm+'</option>'; });
  sel.innerHTML = h;
  if(inT) sel.value = inT.client_id || inT.clientId;
  document.getElementById('hawZDate').value = (t.date || '').substring(0,10);
  var currHtml = '';
  var myCurr = [];
  try{ myCurr = JSON.parse(localStorage.getItem('my_currencies')||'[]'); }catch(e){ myCurr = []; }
  if(!myCurr || !myCurr.length){ if(window.getMyCurrencies){ try{ myCurr = window.getMyCurrencies(); }catch(e){} } }
  if(!myCurr || !myCurr.length) myCurr = [{name:'دولار أمريكي',code:'USD'},{name:'ليرة سورية',code:'SYP'},{name:'ليرة تركية',code:'TRY'}];
  myCurr.forEach(function(cc){ var code = cc.code || cc.currency || cc.id || cc.name; var nm = cc.name || cc.label || code; currHtml += '<option value="'+code+'">'+nm+'</option>'; });
  document.getElementById('hawZCurr1').innerHTML = currHtml;
  document.getElementById('hawZCurr2').innerHTML = currHtml;
  document.getElementById('hawZCurr1').value = outT.currency || 'USD';
  document.getElementById('hawZCurr2').value = inT ? (inT.currency || 'SYP') : (outT.currency || 'SYP');
  document.getElementById('hawZAmt1').value = getAmount(outT) || '';
  document.getElementById('hawZAmt2').value = inT ? (getAmount(inT) || '') : '';
  document.getElementById('hawZFees1').value = (window.getFees ? getFees(outT) : (outT.fees || outT.fee || 0)) || 0;
  document.getElementById('hawZFees2').value = inT ? ((window.getFees ? getFees(inT) : (inT.fees || inT.fee || 0)) || 0) : 0;
  var rec = t.recipient || t.recipientName || t.receiverName || '';
  var ph = t.recipientPhone || t.phone || t.receiverPhone || '';
  var notesTxt = String(t.notes || t.note || '');
  if(!rec){ var m = notesTxt.match(/المستلم\s*:\s*([^-\n]+)/); if(m) rec = m[1].trim(); }
  if(!ph){ var m2 = notesTxt.match(/هاتف\s*:\s*([0-9+\s]+)/); if(m2) ph = m2[1].trim(); }
  document.getElementById('hawZRecipient').value = rec || '';
  document.getElementById('hawZPhone').value = ph || '';
  document.getElementById('hawZNotes').value = t.notes || t.note || '';
};

window.saveHawalaZaboun = async function(){
  if(!window.hawZId1) return;
  var amt1 = parseAmount(document.getElementById('hawZAmt1').value);
  var amt2 = parseAmount(document.getElementById('hawZAmt2').value);
  if(!amt1){ await showAlertMsg('اكتب مبلغ المرسل'); return; }
  var client2 = document.getElementById('hawZClient2').value;
  if(!client2){ await showAlertMsg('اختار المستقبل'); return; }
  var c1 = document.getElementById('hawZCurr1').value;
  var c2 = document.getElementById('hawZCurr2').value;
  var fees1 = parseAmount(document.getElementById('hawZFees1').value);
  var fees2 = parseAmount(document.getElementById('hawZFees2').value);
  var st = window.hawZOrigStatus || 'active';
  var date = document.getElementById('hawZDate').value;
  var notes = document.getElementById('hawZNotes').value;
  var rec = document.getElementById('hawZRecipient').value;
  var ph = document.getElementById('hawZPhone').value;
  var bayan = rec ? 'حوالة - '+rec : 'حوالة';
  var all = getAllLocalTransactions();
  for(var j = 0; j < all.length; j++){
    if(String(all[j].id) === String(window.hawZId1)){
      all[j].client_id = 0; all[j].clientId = 0; all[j].clientName = 'زبون';
      all[j].date = date; all[j].bayan = 'حوالة من زبون'; all[j].description = 'حوالة من زبون';
      all[j].currency = c1; all[j].type = 'out'; all[j].amount = amt1;
      all[j].fees = fees1; all[j].fee = fees1;
      all[j].notes = notes; all[j].note = notes;
      all[j].recipient = rec; all[j].recipientName = rec;
      all[j].recipientPhone = ph; all[j].phone = ph;
      all[j].wared = 0; all[j].sader = amt1; all[j].incoming = 0; all[j].outgoing = amt1;
      all[j].status = st; all[j].cancelled = st === 'cancelled';
      all[j].isZaboun=true; all[j].zaboun=true; all[j].fromZaboun=true; all[j].isFromZaboun=true; all[j].zabounHawala=true; all[j].senderName='زبون';
    }
    if(window.hawZId2 && String(all[j].id) === String(window.hawZId2)){
      all[j].client_id = Number(client2); all[j].clientId = Number(client2);
      all[j].date = date; all[j].bayan = bayan; all[j].description = bayan;
      all[j].currency = c2; all[j].type = 'in'; all[j].amount = amt2 || amt1;
      all[j].fees = fees2; all[j].fee = fees2;
      all[j].notes = notes; all[j].note = notes;
      all[j].recipient = rec; all[j].recipientName = rec;
      all[j].recipientPhone = ph; all[j].phone = ph;
      all[j].wared = amt2 || amt1; all[j].sader = 0; all[j].incoming = amt2 || amt1; all[j].outgoing = 0;
      all[j].status = st; all[j].cancelled = st === 'cancelled';
      all[j].isZaboun=false; all[j].zaboun=false; all[j].fromZaboun=false; all[j].isFromZaboun=false;
    }
  }
  saveAllLocalTransactions(all);
  closeHawalaZabounModal();
  window.datesInit = false;
  await loadTransactions();
  showCheck();
};

})();