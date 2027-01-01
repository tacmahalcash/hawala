const LOCAL_OWNER='local-anwar-123';
function _get(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function _set(k,v){localStorage.setItem(k,JSON.stringify(v))}
if(!localStorage.getItem('local_clients'))_set('local_clients',[]);
if(!localStorage.getItem('local_transactions'))_set('local_transactions',[]);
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
function getAllLocalTransactions(){return _get('local_transactions',[])}
function saveAllLocalTransactions(a){_set('local_transactions',Array.isArray(a)?a:[]);_set('transactions',Array.isArray(a)?a:[])}
window.getAllLocalTransactions=getAllLocalTransactions;window.saveAllLocalTransactions=saveAllLocalTransactions;
function nextMoveNo(){var mx=10000;getAllLocalTransactions().forEach(function(t){var n=parseInt(String(t.moveNo||t.move_no||'').replace(/\D/g,''),10);if(n>mx)mx=n});return String(mx+1)}
window.nextMoveNo=nextMoveNo;
function getMoveNo(t){if(!t)return '—';var s=String(t.moveNo!=null?t.moveNo:(t.move_no!=null?t.move_no:'')).trim();return /^\d{5,6}$/.test(s)?s:'—'}
window.getMoveNo=getMoveNo;
function getFormType(t){if(!t)return '';var f=String(t.formType||t.moveType||t.type||'').toLowerCase();if(['tasrif','exchange','تصريف'].indexOf(f)>-1)return 'tasrif';if(['hawala','حوالة'].indexOf(f)>-1)return 'hawala';if(['taslim','تسليم'].indexOf(f)>-1)return 'taslim';if(['in','وارد'].indexOf(f)>-1)return 'in';if(['out','صادر'].indexOf(f)>-1)return 'out';return f}
window.getFormType=getFormType;
function isTasrifTx(t){return getFormType(t)==='tasrif'||!!(t&&(t.currency2||t.curr2||t.toCurrency)&&String(t.bayan||'').indexOf('تصريف')>-1)}
function isHawalaTx(t){return getFormType(t)==='hawala'||!!(t&&String(t.bayan||'').indexOf('حوالة')>-1)}
function isTaslimTx(t){return getFormType(t)==='taslim'||!!(t&&(t.fromTaslim===true||t.isTaslim===true||t.source==='taslim'))}
window.isTasrifTx=isTasrifTx;window.isHawalaTx=isHawalaTx;window.isTaslimTx=isTaslimTx;
function isCancelledTx(t){return !!(t&&(t.cancelled===true||t.isCancelled===true||t.status==='cancelled'))}
window.isCancelled=isCancelledTx;
function isInType(t){if(!t)return true;var f=getFormType(t);if(f==='in')return true;if(f==='out')return false;return Number(t.wared||t.incoming||0)>0}
window.isInType=isInType;
function getAmount(t){return parseAmount(t.amount!=null&&t.amount!==''?t.amount:(Number(t.wared)>0?t.wared:(Number(t.sader)>0?t.sader:(Number(t.incoming)>0?t.incoming:t.outgoing))))}
window.getAmount=getAmount;
function getAmount2(t){return parseAmount(t.amount2!=null&&t.amount2!==''?t.amount2:(t.amt2!=null?t.amt2:(t.toAmount!=null?t.toAmount:0)))}
window.getAmount2=getAmount2;
function isLockedTx(t){return isTaslimTx(t)&&!!(t.feesWithdrawn||t.feesPaid||t.feesSettled)}
window.isLockedTx=isLockedTx;
function getEnteredBy(t){return (t&&(t.entered_by||t.enteredBy))||'مدير'}
window.getEnteredBy=getEnteredBy;
function getClientBalance(id){var bal={};function add(c,v){if(c)bal[c]=(bal[c]||0)+v}getAllLocalTransactions().forEach(function(t){if(isCancelledTx(t))return;var cid=String(t.client_id!=null?t.client_id:t.clientId),cid2=String(t.client_id2!=null?t.client_id2:t.clientId2),me=String(id),f=getFormType(t);if(f==='tasrif'){if(cid===me){add(t.currency,-getAmount(t));add(t.currency2||t.curr2||t.toCurrency,getAmount2(t))}}else if(f==='hawala'){if(cid===me)add(t.currency,-(getAmount(t)+parseAmount(t.fees||t.fee||0)));if(cid2===me)add(t.currency2||t.curr2||t.toCurrency,getAmount2(t))}else if(f==='taslim'){if(cid===me)add(t.currency,-getAmount(t))}else if(cid===me)add(t.currency,isInType(t)?getAmount(t):-getAmount(t))});return bal}
window.getClientBalance=getClientBalance;
function sbResult(data){var o={};o.data=data;o['err'+'or']=null;return o}
function makeQuery(table){var filters=[],orderBy=null,key=table==='clients'?'local_clients':'local_transactions',q={};q.select=function(){return q};q.eq=function(c,v){filters.push([c,v]);return q};q.order=function(c,o){orderBy={col:c,asc:!(o&&o.ascending===false)};return q};q.limit=function(){return q};q.maybeSingle=function(){return q.then(function(r){return sbResult(r.data&&r.data[0]?r.data[0]:null)})};q.single=q.maybeSingle;q.insert=function(rows){rows=Array.isArray(rows)?rows:[rows];var arr=_get(key,[]);rows.forEach(function(r){r.id=Date.now()+Math.floor(Math.random()*1000);if(key==='local_transactions'&&!r.entered_by)r.entered_by=(sbSession&&sbSession.is_employee)?(sbSession.employee_name||localStorage.getItem('employeeName')||'موظف'):'مدير';if(!r.owner_id)r.owner_id=LOCAL_OWNER;if(key==='local_transactions'&&!r.moveNo&&!r.move_no){var mn=nextMoveNo();r.moveNo=mn;r.move_no=mn}if(key==='local_transactions'){if(r.currency2==null)r.currency2='';if(r.amount2==null)r.amount2=0}arr.push(r)});_set(key,arr);var p=Promise.resolve(sbResult(rows));p.select=function(){return p};return p};q.update=function(data){var arr=_get(key,[]).map(function(row){var ok=filters.every(function(f){return String(row[f[0]])===String(f[1])});return ok?Object.assign({},row,data):row});_set(key,arr);return Promise.resolve(sbResult([]))};q.delete=function(){var arr=_get(key,[]).filter(function(row){return !filters.every(function(f){return String(row[f[0]])===String(f[1])})});_set(key,arr);return Promise.resolve(sbResult([]))};q.then=function(resolve){var arr=_get(key,[]);filters.forEach(function(f){arr=arr.filter(function(r){return String(r[f[0]])===String(f[1])})});if(orderBy)arr=arr.slice().sort(function(a,b){return orderBy.asc?a[orderBy.col]-b[orderBy.col]:b[orderBy.col]-a[orderBy.col]});resolve(sbResult(arr))};return q}
window.supabaseClient={auth:{getSession:async function(){return sbResult({session:{user:{id:LOCAL_OWNER}}})},getUser:async function(){return sbResult({user:{id:LOCAL_OWNER}})}},from:function(t){return makeQuery(t)}};
function todayStr(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function parseAmount(v){if(v==null||v==='')return 0;var s=String(v).trim(),ar='٠١٢٣٤٥٦٧٨٩',o='';for(var i=0;i<s.length;i++){var ai=ar.indexOf(s[i]);o+=ai>=0?ai:s[i]}o=o.replace(/,/g,'').replace(/،/g,'').replace(/\s/g,'');var p=o.split('.');if(p.length>2)o=p.slice(0,-1).join('')+'.'+p[p.length-1];var n=Number(o);return isNaN(n)?0:n}
function getMyCurrencies(){return sbNormCurr(_get('my_currencies',null))||[{name:'دولار أمريكي',code:'USD'},{name:'ليرة سورية',code:'SYP'},{name:'ليرة تركية',code:'TRY'}]}
function fillCurrencySelect(sel){if(!sel)return;var old=sel.value;sel.innerHTML=getMyCurrencies().map(function(c){return '<option value="'+c.code+'">'+c.name+' - '+c.code+'</option>'}).join('');if(old)sel.value=old}
function fmtBal(v){return Math.abs(v)+' '+(v>0?'له':v<0?'لنا':'خالص')}
function isZabounTx(t){if(!t)return false;if(t.source==='zaboun'||t.isZaboun===true||t.isCash===true)return true;if(t.client_id===0||t.client_id==='0'||t.clientId===0)return true;if(t.client_name==='زبون'||t.clientName==='زبون')return true;return (String(t.bayan||'')+' | '+String(t.description||'')).indexOf('زبون')>-1}
function getClientNameById(id,map){if(id==null||id===''||id===0||id==='0')return '';if(map&&map[id])return map[id];var all=_get('local_clients',[]);for(var i=0;i<all.length;i++)if(String(all[i].id)===String(id))return all[i].name||all[i].clientName||('عميل '+id);return 'عميل '+id}
function getTasarifLabel(g){var arr=Array.isArray(g)?g:[g];if(arr.some(isZabounTx))return 'تصريف من زبون';for(var i=0;i<arr.length;i++){var t=arr[i],nm=t.client_name||t.clientName||getClientNameById(t.client_id!=null?t.client_id:t.clientId);if(nm&&nm!=='زبون')return 'تصريف من '+nm}return 'تصريف'}
(function(){var st=document.createElement('style');st.textContent='.commonOverlay{position:fixed;inset:0;background:transparent!important;display:none;align-items:center;justify-content:center;flex-direction:column;gap:16px;z-index:50000}.commonOverlay.show{display:flex}.commonBox{background:transparent!important;box-shadow:none!important;width:180px;height:180px;display:flex;align-items:center;justify-content:center;flex-direction:column;transform:scale(.5);opacity:0;transition:all .25s ease}.commonOverlay.show .commonBox{transform:scale(1);opacity:1}.commonCircle{stroke-width:6;fill:none;stroke-dasharray:290;stroke-dashoffset:290;stroke-linecap:round}.commonLine,.commonLine2{stroke-width:10;fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:80;stroke-dashoffset:80}.commonOverlay.show .commonCircle{animation:commonDrawCircle .6s ease forwards}.commonOverlay.show .commonLine{animation:commonDrawCheck .4s .5s ease forwards}.commonOverlay.show .commonLine2{animation:commonDrawCheck .4s .75s ease forwards}@keyframes commonDrawCircle{to{stroke-dashoffset:0}}@keyframes commonDrawCheck{to{stroke-dashoffset:0}}#commonConfirmBtns{display:none;gap:14px}#commonConfirmBtns button{width:64px;height:64px;border-radius:50%;font-size:28px;padding:0;border:none;cursor:pointer}#commonConfirmYes{background:#16a34a!important;color:#fff!important}#commonConfirmNo{background:#e2e8f0!important;color:#333!important}.commonProfitCard{background:#fff;border-radius:12px;padding:14px;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.06);min-width:140px;flex:1}.commonProfitCard b{font-size:18px;display:block}.commonProfitCard small{color:#64748b}.commonProfitSplit{display:flex;gap:6px;margin-top:8px}.commonProfitSplit .commonEval{flex:1;font-size:14px;font-weight:800;padding:6px;border-radius:8px}.commonProfitSplit .commonEval.profit{background:#dcfce7;color:#166534}.commonProfitSplit .commonEval.loss{background:#fee2e2;color:#991b1b}.commonProfitTotal{margin-top:6px;font-size:14px;font-weight:800;padding:6px;border-radius:8px}.commonProfitTotal.profit{background:#dcfce7;color:#166534}.commonProfitTotal.loss{background:#fee2e2;color:#991b1b}';document.head.appendChild(st)})();
function ensureOverlay(){if(document.getElementById('commonOverlay'))return true;if(!document.body)return false;document.body.insertAdjacentHTML('beforeend','<div id="commonOverlay" class="commonOverlay"><div class="commonBox" id="commonBoxContent"></div><div id="commonConfirmBtns"><button id="commonConfirmYes">✓</button><button id="commonConfirmNo">✕</button></div></div>');return true}
function buildCommonSvg(type){var color=type==='error'?'#dc2626':type==='warning'?'#f97316':'#16a34a',inner=type==='error'?'<path class="commonLine" d="M35 35 L65 65" stroke="'+color+'"/><path class="commonLine2" d="M65 35 L35 65" stroke="'+color+'"/>':type==='warning'?'<text x="50" y="70" text-anchor="middle" font-size="54" font-weight="900" fill="'+color+'">!</text>':'<path class="commonLine" d="M30 52 L45 66 L72 34" stroke="'+color+'"/>';return '<svg width="180" height="180" viewBox="0 0 100 100"><circle class="commonCircle" cx="50" cy="50" r="46" stroke="'+color+'"/>'+inner+'</svg>'}
function showCheck(){return new Promise(function(res){if(!ensureOverlay()){document.addEventListener('DOMContentLoaded',function(){showCheck().then(res)});return}var o=document.getElementById('commonOverlay'),b=document.getElementById('commonBoxContent');document.getElementById('commonConfirmBtns').style.display='none';b.style.cssText='';o.style.pointerEvents='auto';o.classList.remove('show');void o.offsetWidth;b.innerHTML=buildCommonSvg('success');o.classList.add('show');setTimeout(function(){o.classList.remove('show');res(true)},1300);o.onclick=function(e){if(e.target===o){o.classList.remove('show');o.onclick=null;res(true)}}})}
function showSuccess(){return showCheck()}
window.showCheck=showCheck;window.showSuccess=showCheck;
function askConfirm(msg){return new Promise(function(res){if(!ensureOverlay())return res(confirm(msg));var o=document.getElementById('commonOverlay'),b=document.getElementById('commonBoxContent'),btns=document.getElementById('commonConfirmBtns');o.classList.remove('show');void o.offsetWidth;b.style.cssText='width:auto;height:auto;min-width:280px;max-width:90vw;background:#fff!important;border-radius:16px;padding:20px;box-shadow:0 10px 30px rgba(0,0,0,.25);display:flex;flex-direction:column;align-items:center;gap:8px;transform:scale(1);opacity:1';b.innerHTML='<svg width="110" height="110" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="#f97316" stroke-width="6" stroke-dasharray="290" stroke-dashoffset="290"><animate attributeName="stroke-dashoffset" from="290" to="0" dur="0.5s" fill="freeze"/></circle><text x="50" y="68" text-anchor="middle" font-size="52" font-weight="900" fill="#f97316">!</text></svg><div style="font-size:19px;font-weight:800;color:#111;text-align:center;line-height:1.5">'+(msg||'متأكد من الحذف؟')+'</div>';btns.style.display='flex';btns.style.gap='18px';btns.style.justifyContent='center';var yes=document.getElementById('commonConfirmYes'),no=document.getElementById('commonConfirmNo');yes.textContent='✓';no.textContent='✕';yes.style.cssText='width:64px;height:64px;border-radius:50%;font-size:30px;border:none;background:#16a34a;color:#fff;cursor:pointer';no.style.cssText='width:64px;height:64px;border-radius:50%;font-size:28px;border:none;background:#e2e8f0;color:#333;cursor:pointer';o.style.background='rgba(0,0,0,.25)';o.classList.add('show');function close(v){o.classList.remove('show');o.style.background='transparent';btns.style.display='none';b.style.cssText='';o.onclick=null;res(v)}yes.onclick=function(){close(true)};no.onclick=function(){close(false)};o.onclick=function(e){if(e.target===o)close(false)}})}
window.askConfirm=askConfirm;
function showWarnMsg(msg){return new Promise(function(res){if(!ensureOverlay()){alert(msg);return res(true)}var o=document.getElementById('commonOverlay'),b=document.getElementById('commonBoxContent');document.getElementById('commonConfirmBtns').style.display='none';o.classList.remove('show');void o.offsetWidth;b.style.cssText='width:auto;height:auto;min-width:260px;max-width:90vw;background:#fff!important;border-radius:16px;padding:16px 20px;box-shadow:0 10px 30px rgba(0,0,0,.25);display:flex;align-items:center;gap:12px;transform:scale(.9);opacity:1';b.innerHTML='<div style="width:48px;height:48px;min-width:48px;border-radius:50%;background:#ffedd5;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:900;color:#f97316">!</div><div style="font-size:18px;font-weight:800;color:#111;line-height:1.4;text-align:right">'+msg+'</div>';o.classList.add('show');o.style.background='rgba(0,0,0,.25)';var close=function(){o.classList.remove('show');o.style.background='transparent';b.style.cssText='';o.onclick=null;res(true)};setTimeout(close,1800);o.onclick=function(e){if(e.target===o)close()}})}
function showWarning(){return showWarnMsg('')}
function showErrorMsg(m){return showWarnMsg(m)}
function showAlertMsg(m){return showWarnMsg(m)}
function showIcon(t){return t==='warning'?showWarnMsg(''):showCheck()}
window.showWarnMsg=showWarnMsg;window.showErrorMsg=showWarnMsg;
function buildProfitCard(o){function fmt(n){return Number(n||0).toLocaleString(undefined,{maximumFractionDigits:2})}var v=o.total||0,vc=o.client||0,vz=o.zaboun||0;return '<div class="commonProfitCard"><b>'+fmt(v)+' '+o.currLabel+'</b><small>ربح التصريف الكلي - '+o.currLabel+'</small><div class="commonProfitSplit"><div class="commonEval '+(vc>=0?'profit':'loss')+'">👤 عملاء<br>'+fmt(vc)+' '+o.currLabel+'<br><span style="font-size:12px;font-weight:600">= '+fmt(o.evalClient)+' '+o.evalCurrLabel+'</span></div><div class="commonEval '+(vz>=0?'profit':'loss')+'">💵 زباين<br>'+fmt(vz)+' '+o.currLabel+'<br><span style="font-size:12px;font-weight:600">= '+fmt(o.evalZaboun)+' '+o.evalCurrLabel+'</span></div></div><div class="commonProfitTotal '+(v>=0?'profit':'loss')+'">'+(v>=0?'✅ ربح':'❌ خسارة')+' الكلي تقيمه = '+fmt(o.evalTotal)+' '+o.evalCurrLabel+'</div></div>'}
function showToast(m){var t=document.getElementById('toast');if(!t)return alert(m);t.innerText=m;t.style.display='block';setTimeout(function(){t.style.display='none'},2000)}
async function loadClientsInto(sel){if(!sel)return;var res=await supabaseClient.from('clients').select('*').order('id',{ascending:false});sel.innerHTML='<option value="">-- اختار العميل --</option>'+(res.data||[]).map(function(c){return '<option value="'+c.id+'">'+c.name+'</option>'}).join('')}
async function getTxForClient(id){if(!id)return[];var res=await supabaseClient.from('transactions').select('*').eq('client_id',id).eq('owner_id',LOCAL_OWNER).order('id',{ascending:true});return res.data||[]}
function getBalForList(list,curr){var bal=0;list.forEach(function(t){if(isCancelledTx(t))return;var f=getFormType(t);if(f==='tasrif'||f==='hawala'){if(t.currency===curr)bal-=getAmount(t);if((t.currency2||t.curr2||t.toCurrency)===curr)bal+=getAmount2(t)}else if(f==='taslim'){if(t.currency===curr)bal-=getAmount(t)}else if(t.currency===curr)bal+=isInType(t)?getAmount(t):-getAmount(t)});return bal}
(function(){var _o=Number.prototype.toLocaleString;Number.prototype.toLocaleString=function(l,opt){return _o.call(this,'en-US',opt)}})();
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
(function(){var known={},knownRows={};_get('local_transactions',[]).forEach(function(t){known[String(t.id)]=1;knownRows[String(t.id)]=t});
var prevSet=Storage.prototype.setItem;
function groupKey(t){return t.hawalaId||t.hawalaGroup||t.hawGroup||t.groupId||t.linkId||t.pairId||t.exchangeId||t.exGroup||''}
Storage.prototype.setItem=function(k,v){
if(k==='local_transactions'&&window.__pullingTx){try{known={};knownRows={};JSON.parse(v).forEach(function(t){known[String(t.id)]=1;knownRows[String(t.id)]=t})}catch(e){}}
else if(k==='local_transactions'){try{var arr=JSON.parse(v);if(Array.isArray(arr)){var present={};arr.forEach(function(t){present[String(t.id)]=1});Object.keys(knownRows).forEach(function(id){if(!present[id]&&knownRows[id]&&!knownRows[id].cancelled){var dead=JSON.parse(JSON.stringify(knownRows[id]));dead.status='cancelled';dead.cancelled=true;arr.push(dead)}});var maxMove=10000;arr.forEach(function(t){var n=parseInt(String(t.moveNo||t.move_no||'').replace(/\D/g,''),10);if(known[String(t.id)]&&n>maxMove)maxMove=n});arr.forEach(function(t){if(!known[String(t.id)]){if(!t.entered_by)t.entered_by=(sbSession&&sbSession.is_employee)?(sbSession.employee_name||localStorage.getItem('employeeName')||'موظف'):'مدير';var gk=groupKey(t);var same=gk?arr.filter(function(x){return x!==t&&groupKey(x)===gk&&/^\d{5,6}$/.test(String(x.moveNo||x.move_no||''))})[0]:null;if(same){t.moveNo=String(same.moveNo||same.move_no);t.move_no=t.moveNo}else{maxMove++;t.moveNo=String(maxMove);t.move_no=String(maxMove)}}known[String(t.id)]=1;knownRows[String(t.id)]=t});v=JSON.stringify(arr)}}catch(e){}}
var r=prevSet.call(this,k,v);
if((k==='local_clients'||k==='local_transactions')&&!window.__pullingTx){_markEdit();setTimeout(function(){_tblSync()},30)}
return r}})();
// ===== إشارة عدم الاتصال: تصفح مسموح، حفظ مسكّر =====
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
// ===== نسخة احتياطية تلقائية، محاولة كل ٥ دقايق وتجديد كل ساعة، آخر ٧ أيام =====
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