// balance.js - رصيد قبل وبعد موحد لكل الصفحات
// موجب = له - سالب = لنا - نفس الكومون
// بينحط بعد common.js: <script src="balance.js"></script>

function normCurr(c){
  c=String(c||'').trim().toUpperCase();
  if(c==='TL'||c==='TRY'||c.indexOf('تركي')>-1||c.indexOf('TURK')>-1) return 'TRY';
  if(c==='SYP'||c==='SY'||c.indexOf('سوري')>-1) return 'SYP';
  if(c==='USD'||c.indexOf('دولار')>-1) return 'USD';
  if(c==='EUR'||c.indexOf('يورو')>-1) return 'EUR';
  if(c==='SAR'||c.indexOf('سعودي')>-1||c.indexOf('ريال')>-1) return 'SAR';
  if(c==='AED'||c.indexOf('درهم')>-1||c.indexOf('امارات')>-1||c.indexOf('إمارات')>-1) return 'AED';
  if(c==='EGP'||c.indexOf('مصري')>-1) return 'EGP';
  if(c==='IQD'||c.indexOf('عراقي')>-1) return 'IQD';
  if(c==='JOD'||c.indexOf('اردني')>-1||c.indexOf('أردني')>-1) return 'JOD';
  if(c==='GBP'||c.indexOf('استرليني')>-1) return 'GBP';
  return c;
}
window.normCurr=normCurr;
function sameCurr(a,b){ return !!a && !!b && normCurr(a)===normCurr(b); }
window.sameCurr=sameCurr;

function balNum(v){ return typeof parseAmount==='function'?parseAmount(v):(Number(String(v||'').replace(/,/g,''))||0); }
function balAll(){
  if(typeof getAllLocalTransactions==='function') return getAllLocalTransactions();
  try{ return JSON.parse(localStorage.getItem('local_transactions')||'[]'); }catch(e){ return []; }
}
function balClientName(id){
  try{
    var cs=JSON.parse(localStorage.getItem('local_clients')||'[]');
    for(var i=0;i<cs.length;i++) if(String(cs[i].id)===String(id)) return cs[i].name||'';
  }catch(e){}
  return '';
}
function balIsUser(id){
  try{
    var cs=JSON.parse(localStorage.getItem('local_clients')||'[]');
    for(var i=0;i<cs.length;i++) if(String(cs[i].id)===String(id)){
      var t=String(cs[i].clientType||cs[i].type||'');
      return t==='يوزر'||t==='user'||t==='User'||t==='صراف';
    }
  }catch(e){}
  return false;
}
window.balIsUser=balIsUser;

// رصيد عميل بعملة وحدة - موجب له - سالب لنا
// أجور المستقبل بتنجمع متل المبلغ: 100 + 3 = 103 له
function calcClientBal(clientId,curr,excludeGroup){
  if(!clientId||!curr) return 0;
  var me=String(clientId), name=balClientName(clientId), bal=0;
  balAll().forEach(function(t){
    if(!t) return;
    if(typeof isCancelledTx==='function'&&isCancelledTx(t)) return;
    var gk=t.hawalaId||t.hawalaGroup||t.hawGroup||t.groupId||t.linkId||t.pairId||t.exchangeId||t.exGroup||String(t.id);
    if(excludeGroup&&String(gk)===String(excludeGroup)) return;
    var cid=String(t.client_id!=null?t.client_id:t.clientId);
    var cid2=String(t.client_id2!=null?t.client_id2:t.clientId2);
    var isMe=cid===me||(name&&(t.clientName===name||t.client_name===name));
    var isMe2=cid2===me||(name&&t.clientName2===name);
    var f=typeof getFormType==='function'?getFormType(t):'';
    var amt=typeof getAmount==='function'?getAmount(t):balNum(t.amount);
    var amt2=typeof getAmount2==='function'?getAmount2(t):balNum(t.amount2);
    var fees=balNum(t.fees!=null?t.fees:t.fee), fees2=balNum(t.fees2);
    var c1=t.currency||t.curr, c2=t.currency2||t.curr2||t.toCurrency;
    if(f==='tasrif'){
      var w1=balNum(t.wared), s1=balNum(t.sader), w2=balNum(t.wared2), s2=balNum(t.sader2);
      if(w1||s1||w2||s2){
        if(isMe&&sameCurr(c1,curr)) bal+=w1-s1;
        if(isMe&&sameCurr(c2,curr)) bal+=w2-s2;
      }else{
        if(isMe&&sameCurr(c1,curr)) bal-=amt;
        if(isMe&&sameCurr(c2,curr)) bal+=amt2;
      }
    }else if(f==='hawala'){
      if(t.fromZaboun||t.isFromZaboun){
        // حوالة من زبون: العميل هو المستقبل، مبلغو وأجورو بينجمعو له
        if(isMe&&sameCurr(c1,curr)) bal+=amt+fees;
      }else{
        if(isMe&&sameCurr(c1,curr)) bal-=amt+fees;
        if(isMe2&&sameCurr(c2,curr)) bal+=amt2+fees2;
      }
    }else if(f==='taslim'){
      if(isMe&&sameCurr(c1,curr)) bal-=amt+(balIsUser(clientId)?0:fees);
    }else{
      if(isMe&&sameCurr(c1,curr)){
        var w=balNum(t.wared||t.incoming), s=balNum(t.sader||t.outgoing);
        if(w) bal+=w;
        else if(s) bal-=s+fees;
        else bal+=(typeof isInType==='function'&&isInType(t))?amt:-amt;
      }
      if(isMe2&&sameCurr(c2,curr)) bal+=amt2+fees2;
    }
  });
  return Math.round(bal*100)/100;
}
window.calcClientBal=calcClientBal;

