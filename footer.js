(function(){
  function build(){
    var f = document.getElementById('footer');
    if(!f) return;
    document.querySelectorAll('style[data-footer]').forEach(function(s){ s.remove(); });
    var style = document.createElement('style');
    style.setAttribute('data-footer','1');
    style.innerHTML = `
      #footer{position:fixed !important;bottom:0 !important;left:0 !important;right:0 !important;width:100% !important;height:40px !important;background:#fff !important;border-top:1px solid #ddd !important;display:flex !important;z-index:9999 !important;padding:3px 6px !important;margin:0 !important}
      #footer a{flex:1;text-align:center;text-decoration:none;color:#64748b;font-size:14px;font-weight:bold;padding:0;display:flex;justify-content:center;align-items:center;background:none !important}
      #footer a .pill{display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:8px;line-height:1.4;background:none !important;color:inherit}
      #footer a .pill svg{width:18px;height:18px;stroke:#64748b}
      #footer a.active{color:#0f766e !important;background:none !important}
      #footer a.active .pill{background:rgba(15,118,110,0.82) !important;color:#fff !important;box-shadow:0 4px 14px rgba(15,118,110,0.45);backdrop-filter:blur(4px)}
      #footer a.active .pill svg{stroke:#fff !important}
    `;
    document.head.appendChild(style);

    // فرض المسافة تحت - مشان الفوتر ما يغطي شي باي صفحة
    document.body.style.setProperty('padding-bottom','58px','important');

    // هون التعديل - بناخد اسم الملف بس - بدون ?client=123
    var path = location.pathname.toLowerCase();
    var file = path.split('/').pop() || 'index.html';
    // اذا الرابط بيخلص بـ / يعني الرئيسية
    if(file === '' || file === '/') file = 'index.html';

    var isClients = file === 'clients.html';
    var isTrans = file === 'transactions.html' || file === 'kashf.html' || file === 'statement.html' || file === 'report.html' || file === 'kashf-all.html' || file === 'kashf_all.html' || file === 'kashf-all-clients.html';
    var isBox = file === 'box.html' || file === 'sandouq.html';
    var isProfit = file === 'profits.html' || file === 'arbah.html';
    var isTasarif = file === 'tasarif.html' || file === 'tasrif.html' || file === 'exchange.html';
    var isHome = file === 'index.html';

    f.innerHTML = `
      <a href="index.html" class="${isHome?'active':''}"><span class="pill"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 L12 3 L21 10.5 V20 a1 1 0 0 1 -1 1 H4 a1 1 0 0 1 -1 -1 -1 Z"/><path d="M9 21 V14 H15 V21"/></svg>الرئيسية</span></a>
      <a href="clients.html" class="${isClients?'active':''}"><span class="pill"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.2"/><path d="M5.5 20 c0 -3 3 -4.5 6.5 -4.5 S18.5 17 18.5 20"/><circle cx="5" cy="9" r="2.2"/><path d="M2.5 19.5 c0 -2.2 1.2 -3.2 3 -3.8"/><circle cx="19" cy="9" r="2.2"/><path d="M21.5 19.5 c0 -2.2 -1.2 -3.2 -3 -3.8"/></svg>العملاء</span></a>
      <a href="transactions.html" class="${isTrans?'active':''}"><span class="pill"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3 H18 V21 H6 Z"/><path d="M9 7 H15 M9 11 H15 M9 15 H12"/></svg> كشف عام</span></a>
      <a href="box.html" class="${isBox?'active':''}"><span class="pill"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7 H4 V20 H20 Z"/><path d="M4 7 L12 12 L20 7"/></svg>اليومية</span></a>
      <a href="profits.html" class="${isProfit?'active':''}"><span class="pill"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20 L9 12 L13 15 L21 5"/><path d="M15 5 H21 V11"/></svg>الأرباح</span></a>
      <a href="tasarif.html" class="${isTasarif?'active':''}"><span class="pill"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7 H16 M16 7 L13 4 M16 7 L13 10"/><path d="M20 17 H8 M8 17 L11 14 M8 17 L11 20"/></svg>التصريف</span></a>
    `;
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();