(function(){
  function build(){
    var f = document.getElementById('footer');
    if(!f) return;
    document.querySelectorAll('style[data-footer]').forEach(function(s){ s.remove(); });
    var style = document.createElement('style');
    style.setAttribute('data-footer','1');
    style.innerHTML = `
      #footer{position:fixed !important;bottom:0 !important;left:0 !important;right:0 !important;width:100% !important;height:calc(58px + env(safe-area-inset-bottom)) !important;background:#fff !important;border-top:1px solid #ddd !important;display:flex !important;z-index:99999 !important;padding:4px 2px calc(4px + env(safe-area-inset-bottom)) !important;margin:0 !important;box-sizing:border-box !important}
      #footer a{flex:1 1 0;min-width:0;text-align:center;text-decoration:none;color:#64748b;font-size:12px;font-weight:bold;display:flex;justify-content:center;align-items:center;background:none !important;-webkit-tap-highlight-color:transparent}
      #footer a .pill{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 2px;width:100%;border-radius:8px;line-height:1.2;background:none !important;color:inherit;white-space:nowrap}
      #footer a .pill svg{width:20px;height:20px;flex:none;stroke:#64748b}
      #footer a.active{color:#0f766e !important}
      #footer a.active .pill{background:rgba(15,118,110,0.82) !important;color:#fff !important;box-shadow:0 4px 14px rgba(15,118,110,0.45)}
      #footer a.active .pill svg{stroke:#fff !important}
      @media(min-width:700px){
        #footer{height:64px !important}
        #footer a{font-size:14px}
        #footer a .pill{flex-direction:row;gap:5px;width:auto;padding:7px 14px}
      }
    `;
    document.head.appendChild(style);
    document.body.style.setProperty('padding-bottom','70px','important');

    var file = location.pathname.toLowerCase().split('/').pop() || 'index.html';
    if(file === '') file = 'index.html';

    var isClients = file === 'clients.html';
    var isTrans = ['transactions.html','kashf.html','statement.html','report.html','kashf-all.html','kashf_all.html','kashf-all-clients.html'].includes(file);
    var isBox = file === 'box.html' || file === 'sandouq.html';
    var isProfit = file === 'profits.html' || file === 'arbah.html';
    var isTasarif = ['tasarif.html','tasrif.html','exchange.html'].includes(file);
    var isHome = file === 'index.html';

    f.innerHTML = `
      <a href="index.html" class="${isHome?'active':''}"><span class="pill"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 L12 3 L21 10.5 V20 a1 1 0 0 1 -1 1 H4 a1 1 0 0 1 -1 -1 Z"/><path d="M9 21 V14 H15 V21"/></svg>الرئيسية</span></a>
      <a href="clients.html" class="${isClients?'active':''}"><span class="pill"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.2"/><path d="M5.5 20 c0 -3 3 -4.5 6.5 -4.5 S18.5 17 18.5 20"/></svg>العملاء</span></a>
      <a href="transactions.html" class="${isTrans?'active':''}"><span class="pill"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3 H18 V21 H6 Z"/><path d="M9 7 H15 M9 11 H15 M9 15 H12"/></svg>كشف عام</span></a>
           <a href="tasarif.html" class="${isTasarif?'active':''}"><span class="pill"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7 H16 M16 7 L13 4 M16 7 L13 10"/><path d="M20 17 H8 M8 17 L11 14 M8 17 L11 20"/></svg>التصريف</span></a>
 
      <a href="box.html" class="${isBox?'active':''}"><span class="pill"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7 H4 V20 H20 Z"/><path d="M4 7 L12 12 L20 7"/></svg>اليومية</span></a>
      <a href="profits.html" class="${isProfit?'active':''}"><span class="pill"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20 L9 12 L13 15 L21 5"/><path d="M15 5 H21 V11"/></svg>الأرباح</span></a>
    `;
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
document.addEventListener('click',function(e){var a=e.target.closest('#footer a');if(!a)return;if(localStorage.getItem('sb_sub_ok')==='0'){e.preventDefault();window.top.location.href='admin.html'}},true);