/* PORPOR NEW LOOK: adds promo coupon cards + feature strip + trust band on the home page. */
(function () {
  function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)}
  // Inline !important colors on game cards can't be beaten by CSS, so set them from JS (also on re-render).
  function fixCards(root){
    (root||document).querySelectorAll('.pp-game-name').forEach(function(e){e.style.setProperty('color','#0f172a','important')});
    (root||document).querySelectorAll('.pp-game-from').forEach(function(e){e.style.setProperty('color','#64748b','important')});
    (root||document).querySelectorAll('a.pp-game-card').forEach(function(e){e.style.setProperty('color','#0f172a','important')});
  }
  ready(function(){ fixCards(); try{ new MutationObserver(function(){fixCards()}).observe(document.body,{childList:true,subtree:true}) }catch(_){ } });
  ready(function () {
    var main=document.querySelector('main'); if(!main || !document.querySelector('[data-catalog-grid]') || document.querySelector('.nl-promo-grid')) return;
    var codes=[{code:'PORPOR168',title:'PORPOR168 បញ្ចុះ 10%'},{code:'PORPOR',title:'PORPOR បញ្ចុះ 3%'}];
    var ico='<svg viewBox="0 0 24 24"><path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1a2 2 0 0 0 0 4v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1a2 2 0 0 0 0-4V9z"/><rect x="7" y="10" width="10" height="4" rx="1"/></svg>';
    var promo=document.createElement('div'); promo.className='nl-promo-grid'; promo.setAttribute('aria-label','Promo Codes');
    promo.innerHTML=codes.map(function(c){return '<div class="nl-promo-outer"><div class="nl-promo-card"><div class="nl-promo-ico" aria-hidden="true">'+ico+
      '</div><div class="nl-promo-info"><b>'+c.title+'</b><small>ចម្លងកូដ ហើយប្រើពេលទូទាត់</small></div>'+
      '<button type="button" class="nl-promo-copy" data-code="'+c.code+'">ចម្លងកូដ</button></div></div>'}).join('');
    promo.addEventListener('click',function(e){
      var b=e.target.closest('.nl-promo-copy'); if(!b) return; var code=b.getAttribute('data-code');
      function done(){var t=b.textContent; b.textContent='បានចម្លង ✓'; b.classList.add('copied'); setTimeout(function(){b.textContent=t;b.classList.remove('copied')},1500)}
      try{ navigator.clipboard.writeText(code).then(done,function(){}) }catch(_){ }
    });
    // after the banner slider if found, else at top of main
    var slider=main.querySelector('[class*="slide-banner"]'); var anchor=slider&&slider.closest('section,div');
    while(anchor&&anchor.parentElement!==main) anchor=anchor.parentElement;
    if(anchor) anchor.insertAdjacentElement('afterend',promo); else main.insertAdjacentElement('afterbegin',promo);

    var feat=document.createElement('div'); feat.className='nl-feat';
    feat.innerHTML='<div><span>⚡</span><p><b>លឿនរហ័ស · Lightning Fast</b><small>Orders processed in seconds, not minutes.</small></p></div>'+
      '<div><span>⏱</span><p><b>ទទួលបានភ្លាមៗ · Instant Delivery</b><small>Top-ups land in your account automatically.</small></p></div>'+
      '<div><span>🛡</span><p><b>សុវត្ថិភាព · Safe &amp; Secure</b><small>Every payment protected end-to-end.</small></p></div>';
    main.appendChild(feat);

    var footer=document.getElementById('storefront-footer');
    if(footer){var band=document.createElement('div'); band.className='nl-band';
      band.innerHTML='<div class="in"><div>🛡<b>សុវត្ថិភាព និងទុកចិត្តបាន</b>Secure &amp; Trusted</div><div>⚡<b>បញ្ចូលលឿនរហ័ស</b>Instant Delivery</div>'+
        '<div>🎧<b>ជំនួយ ២៤/៧</b>24/7 Support</div><div>💳<b>ទូទាត់</b>KHQR | ABA</div></div>';
      footer.parentElement.insertBefore(band,footer);}
  });
})();
