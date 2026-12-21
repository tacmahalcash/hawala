const LOCAL_OWNER = 'local-anwar-123';

function _get(key, def){
  try{
    var v = localStorage.getItem(key);
    if(!v) return def;
    return JSON.parse(v);
  }catch(e){ return def; }
}
function _set(key, val){ localStorage.setItem(key, JSON.stringify(val)); }
if(!localStorage.getItem('local_clients')) _set('local_clients', []);
if(!localStorage.getItem('local_transactions')) _set('local_transactions', []);

// ===== مزامنة Supabase =====
var SB_URL = 'https://epiyxiedashqzpltaklc.supabase.co';
var SB_KEY = 'sb_publishable_H0LgEOQNnPSnVyZaz3PqFA_VXSj4ouQ';
var _origSet = _set;
var sbReady = false, sbTimer = null, sbPending = false, sbPulling = false;
var sbDirty = false, sbPushing = false, sbLastUpdated = '';
var sbSession = _get('sb_session', null);
if(!sbSession || !sbSession.access_token){
  if(location.pathname.indexOf('login.html') === -1) location.href = 'login.html';
}
var SB_UID = sbSession && sbSession.user ? sbSession.user.id : '';
if(SB_UID && localStorage.getItem('sb_owner') !== SB_UID){
  localStorage.removeItem('local_clients');
  localStorage.removeItem('local_transactions');
  localStorage.removeItem('transactions');
  localStorage.removeItem('my_currencies');
  _origSet('local_clients', []); _origSet('local_transactions', []);
  localStorage.setItem('sb_owner', SB_UID);
}
function sbHeaders2(){ return {'apikey':SB_KEY,'Authorization':'Bearer '+(sbSession?sbSession.access_token:SB_KEY),'Content-Type':'application/json'}; }
async function sbRefresh(){
  if(!sbSession || !sbSession.refresh_token) return false;
  try{
    var r = await fetch(SB_URL + '/auth/v1/token?grant_type=refresh_token', {method:'POST', headers:{'apikey':SB_KEY,'Content-Type':'application/json'}, body:JSON.stringify({refresh_token:sbSession.refresh_token})});
    if(!r.ok) return false;
    sbSession = await r.json();
    localStorage.setItem('sb_session', JSON.stringify(sbSession));
    return true;
  }catch(e){ return false; }
}
function sbNormCurr(c){
  if(!Array.isArray(c)) return null;
  var out = [];
  c.forEach(function(x){
    if(typeof x === 'string'){ if(x) out.push({name:x, code:x}); }
    else if(x && (x.code || x.symbol || x.id)){
      var code = x.code || x.symbol || x.id;
      out.push({name: x.name || x.label || code, code: code});
    }
  });
  return out.length ? out : null;
}
function sbPushSoon(){ if(sbPulling || !SB_UID) return; sbDirty = true; if(!sbReady){ sbPending = true; return; } clearTimeout(sbTimer); sbTimer = setTimeout(sbPush, 150); }
async function sbPush(){
  if(!SB_UID) return;
  if(sbPushing){ sbPending = true; return; }
  sbPushing = true;
  try{
    var h = sbHeaders2(); h['Prefer'] = 'resolution=merge-duplicates';
    var body = {id:SB_UID, data:{clients:_get('local_clients',[]), transactions:_get('local_transactions',[]), currencies:sbNormCurr(_get('my_currencies',null))}, updated_at:new Date().toISOString()};
    var r = await fetch(SB_URL + '/rest/v1/hawala_data', {method:'POST', headers:h, body:JSON.stringify(body)});
    console.log('sbPush', r.status);
    if(r.status === 401 && await sbRefresh()){ sbPushing = false; return sbPush(); }
    if(r.ok){ sbDirty = false; sbLastUpdated = body.updated_at; }
    else { sbTimer = setTimeout(sbPush, 3000); }
  }catch(e){ console.log('sbPush error', e); sbTimer = setTimeout(sbPush, 3000); }
  sbPushing = false;
  if(sbPending && !sbDirty){ sbPending = false; sbPushSoon(); }
}
_set = function(key, val){ _origSet(key, val); if(key==='local_clients' || key==='local_transactions' || key==='my_currencies') sbPushSoon(); };
if(!window.__sbHooked){
  window.__sbHooked = true;
  var _lsSet = Storage.prototype.setItem;
  Storage.prototype.setItem = function(k, v){
    _lsSet.call(this, k, v);
    if(k==='local_clients' || k==='local_transactions' || k==='my_currencies') sbPushSoon();
  };
}
async function sbPull(){
  if(!SB_UID || sbDirty || sbPushing) return;
  try{
    var r0 = await fetch(SB_URL + '/rest/v1/hawala_data?id=eq.' + SB_UID + '&select=updated_at', {headers:sbHeaders2(), cache:'no-store'});
    if(r0.status === 401 && await sbRefresh()) return sbPull();
    var rows0 = await r0.json();
    sbReady = true;
    if(!rows0 || !rows0[0]){ sbPush(); return; }
    if(rows0[0].updated_at === sbLastUpdated){ if(sbPending){ sbPending=false; sbPushSoon(); } return; }
    var r = await fetch(SB_URL + '/rest/v1/hawala_data?id=eq.' + SB_UID + '&select=data,updated_at', {headers:sbHeaders2(), cache:'no-store'});
    var rows = await r.json();
    if(sbDirty || sbPushing) return;
    if(rows && rows[0] && rows[0].data){
      sbLastUpdated = rows[0].updated_at;
      var d = rows[0].data, changed = false;
      sbPulling = true;
      if(Array.isArray(d.clients) && JSON.stringify(d.clients) !== JSON.stringify(_get('local_clients',[]))){ _origSet('local_clients', d.clients); changed = true; }
      if(Array.isArray(d.transactions) && JSON.stringify(d.transactions) !== JSON.stringify(_get('local_transactions',[]))){ _origSet('local_transactions', d.transactions); _origSet('transactions', d.transactions); changed = true; }
      var curr = sbNormCurr(d.currencies);
      if(curr && JSON.stringify(curr) !== JSON.stringify(sbNormCurr(_get('my_currencies',null)))){ _origSet('my_currencies', curr); changed = true; }
      sbPulling = false;
      if(changed){ location.reload(); return; }
      if(sbPending){ sbPending=false; sbPushSoon(); }
    }
  }catch(e){ sbPulling = false; console.log('sbPull error', e); }
}
sbPull();
setInterval(function(){ if(!document.hidden) sbPull(); }, 4000);
window.sbPush = sbPush;
window.sbLogout = function(){ localStorage.removeItem('sb_session'); location.href = 'login.html'; };

