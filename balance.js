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
      if(isMe&&sameCurr(c1,curr)) bal-=amt;
      if(isMe&&sameCurr(c2,curr)) bal+=amt2;
      // تصريف قديم بسطرين وارد/صادر بيوقع بالفرع الأخير
      if(isMe&&!c2&&sameCurr(c1,curr)&&balNum(t.wared)) bal+=amt+amt; // تعويض: انخصم فوق وهو وارد
    }else if(f==='hawala'){
      if(isMe&&sameCurr(c1,curr)) bal-=amt+fees;
      if(isMe2&&sameCurr(c2,curr)) bal+=amt2-fees2;
    }else if(f==='taslim'){
      if(isMe&&sameCurr(c1,curr)) bal-=amt+(balIsUser(clientId)?0:fees);
    }else{
      if(isMe&&sameCurr(c1,curr)){
        var w=balNum(t.wared||t.incoming), s=balNum(t.sader||t.outgoing);
        if(w) bal+=w;
        else if(s) bal-=s+fees;
        else bal+=(typeof isInType==='function'&&isInType(t))?amt:-amt;
      }
      if(isMe2&&sameCurr(c2,curr)) bal+=amt2-fees2;
    }
  });
  return Math.round(bal*100)/100;
}
window.calcClientBal=calcClientBal;

function fmtBal(v){
  v=Math.round(Number(v||0)*100)/100;
  var t=v>0?'له':(v<0?'لنا':'خالص');
  return Math.abs(v).toLocaleString(undefined,{maximumFractionDigits:2})+' '+t;
}
window.fmtBal=fmtBal;

// الاستدعاء الموحد: قبل وبعد فوق بعض
// delta = تغير الرصيد: موجب بيزيد له، سالب بيزيد لنا
// صادر/مرسل: delta=-(المبلغ+الأجور) | وارد/مستلم: delta=المبلغ-الأجور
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