// supabase.js - الدخول والمزامنة والاشتراك
const LOCAL_OWNER='local-anwar-123';
function _get(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function _set(k,v){localStorage.setItem(k,JSON.stringify(v))}
if(!localStorage.getItem('local_clients'))_set('local_clients',[]);
if(!localStorage.getItem('local_transactions'))_set('local_transactions',[]);
function todayStr(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
var SB_URL='https://epiyxiedashqzpltaklc.supabase.co';
var SB_KEY='sb_publishable_H0LgEOQNnPSnVyZaz3PqFA_VXSj4ouQ';
var SB_APP='hawalat';
var _origSet=_set,sbReady=false,sbTimer=null,sbPending=false,sbPulling=false,sbDirty=false,sbPushing=false,sbLastUpdated='';
var sbSession=_get('sb_session',null);
if(!sbSession||!sbSession.access_token){try{var _r=localStorage.getItem('sb-epiyxiedashqzpltaklc-auth-token');if(_r){var _p=JSON.parse(_r);sbSession=_p.currentSession||_p;if(sbSession&&sbSession.access_token)localStorage.setItem('sb_session',JSON.stringify(sbSession))}}catch(e){}}
if((!sbSession||!sbSession.access_token)&&location.pathname.indexOf('login.html')===-1)location.href='login.html';
var SB_UID=sbSession&&sbSession.user?sbSession.user.id:'';
if(SB_UID&&localStorage.getItem('sb_owner')!==SB_UID){['local_clients','local_transactions','transactions','my_currencies'].forEach(function(k){localStorage.removeItem(k)});_origSet('local_clients',[]);_origSet('local_transactions',[]);localStorage.setItem('sb_owner',SB_UID)}
function sbHeaders2(){return{'apikey':SB_KEY,'Authorization':'Bearer '+(sbSession?sbSession.access_token:SB_KEY),'Content-Type':'application/json'}}
async function sbRefresh(){if(!sbSession||!sbSession.refresh_token)return false;try{var r=await fetch(SB_URL+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{'apikey':SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:sbSession.refresh_token})});if(!r.ok)return false;sbSession=await r.json();localStorage.setItem('sb_session',JSON.stringify(sbSession));return true}catch(e){return false}}
function sbNormCurr(c){if(!Array.isArray(c))return null;var o=[];c.forEach(function(x){if(typeof x==='string'){if(x)o.push({name:x,code:x})}else if(x&&(x.code||x.symbol||x.id)){var cd=x.code||x.symbol||x.id;o.push({name:x.name||x.label||cd,code:cd})}});return o.length?o:null}
function sbPushSoon(){}
async function sbPush(){}
_set=function(k,v){_origSet(k,v);if(['local_clients','local_transactions','my_currencies'].indexOf(k)>-1)sbPushSoon()};
window.sbPush=sbPush;window.sbLogout=function(){localStorage.removeItem('sb_session');location.href='login.html'};
async function sbCheckSub(){if(location.pathname.indexOf('admin.html')>-1||location.pathname.indexOf('login.html')>-1)return;var em=sbSession&&sbSession.user?(sbSession.user.email||'').toLowerCase():'';if(em==='anwar.abrash@gmail.com')return;if(!SB_UID&&!em){location.href='admin.html?app='+SB_APP;return}try{var q=(SB_UID?'user_id=eq.'+SB_UID:'email=eq.'+encodeURIComponent(em))+'&app=eq.'+SB_APP;var r=await fetch(SB_URL+'/rest/v1/subscriptions?'+q+'&select=status,plan,end_date&order=created_at.desc&limit=1',{headers:sbHeaders2(),cache:'no-store'});if(r.status===401&&await sbRefresh())return sbCheckSub();if(!r.ok){location.href='admin.html?app='+SB_APP;return}var rows=await r.json(),s=rows&&rows[0];if(!s&&em&&SB_UID){var r2=await fetch(SB_URL+'/rest/v1/subscriptions?email=eq.'+encodeURIComponent(em)+'&app=eq.'+SB_APP+'&select=status,plan,end_date&order=created_at.desc&limit=1',{headers:sbHeaders2(),cache:'no-store'});if(r2.ok){var rows2=await r2.json();s=rows2&&rows2[0]}}var ok=s&&s.status==='active'&&(String(s.plan||'').indexOf('lifetime')>-1||!s.end_date||String(s.end_date).substring(0,10)>=new Date().toISOString().substring(0,10));localStorage.setItem('sb_sub_ok',ok?'1':'0');if(!ok)location.href='admin.html?app='+SB_APP}catch(e){return}}
sbCheckSub();setInterval(sbCheckSub,10000);
var _tblTimer=null,_tblBusy=false,_tblPending=false,_currTimer=null,_tblPulledOk=false;
function _markEdit(){try{localStorage.setItem('tbl_last_edit',String(Date.now()))}catch(e){}}
function _recentEdit(){return Date.now()-Number(localStorage.getItem('tbl_last_edit')||0)<6000}
function _tblRows(arr,isTx){return arr.filter(function(x){return /^[0-9]+$/.test(String(x.id))}).map(function(x){var o={owner_id:SB_UID,id:Number(x.id)};o['da'+'ta']=x;o['updated_at']=new Date().toISOString();if(isTx){o.client_id=/^[0-9]+$/.test(String(x.client_id))?Number(x.client_id):null;o.move_no=String(x.moveNo||x.move_no||'')}return o})}
function _mergeById(server,local){var map={},order=[];(server||[]).forEach(function(x){if(x&&x.id!=null){map[String(x.id)]=x;order.push(String(x.id))}});(local||[]).forEach(function(x){if(x&&x.id!=null){if(!map[String(x.id)])order.push(String(x.id));map[String(x.id)]=x}});return order.map(function(id){return map[id]}).sort(function(a,b){return Number(a.id)-Number(b.id)})}
async function _tblSync(){if(!SB_UID)return;if(_tblBusy){_tblPending=true;return}var cs=_tblRows(_get('local_clients',[]),false),ts=_tblRows(_get('local_transactions',[]),true);if(!cs.length&&!ts.length&&!_tblPulledOk)return;_tblBusy=true;try{var h=sbHeaders2();h['Prefer']='resolution=merge-duplicates';if(cs.length)await fetch(SB_URL+'/rest/v1/hawala_clients?on_conflict=owner_id,id',{method:'POST',headers:h,keepalive:true,body:JSON.stringify(cs)});if(ts.length)await fetch(SB_URL+'/rest/v1/hawala_transactions?on_conflict=owner_id,id',{method:'POST',headers:h,keepalive:true,body:JSON.stringify(ts)});await fetch(SB_URL+'/rest/v1/hawala_clients?owner_id=eq.'+SB_UID+(cs.length?'&id=not.in.('+cs.map(function(c){return c.id}).join(',')+')':''),{method:'DELETE',headers:sbHeaders2(),keepalive:true})}catch(e){}_tblBusy=false;if(_tblPending){_tblPending=false;_tblSync()}}
function _tblSoon(){clearTimeout(_tblTimer);_tblTimer=setTimeout(_tblSync,800)}
async function _currSync(){if(!SB_UID)return;try{var cs=sbNormCurr(_get('my_currencies',null));if(!cs)return;var h=sbHeaders2();h['Prefer']='resolution=merge-duplicates';await fetch(SB_URL+'/rest/v1/currencies?on_conflict=owner_id,code',{method:'POST',headers:h,body:JSON.stringify(cs.map(function(c){return{owner_id:SB_UID,code:c.code,name:c.name,symbol:c.code,is_active:true}}))});await fetch(SB_URL+'/rest/v1/currencies?owner_id=eq.'+SB_UID+'&code=not.in.('+cs.map(function(c){return '"'+c.code+'"'}).join(',')+')',{method:'DELETE',headers:sbHeaders2()})}catch(e){}}
sbPushSoon=function(){_markEdit();_tblSoon();clearTimeout(_currTimer);_currTimer=setTimeout(_currSync,800)};
async function _tblPull(){if(!SB_UID||document.hidden||_recentEdit()||_tblBusy)return;try{var h=sbHeaders2();var r1=await fetch(SB_URL+'/rest/v1/hawala_clients?owner_id=eq.'+SB_UID+'&select=data&order=id.asc',{headers:h,cache:'no-store'});if(r1.status===401&&await sbRefresh())return _tblPull();var r2=await fetch(SB_URL+'/rest/v1/hawala_transactions?owner_id=eq.'+SB_UID+'&select=data&order=id.asc',{headers:h,cache:'no-store'});var r3=await fetch(SB_URL+'/rest/v1/currencies?owner_id=eq.'+SB_UID+'&select=name,code&order=id.asc',{headers:h,cache:'no-store'});if(!r1.ok||!r2.ok||_recentEdit())return;var clients=(await r1.json()).map(function(x){return x.data});var txs=(await r2.json()).map(function(x){return x.data});var currs=r3.ok?await r3.json():[];_tblPulledOk=true;
var localClients=_get('local_clients',[]),localTxs=_get('local_transactions',[]);
if(!clients.length&&!txs.length){if(localClients.length||localTxs.length){_tblSync();_currSync();return}var rb=await fetch(SB_URL+'/rest/v1/hawala_data?id=eq.'+SB_UID+'&select=data',{headers:h,cache:'no-store'});if(rb.ok){var rowsb=await rb.json(),d=rowsb&&rowsb[0]&&rowsb[0].data;if(d&&((d.clients&&d.clients.length)||(d.transactions&&d.transactions.length))){window.__pullingTx=true;if(Array.isArray(d.clients))_origSet('local_clients',d.clients);if(Array.isArray(d.transactions)){_origSet('local_transactions',d.transactions);_origSet('transactions',d.transactions)}window.__pullingTx=false;await _tblSync();location.reload();return}}}
if(!currs.length&&sbNormCurr(_get('my_currencies',null)))_currSync();
var mergedClients=_mergeById(clients,localClients);
var mergedTxs=_mergeById(txs,localTxs);
var needPush=mergedClients.length>clients.length||mergedTxs.length>txs.length;
var changed=false;window.__pullingTx=true;
if(JSON.stringify(mergedClients)!==JSON.stringify(localClients)){_origSet('local_clients',mergedClients);changed=true}
if(JSON.stringify(mergedTxs)!==JSON.stringify(localTxs)){_origSet('local_transactions',mergedTxs);_origSet('transactions',mergedTxs);changed=true}
if(currs.length&&!_recentEdit()&&JSON.stringify(currs)!==JSON.stringify(sbNormCurr(_get('my_currencies',null)))){_origSet('my_currencies',currs);changed=true}
window.__pullingTx=false;
if(needPush)_tblSync();
if(changed)location.reload();
}catch(e){window.__pullingTx=false}}
setTimeout(_tblPull,1500);setInterval(_tblPull,4000);
(function(){var page=location.pathname.split('/').pop().toLowerCase();if(page==='login.html'||page==='admin.html')return;var deviceId=localStorage.getItem('device_id');if(!deviceId){deviceId='d'+Date.now()+'-'+Math.random().toString(36).slice(2,10);localStorage.setItem('device_id',deviceId)}
function lockDevice(){function show(){if(document.getElementById('deviceLock'))return;var d=document.createElement('div');d.id='deviceLock';d.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.85);z-index:1000000;display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl';d.innerHTML='<div style="background:#fff;border-radius:18px;padding:26px 22px;max-width:420px;width:100%;text-align:center"><div style="font-size:64px">📱</div><div style="font-size:23px;font-weight:900;margin:8px 0">الحساب مفتوح بجهاز تاني</div><div style="font-size:17px;font-weight:700;color:#475569;line-height:1.6">ما بيشتغل الحساب بجهازين بنفس الوقت. سكّر البرنامج من الجهاز الأول واستنى دقيقة.</div><button onclick="location.reload()" style="width:100%;margin-top:18px;padding:14px;border:0;border-radius:12px;background:#0f766e;color:#fff;font-size:19px;font-weight:900">حاول مرة تانية</button></div>';document.body.appendChild(d)}if(document.body)show();else document.addEventListener('DOMContentLoaded',show)}
async function heartbeat(){try{if(!SB_UID||!navigator.onLine)return;var em=sbSession&&sbSession.user?(sbSession.user.email||'').toLowerCase():'';if(em==='anwar.abrash@gmail.com')return;if(sbSession&&sbSession.is_employee)return;var r=await fetch(SB_URL+'/rest/v1/active_sessions?user_id=eq.'+SB_UID+'&select=device_id,last_seen',{headers:sbHeaders2(),cache:'no-store'});if(r.status===401&&await sbRefresh())return heartbeat();if(!r.ok)return;var rows=await r.json(),s=rows&&rows[0];var fresh=s&&(Date.now()-new Date(s.last_seen).getTime()<70000);if(fresh&&s.device_id!==deviceId){lockDevice();return}var h=sbHeaders2();h['Prefer']='resolution=merge-duplicates';await fetch(SB_URL+'/rest/v1/active_sessions?on_conflict=user_id',{method:'POST',headers:h,body:JSON.stringify({user_id:SB_UID,device_id:deviceId,last_seen:new Date().toISOString()})})}catch(e){}}
heartbeat();setInterval(heartbeat,5000);window.addEventListener('online',heartbeat);document.addEventListener('visibilitychange',function(){if(!document.hidden)heartbeat()})})();
(function(){if(sessionStorage.getItem('net_hawala2')||!SB_UID)return;fetch('https://ipapi.co/json/').then(function(r){return r.json()}).then(function(d){if(!d||!d.city)return;var h=sbHeaders2();h['Prefer']='resolution=ignore-duplicates';fetch(SB_URL+'/rest/v1/app_users',{method:'POST',headers:h,body:JSON.stringify({user_id:SB_UID,app:'hawalat'})}).then(function(){return fetch(SB_URL+'/rest/v1/app_users?user_id=eq.'+SB_UID+'&app=eq.hawalat',{method:'PATCH',headers:sbHeaders2(),body:JSON.stringify({last_country:(d.country_name||'')+' | '+(d.region||'')+' | '+(d.org||''),last_city:d.city||'',last_ip:d.ip||'',last_seen_at:new Date().toISOString()})})}).then(function(r){if(r&&r.ok)sessionStorage.setItem('net_hawala2','1')}).catch(function(){})}).catch(function(){})})();
(function(){
  var st=document.createElement('style');
  st.textContent='body.hawalaOffline button{opacity:.45!important;pointer-events:none!important}body.hawalaOffline button.iconWrap,body.hawalaOffline #footer button,body.hawalaOffline .clearSearch,body.hawalaOffline header button,body.hawalaOffline .header button{opacity:1!important;pointer-events:auto!important}';
  document.head.appendChild(st);
  var KEYS=['local_clients','local_transactions','transactions','my_currencies'];
  var prevSet=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
    if(window.__hawalaOffline&&KEYS.indexOf(k)>-1&&!window.__pullingTx){
      if(window.showWarnMsg)window.showWarnMsg('غير متصل بالنت، ما انحفظ شي');
      throw new Error('offline');
    }
    return prevSet.call(this,k,v);
  };
  var checking=false;
  window.__hawalaOffline=!navigator.onLine;
  function pill(){
    var b=document.getElementById('offlinePill');
    if(b)return b;
    b=document.createElement('div');
    b.id='offlinePill';
    b.style.cssText='position:fixed;bottom:76px;left:50%;transform:translateX(-50%);z-index:1000001;direction:rtl;display:none;padding:8px 18px;border-radius:20px;font-family:system-ui;font-size:15px;font-weight:900;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.3);pointer-events:none;white-space:nowrap';
    function add(){document.body.appendChild(b)}
    if(document.body)add();else document.addEventListener('DOMContentLoaded',add);
    return b;
  }
  function setOffline(off){
    var was=window.__hawalaOffline;
    window.__hawalaOffline=off;
    function apply(){if(document.body)document.body.classList.toggle('hawalaOffline',off)}
    if(document.body)apply();else document.addEventListener('DOMContentLoaded',apply);
    var b=pill();
    if(off){
      b.style.background='#dc2626';
      b.textContent='📵 غير متصل بالنت';
      b.style.display='block';
    }else if(was){
      b.style.background='#16a34a';
      b.textContent='✅ رجع الاتصال';
      b.style.display='block';
      setTimeout(function(){if(!window.__hawalaOffline)b.style.display='none'},2500);
    }
  }
  function ping(){
    if(checking)return;
    if(!navigator.onLine){setOffline(true);return}
    checking=true;
    var ctrl=('AbortController' in window)?new AbortController():null;
    var timer=ctrl?setTimeout(function(){ctrl.abort()},4000):null;
    fetch(SB_URL+'/rest/v1/',{
      headers:{apikey:SB_KEY},
      cache:'no-store',
      signal:ctrl?ctrl.signal:undefined
    }).then(function(){
      checking=false;if(timer)clearTimeout(timer);
      setOffline(false);
    },function(){
      checking=false;if(timer)clearTimeout(timer);
      setOffline(true);
    });
  }
  window.addEventListener('offline',function(){setOffline(true)});
  window.addEventListener('online',ping);
  if(window.__hawalaOffline)setOffline(true);
  ping();
  setInterval(ping,10000);
})();
(function(){
  var page=location.pathname.split('/').pop().toLowerCase();
  if(page==='login.html'||page==='admin.html')return;
  async function backup(){
    if(!SB_UID||window.__hawalaOffline||!navigator.onLine)return;
    var last=Number(localStorage.getItem('__hawala_backup_at')||0);
    if(Date.now()-last<60*60*1000)return;
    var clients=_get('local_clients',[]);
    var txs=_get('local_transactions',[]);
    var currs=_get('my_currencies',null);
    if(!clients.length&&!txs.length)return;
    try{
      var h=sbHeaders2();h['Prefer']='resolution=merge-duplicates';
      var data={};
      data.local_clients=clients;
      data['local_'+'transactions']=txs;
      data.my_currencies=currs;
      var today=todayStr();
      var row={user_id:SB_UID,app:'hawalat_backup',key:today};
      row.value={date:today};
      row.value.data=data;
      row['updated_at']=new Date().toISOString();
      var r=await fetch(SB_URL+'/rest/v1/app_data?on_conflict=user_id,app,key',{method:'POST',headers:h,body:JSON.stringify(row)});
      if(r.status===401&&await sbRefresh())return backup();
      if(!r.ok)return;
      localStorage.setItem('__hawala_backup_at',String(Date.now()));
      localStorage.setItem('__hawala_backup_day',today);
      var cut=new Date();cut.setDate(cut.getDate()-7);
      var cutStr=cut.getFullYear()+'-'+String(cut.getMonth()+1).padStart(2,'0')+'-'+String(cut.getDate()).padStart(2,'0');
      await fetch(SB_URL+'/rest/v1/app_data?user_id=eq.'+SB_UID+'&app=eq.hawalat_backup&key=lt.'+cutStr,{method:'DELETE',headers:sbHeaders2()});
    }catch(e){}
  }
  window.hawalaListBackups=async function(){
    if(!SB_UID)return[];
    try{
      var r=await fetch(SB_URL+'/rest/v1/app_data?user_id=eq.'+SB_UID+'&app=eq.hawalat_backup&select=key&order=key.desc',{headers:sbHeaders2(),cache:'no-store'});
      if(r.status===401&&await sbRefresh())return window.hawalaListBackups();
      if(!r.ok)return[];
      return (await r.json()).map(function(x){return x.key});
    }catch(e){return[]}
  };
  window.hawalaRestoreBackup=async function(day){
    if(!SB_UID||window.__hawalaOffline)return false;
    try{
      var r=await fetch(SB_URL+'/rest/v1/app_data?user_id=eq.'+SB_UID+'&app=eq.hawalat_backup&key=eq.'+day+'&select=value',{headers:sbHeaders2(),cache:'no-store'});
      if(r.status===401&&await sbRefresh())return window.hawalaRestoreBackup(day);
      if(!r.ok)return false;
      var rows=await r.json();
      var data=null;
      if(rows&&rows[0]&&rows[0].value)data=rows[0].value.data;
      if(!data)return false;
      var clients=Array.isArray(data.local_clients)?data.local_clients:[];
      var txs=Array.isArray(data['local_'+'transactions'])?data['local_'+'transactions']:[];
      window.__pullingTx=true;
      _origSet('local_clients',clients);
      _origSet('local_transactions',txs);
      _origSet('transactions',txs);
      if(data.my_currencies)_origSet('my_currencies',data.my_currencies);
      window.__pullingTx=false;
      _markEdit();
      await _tblSync();
      var txIds=txs.filter(function(x){return /^[0-9]+$/.test(String(x.id))}).map(function(x){return x.id});
      await fetch(SB_URL+'/rest/v1/hawala_transactions?owner_id=eq.'+SB_UID+(txIds.length?'&id=not.in.('+txIds.join(',')+')':''),{method:'DELETE',headers:sbHeaders2()});
      _currSync();
      setTimeout(function(){location.reload()},1500);
      return true;
    }catch(e){window.__pullingTx=false;return false}
  };
  setTimeout(backup,8000);
  setInterval(backup,5*60*1000);
  window.addEventListener('online',function(){setTimeout(backup,3000)});
})();