// ===== سطر واحد - دوال موحدة =====
function getAllLocalTransactions(){ return _get('local_transactions', []); }
function saveAllLocalTransactions(all){ _set('local_transactions', Array.isArray(all)?all:[]); _set('transactions', Array.isArray(all)?all:[]); }
window.getAllLocalTransactions = getAllLocalTransactions;
window.saveAllLocalTransactions = saveAllLocalTransactions;

function nextMoveNo(){
  var all = getAllLocalTransactions(); var mx = 10000;
  all.forEach(function(t){ var n = parseInt(String(t.moveNo||t.move_no||'').replace(/\D/g,''),10); if(n>mx) mx=n; });
  return String(mx+1);
}
window.nextMoveNo = nextMoveNo;
function getMoveNo(t){ if(!t) return '—'; var s = String(t.moveNo!=null?t.moveNo:(t.move_no!=null?t.move_no:'')).trim(); if(/^\d{5,6}$/.test(s)) return s; return '—'; }
window.getMoveNo = getMoveNo;

function getFormType(t){
  if(!t) return '';
  var f = String(t.formType||t.moveType||t.type||'').toLowerCase();
  if(f==='tasrif'||f==='exchange'||f==='تصريف') return 'tasrif';
  if(f==='hawala'||f==='حوالة') return 'hawala';
  if(f==='taslim'||f==='تسليم') return 'taslim';
  if(f==='in'||f==='وارد') return 'in';
  if(f==='out'||f==='صادر') return 'out';
  return f;
}
window.getFormType = getFormType;
function isTasrifTx(t){ return getFormType(t)==='tasrif' || !!(t && (t.currency2||t.curr2||t.toCurrency) && String(t.bayan||'').indexOf('تصريف')!==-1); }
function isHawalaTx(t){ return getFormType(t)==='hawala' || !!(t && String(t.bayan||'').indexOf('حوالة')!==-1); }
function isTaslimTx(t){ return getFormType(t)==='taslim' || !!(t && (t.fromTaslim===true||t.isTaslim===true||t.source==='taslim')); }
window.isTasrifTx = isTasrifTx; window.isHawalaTx = isHawalaTx; window.isTaslimTx = isTaslimTx;
function isCancelledTx(t){ return !!(t && (t.cancelled===true||t.isCancelled===true||t.status==='cancelled')); }
window.isCancelled = isCancelledTx;
function isInType(t){ if(!t) return true; var f=getFormType(t); if(f==='in') return true; if(f==='out') return false; return Number(t.wared||t.incoming||0)>0; }
window.isInType = isInType;
function getAmount(t){ return parseAmount(t.amount!=null&&t.amount!==''?t.amount:(Number(t.wared)>0?t.wared:(Number(t.sader)>0?t.sader:(Number(t.incoming)>0?t.incoming:t.outgoing)))); }
window.getAmount = getAmount;
function getAmount2(t){ return parseAmount(t.amount2!=null&&t.amount2!==''?t.amount2:(t.amt2!=null?t.amt2:(t.toAmount!=null?t.toAmount:0))); }
window.getAmount2 = getAmount2;
function isLockedTx(t){ return isTaslimTx(t) && !!(t.feesWithdrawn||t.feesPaid||t.feesSettled); }
window.isLockedTx = isLockedTx;