// ===== الأرقام إنجليزي دايماً =====
function fmtBal(v){
  v=Math.round(Number(v||0)*100)/100;
  var t=v>0?'له':(v<0?'لنا':'خالص');
  return Math.abs(v).toLocaleString('en-US',{maximumFractionDigits:2})+' '+t;
}
window.fmtBal=fmtBal;

function showBal(beforeId,afterId,clientId,curr,delta,excludeGroup){
  var before=calcClientBal(clientId,curr,excludeGroup);
  var after=Math.round((before+Number(delta||0))*100)/100;
  [[beforeId,before],[afterId,after]].forEach(function(p){
    var el=document.getElementById(p[0]);
    if(!el) return;
    el.textContent=fmtBal(p[1]);
    el.style.color=p[1]<0?'#166534':(p[1]>0?'#dc2626':'#000');
    el.style.fontWeight='900';
  });
  return {before:before,after:after};
}
window.showBal=showBal;

// ===== رصيد الصندوق - رأسمال اليوم + حركات الزباين اليوم =====
function calcBoxBal(curr){
  if(!curr) return 0;
  var today=typeof todayStr==='function'?todayStr():new Date().toISOString().substring(0,10);
  var cap={};
  try{ cap=(JSON.parse(localStorage.getItem('tasrif_capital')||'{}')||{})[today]||{}; }catch(e){}
  var bal=0;
  Object.keys(cap).forEach(function(c){ if(sameCurr(c,curr)) bal+=balNum(cap[c]); });
  balAll().forEach(function(t){
    if(!t) return;
    if(typeof isCancelledTx==='function'&&isCancelledTx(t)) return;
    if(typeof isZabounTx==='function'&&!isZabounTx(t)) return;
    if(String(t.date||'').substring(0,10)!==today) return;
    if(sameCurr(t.currency||t.curr,curr)) bal+=balNum(t.wared)-balNum(t.sader);
    if(sameCurr(t.currency2||t.curr2||t.toCurrency,curr)) bal+=balNum(t.wared2)-balNum(t.sader2);
  });
  return Math.round(bal*100)/100;
}
window.calcBoxBal=calcBoxBal;
function fmtBox(v,curr){
  var label=curr;
  if(typeof getMyCurrencies==='function'){
    var my=getMyCurrencies();
    for(var i=0;i<my.length;i++) if(sameCurr(my[i].code,curr)) label=my[i].name;
  }
  return Number(v||0).toLocaleString('en-US',{maximumFractionDigits:2})+(label?' '+label:'');
}
window.fmtBox=fmtBox;
function showBoxBal(beforeId,afterId,curr,delta){
  var before=calcBoxBal(curr);
  var after=Math.round((before+Number(delta||0))*100)/100;
  [[beforeId,before],[afterId,after]].forEach(function(p){
    var el=document.getElementById(p[0]);
    if(!el) return;
    el.textContent=fmtBox(p[1],curr);
    el.style.color=p[1]<0?'#dc2626':'#166534';
    el.style.fontWeight='900';
  });
  return {before:before,after:after};
}
window.showBoxBal=showBoxBal;