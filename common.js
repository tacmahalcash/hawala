async function sbPull(){
  try{
    var r = await fetch(SB_URL + '/rest/v1/hawala_data?id=eq.main&select=data', {headers:sbHeaders2(), cache:'no-store'});
    var rows = await r.json();
    sbReady = true;
    if(rows && rows[0] && rows[0].data){
      var d = rows[0].data, changed = false;
      sbPulling = true;
      if(Array.isArray(d.clients) && JSON.stringify(d.clients) !== JSON.stringify(_get('local_clients',[]))){ _origSet('local_clients', d.clients); changed = true; }
      if(Array.isArray(d.transactions) && JSON.stringify(d.transactions) !== JSON.stringify(_get('local_transactions',[]))){ _origSet('local_transactions', d.transactions); _origSet('transactions', d.transactions); changed = true; }
      if(d.currencies) _origSet('my_currencies', d.currencies);
      sbPulling = false;
      if(changed){
        var a = document.activeElement;
        var typing = a && /INPUT|SELECT|TEXTAREA/.test(a.tagName) && a.value && a.value!=='0';
        if(!typing){ location.reload(); return; }
      }
      if(sbPending) sbPushSoon();
    }else{
      sbPush();
    }
  }catch(e){ sbPulling = false; console.log('sbPull error', e); }
}
sbPull();
setInterval(function(){ if(!document.hidden) sbPull(); }, 3000);