function getClientBalance(clientId){
  var all = getAllLocalTransactions(); var bal = {};
  function add(curr, v){ if(!curr) return; bal[curr]=(bal[curr]||0)+v; }
  all.forEach(function(t){
    if(isCancelledTx(t)) return;
    var cid = String(t.client_id!=null?t.client_id:t.clientId);
    var cid2 = String(t.client_id2!=null?t.client_id2:t.clientId2);
    var me = String(clientId);
    var f = getFormType(t);
    if(f==='tasrif'){
      if(cid===me){ add(t.currency, -getAmount(t)); add(t.currency2||t.curr2||t.toCurrency, getAmount2(t)); }
    } else if(f==='hawala'){
      if(cid===me){ add(t.currency, -(getAmount(t)+parseAmount(t.fees||t.fee||0))); }
      if(cid2===me){ add(t.currency2||t.curr2||t.toCurrency, getAmount2(t)); }
    } else if(f==='taslim'){
      if(cid===me){ add(t.currency, -getAmount(t)); }
    } else {
      if(cid===me){ add(t.currency, isInType(t)?getAmount(t):-getAmount(t)); }
    }
  });
  return bal;
}
window.getClientBalance = getClientBalance;

function makeQuery(table){
  var filters = [];
  var orderBy = null;
  var key = 'local_transactions';
  if(table === 'clients') key = 'local_clients';
  var q = {};
  q.select = function(){ return q; };
  q.eq = function(col, val){ filters.push([col, val]); return q; };
  q.order = function(col, opt){ orderBy = {col: col, asc: true}; if(opt && opt.ascending === false) orderBy.asc = false; return q; };
  q.limit = function(){ return q; };
  q.maybeSingle = function(){ return q.then(function(r){ return {data: r.data[0] || null}; }); };
  q.insert = function(rows){
    var arr = _get(key, []);
    rows.forEach(function(r){
      r.id = Date.now() + Math.floor(Math.random()*1000);
      if(!r.owner_id) r.owner_id = LOCAL_OWNER;
      if(key==='local_transactions' && !r.moveNo && !r.move_no){ var mn = nextMoveNo(); r.moveNo = mn; r.move_no = mn; }
      if(key==='local_transactions'){ if(r.currency2==null) r.currency2=''; if(r.amount2==null) r.amount2=0; }
      arr.push(r);
    });
    _set(key, arr);
    return Promise.resolve({data: rows, error: null});
  };
  q.update = function(data){
    var arr = _get(key, []);
    arr = arr.map(function(row){
      var ok = true;
      filters.forEach(function(f){ if(String(row[f[0]]) !== String(f[1])) ok = false; });
      if(ok) return Object.assign({}, row, data);
      return row;
    });
    _set(key, arr);
    return Promise.resolve({data: [], error: null});
  };
  q.then = function(resolve){
    var arr = _get(key, []);
    filters.forEach(function(f){ arr = arr.filter(function(row){ return String(row[f[0]]) === String(f[1]); }); });
    if(orderBy){ arr = arr.slice().sort(function(a,b){ if(orderBy.asc) return a[orderBy.col] - b[orderBy.col]; return b[orderBy.col] - a[orderBy.col]; }); }
    resolve({data: arr, error: null});
  };
  return q;
}
window.supabaseClient = {};
window.supabaseClient.auth = {};
window.supabaseClient.auth.getSession = async function(){ return {data: {session: {user: {id: LOCAL_OWNER}}}}; };
window.supabaseClient.auth.getUser = async function(){ return {data: {user: {id: LOCAL_OWNER}}}; };
window.supabaseClient.from = function(table){ return makeQuery(table); };

