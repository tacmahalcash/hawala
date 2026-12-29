<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>اشتراكي / لوحة التحكم</title>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<style>
*{box-sizing:border-box}html,body{overflow-x:hidden;max-width:100%}
body{font-family:system-ui;background:#fff;margin:0;padding:0;padding-top:48px;padding-bottom:58px;direction:rtl;text-align:right;font-size:16px;min-height:100dvh}
.wrap{max-width:820px;margin:0 auto;padding:2px 4px;min-height:calc(100dvh - 48px - 58px)}
.card{background:#fff;border-radius:10px;padding:6px;margin-bottom:5px;overflow:hidden;display:flex;flex-direction:column;gap:4px}
h2{margin:2px 0;font-size:17px}h3{margin:2px 0;font-size:17px}
input,select,button{width:100%;padding:8px;margin:3px 0;border:2px solid #ddd;border-radius:8px;font-size:16px;box-sizing:border-box;max-width:100%;font-weight:bold}
button{background:#0f766e;color:#fff;border:none;cursor:pointer}
button.gray{background:#64748b}
.row{display:flex;gap:5px}.row>*{flex:1;min-width:0}
table{width:100%;min-width:760px;border-collapse:collapse;font-size:13px}
th,td{padding:7px 4px;border-bottom:1px solid #eee;text-align:center;white-space:nowrap}
th{background:#0f766e;color:#fff;font-size:13px}td{font-size:13px;font-weight:bold}
.badge{padding:4px 10px;border-radius:20px;font-size:13px;font-weight:bold;color:#fff}
.on{background:#16a34a}.off{background:#dc2626}.life{background:#0f766e}
.smallBtn{width:auto!important;padding:5px 8px!important;font-size:13px!important;margin:0!important}
.center{text-align:center}
.infoRow{display:flex;justify-content:space-between;gap:8px;padding:7px 2px;border-bottom:1px solid #eee;font-size:15px}
.payBox{background:#0f766e;color:#fff;border-radius:10px;padding:8px;text-align:center;margin-top:6px;overflow:hidden}
.payBox .code{font-size:15px;font-weight:900;background:#fff;color:#111;border-radius:8px;padding:8px 6px;margin:7px 0;direction:ltr;word-break:break-all;line-height:1.4}
.pkgRow{display:flex;gap:5px;margin:8px 0}.pkg{flex:1;background:#fff;color:#111;border:3px solid #e2e8f0;border-radius:12px;padding:8px 4px;text-align:center;cursor:pointer;min-width:0}
.pkg.sel{border-color:#0f766e;background:#f0fdfa}
.pkg b{font-size:13px;display:flex;align-items:center;justify-content:center;gap:4px;color:#111;white-space:nowrap}.pkg span{font-size:19px;font-weight:900;color:#0f766e;display:block;margin-top:3px}.pkg small{font-size:11px;color:#64748b;display:block}
.pkgSelInfo{background:#fff;color:#111;border-radius:8px;padding:8px;font-size:15px;font-weight:bold;margin:7px 0}
.switch{position:relative;display:inline-block;width:52px;height:26px;vertical-align:middle;cursor:pointer;flex-shrink:0}
.switch input{opacity:0;width:0;height:0}
.slider{position:absolute;inset:0;background:#dc2626;border-radius:30px;transition:.2s}
.slider:before{position:absolute;content:"";height:20px;width:20px;left:3px;top:3px;background:#fff;border-radius:50%;transition:.2s}
.switch input:checked+.slider{background:#16a34a}
.switch input:checked+.slider:before{transform:translateX(26px)}
.ctlRow{display:flex;align-items:center;justify-content:center;flex-wrap:nowrap}
.ctlRow>*{padding:0 8px;border-right:2px solid #e2e8f0}
.monthCtl{display:flex;align-items:center;gap:3px}
.monthCtl button{width:28px!important;height:28px!important;padding:0!important;font-size:16px!important;border-radius:7px}
.monthCtl span{font-size:12px;font-weight:bold}
.delBtn{background:#fee2e2!important;color:#dc2626!important;padding:6px 8px!important;font-size:13px!important}
.delSep{color:#cbd5e1!important;font-weight:900!important;font-size:18px!important;padding:0 4px!important;border:none!important}
.idCell{font-size:12px;direction:ltr}.emailCell{font-size:12px;direction:ltr}
.pkgCell{font-size:11px!important;color:#334155}.pkgCell .sep{color:#cbd5e1;padding:0 6px;font-weight:900}
th:last-child,td:last-child{min-width:210px}
.tabs{display:flex;gap:6px;margin:6px 0}
.tabs button{flex:1;background:#e2e8f0;color:#0f172a;font-size:17px;padding:12px}
.tabs button.sel{background:#0f766e;color:#fff}
</style>
</head>
<body>
<div id="header"></div>
<script src="header.js"></script>
<div class="wrap">
<div id="userView" style="display:none"><div class="card">
<h2 class="center" id="uTitle">📅 اشتراكي</h2>
<div class="infoRow"><span>اسم المستخدم</span><b id="uName">-</b></div>
<div class="infoRow"><span>الايميل</span><b id="uEmail" style="direction:ltr">-</b></div>
<div class="infoRow"><span>عدد المشتركين</span><b id="uUsers">-</b></div>
<div class="infoRow"><span>تاريخ الاشتراك</span><b id="uStart">-</b></div>
<div class="infoRow"><span>تاريخ الانتهاء</span><b id="uEnd" style="color:#dc2626">-</b></div>
<div class="center" style="margin-top:8px" id="userStatus"></div>
<div class="payBox" id="payBox">
<div style="font-size:17px;font-weight:bold">💰 اختار حزمة الاشتراك</div>
<div class="pkgRow">
<div class="pkg sel" id="pkg1" onclick="selectPkg(1)"><b>مشترك واحد</b><span id="price1">15 $</span><small>شهري</small></div>
<div class="pkg" id="pkg2" onclick="selectPkg(2)"><b>مشتركين</b><span id="price2">20 $</span><small id="save2">شهري</small></div>
<div class="pkg" id="pkg3" onclick="selectPkg(3)"><b>3 مشتركين</b><span id="price3">25 $</span><small id="save3">شهري</small></div>
</div>
<div class="pkgSelInfo" id="pkgInfo">✅ اخترت: مشترك واحد</div>
<div style="font-size:15px;margin-top:5px">حوّل على شام كاش - على هاد الكود:</div>
<div class="code" id="shamCode">123456</div>
<img src="sham.jpg" style="width:180px;height:180px;background:#fff;border-radius:12px;padding:7px;margin:7px auto;display:block" alt="شام كاش">
<div style="font-size:14px;font-weight:bold">📸 صوّر الكود بالموبايل - بيفتح شام كاش دغري</div>
<button onclick="copySham()" style="background:#fff!important;color:#111!important;width:auto!important;padding:8px 18px!important;margin-top:7px">📋 نسخ كود شام كاش</button>
</div></div></div>
<div id="adminView" style="display:none">
<div class="card" style="border-top:4px solid #0f766e">
<h2>👑 لوحة تحكم الادمن - أنور فقط ✅</h2>
<div class="tabs"><button id="tabHawalat" onclick="setApp('hawalat')">💱 الحوالات</button><button id="tabDaftar" onclick="setApp('daftar')">📒 الدفتر</button></div>
<div class="row" style="margin-top:5px">
<div style="background:#f8fafc;padding:8px 4px;border-radius:8px;text-align:center"><b id="countActive" style="font-size:17px">0</b><br>شغالين 🟢</div>
<div style="background:#f8fafc;padding:8px 4px;border-radius:8px;text-align:center"><b id="countExpired" style="font-size:17px">0</b><br>واقفين 🔴</div>
</div></div>
<div class="card">
<h3 id="actTitle">➕ تفعيل مشترك</h3>
<select id="userSelect"><option value="">⏳ جاري تحميل المشتركين...</option></select>
<div class="row"><select id="newPlan"><option value="monthly">اشتراك شهري</option><option value="lifetime">بيع قطعة - مدى الحياة</option></select><select id="newUsers" onchange="syncPrice()"></select></div>
<div class="row"><select id="newPrice"></select></div>
<button onclick="activateUser()">✅ تفعيل المختار</button>
</div>
<div class="card">
<h3 id="listTitle">📋 كل المشتركين</h3>
<div style="overflow:auto"><table><thead><tr><th>ID</th><th>اسم المستخدم</th><th>الايميل</th><th id="cntHead">عدد المشاريع</th><th>الحزمة / الانتهاء / السعر</th><th>تحكم</th></tr></thead>
<tbody id="list"><tr><td colspan="6">جاري التحميل...</td></tr></tbody></table></div>
</div></div>
</div>
<div id="footer"></div>
<script src="footer.js"></script>
<script src="config.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="supabase.js"></script>
<script>
window.__realSB = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
window.supabaseClient = window.__realSB;
</script>
<script src="common.js"></script>
<script>
window.supabaseClient = window.__realSB;
var ADMIN_EMAIL='anwar.abrash@gmail.com';
</script>
<script>
var SHAM_CASH_CODE="350f3b6ed545582ca3398939aa8a65bf";
var APPS={hawalat:{label:'الحوالات',prices:{1:15,2:20,3:25}},daftar:{label:'الدفتر',prices:{1:15,2:20,3:25}}};
var urlApp=new URLSearchParams(location.search).get('app');
var currentApp=APPS[urlApp]?urlApp:(location.pathname.indexOf('/hawala/')>-1?'hawalat':'daftar');
var allProfiles=[],selectedPkg=1;
var PKG_LABEL={1:"مشترك واحد",2:"مشتركين",3:"3 مشتركين"};
function prices(){return APPS[currentApp].prices}
function isStillActive(s){if(!s||s.status!=='active')return false;if(s.plan&&s.plan.indexOf('lifetime')>-1)return true;return !(s.end_date&&s.end_date<new Date().toISOString().substring(0,10));}
function toast(m){var s=String(m||'');if(s.indexOf('ما ')>=0||s.indexOf('خطأ')>=0||s.indexOf('❌')>=0)return showWarnMsg(s);return showCheck();}
function copySham(){navigator.clipboard.writeText(SHAM_CASH_CODE);toast('تم نسخ كود شام كاش ✅');}
function selectPkg(n){selectedPkg=n;[1,2,3].forEach(function(i){document.getElementById('pkg'+i).classList.toggle('sel',i===n)});document.getElementById('pkgInfo').innerText='✅ اخترت: '+PKG_LABEL[n]+' - '+APPS[currentApp].label+' - حوّل '+prices()[n]+' $';}
function fillPrices(){var p=prices();[1,2,3].forEach(function(i){document.getElementById('price'+i).innerText=p[i]+' $'});document.getElementById('save2').innerText='شهري - وفّر '+(p[1]*2-p[2])+' $';document.getElementById('save3').innerText='شهري - وفّر '+(p[1]*3-p[3])+' $';document.getElementById('newUsers').innerHTML=[1,2,3].map(function(i){return '<option value="'+i+'">'+PKG_LABEL[i]+' - '+p[i]+' $</option>'}).join('');document.getElementById('newPrice').innerHTML=[1,2,3].map(function(i){return '<option value="'+p[i]+'">'+p[i]+' $ - '+PKG_LABEL[i]+'</option>'}).join('')+'<option value="50">50 $</option><option value="200">200 $</option><option value="300">300 $</option>';selectPkg(selectedPkg);}
function syncPrice(){document.getElementById('newPrice').value=prices()[document.getElementById('newUsers').value];}
function getUsersFromSub(s){if(!s)return 1;if(s.max_users)return s.max_users;if(s.plan&&s.plan.indexOf('_x')>-1)return parseInt(s.plan.split('_x')[1])||1;return 1;}
function setApp(a){currentApp=a;document.getElementById('tabHawalat').classList.toggle('sel',a==='hawalat');document.getElementById('tabDaftar').classList.toggle('sel',a==='daftar');document.getElementById('actTitle').innerText='➕ تفعيل مشترك '+APPS[a].label;document.getElementById('listTitle').innerText='📋 مشتركين '+APPS[a].label;document.getElementById('cntHead').innerText=a==='hawalat'?'عدد القيود':'عدد المشاريع';fillPrices();loadSubs();}
async function getLoggedUser(){
  var s=null;
  try{s=JSON.parse(localStorage.getItem('sb_session')||'null');}catch(e){}
  if(s&&s.access_token&&s.refresh_token){
    try{await supabaseClient.auth.setSession({access_token:s.access_token,refresh_token:s.refresh_token});}catch(e){}
  }
  try{var r=await supabaseClient.auth.getUser();if(r&&r.data&&r.data.user)return r.data.user;}catch(e){}
  if(s&&s.user)return s.user;
  return null;
}
async function loadPage(){
try{
document.getElementById('shamCode').innerText=SHAM_CASH_CODE;
document.getElementById('uTitle').innerText='📅 اشتراكي - '+APPS[currentApp].label;
fillPrices();
var stored=localStorage.getItem('currentUser')||'';
var user=await getLoggedUser();
if(!user){location.href='login.html';return;}
if((user.email||'').toLowerCase().trim()===ADMIN_EMAIL){document.getElementById('adminView').style.display='block';setApp(currentApp);return;}
document.getElementById('userView').style.display='block';
var subRes=await supabaseClient.from('subscriptions').select('*').eq('user_id',user.id).eq('app',currentApp).order('created_at',{ascending:false}).limit(1).maybeSingle();
var data=subRes.data;
if(!data){document.getElementById('uName').innerText=stored||user.email;document.getElementById('uEmail').innerText=user.email;document.getElementById('uEnd').innerText='ما عندك اشتراك '+APPS[currentApp].label;document.getElementById('userStatus').innerHTML='<span class="badge off">مو مفعل - تواصل مع أنور</span>';return;}
document.getElementById('uName').innerText=data.name||stored||'-';
document.getElementById('uEmail').innerText=data.email||user.email;
document.getElementById('uUsers').innerText=PKG_LABEL[getUsersFromSub(data)]+' ('+getUsersFromSub(data)+')';
document.getElementById('uStart').innerText=data.start_date||'-';
if(data.plan&&data.plan.indexOf('lifetime')>-1){document.getElementById('payBox').style.display='none';document.getElementById('uEnd').innerText='♾️ مدى الحياة';document.getElementById('userStatus').innerHTML='<span class="badge life">بيع قطعة - شغال على طول 👑</span>';}
else{document.getElementById('uEnd').innerText=data.end_date||'-';if(isStillActive(data)){document.getElementById('payBox').style.display='none';document.getElementById('userStatus').innerHTML='<span class="badge on">🟢 شغال</span>';}else{document.getElementById('userStatus').innerHTML='<span class="badge off">🔴 خلص - جدد اشتراكك تحت</span>';}}
}catch(err){document.getElementById('userView').style.display='block';document.getElementById('uEnd').innerText='خطأ: '+(err&&err.message?err.message:err);}
}
async function loadSubs(){
var myApp=currentApp;
try{
var profRes=await supabaseClient.from('profiles').select('*').order('created_at',{ascending:false});
if(myApp!==currentApp)return;
var subRes2=await supabaseClient.from('subscriptions').select('*').eq('app',myApp).order('created_at',{ascending:false});
if(myApp!==currentApp)return;
if(profRes.error){document.getElementById('list').innerHTML='<tr><td colspan="6">'+profRes.error.message+'</td></tr>';return;}
allProfiles=(profRes.data||[]).filter(function(p){return (p.email||'').toLowerCase().trim()!==ADMIN_EMAIL});
var auRes=await supabaseClient.from('app_users').select('user_id').eq('app',myApp);
if(myApp!==currentApp)return;
var appIds=(auRes.data||[]).map(function(x){return x.user_id});
allProfiles=allProfiles.filter(function(p){return appIds.indexOf(p.id)>-1});
var subs=(subRes2.data||[]).filter(function(s){return (s.email||'').toLowerCase().trim()!==ADMIN_EMAIL});
var txCounts={};
if(myApp==='hawalat'){try{var tc=await supabaseClient.rpc('admin_tx_counts');(tc.data||[]).forEach(function(r){txCounts[r.owner_id]=r.cnt});}catch(e){}}
document.getElementById('countActive').innerText=subs.filter(isStillActive).length;
document.getElementById('countExpired').innerText=allProfiles.length-subs.filter(isStillActive).length;
document.getElementById('userSelect').innerHTML='<option value="">-- اختار مشترك --</option>'+allProfiles.map(function(p){var s=subs.find(function(x){return x.user_id===p.id});var st=!s?'⚪ مو مفعل':(isStillActive(s)?'🟢 شغال':'🔴 واقف');return '<option value="'+p.id+'">ID '+(p.user_number||'')+' - '+(p.username||'')+' - '+st+'</option>';}).join('');
if(!allProfiles.length){document.getElementById('list').innerHTML='<tr><td colspan="6">لسا ما في حدا مسجل</td></tr>';return;}
document.getElementById('list').innerHTML=allProfiles.map(function(p){
var s=subs.find(function(x){return x.user_id===p.id});
var end=!s?'مو مفعل':(s.plan&&s.plan.indexOf('lifetime')>-1?'♾️ مدى الحياة':(s.end_date||'-'));
var pkgCell=!s?'مو مفعل':(PKG_LABEL[getUsersFromSub(s)]+'<span class="sep">|</span>'+end+'<span class="sep">|</span>'+(s.price||'-')+' $');
var btns;
if(!s)btns='<button class="smallBtn" onclick="quickActivate(\''+p.id+'\')">✅ تفعيل</button> <button class="smallBtn delBtn" onclick="deletePerson(\''+p.id+'\')">🗑️👤</button>';
else{var on=isStillActive(s);btns='<div class="ctlRow"><label class="switch"><input type="checkbox" '+(on?'checked':'')+' onchange="toggleSub(\''+s.id+'\',this.checked)"><span class="slider"></span></label><span style="font-size:12px">'+(on?'🟢':'🔴')+'</span><div class="monthCtl"><button class="gray" onclick="subtractById(\''+s.id+'\')">➖</button><span>شهر</span><button onclick="extendById(\''+s.id+'\')">➕</button></div><span class="delSep">|</span><button class="smallBtn delBtn" onclick="deleteSub(\''+s.id+'\')">🗑️</button><button class="smallBtn delBtn" onclick="deletePerson(\''+p.id+'\')">🗑️👤</button></div>';}
return '<tr><td class="idCell">ID '+(p.user_number||'')+' <button class="smallBtn gray" onclick="copyId(\''+p.id+'\')">📋</button></td><td><b>'+(p.username||'')+'</b></td><td class="emailCell">'+(p.email||'')+'</td><td><b>'+(txCounts[p.id]||0)+'</b></td><td class="pkgCell">'+pkgCell+'</td><td>'+btns+'</td></tr>';}).join('');
}catch(e){if(myApp===currentApp)document.getElementById('list').innerHTML='<tr><td colspan="6">خطأ تحميل المشتركين</td></tr>';}
}
function copyId(id){navigator.clipboard.writeText(id);toast('تم نسخ الـ ID ✅');}
async function activateUser(){
var id=document.getElementById('userSelect').value;if(!id)return toast('اختار مشترك من القائمة بالاول');
var p=allProfiles.find(function(x){return x.id===id});if(!p)return toast('ما لقيت هالمشترك');
var planBase=document.getElementById('newPlan').value,users=parseInt(document.getElementById('newUsers').value)||1,price=Number(document.getElementById('newPrice').value);
var plan=planBase==='lifetime'?'lifetime':('monthly_x'+users),end=null;
if(planBase==='monthly'){var d=new Date();d.setMonth(d.getMonth()+1);end=d.toISOString().substring(0,10);}
var old=(await supabaseClient.from('subscriptions').select('*').eq('user_id',id).eq('app',currentApp).order('created_at',{ascending:false}).limit(1).maybeSingle()).data;
var payload={app:currentApp,plan:plan,price:price,start_date:new Date().toISOString().substring(0,10),end_date:end,status:'active',max_users:users};
var res;
if(old){res=await supabaseClient.from('subscriptions').update(payload).eq('id',old.id);if(res.error){delete payload.max_users;res=await supabaseClient.from('subscriptions').update(payload).eq('id',old.id);}}
else{payload.user_id=id;payload.email=p.email;payload.name=p.username;res=await supabaseClient.from('subscriptions').insert(payload);if(res.error){delete payload.max_users;res=await supabaseClient.from('subscriptions').insert(payload);}}
if(res.error)return toast(res.error.message);
toast('تم التفعيل ✅');loadSubs();
}
async function quickActivate(id){document.getElementById('userSelect').value=id;await activateUser();}
async function toggleSub(id,checked){
var data=(await supabaseClient.from('subscriptions').select('*').eq('id',id).maybeSingle()).data;if(!data)return;
if(data.plan&&data.plan.indexOf('lifetime')>-1){toast('هاد بيع قطعة - مدى الحياة ♾️');loadSubs();return;}
if(checked){var t=new Date().toISOString().substring(0,10),newEnd=data.end_date;if(!newEnd||newEnd<t){var d=new Date();d.setMonth(d.getMonth()+1);newEnd=d.toISOString().substring(0,10);}await supabaseClient.from('subscriptions').update({status:'active',end_date:newEnd}).eq('id',id);toast('تم تشغيل الحساب ✅🟢');}
else{await supabaseClient.from('subscriptions').update({status:'expired'}).eq('id',id);toast('تم ايقاف الحساب ⏸🔴');}
loadSubs();
}
async function extendById(id){var data=(await supabaseClient.from('subscriptions').select('*').eq('id',id).maybeSingle()).data;if(!data)return;if(data.plan&&data.plan.indexOf('lifetime')>-1)return toast('هاد بيع قطعة - مدى الحياة ♾️');var base=data.end_date?new Date(data.end_date):new Date();if(base<new Date())base=new Date();base.setMonth(base.getMonth()+1);await supabaseClient.from('subscriptions').update({end_date:base.toISOString().substring(0,10),status:'active'}).eq('id',id);toast('تم التمديد شهر ✅');loadSubs();}
async function subtractById(id){var data=(await supabaseClient.from('subscriptions').select('*').eq('id',id).maybeSingle()).data;if(!data)return;if(data.plan&&data.plan.indexOf('lifetime')>-1)return toast('هاد بيع قطعة - مدى الحياة ♾️');if(!data.end_date)return toast('ما عندو تاريخ انتهاء');if(!await askConfirm('متأكد بدك تنقص شهر؟'))return;var base=new Date(data.end_date);base.setMonth(base.getMonth()-1);await supabaseClient.from('subscriptions').update({end_date:base.toISOString().substring(0,10)}).eq('id',id);toast('تم تنقيص شهر ➖');loadSubs();}
async function deleteSub(id){if(!await askConfirm('حذف اشتراك '+APPS[currentApp].label+' بس؟'))return;var r=await supabaseClient.from('subscriptions').delete().eq('id',id);if(r.error)return toast('ما انحذف: '+r.error.message);toast('انحذف 🗑️');loadSubs();}
async function deletePerson(id){var p=allProfiles.find(function(x){return x.id===id});if(!await askConfirm('حذف نهائي لـ '+(p?p.username:'')+' من البرنامجين؟'))return;var r=await supabaseClient.rpc('admin_delete_person',{target:id});if(r.error)return toast('ما انحذف: '+r.error.message);toast('انحذف نهائياً 🗑️');loadSubs();}
loadPage();
</script>
<script>
(function(){
var locMap={},locApp='';
async function fetchLoc(){try{var r=await supabaseClient.from('app_users').select('user_id,last_city,last_country,last_seen_at').eq('app',currentApp);locMap={};(r.data||[]).forEach(function(x){locMap[x.user_id]=x});locApp=currentApp;}catch(e){}}
setInterval(function(){
var head=document.querySelector('table thead tr');if(!head)return;
if(head.children.length===6){var th=document.createElement('th');th.innerText='فتح من';head.insertBefore(th,head.children[3]);}
if(locApp!==currentApp)fetchLoc();
document.querySelectorAll('#list tr').forEach(function(row){
if(row.children.length!==6)return;
var btn=row.querySelector('button[onclick^="copyId"]');
var id=btn?btn.getAttribute('onclick').split("'")[1]:'';
var loc=locMap[id],td=document.createElement('td');
td.innerHTML=loc&&loc.last_city?('📍 '+loc.last_city+' - '+(loc.last_country||'')):'-';
row.insertBefore(td,row.children[3]);
});
},700);
})();
</script>
</body>
</html>