// header.js - مركزي - غير اللون هون بس - بتتغير كل الصفحات
var HEADER_COLOR = '#0F766E';
var DAFTAR_URL = '../daftar/';
var HAWALAT_URL = '../hawala/';
var ADMIN_EMAIL = 'anwar.abrash@gmail.com';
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
    try{
      var s=JSON.parse(localStorage.getItem('sb_session')||'null');
      return ((s&&s.user&&s.user.email)||'').trim().toLowerCase();
    }catch(e){ return ''; }
  }
  function isEmployeeHere(){
    try{
      var s=JSON.parse(localStorage.getItem('sb_session')||'null');
      return !!((s&&(s.is_employee||s.employee_name||s.employeeName||s.role==='employee'))
        ||localStorage.getItem('employeeName')
        ||localStorage.getItem('isEmployee')==='1');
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
      var a=document.getElementById('headerUserName');
      var b=document.getElementById('headerUserId');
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
      var r=await supabaseClient.auth.getUser();
      var user=r&&r.data&&r.data.user;
      if(!user) return;
      if((user.email||'').toLowerCase().trim()===ADMIN_EMAIL){
        localStorage.setItem('isAdminApp','1');
        showSwitchBtn();
      }
      var res=await supabaseClient.from('profiles').select('username,user_number,email').eq('id',user.id).maybeSingle();
      var data=res&&res.data;
      if(!data&&user.email){
        var r2=await supabaseClient.from('profiles').select('username,user_number,email').eq('email',user.email).maybeSingle();
        data=r2&&r2.data;
      }
      if(data){
        if(data.username) localStorage.setItem('currentUser',data.username);
        if(data.user_number) localStorage.setItem('currentUserNumber',data.user_number);
        showName(data.username,data.user_number);
        keepSwitchBtn();
      }
    }catch(e){}
  }
  function build(){
    try{
      var holder=document.getElementById('header');
      if(!holder) return false;
      if(holder.getAttribute('data-built')==='1' && document.getElementById('adminLinkBtn')) return true;
      holder.setAttribute('data-built','1');
      holder.innerHTML='<div class="topBar"><span class="userName"><span id="headerUserName">...</span><span class="userIdBadge" id="headerUserId"></span><button id="adminLinkBtn" class="adminBtn">⋮</button></span><div id="menuBox" class="menuBox"><div onclick="location.href=\'currencies.html\'">العملات</div><div onclick="location.href=\'add-employee.html\'"> اضافة موظف</div><div onclick="location.href=\'reset-password.html\'">تغيير كلمة السر</div><div onclick="location.href=\'admin.html\'">حزمة الاشتراك</div></div><span id="topDate"></span><span style="display:flex;align-items:center;gap:6px;flex:none"><button id="daftarGoBtn" title="الانتقال للدفتر" style="display:none" onclick="location.href=DAFTAR_URL">📒</button><button class="logoutBtn" onclick="logout()"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round"><path d="M12 2.5 L12 9.5" stroke="#1e293b" stroke-width="2.6"/><path d="M18.2 6.2 A8 8 0 1 1 5.8 6.2" stroke="#dc2626" stroke-width="2.6"/></svg></button></span></div>';
      showName();
      if(isEmployeeHere()){
        var _mbox=document.getElementById('menuBox');
        if(_mbox)_mbox.remove();
        var _abtn=document.getElementById('adminLinkBtn');
        if(_abtn)_abtn.remove();
      }
      keepSwitchBtn();
      loadFromDB();
      [600,1500,3000].forEach(function(ms){ setTimeout(loadFromDB,ms); });
      setInterval(keepSwitchBtn,1000);
      var d=new Date();
      var td=document.getElementById('topDate');
      if(td) td.innerText=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      var mb=document.getElementById('adminLinkBtn');
      var mbox=document.getElementById('menuBox');
      if(mb&&mbox){
        mb.onclick=function(e){ e.stopPropagation(); mbox.style.display=mbox.style.display==='block'?'none':'block'; };
        document.addEventListener('click',function(){ mbox.style.display='none'; });
        mbox.onclick=function(e){ e.stopPropagation(); };
      }
      return true;
    }catch(e){ return false; }
  }
  function tryBuild(n){
    if(build()) return;
    if(n<5) setTimeout(function(){ tryBuild(n+1); },300);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ tryBuild(0); });
  else tryBuild(0);
  window.addEventListener('load',function(){ tryBuild(0); });
})();
async function logout(){
  try{ localStorage.setItem('justLoggedOut','1'); }catch(e){}
  try{ if(window.supabaseClient) await supabaseClient.auth.signOut(); }catch(e){}
  try{ sessionStorage.clear(); localStorage.removeItem('appStarted'); localStorage.removeItem('currentUser'); localStorage.removeItem('currentUserNumber'); localStorage.removeItem('isAdminApp'); }catch(e){}
  location.replace('login.html');
}