function todayStr(){
  var d = new Date();
  var y = d.getFullYear();
  var m = String(d.getMonth()+1).padStart(2,'0');
  var dd = String(d.getDate()).padStart(2,'0');
  return y + '-' + m + '-' + dd;
}
function parseAmount(v){
  if(v === null || v === undefined || v === '') return 0;
  var s = String(v).trim();
  var arabic = '٠١٢٣٤٥٦٧٨٩';
  var out = '';
  for(var i=0;i<s.length;i++){ var ch = s[i]; var ai = arabic.indexOf(ch); if(ai >= 0) out += ai; else out += ch; }
  out = out.replace(/,/g,'').replace(/،/g,'').replace(/\s/g,'');
  var parts = out.split('.');
  if(parts.length > 2) out = parts.slice(0,-1).join('') + '.' + parts[parts.length-1];
  var n = Number(out);
  return isNaN(n) ? 0 : n;
}
function getMyCurrencies(){
  var my = sbNormCurr(_get('my_currencies', null));
  if(my) return my;
  return [{name:'دولار أمريكي', code:'USD'},{name:'ليرة سورية', code:'SYP'},{name:'ليرة تركية', code:'TRY'}];
}
function fillCurrencySelect(sel){
  if(!sel) return;
  var my = getMyCurrencies();
  var old = sel.value;
  var html = '';
  my.forEach(function(c){ html += '<option value="' + c.code + '">' + c.name + ' - ' + c.code + '</option>'; });
  sel.innerHTML = html;
  if(old) sel.value = old;
}
function fmtBal(v){
  var t = '';
  if(v > 0) t = 'له';
  if(v < 0) t = 'لنا';
  if(v === 0) t = 'خالص';
  return Math.abs(v) + ' ' + t;
}
function isZabounTx(t){
  if(!t) return false;
  if(t.source==='zaboun' || t.isZaboun===true || t.isCash===true) return true;
  if(t.client_id===0 || t.client_id==='0' || t.clientId===0) return true;
  if(t.client_name==='زبون' || t.clientName==='زبون') return true;
  var b=String(t.bayan||'')+' | '+String(t.description||'');
  if(b.indexOf('من زبون')!==-1 || b.indexOf('لزبون')!==-1 || b.indexOf('زبون')!==-1) return true;
  return false;
}
function getClientNameById(id, clientsMap){
  if(id==null||id===''||id===0||id==='0') return '';
  if(clientsMap && clientsMap[id]) return clientsMap[id];
  var all = _get('local_clients', []);
  for(var i=0;i<all.length;i++){ if(String(all[i].id)===String(id)) return all[i].name||all[i].clientName||('عميل '+id); }
  return 'عميل '+id;
}
function getTasarifLabel(tOrGroup){
  var arr = Array.isArray(tOrGroup) ? tOrGroup : [tOrGroup];
  var zab = arr.some(function(t){ return isZabounTx(t); });
  if(zab) return 'تصريف من زبون';
  for(var i=0;i<arr.length;i++){
    var t=arr[i];
    var cid = t.client_id!=null ? t.client_id : t.clientId;
    var nm = t.client_name || t.clientName || getClientNameById(cid);
    if(nm && nm!=='زبون') return 'تصريف من '+nm;
  }
  return 'تصريف';
}

