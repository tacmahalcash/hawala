// header.js - مركزي - غير اللون هون بس - بتتغير كل الصفحات
var HEADER_COLOR = '#0F766E';
var DAFTAR_URL = '../daftar/';
var HAWALAT_URL = '../hawala/';
var ADMIN_EMAIL = 'anwar.abrash@gmail.com';

// ===== صيغة مطابقة الواتساب =====
function waGreeting(){ return localStorage.getItem('wa_greeting') || 'السلام عليكم ورحمة الله وبركاته'; }
function waClosing(){ return localStorage.getItem('wa_closing') || 'يرجى الرد على المطابقة وتأكيدها'; }
function waDateTime(){
  var d=new Date(), p=function(n){return String(n).padStart(2,'0');};
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());
}
function waFlag(c){
  var f={'USD':'🇺🇸','EUR':'🇪🇺','TRY':'🇹🇷','SYP':'🇸🇾','SAR':'🇸🇦','AED':'🇦🇪','GBP':'🇬🇧','KWD':'🇰🇼','QAR':'🇶🇦','JOD':'🇯🇴','EGP':'🇪🇬'};
  return f[c]||'💱';
}
function waEvalCurr(){ return localStorage.getItem('tasrif_eval_curr')||'USD'; }
function waLatestValueFor(code,base){
  var val=0,rates=[];
  try{ rates=JSON.parse(localStorage.getItem('market_rates')||'[]'); }catch(e){}
  rates.slice().sort(function(a,b){return String(a.dt).localeCompare(String(b.dt));}).forEach(function(r){
    if(!r||!r.rates)return;
    if(r.base===base&&r.rates[code])val=Number(r.rates[code]);
    if(r.base!==base&&r.rates[base]){
      if(r.rates[code])val=Number(r.rates[code])/Number(r.rates[base]);
      if(code===r.base)val=1/Number(r.rates[base]);
    }
  });
  return val;
}
function waConvertToEval(amt,from,evalCurr){
  if(!amt||from===evalCurr)return amt;
  var v=waLatestValueFor(from,evalCurr);
  return v?amt/v:0;
}
// amount: موجب = مدين لنا ، سالب = دائن علينا
function buildWhatsAppMatch(o){
  o=o||{};
  var company=o.company||localStorage.getItem('currentUser')||'';
  var amount=Number(o.amount||0);
  var dir=amount===0?'خالص':amount>0?'مدين لنا':'دائن علينا';
  var cur=o.currency||'دولار';
  var line=cur+' '+Math.abs(amount).toLocaleString('en-US')+' '+dir;
  return [waGreeting(),'',
    '🔸 '+company+' 🔸','',
    '⚖️ مطابقة رصيد ⚖️','',
    'الحساب ( '+(o.accountName||'')+' )','',
    '*تاريخ المطابقة📆*','',waDateTime(),'',
    '💎💎💎💎💎💎💎','',
    '*'+waFlag(o.currencyCode||'USD')+line+'*','',
    '🔶 الرصيد المقوم 🔶','',
    '*《 '+line+' 》💲*','',
    '💎💎💎💎💎💎💎','',
    '*'+waClosing()+'*'].join('\n');
}
function sendWhatsAppMatch(phone,o){
  var msg=buildWhatsAppMatch(o);
  var num=String(phone||'').replace(/[^\d]/g,'');
  var url=num ? 'https://wa.me/'+num+'?text='+encodeURIComponent(msg)
              : 'https://wa.me/?text='+encodeURIComponent(msg);
  window.open(url,'_blank');
}
function openWaFormula(){
  var old=document.getElementById('waFormulaBox'); if(old) old.remove();
  var box=document.createElement('div');
  box.id='waFormulaBox';
  box.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:10002;display:flex;align-items:center;justify-content:center;direction:rtl';
  box.innerHTML='<div style="background:#fff;width:92vw;max-width:400px;border-radius:16px;padding:18px;box-sizing:border-box;max-height:92vh;overflow:auto">'
    +'<div style="font-size:20px;font-weight:900;margin-bottom:12px">صيغة المطابقة</div>'
    +'<label style="font-weight:bold">التحية</label>'
    +'<input id="waGreetingInput" style="width:100%;padding:12px;margin:6px 0 14px;border:1px solid #ccc;border-radius:10px;font-size:17px;box-sizing:border-box">'
    +'<label style="font-weight:bold">القفلة</label>'
    +'<input id="waClosingInput" style="width:100%;padding:12px;margin:6px 0 14px;border:1px solid #ccc;border-radius:10px;font-size:17px;box-sizing:border-box">'
    +'<div style="background:#f1f5f9;border-radius:10px;padding:12px;white-space:pre-line;margin-bottom:14px" id="waPreview"></div>'
    +'<button id="waSaveBtn" style="width:100%;padding:13px;border:none;border-radius:10px;background:'+HEADER_COLOR+';color:#fff;font-size:18px;font-weight:900;cursor:pointer">حفظ</button>'
    +'<button id="waCancelBtn" style="width:100%;padding:11px;border:none;border-radius:10px;background:#eee;font-size:17px;font-weight:bold;cursor:pointer;margin-top:8px">إلغاء</button>'
    +'</div>';
  document.body.appendChild(box);
  var g=document.getElementById('waGreetingInput'), c=document.getElementById('waClosingInput');
  g.value=waGreeting(); c.value=waClosing();
  function preview(){
    localStorage.setItem('wa_greeting',g.value.trim());
    localStorage.setItem('wa_closing',c.value.trim());
    var clientName='';
    try{ clientName=(typeof currentClient!=='undefined'&&currentClient&&currentClient.name)||localStorage.getItem('currentClientName')||''; }catch(e){}
    document.getElementById('waPreview').textContent=
      buildWhatsAppMatch({accountName:clientName||'اسم العميل',amount:500,currency:'دولار',currencyCode:'USD'});
  }
  g.oninput=preview; c.oninput=preview; preview();
  document.getElementById('waSaveBtn').onclick=function(){ preview(); box.remove(); };
  document.getElementById('waCancelBtn').onclick=function(){ box.remove(); };
  box.onclick=function(e){ if(e.target===box) box.remove(); };
}
// ===== نهاية صيغة الواتساب =====

