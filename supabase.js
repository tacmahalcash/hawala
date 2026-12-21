// supabase.js
var SUPABASE_URL = 'https://epiyxiedashqzpltaklc.supabase.co';
var SUPABASE_KEY = 'sb_publishable_H0LgEOQNnPSnVyZaz3PqFA_VXSj4ouQ';

function sbHeaders(){
  return {
    'apikey': SUPABASE_KEY,
    'Authorization': 'Bearer ' + SUPABASE_KEY,
    'Content-Type': 'application/json'
  };
}
async function sbSelect(table){
  var r = await fetch(SUPABASE_URL + '/rest/v1/' + table + '?select=*', {headers: sbHeaders()});
  var data = await r.json();
  console.log(table, r.status, data);
  return data;
}
async function sbInsert(table, row){
  var h = sbHeaders(); h['Prefer'] = 'return=representation';
  var r = await fetch(SUPABASE_URL + '/rest/v1/' + table, {method:'POST', headers:h, body:JSON.stringify(row)});
  var data = await r.json();
  console.log('insert', table, r.status, data);
  return data;
}
async function sbTest(){ return await sbSelect('clients'); }