(function(){
  var st = document.createElement('style');
  st.textContent = `
.commonOverlay{position:fixed;inset:0;background:transparent !important;display:none;align-items:center;justify-content:center;flex-direction:column;gap:16px;z-index:50000}
.commonOverlay.show{display:flex}
.commonBox{background:transparent !important;box-shadow:none !important;width:180px;height:180px;display:flex;align-items:center;justify-content:center;flex-direction:column;transform:scale(.5);opacity:0;transition:all .25s ease}
.commonOverlay.show .commonBox{transform:scale(1);opacity:1}
.commonCircle{stroke-width:6;fill:none;stroke-dasharray:290;stroke-dashoffset:290;stroke-linecap:round}
.commonLine,.commonLine2{stroke-width:10;fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:80;stroke-dashoffset:80}
.commonOverlay.show .commonCircle{animation:commonDrawCircle .6s ease forwards}
.commonOverlay.show .commonLine{animation:commonDrawCheck .4s .5s ease forwards}
.commonOverlay.show .commonLine2{animation:commonDrawCheck .4s .75s ease forwards}
@keyframes commonDrawCircle{to{stroke-dashoffset:0}}
@keyframes commonDrawCheck{to{stroke-dashoffset:0}}
#commonConfirmBtns{display:none;gap:14px}
#commonConfirmBtns button{width:64px;height:64px;border-radius:50%;font-size:28px;padding:0;display:flex;align-items:center;justify-content:center;border:none;cursor:pointer}
#commonConfirmYes{background:#16a34a !important;color:#fff !important}
#commonConfirmNo{background:#e2e8f0 !important;color:#333 !important}
.commonProfitCard{background:#fff;border-radius:12px;padding:14px;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.06);min-width:140px;flex:1}
.commonProfitCard b{font-size:18px;display:block}
.commonProfitCard small{color:#64748b}
.commonProfitSplit{display:flex;gap:6px;margin-top:8px}
.commonProfitSplit .commonEval{flex:1;font-size:14px;font-weight:800;padding:6px;border-radius:8px}
.commonProfitSplit .commonEval.profit{background:#dcfce7;color:#166534}
.commonProfitSplit .commonEval.loss{background:#fee2e2;color:#991b1b}
.commonProfitTotal{margin-top:6px;font-size:14px;font-weight:800;padding:6px;border-radius:8px}
.commonProfitTotal.profit{background:#dcfce7;color:#166534}
.commonProfitTotal.loss{background:#fee2e2;color:#991b1b}
.commonWarnText{margin-top:10px;background:#fff;padding:10px 16px;border-radius:10px;font-size:17px;font-weight:800;color:#991b1b;text-align:center;box-shadow:0 4px 20px rgba(0,0,0,.15)}
`;
  document.head.appendChild(st);
  if(!document.getElementById('commonOverlay')){
    var html = '<div id="commonOverlay" class="commonOverlay"><div class="commonBox" id="commonBoxContent"></div><div id="commonConfirmBtns"><button id="commonConfirmYes">✓</button><button id="commonConfirmNo">✕</button></div></div>';
    document.body.insertAdjacentHTML('beforeend', html);
  }
})();

