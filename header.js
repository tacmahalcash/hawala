// header.js - مركزي - غير اللون هون بس - بتتغير كل الصفحات
var HEADER_COLOR = '#0F766E';
(function(){
  var css = ""
    + "body{padding-top:60px!important;padding-bottom:50px!important}"
    + "#header{position:fixed!important;top:0!important;left:0!important;right:0!important;width:100%!important;height:60px!important;z-index:9999!important}"
    + ".topBar{position:fixed!important;top:0!important;left:0!important;right:0!important;width:100%!important;height:60px!important;min-height:60px!important;z-index:9999!important;background:"+HEADER_COLOR+"!important;color:#fff!important;padding:0 8px!important;display:flex!important;justify-content:space-between!important;align-items:center!important;gap:6px!important;box-sizing:border-box!important;flex-wrap:nowrap!important}"
    + ".topBar #topDate{flex:none!important;white-space:nowrap!important;font-size:14px!important}"
    + ".logoutBtn{width:38px!important;height:38px!important;min-width:38px!important;flex:none!important;background:"+HEADER_COLOR+"!important;border:none!important;cursor:pointer!important;padding:0!important;margin:0!important;border-radius:50%!important;display:flex!important;align-items:center!important;justify-content:center!important}"
    + ".logoutBtn svg{width:28px!important;height:40px!important}"
    + ".micBtn{position:fixed;left:14px;bottom:95px;width:56px!important;height:56px!important;background:"+HEADER_COLOR+"!important;border:none!important;color:#fff!important;cursor:grab!important;font-size:26px!important;padding:0!important;margin:0!important;border-radius:50%!important;display:flex!important;align-items:center!important;justify-content:center!important;z-index:10000!important;box-shadow:0 6px 18px rgba(0,0,0,.35)!important;touch-action:none!important;user-select:none!important;-webkit-user-select:none!important}"
    + ".micBtn.dragging{cursor:grabbing!important;transform:scale(1.15)!important;box-shadow:0 10px 30px rgba(0,0,0,.5)!important;opacity:.9!important}"
    + ".userName{white-space:nowrap!important;font-size:15px!important;background:#fff!important;color:"+HEADER_COLOR+"!important;padding:5px 8px!important;border-radius:20px!important;display:flex!important;gap:6px!important;align-items:center!important;direction:ltr!important;position:relative!important;flex:0 1 auto!important;min-width:0!important;max-width:62vw!important;overflow:visible!important;box-sizing:border-box!important}"
    + "#headerUserName{overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;max-width:140px!important}"
    + ".userIdBadge{background:"+HEADER_COLOR+"!important;color:#fff!important;font-size:12px!important;padding:3px 8px!important;border-radius:20px!important;font-weight:900!important;flex:none!important;white-space:nowrap!important}"
    + ".userIdBadge:empty{display:none!important}"
    + ".adminBtn{width:30px!important;height:30px!important;min-width:30px!important;flex:none!important;background:"+HEADER_COLOR+"!important;color:#fff!important;border:none!important;border-radius:50%!important;font-size:20px!important;display:flex!important;align-items:center!important;justify-content:center!important;cursor:pointer!important}"
    + ".menuBox{display:none;position:fixed!important;top:60px!important;right:8px!important;left:auto!important;background:#fff;color:#111;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.25);width:220px;max-width:90vw;overflow:hidden;text-align:right;z-index:10001!important;direction:rtl}"
    + ".menuBox div{padding:14px 16px;border-bottom:1px solid #eee;font-size:18px;font-weight:bold;cursor:pointer}"
    + ".voiceTip{position:fixed;bottom:165px;left:12px;right:12px;background:#111827;color:#fff;padding:14px;border-radius:12px;text-align:center;font-weight:bold;display:none;z-index:10001;font-size:18px;line-height:1.6}"
    + "@media(max-width:600px){.topBar #topDate{display:none!important}.userName{max-width:calc(100vw - 60px)!important}#headerUserName{max-width:90px!important}}";
  try{
    var old=document.querySelector('style[data-header]');
    if(old) old.remove();
    var st=document.createElement('style');
    st.setAttribute('data-header','1');
    st.textContent=css;
    document.head.appendChild(st);
  }catch(e){}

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
      if(!window.supabaseClient) return;
      var r=await supabaseClient.auth.getUser();
      var user=r&&r.data&&r.data.user;
      if(!user) return;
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
      }
    }catch(e){}
  }
  function build(){
    try{
      var holder=document.getElementById('header');
      if(!holder) return false;
      // اذا الهيدر مبني قبل - لا ترجع تبنيه وتمسح السحب
      if(holder.getAttribute('data-built')==='1' && document.getElementById('voiceBtn')) return true;
      holder.setAttribute('data-built','1');
      holder.innerHTML='<div class="topBar"><span class="userName"><span id="headerUserName">...</span><span class="userIdBadge" id="headerUserId"></span><button id="adminLinkBtn" class="adminBtn">⋮</button></span><div id="menuBox" class="menuBox"><div onclick="location.href=\'currencies.html\'">العملات</div><div onclick="location.href=\'add-employee.html\'"> اضافة موظف</div><div onclick="location.href=\'reset-password.html\'">تغيير كلمة السر</div><div onclick="location.href=\'admin.html\'">حزمة الاشتراك</div></div><span id="topDate"></span><button class="logoutBtn" onclick="logout()"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round"><path d="M12 2.5 L12 9.5" stroke="#1e293b" stroke-width="2.6"/><path d="M18.2 6.2 A8 8 0 1 1 5.8 6.2" stroke="#dc2626" stroke-width="2.6"/></svg></button></div><button id="voiceBtn" class="micBtn">🎤</button><div id="voiceTip" class="voiceTip"></div>';
      showName();
      loadFromDB();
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
      initVoice();
      return true;
    }catch(e){ return false; }
  }
  function initVoice(){
    try{
      var voiceBtn=document.getElementById('voiceBtn');
      var tip=document.getElementById('voiceTip');
      if(!voiceBtn) return;
      if(voiceBtn.getAttribute('data-voice')==='1') return;
      voiceBtn.setAttribute('data-voice','1');
      function showTip(t){ try{ tip.style.display='block'; tip.textContent=t; }catch(e){} }
      try{
        var sv=localStorage.getItem('micPos');
        if(sv){ var p=JSON.parse(sv); if(p.left!=null){ voiceBtn.style.left=p.left+'px'; voiceBtn.style.top=p.top+'px'; voiceBtn.style.bottom='auto'; } }
      }catch(e){}
      // ===== سحب الميكروفون - اسحب فوراً =====
      var drag=false, didDrag=false, sx=0, sy=0, sL=0, sT=0;
      function startDrag(e){
        drag=true;
        var r=voiceBtn.getBoundingClientRect(); sL=r.left; sT=r.top; sx=e.clientX; sy=e.clientY;
        voiceBtn.classList.add('dragging');
      }
      // ماوس
      voiceBtn.addEventListener('mousedown',function(e){ drag=false; didDrag=false; sx=e.clientX; sy=e.clientY; });
      window.addEventListener('mousemove',function(e){
        if(!drag){
          // اذا ضاغط وتحرك اكتر من 5px - بلش سحب
          if(e.buttons===1 && e.target===voiceBtn){
            var dx0=e.clientX-sx, dy0=e.clientY-sy;
            if(Math.abs(dx0)>5||Math.abs(dy0)>5) startDrag(e);
            else return;
          } else return;
        }
        var dx=e.clientX-sx, dy=e.clientY-sy;
        if(Math.abs(dx)>2||Math.abs(dy)>2) didDrag=true;
        voiceBtn.style.left=Math.max(0,Math.min(window.innerWidth-56,sL+dx))+'px';
        voiceBtn.style.top=Math.max(60,Math.min(window.innerHeight-56,sT+dy))+'px';
        voiceBtn.style.bottom='auto';
      });
      window.addEventListener('mouseup',function(){
        if(!drag) return;
        drag=false; voiceBtn.classList.remove('dragging');
        if(didDrag){ try{ var r=voiceBtn.getBoundingClientRect(); localStorage.setItem('micPos',JSON.stringify({left:r.left,top:r.top})); }catch(e){} }
      });
      // لمس - جوال
      voiceBtn.addEventListener('touchstart',function(e){ drag=false; didDrag=false; var t=e.touches[0]; sx=t.clientX; sy=t.clientY; }, {passive:true});
      voiceBtn.addEventListener('touchmove',function(e){
        var t=e.touches[0];
        if(!drag){
          var dx0=t.clientX-sx, dy0=t.clientY-sy;
          if(Math.abs(dx0)>6||Math.abs(dy0)>6) startDrag(t);
          else return;
        }
        e.preventDefault();
        var dx=t.clientX-sx, dy=t.clientY-sy;
        if(Math.abs(dx)>2||Math.abs(dy)>2) didDrag=true;
        voiceBtn.style.left=Math.max(0,Math.min(window.innerWidth-56,sL+dx))+'px';
        voiceBtn.style.top=Math.max(60,Math.min(window.innerHeight-56,sT+dy))+'px';
        voiceBtn.style.bottom='auto';
      }, {passive:false});
      voiceBtn.addEventListener('touchend',function(){
        if(!drag) return;
        drag=false; voiceBtn.classList.remove('dragging');
        if(didDrag){ try{ var r=voiceBtn.getBoundingClientRect(); localStorage.setItem('micPos',JSON.stringify({left:r.left,top:r.top})); }catch(e){} }
      });
      voiceBtn.addEventListener('click',function(e){
        if(didDrag){ didDrag=false; e.stopPropagation(); e.preventDefault(); return; }
      },true);
      var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
      if(!SR){ voiceBtn.addEventListener('click',function(){ if(didDrag) return; showTip('افتح من كروم'); }); return; }
      var rec=new SR();
      rec.lang='ar-EG'; rec.continuous=false; rec.interimResults=false; rec.maxAlternatives=3;
      var step='idle';
      var D={type:'',client:'',bayan:'',currency:'USD',amount:'',buyCurr:'USD',buyAmt:'',sellCurr:'SYP',rate:'',notes:''};
      var bestVoice=null;
      function loadVoices(){
        var vs=speechSynthesis.getVoices();
        if(!vs.length) return;
        var o=['google العربية','microsoft salma','microsoft layla','salma','layla','zira'];
        for(var k=0;k<o.length;k++){ for(var i=0;i<vs.length;i++){ if((vs[i].name+'').toLowerCase().indexOf(o[k])>=0){ bestVoice=vs[i]; return; } } }
        for(var j=0;j<vs.length;j++){ if((vs[j].lang||'').toLowerCase().indexOf('ar')===0){ bestVoice=vs[j]; break; } }
      }
      loadVoices();
      try{ speechSynthesis.onvoiceschanged=loadVoices; }catch(e){}
      function speak(t){
        showTip(t);
        try{ speechSynthesis.cancel(); var u=new SpeechSynthesisUtterance(t); u.lang='ar-SA'; u.rate=0.95; u.pitch=1.1; if(bestVoice) u.voice=bestVoice; speechSynthesis.speak(u); }catch(e){}
      }
      function listen(){ try{ rec.start(); }catch(e){} }
      function ask(q,ns){ step=ns; speak(q); setTimeout(listen,900); }
      function toNum(raw){
        var t=' '+raw+' ';
        t=t.replace('مئتان',' 200 ').replace('ميتين',' 200 ').replace('مئتين',' 200 ').replace('خمس مئة',' 500 ').replace('خمس مية',' 500 ').replace('ثلاث مئة',' 300 ').replace('تلات مية',' 300 ').replace('اربع مئة',' 400 ').replace('ستمئة',' 600 ').replace('سبعمئة',' 700 ').replace('ثمان مئة',' 800 ').replace('تسعمئة',' 900 ').replace('مئة',' 100 ').replace('مية',' 100 ').replace('ألفين',' 2000 ').replace('الفين',' 2000 ').replace('ألف',' 1000 ').replace('الف',' 1000 ');
        t=t.replace('٠','0').replace('١','1').replace('٢','2').replace('٣','3').replace('٤','4').replace('٥','5').replace('٦','6').replace('٧','7').replace('٨','8').replace('٩','9');
        var m=t.match(/[0-9]+(\.[0-9]+)?/);
        if(m) return m[0];
        var map={'واحد':'1','واحدة':'1','اثنين':'2','اتنين':'2','ثلاثة':'3','تلاتة':'3','اربعة':'4','خمسة':'5','ستة':'6','سبعة':'7','ثمانية':'8','تسعة':'9','عشرة':'10','عشرين':'20','خمسين':'50'};
        for(var k in map){ if(t.indexOf(k)>=0) return map[k]; }
        return '';
      }
      function toCurr(raw){
        var t=raw.toLowerCase();
        if(t.indexOf('دولار')>=0||t.indexOf('امريكي')>=0) return 'USD';
        if(t.indexOf('تركي')>=0) return 'TRY';
        if(t.indexOf('يورو')>=0) return 'EUR';
        if(t.indexOf('ليرة')>=0||t.indexOf('سوري')>=0||t.indexOf('سورية')>=0) return 'SYP';
        if(t.indexOf('usd')>=0) return 'USD';
        if(t.indexOf('syp')>=0) return 'SYP';
        if(t.indexOf('try')>=0) return 'TRY';
        return '';
      }
      function setVal(id,val){
        var el=document.getElementById(id);
        if(!el) return false;
        try{ el.focus(); }catch(e){}
        if(el.tagName==='SELECT'){ el.value=val; }
        else {
          var proto = el.tagName==='TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
          try{ var setter=Object.getOwnPropertyDescriptor(proto,'value').set; setter.call(el,val); }catch(e){ el.value=val; }
        }
        el.dispatchEvent(new Event('input',{bubbles:true}));
        el.dispatchEvent(new Event('change',{bubbles:true}));
        return true;
      }
      function pickClient(name){
        var sel=document.getElementById('clientSelect');
        if(!sel) return false;
        name=name.trim();
        for(var i=0;i<sel.options.length;i++){
          var txt=(sel.options[i].text||'').trim();
          if(!txt || txt.indexOf('اختار')>=0) continue;
          if(txt.indexOf(name)>=0 || name.indexOf(txt)>=0){
            sel.value=sel.options[i].value;
            sel.dispatchEvent(new Event('change',{bubbles:true}));
            try{ if(typeof selectClientFromEntry==='function') selectClientFromEntry(); }catch(e){}
            try{ var t1=document.getElementById('tasrifClient'); if(t1) t1.value=sel.value; }catch(e){}
            try{ var t2=document.getElementById('tasrifClientSell'); if(t2) t2.value=sel.value; }catch(e){}
            return true;
          }
        }
        return false;
      }
      function setType(v){
        var radios=document.querySelectorAll('input[name="txType"]');
        for(var i=0;i<radios.length;i++){
          if(radios[i].value===v){ radios[i].checked=true; radios[i].dispatchEvent(new Event('change',{bubbles:true})); break; }
        }
        try{ if(typeof onTypeChange==='function') onTypeChange(); }catch(e){}
        if(D.client){ setTimeout(function(){ pickClient(D.client); },150); }
        setTimeout(function(){ for(var j=0;j<radios.length;j++){ if(radios[j].value===v) radios[j].checked=true; } },200);
      }
      voiceBtn.addEventListener('click',function(){
        if(didDrag){ didDrag=false; return; }
        D={type:'',client:'',bayan:'',currency:'USD',amount:'',buyCurr:'USD',buyAmt:'',sellCurr:'SYP',rate:'',notes:''};
        ask('وين بسجلا؟ ورد ولا صدر ولا تصريف؟','ask_type');
      });
      rec.onstart=function(){ voiceBtn.textContent='🔴'; };
      rec.onend=function(){ voiceBtn.textContent='🎤'; };
      rec.onerror=function(ev){
        voiceBtn.textContent='🎤';
        if(ev.error==='not-allowed') showTip('اضغط القفل فوق - وحط المايك سماح - واعمل F5');
        else if(ev.error==='no-speech'){ showTip('ما سمعتك - عيد'); setTimeout(listen,800); }
        else showTip('خطأ: '+ev.error);
      };
      rec.onresult=function(e){
        var raw='';
        for(var k=0;k<e.results[0].length;k++){
          var cand=e.results[0][k].transcript.toLowerCase();
          if(cand.indexOf('ورد')>=0||cand.indexOf('وارد')>=0){ raw='وارد'; break; }
          if(cand.indexOf('صدر')>=0||cand.indexOf('صادر')>=0){ raw='صادر'; break; }
          if(cand.indexOf('تصريف')>=0||cand.indexOf('صريف')>=0){ raw='تصريف'; break; }
          if(k===0) raw=e.results[0][k].transcript;
        }
        raw=(raw||'').trim();
        var t=raw.toLowerCase();
        showTip('سمعتك: '+raw);
        if(step==='ask_type'){
          var isWared=t.indexOf('وارد')>=0||t.indexOf('ورد')>=0||t.indexOf('واحد')>=0;
          var isSader=t.indexOf('صادر')>=0||t.indexOf('صدر')>=0||t.indexOf('سادر')>=0;
          var isTasrif=t.indexOf('تصريف')>=0||t.indexOf('تسريف')>=0||t.indexOf('تشريف')>=0||t.indexOf('صريف')>=0;
          if(isWared){ D.type='wared'; setType('wared'); ask('تمام وارد - اسم العميل مين؟','ask_client'); return; }
          if(isSader){ D.type='sader'; setType('sader'); ask('تمام صدر - اسم العميل مين؟','ask_client'); return; }
          if(isTasrif){ D.type='tasrif'; setType('tasrif'); ask('تمام تصريف - اسم العميل مين؟','ask_client'); return; }
          ask('قول ورد ولا صدر ولا تصريف؟','ask_type'); return;
        }
        if(step==='ask_client'){
          var name=raw.replace('اسم العميل','').replace('العميل','').replace('عميل','').trim();
          if(!name){ ask('اسم مين؟','ask_client'); return; }
          D.client=name;
          if(pickClient(name)){
            if(D.type==='tasrif'){ ask('تمام - بيع - اي عملة؟ دولار ولا ليرة؟','ask_buyCurr'); }
            else { ask('تمام - شو البيان؟','ask_bayan'); }
          } else { ask('ما لقيت '+name+' - عيد الاسم؟ - موجود بالزباين؟','ask_client'); }
          return;
        }
        if(step==='ask_bayan'){
          if(t.indexOf('ما في')>=0||t.indexOf('مافي')>=0||t.indexOf('تخطي')>=0||t.indexOf('فاضي')>=0){ D.bayan=''; }
          else { D.bayan=raw; }
          ask('تمام - اي عملة؟ ','ask_currency'); return;
        }
        if(step==='ask_currency'){
          var c=toCurr(raw); if(c) D.currency=c; else D.currency='USD';
          ask('تمام - كم المبلغ؟','ask_amount'); return;
        }
        if(step==='ask_amount'){
          var n=toNum(raw); if(!n){ ask('ما سمعت الرقم - اشقد المبلغ؟ قول 200 مثلا','ask_amount'); return; }
          D.amount=n; ask('أشو الملاحظات؟ اذا مافي قول مافي','ask_notes'); return;
        }
        if(step==='ask_buyCurr'){ var cc=toCurr(raw); if(cc) D.buyCurr=cc; ask('تمام - مبلغ البيع اشقد؟','ask_buyAmt'); return; }
        if(step==='ask_buyAmt'){ var nn=toNum(raw); if(!nn){ ask('اشقد مبلغ البيع؟','ask_buyAmt'); return; } D.buyAmt=nn; ask('شراء - اي عملة؟ دولار ولا ليرة؟','ask_sellCurr'); return; }
        if(step==='ask_sellCurr'){ var sc=toCurr(raw); if(sc) D.sellCurr=sc; ask('اشقد السعر؟','ask_rate'); return; }
        if(step==='ask_rate'){ var rr=toNum(raw); if(!rr){ ask('اشقد السعر؟','ask_rate'); return; } D.rate=rr; ask('شو الملاحظات؟ اذا مافي قول مافي','ask_notes'); return; }
        if(step==='ask_notes'){
          if(t.indexOf('ما في')>=0||t.indexOf('مافي')>=0||t.indexOf('تخطي')>=0||t.indexOf('فاضي')>=0){ D.notes=''; }
          else { D.notes=raw; }
          if(D.type==='tasrif'){
            setType('tasrif');
            setTimeout(function(){
              try{ if(typeof openTasrifSub==='function') openTasrifSub('buy'); }catch(e){}
              pickClient(D.client);
              setVal('buyCurr',D.buyCurr); setVal('buyAmt',D.buyAmt);
              setVal('sellCurr',D.sellCurr); setVal('rate',D.rate);
              setVal('tasrifNotes',D.notes);
              try{ if(typeof calcTasrif==='function') calcTasrif(); }catch(e){}
              setTimeout(function(){ ask('تمام - قول حفظ مشان احفظا - بيع '+D.buyAmt+' '+D.buyCurr+' بسعر '+D.rate,'ask_save'); },400);
            },350);
          } else {
            setType(D.type);
            setTimeout(function(){
              pickClient(D.client);
              setVal('bayan',D.bayan);
              setVal('currency',D.currency);
              setVal('amount',D.amount);
              setVal('notes',D.notes);
              try{ if(typeof calcBalance==='function') calcBalance(); }catch(e){}
              setTimeout(function(){ ask('تمام - قول حفظ مشان احفظا - '+D.amount+' '+D.currency,'ask_save'); },300);
            },350);
          }
          return;
        }
        if(step==='ask_save'){
          if(t.indexOf('حفظ')>=0||t.indexOf('حفز')>=0||t.indexOf('احفظ')>=0||t.indexOf('سجل')>=0||t.indexOf('حفض')>=0){
            step='idle';
            if(D.type==='tasrif'){ var b=document.querySelector('#tasrifBuyPage .saveTasrif'); if(b) b.click(); }
            else { var sb=document.getElementById('saveBtn'); if(sb) sb.click(); }
            speak('تم - سجلتا'); return;
          }
          if(t.indexOf('لا')>=0||t.indexOf('الغي')>=0||t.indexOf('الغا')>=0){ speak('الغيتا'); step='idle'; return; }
          ask('قول حفظ مشان احفظا - ولا لا مشان الغيها','ask_save'); return;
        }
      };
    }catch(e){}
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
  try{ sessionStorage.clear(); localStorage.removeItem('appStarted'); localStorage.removeItem('currentUser'); localStorage.removeItem('currentUserNumber'); }catch(e){}
  location.replace('login.html');
}