(function(){
  var css = ""
    + "body{padding-top:60px!important;padding-bottom:50px!important}"
    + "#header{position:fixed!important;top:0!important;left:0!important;right:0!important;width:100%!important;height:60px!important;z-index:9999!important}"
    + ".topBar{position:fixed!important;top:0!important;left:0!important;right:0!important;width:100%!important;height:60px!important;min-height:60px!important;z-index:9999!important;background:"+HEADER_COLOR+"!important;color:#fff!important;padding:0 8px!important;display:flex!important;justify-content:space-between!important;align-items:center!important;gap:6px!important;box-sizing:border-box!important;flex-wrap:nowrap!important}"
    + ".topBar #topDate{flex:none!important;white-space:nowrap!important;font-size:14px!important}"
    + ".logoutBtn{width:38px!important;height:38px!important;min-width:38px!important;flex:none!important;background:"+HEADER_COLOR+"!important;border:none!important;cursor:pointer!important;padding:0!important;margin:0!important;border-radius:50%!important;display:flex!important;align-items:center!important;justify-content:center!important}"
    + ".logoutBtn svg{width:28px!important;height:40px!important}"
    + "#daftarGoBtn{width:42px!important;height:42px!important;min-width:42px!important;flex:none!important;background:#fff!important;border:none!important;cursor:pointer!important;padding:0!important;margin:0!important;border-radius:50%!important;font-size:22px!important;align-items:center!important;justify-content:center!important}"
    + ".userName{white-space:nowrap!important;font-size:15px!important;background:#fff!important;color:"+HEADER_COLOR+"!important;padding:5px 8px!important;border-radius:20px!important;display:flex!important;gap:6px!important;align-items:center!important;direction:ltr!important;position:relative!important;flex:0 1 auto!important;min-width:0!important;max-width:62vw!important;overflow:visible!important;box-sizing:border-box!important}"
    + "#headerUserName{overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;max-width:140px!important}"
    + ".userIdBadge{background:"+HEADER_COLOR+"!important;color:#fff!important;font-size:12px!important;padding:3px 8px!important;border-radius:20px!important;font-weight:900!important;flex:none!important;white-space:nowrap!important}"
    + ".userIdBadge:empty{display:none!important}"
    + ".adminBtn{width:30px!important;height:30px!important;min-width:30px!important;flex:none!important;background:"+HEADER_COLOR+"!important;color:#fff!important;border:none!important;border-radius:50%!important;font-size:20px!important;display:flex!important;align-items:center!important;justify-content:center!important;cursor:pointer!important}"
    + ".menuBox{display:none;position:fixed!important;top:60px!important;right:8px!important;left:auto!important;background:#fff;color:#111;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.25);width:220px;max-width:90vw;overflow:hidden;text-align:right;z-index:10001!important;direction:rtl}"
    + ".menuBox div{padding:14px 16px;border-bottom:1px solid #eee;font-size:18px;font-weight:bold;cursor:pointer}"
    + "@media(max-width:600px){.topBar #topDate{display:none!important}.userName{max-width:calc(100vw - 110px)!important}#headerUserName{max-width:90px!important}}";
  try{
    var old=document.querySelector('style[data-header]');
    if(old) old.remove();
    var st=document.createElement('style');
    st.setAttribute('data-header','1');
    st.textContent=css;
    document.head.appendChild(st);
  }catch(e){}
  function sessionEmail(){
    try{ var s=JSON.parse(localStorage.getItem('sb_session')||'null'); return ((s&&s.user&&s.user.email)||'').trim().toLowerCase(); }catch(e){ return ''; }
  }
  function isEmployeeHere(){
    try{ var s=JSON.parse(localStorage.getItem('sb_session')||'null');
      return !!((s&&(s.is_employee||s.employee_name||s.employeeName||s.role==='employee'))||localStorage.getItem('employeeName')||localStorage.getItem('isEmployee')==='1');
    }catch(e){ return false; }
  }
  function isAdminHere(){
    if(isEmployeeHere()) return false;
    var em=sessionEmail();
    if(em) return em===ADMIN_EMAIL;
    return localStorage.getItem('isAdminApp')==='1';
  }
  function showSwitchBtn(){
    var admin=isAdminHere();
    var sw=document.getElementById('daftarGoBtn');
    if(sw) sw.style.setProperty('display',admin?'flex':'none','important');
    var sw2=document.getElementById('daftarGoMenu');
    if(sw2) sw2.style.setProperty('display',admin?'block':'none','important');
  }
  function keepSwitchBtn(){ showSwitchBtn(); }
  function showName(n,num){
    try{
      var a=document.getElementById('headerUserName'), b=document.getElementById('headerUserId');
      var x=n||localStorage.getItem('currentUser')||'ضيف';
      if(a) a.textContent=x;
      if(b){
        var f=num||localStorage.getItem('currentUserNumber');
        if(f){ b.textContent='ID '+f; b.style.display='inline-block'; }
        else { b.textContent=''; b.style.display='none'; }
      }
    }catch(e){}
  }
  async function loadFromDB(){
    try{
      showSwitchBtn();
      if(sessionEmail()===ADMIN_EMAIL) localStorage.setItem('isAdminApp','1');
      else if(sessionEmail()) localStorage.removeItem('isAdminApp');
      showSwitchBtn();
      if(!window.supabaseClient) return;
      var r=await supabaseClient.auth.getUser(), user=r&&r.data&&r.data.user;
      if(!user) return;
      if((user.email||'').toLowerCase().trim()===ADMIN_EMAIL){ localStorage.setItem('isAdminApp','1'); showSwitchBtn(); }
      var res=await supabaseClient.from('profiles').select('username,user_number,email').eq('id',user.id).maybeSingle();
      var data=res&&res.data;
      if(!data&&user.email){
        var r2=await supabaseClient.from('profiles').select('username,user_number,email').eq('email',user.email).maybeSingle();
        data=r2&&r2.data;
      }
      if(data){
        if(data.username) localStorage.setItem('currentUser',data.username);
        if(data.user_number) localStorage.setItem('currentUserNumber',data.user_number);
        showName(data.username,data.user_number); keepSwitchBtn();
      }
    }catch(e){}
  }
  function build(){
    try{
      var holder=document.getElementById('header');
      if(!holder) return false;
      if(holder.getAttribute('data-built')==='1' && document.getElementById('adminLinkBtn')) return true;
      holder.setAttribute('data-built','1');
      holder.innerHTML='<div class="topBar"><span class="userName"><span id="headerUserName">...</span><span class="userIdBadge" id="headerUserId"></span><button id="adminLinkBtn" class="adminBtn">⋮</button></span><div id="menuBox" class="menuBox"><div onclick="location.href=\'currencies.html\'">العملات</div><div onclick="openWaFormula()">صيغة المطابقة</div><div onclick="location.href=\'add-employee.html\'"> اضافة موظف</div><div onclick="hawalaBackupsMenu()">استعادة النسخة الاحتياطية</div><div onclick="location.href=\'reset-password.html\'">تغيير كلمة السر</div><div onclick="location.href=\'admin.html\'">حزمة الاشتراك</div></div><span id="topDate"></span><span style="display:flex;align-items:center;gap:6px;flex:none"><button id="daftarGoBtn" title="الانتقال للدفتر" style="display:none" onclick="location.href=DAFTAR_URL">📒</button><button class="logoutBtn" onclick="logout()"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round"><path d="M12 2.5 L12 9.5" stroke="#1e293b" stroke-width="2.6"/><path d="M18.2 6.2 A8 8 0 1 1 5.8 6.2" stroke="#dc2626" stroke-width="2.6"/></svg></button></span></div>';
      showName();
      if(isEmployeeHere()){
        var _mbox=document.getElementById('menuBox'); if(_mbox)_mbox.remove();
        var _abtn=document.getElementById('adminLinkBtn'); if(_abtn)_abtn.remove();
      }
      keepSwitchBtn(); loadFromDB();
      [600,1500,3000].forEach(function(ms){ setTimeout(loadFromDB,ms); });
      setInterval(keepSwitchBtn,1000);
      var d=new Date(), td=document.getElementById('topDate');
      if(td) td.innerText=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      var mb=document.getElementById('adminLinkBtn'), mbox=document.getElementById('menuBox');
      if(mb&&mbox){
        mb.onclick=function(e){ e.stopPropagation(); mbox.style.display=mbox.style.display==='block'?'none':'block'; };
        document.addEventListener('click',function(){ mbox.style.display='none'; });
        mbox.onclick=function(e){ e.stopPropagation(); };
      }
      return true;
    }catch(e){ return false; }
  }
  function tryBuild(n){ if(build()) return; if(n<5) setTimeout(function(){ tryBuild(n+1); },300); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ tryBuild(0); });
  else tryBuild(0);
  window.addEventListener('load',function(){ tryBuild(0); });
})();
// ===== قائمة استعادة النسخة الاحتياطية والاسترجاع =====
function hawalaBackupsMenu(){
  var mbox=document.getElementById('menuBox');
  if(mbox)mbox.style.display='none';
  var old=document.getElementById('backupBox');
  if(old)old.remove();
  var d=document.createElement('div');
  d.id='backupBox';
  d.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.6);z-index:1000002;display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl';
  d.innerHTML='<div style="background:#fff;border-radius:16px;max-width:420px;width:100%;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.35)">'
    +'<div style="background:'+HEADER_COLOR+';color:#fff;padding:16px;font-size:20px;font-weight:900;text-align:center">استعادة النسخة الاحتياطية</div>'
    +'<div id="backupRows"><div style="padding:20px;font-size:17px;font-weight:bold;color:#475569;text-align:center">جاري التحميل...</div></div>'
    +'<button id="backupClose" style="width:100%;padding:14px;border:0;background:#e2e8f0;color:#111;font-size:18px;font-weight:900;cursor:pointer;font-family:system-ui">إغلاق</button>'
    +'</div>';
  document.body.appendChild(d);
  document.getElementById('backupClose').onclick=function(){d.remove()};
  d.onclick=function(e){if(e.target===d)d.remove()};
  function fill(days){
    var box=document.getElementById('backupRows');
    if(!box)return;
    if(!days||!days.length){
      box.innerHTML='<div style="padding:20px;font-size:17px;font-weight:bold;color:#475569;text-align:center">ما في نسخ محفوظة بعد</div>';
      return;
    }
    box.innerHTML='<div style="padding:10px 16px;font-size:15px;font-weight:700;color:#475569;text-align:center">اضغط عالتاريخ مشان ترجع لنسخة هاليوم</div>'
      +days.map(function(day){
        return '<div data-day="'+day+'" style="padding:14px 16px;border-bottom:1px solid #eee;font-size:18px;font-weight:bold;cursor:pointer;display:flex;justify-content:space-between"><span>نسخة '+day+'</span><span>↩️</span></div>';
      }).join('');
    box.querySelectorAll('[data-day]').forEach(function(row){
      row.onclick=function(){
        var day=row.getAttribute('data-day');
        d.remove();
        var go=function(){
          hawalaRestoreBackup(day).then(function(ok){
            if(ok){if(window.showWarnMsg)showWarnMsg('عم يسترجع نسخة '+day)}
            else if(window.showWarnMsg)showWarnMsg('ما زبط الاسترجاع، حاول مرة تانية');
          });
        };
        if(window.askConfirm)askConfirm('ترجع لنسخة '+day+'؟').then(function(yes){if(yes)go()});
        else if(confirm('ترجع لنسخة '+day+'؟'))go();
      };
    });
  }
  if(window.__hawalaOffline){fill([]);return}
  if(!window.hawalaListBackups){fill([]);return}
  var done=false;
  setTimeout(function(){if(!done){done=true;fill([])}},6000);
  hawalaListBackups().then(function(days){
    if(done)return;done=true;fill(days);
  },function(){
    if(done)return;done=true;fill([]);
  });
}
async function logout(){
  try{ localStorage.setItem('justLoggedOut','1'); }catch(e){}
  try{ if(window.supabaseClient) await supabaseClient.auth.signOut(); }catch(e){}
  try{ sessionStorage.clear(); localStorage.removeItem('appStarted'); localStorage.removeItem('currentUser'); localStorage.removeItem('currentUserNumber'); localStorage.removeItem('isAdminApp'); }catch(e){}
  location.replace('login.html');
}