function buildCommonSvg(type){
  var color='#16a34a'; var inner='';
  if(type==='success'){ color='#16a34a'; inner='<path class="commonLine" d="M30 52 L45 66 L72 34" stroke="'+color+'"/>'; }
  else if(type==='error'){ color='#dc2626'; inner='<path class="commonLine" d="M35 35 L65 65" stroke="'+color+'"/><path class="commonLine2" d="M65 35 L35 65" stroke="'+color+'"/>'; }
  else if(type==='warning'){
    color='#f59e0b';
    inner='<path class="commonLine" d="M50 32 L50 58" stroke="'+color+'"/><path class="commonLine2" d="M50 68 L50 70" stroke="'+color+'"/>';
  }
  return '<svg width="180" height="180" viewBox="0 0 100 100"><circle class="commonCircle" cx="50" cy="50" r="46" stroke="'+color+'"/>'+inner+'</svg>';
}

function showCheck(){
  return new Promise(function(resolve){
    var overlay=document.getElementById('commonOverlay');
    if(!overlay){ resolve(true); return; }
    var box=document.getElementById('commonBoxContent');
    var btns=document.getElementById('commonConfirmBtns');
    btns.style.display='none';
    box.style.cssText='';
    overlay.classList.remove('show'); void overlay.offsetWidth;
    box.innerHTML=buildCommonSvg('success');
    overlay.classList.add('show');
    setTimeout(function(){ overlay.classList.remove('show'); resolve(true); },1300);
    overlay.onclick=function(e){ if(e.target===overlay){ overlay.classList.remove('show'); overlay.onclick=null; resolve(true); } };
  });
}
function showSuccess(){ return showCheck(); }

function askConfirm(msg){
  return new Promise(function(resolve){
    var overlay=document.getElementById('commonOverlay');
    var box=document.getElementById('commonBoxContent');
    var btns=document.getElementById('commonConfirmBtns');
    var yes=document.getElementById('commonConfirmYes');
    var no=document.getElementById('commonConfirmNo');
    box.style.cssText='';
    overlay.classList.remove('show'); void overlay.offsetWidth;
    box.innerHTML=buildCommonSvg('warning');
    btns.style.display='flex';
    overlay.classList.add('show');
    var done=function(v){ overlay.classList.remove('show'); btns.style.display='none'; yes.onclick=null; no.onclick=null; overlay.onclick=null; resolve(v); };
    yes.onclick=function(){ done(true); };
    no.onclick=function(){ done(false); };
    overlay.onclick=function(e){ if(e.target===overlay) done(false); };
  });
}

function showWarnMsg(msg){
  return new Promise(function(resolve){
    var overlay=document.getElementById('commonOverlay');
    if(!overlay){ alert(msg); resolve(true); return; }
    var box=document.getElementById('commonBoxContent');
    var btns=document.getElementById('commonConfirmBtns');
    btns.style.display='none';
    overlay.classList.remove('show'); void overlay.offsetWidth;
    box.style.cssText='width:auto;height:auto;min-width:260px;max-width:90vw;background:#fff !important;border-radius:16px;padding:16px 20px;box-shadow:0 10px 30px rgba(0,0,0,.25);display:flex;align-items:center;gap:12px;transform:scale(.9);opacity:1;';
    box.innerHTML = '<div style="width:48px;height:48px;min-width:48px;border-radius:50%;background:#fef3c7;display:flex;align-items:center;justify-content:center;font-size:26px">⚠️</div>'
      + '<div style="font-size:18px;font-weight:800;color:#111;line-height:1.4;text-align:right">'+msg+'</div>';
    overlay.classList.add('show');
    overlay.style.background='rgba(0,0,0,.25)';
    setTimeout(function(){ overlay.classList.remove('show'); overlay.style.background='transparent'; box.style.cssText=''; resolve(true); },1800);
    overlay.onclick=function(e){
      if(e.target===overlay){ overlay.classList.remove('show'); overlay.style.background='transparent'; box.style.cssText=''; overlay.onclick=null; resolve(true); }
    };
  });
}
function showWarning(){ return showWarnMsg(''); }
function showErrorMsg(msg){ return showWarnMsg(msg); }
function showAlertMsg(msg){ return showWarnMsg(msg); }
function showIcon(type){ if(type==='warning') return showWarnMsg(''); return showCheck(); }
window.showWarnMsg = showWarnMsg;
window.showErrorMsg = showWarnMsg;

