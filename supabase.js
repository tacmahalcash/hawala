// supabase.js
var SUPABASE_URL = 'https://epiyxiedashqzpitaklc.supabase.co';
var SUPABASE_KEY = 'sb_publishable_H0LgEOQNnPSnVyZaz3PqFA_VXSj4ouQ';

var sb = null;
function initSupabase(){
  if(sb) return sb;
  if(!window.supabase){ console.error('مكتبة Supabase مو محمّلة'); return null; }
  sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  return sb;
}
initSupabase();

async function sbTest(){
  var r = await sb.from('clients').select('*').limit(5);
  console.log('clients:', r.data, r.error);
  return r;
}
