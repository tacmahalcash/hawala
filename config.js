// config.js - الملف المشترك لكل الصفحات
const SUPABASE_URL = 'https://epiyxiedashqzpltaklc.supabase.co';
const SUPABASE_KEY = 'sb_publishable_H0LgEOQNnPSnVyZaz3PqFA_VXSj4ouQ';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const ADMIN_EMAIL = 'anwar.abrash@gmail.com';
const APP = 'hawalat';

let current = Number(localStorage.getItem('currentClient') || 0) || null;
let currentName = localStorage.getItem('currentClientName') || '';
let editId = null;
let lastTx = [];
let txFilter = 'ALL';
let allBayan = [];

function esc(s){ return String(s||'').replace(/'/g,"").replace(/"/g,''); }
function lab(b){ if(b>0) return 'له'; if(b<0) return 'لنا'; return 'خالص'; }
function setBal(id,b){ let el=document.getElementById(id); if(!el) return; el.innerText=b+' '+lab(b); el.style.color=b>0?'#dc2626':b<0?'#16a34a':'#000'; }
function showToast(msg){ let t=document.getElementById('toast'); if(!t) return alert(msg); t.innerText=msg; t.style.display='block'; setTimeout(()=>{ t.style.display='none'; },2500); }
function todayStr(){ return new Date().toISOString().slice(0,10); }
function currName(c){ return c=='USD'?'دولار':c=='SYP'?'سوري':'تركي'; }
function N(t){ return { id:t.id, bayan:t.bayan||t.note||t.description||'', wared:Number(t.wared ?? t.incoming ?? 0), sader:Number(t.sader ?? t.outgoing ?? 0), date:String(t.date||t.created_at||'').slice(0,10), currency:t.currency||'USD' }; }
function normCurr(c){ c=String(c||'').trim().toLowerCase(); if(c.includes('سوري')||c=='syp') return 'SYP'; if(c.includes('تركي')||c=='try') return 'TRY'; return 'USD'; }
function normDate(d){ if(!d) return new Date().toISOString().slice(0,10); if(typeof d=='number'){ return new Date(Math.round((d-25569)*86400*1000)).toISOString().slice(0,10); } d=String(d).trim(); if(d.includes('/')){ let p=d.split('/'); if(p[0].length==4) return d; return p[2]+'-'+p[1].padStart(2,'0')+'-'+p[0].padStart(2,'0'); } return d.slice(0,10); }

function saveCurrent(id,name){
  current=id; currentName=name;
  if(id){ localStorage.setItem('currentClient',id); localStorage.setItem('currentClientName',name); }
  else{ localStorage.removeItem('currentClient'); localStorage.removeItem('currentClientName'); }
}

function buildSvg(type){
  var color='#16a34a'; var inner='';
  if(type==='success'){ color='#16a34a'; inner='<path class="animLine" d="M30 52 L45 66 L72 34" stroke="'+color+'"/>'; }
  else if(type==='error'){ color='#dc2626'; inner='<path class="animLine" d="M35 35 L65 65" stroke="'+color+'"/><path class="animLine2" d="M65 35 L35 65" stroke="'+color+'"/>'; }
  else if(type==='warning'){ color='#f59e0b'; inner='<path class="animLine" d="M50 32 L50 58" stroke="'+color+'"/><path class="animLine2" d="M50 68 L50 70" stroke="'+color+'"/>'; }
  return '<svg width="120" height="120" viewBox="0 0 100 100"><circle class="animCircle" cx="50" cy="50" r="46" stroke="'+color+'"/>'+inner+'</svg>';
}
function showIcon(type){
  return new Promise(function(resolve){
    var ov=document.getElementById('successOverlay');
    if(!ov){ resolve(true); return; }
    var box=document.getElementById('successBoxContent');
    var btns=document.getElementById('confirmBtns');
    if(btns) btns.style.display='none';
    ov.classList.remove('show'); void ov.offsetWidth;
    if(box) box.innerHTML=buildSvg(type||'success');
    ov.classList.add('show');
    setTimeout(function(){ ov.classList.remove('show'); resolve(true); },1300);
    ov.onclick=function(e){ if(e.target===ov){ ov.classList.remove('show'); ov.onclick=null; resolve(true); } };
  });
}
function showCheck(){ return showIcon('success'); }
function showSuccess(){ return showIcon('success'); }
function showDelete(){ return showIcon('error'); }
function showCancel(){ return showIcon('warning'); }
function askConfirm(msg, title){
  return new Promise(function(resolve){
    var overlay=document.getElementById('successOverlay');
    if(!overlay){ resolve(confirm(msg)); return; }
    var box=document.getElementById('successBoxContent');
    var btns=document.getElementById('confirmBtns');
    var yes=document.getElementById('confirmYes');
    var no=document.getElementById('confirmNo');
    overlay.classList.remove('show'); void overlay.offsetWidth;
    box.innerHTML=buildSvg('warning');
    if(btns) btns.style.display='flex';
    overlay.classList.add('show');
    var done=function(v){ overlay.classList.remove('show'); if(btns) btns.style.display='none'; yes.onclick=null; no.onclick=null; overlay.onclick=null; resolve(v); };
    yes.onclick=function(){done(true)};
    no.onclick=function(){done(false)};
    overlay.onclick=function(e){ if(e.target===overlay) done(false); };
  });
}
function showAlertMsg(msg, title){ return showIcon('error'); }
function showWarnMsg(msg){ return showIcon('warning'); }

async function loadTotals(){
  const {data}=await supabaseClient.from('transactions').select('*');
  let bal={USD:0,SYP:0,TRY:0}, w={USD:0,SYP:0,TRY:0}, s={USD:0,SYP:0,TRY:0};
  (data||[]).map(N).forEach(t=>{ if(!(t.currency in w))return; w[t.currency]+=t.wared; s[t.currency]+=t.sader; bal[t.currency]+=t.wared-t.sader; });
  ['t','h'].forEach(p=>{
    setBal(p+'USD',bal.USD); setBal(p+'SYP',bal.SYP); setBal(p+'TRY',bal.TRY);
    let el=document.getElementById(p+'WUSD'); if(el) el.innerText=w.USD;
    el=document.getElementById(p+'SUSD'); if(el) el.innerText=s.USD;
    el=document.getElementById(p+'WSYP'); if(el) el.innerText=w.SYP;
    el=document.getElementById(p+'SSYP'); if(el) el.innerText=s.SYP;
    el=document.getElementById(p+'WTRY'); if(el) el.innerText=w.TRY;
    el=document.getElementById(p+'STRY'); if(el) el.innerText=s.TRY;
  });
}

async function loadAllBayan(){
  const {data}=await supabaseClient.from('transactions').select('bayan,note');
  let vals=[...new Set((data||[]).map(t=>(t.bayan||t.note||'').trim()).filter(v=>v))].sort();
  allBayan=vals;
  let dl=document.getElementById('bayanList');
  if(dl) dl.innerHTML=allBayan.map(v=>`<option value="${esc(v)}">`).join('');
}

// ===== 🔒 حارس الاشتراك =====
async function checkSub(first){
  try{
    var page = location.pathname.split('/').pop().toLowerCase();
    if(page==="" || page==="login.html" || page==="admin.html") return;
    if(first) document.documentElement.style.visibility='hidden';
    var empSession=null;
    try{ empSession=JSON.parse(localStorage.getItem('sb_session')||'null'); }catch(e){}
    var user=null;
    if(empSession && empSession.is_employee && empSession.user){
      user=empSession.user;
    } else {
      var res = await supabaseClient.auth.getUser();
      user = res.data ? res.data.user : null;
    }
    if(!user){ location.replace('login.html'); return; }
    var em = (user.email||'').toLowerCase().trim();
    if(em===ADMIN_EMAIL){
      document.documentElement.style.visibility='visible'; return;
    }
    var r = await supabaseClient.from('subscriptions').select('*')
      .eq('user_id', user.id).eq('app', APP)
      .order('created_at',{ascending:false}).limit(1).maybeSingle();
    if(r.error){ location.replace('admin.html?app='+APP); return; }
    var s = r.data;
    var needPay = false;
    if(!s) needPay = true;
    else if(s.status !== 'active') needPay = true;
    else if(s.plan && !String(s.plan).includes('lifetime') && s.end_date && s.end_date < new Date().toISOString().substring(0,10)) needPay = true;
    if(needPay){ location.replace('admin.html?app='+APP); return; }
    document.documentElement.style.visibility='visible';
  }catch(e){
    if(first) location.replace('admin.html?app='+APP);
  }
}
checkSub(true);
setInterval(function(){ checkSub(false); }, 30000);
window.addEventListener('pageshow', function(e){
  if(e.persisted){ location.reload(); }
});