function buildProfitCard(opts){
  var v=opts.total||0, vc=opts.client||0, vz=opts.zaboun||0;
  var cls=v>=0?'profit':'loss', clsC=vc>=0?'profit':'loss', clsZ=vz>=0?'profit':'loss';
  var label=v>=0?'✅ ربح':'❌ خسارة';
  function fmt(n){ return Number(n||0).toLocaleString(undefined,{maximumFractionDigits:2}); }
  return '<div class="commonProfitCard">'
    +'<b>'+fmt(v)+' '+opts.currLabel+'</b>'
    +'<small>ربح التصريف الكلي - '+opts.currLabel+'</small>'
    +'<div class="commonProfitSplit">'
    +'<div class="commonEval '+clsC+'">👤 عملاء<br>'+fmt(vc)+' '+opts.currLabel+'<br><span style="font-size:12px;font-weight:600">= '+fmt(opts.evalClient)+' '+opts.evalCurrLabel+'</span></div>'
    +'<div class="commonEval '+clsZ+'">💵 زباين<br>'+fmt(vz)+' '+opts.currLabel+'<br><span style="font-size:12px;font-weight:600">= '+fmt(opts.evalZaboun)+' '+opts.evalCurrLabel+'</span></div>'
    +'</div>'
    +'<div class="commonProfitTotal '+cls+'">'+label+' الكلي تقيمه = '+fmt(opts.evalTotal)+' '+opts.evalCurrLabel+'</div></div>';
}
function showToast(msg){
  var t = document.getElementById('toast');
  if(!t){ alert(msg); return; }
  t.innerText = msg;
  t.style.display = 'block';
  setTimeout(function(){ t.style.display = 'none'; }, 2000);
}
async function loadClientsInto(sel){
  if(!sel) return;
  var res = await supabaseClient.from('clients').select('*').order('id', {ascending:false});
  var all = res.data || [];
  var html = '<option value="">-- اختار العميل --</option>';
  all.forEach(function(c){ html += '<option value="' + c.id + '">' + c.name + '</option>'; });
  sel.innerHTML = html;
}
async function getTxForClient(clientId){
  if(!clientId) return [];
  var q = supabaseClient.from('transactions').select('*').eq('client_id', clientId);
  q = q.eq('owner_id', LOCAL_OWNER);
  var res = await q.order('id', {ascending:true});
  return res.data || [];
}
function getBalForList(list, curr){
  var bal = 0;
  list.forEach(function(t){
    if(isCancelledTx(t)) return;
    var f = getFormType(t);
    if(f==='tasrif'){ if(t.currency===curr) bal -= getAmount(t); if((t.currency2||t.curr2||t.toCurrency)===curr) bal += getAmount2(t); }
    else if(f==='hawala'){ if(t.currency===curr) bal -= getAmount(t); if((t.currency2||t.curr2||t.toCurrency)===curr) bal += getAmount2(t); }
    else if(f==='taslim'){ if(t.currency===curr) bal -= getAmount(t); }
    else if(t.currency===curr){ bal += isInType(t)?getAmount(t):-getAmount(t); }
  });
  return bal;
}