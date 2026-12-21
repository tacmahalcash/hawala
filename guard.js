// 🔒 حارس الاشتراك - النسخة الصحيحة - V3
(async function(){
  try{
    // لا تدور على window - دور عليه مباشرة
    let client = null;
    if(typeof supabaseClient !== 'undefined' && supabaseClient) client = supabaseClient;
    else if(typeof window.supabaseClient !== 'undefined' && window.supabaseClient) client = window.supabaseClient;
    else if(typeof window.supabase !== 'undefined' && window.supabase) client = window.supabase;

    if(!client){
      // استنى شوي - يمكن config.js لسا ما خلص
      await new Promise(r => setTimeout(r, 1000));
      if(typeof supabaseClient !== 'undefined' && supabaseClient) client = supabaseClient;
    }
    if(!client) return;

    const { data: { user } } = await client.auth.getUser();
    if(!user){ location.href = 'login.html'; return; }
    if((user.email||'').toLowerCase().trim() === 'anwar.abrash@gmail.com') return;
    let { data: sub } = await client.from('subscriptions').select('*').eq('user_id', user.id).order('created_at',{ascending:false}).limit(1).maybeSingle();
    let needPay = false;
    if(!sub) needPay = true;
    else if(sub.status !== 'active') needPay = true;
    else if(sub.plan !== 'lifetime' && sub.end_date && sub.end_date < new Date().toISOString().substring(0,10)) needPay = true;
    if(needPay){ location.href = 'admin.html'; }
  }catch(e){}
})();