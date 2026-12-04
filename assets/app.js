// Мини-скрипт: меню, появление блоков, cookie-плашка, цели Яндекс Метрики
(function(){
  document.documentElement.classList.add('js');

  // --- Яндекс Метрика: счётчик грузится только после согласия с cookie ---
  var YM_ID = window.YM_ID || 114873463;
  function loadMetrika(){
    if(window.__ymLoaded || !YM_ID) return;
    window.__ymLoaded = true;
    (function(m,e,t,r,i,k,a){
      m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
      m[i].l=1*new Date();
      for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
      k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
    })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id='+YM_ID, 'ym');
    ym(YM_ID, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer:document.referrer, url:location.href, accurateTrackBounce:true, trackLinks:true});
  }
  function goal(name){
    try{ if(YM_ID && typeof window.ym === 'function'){ window.ym(YM_ID,'reachGoal',name); } }catch(e){}
  }
  function goalFromClick(el){
    if(!el) return;
    var g=el.getAttribute('data-goal');
    if(g){ goal(g); return; }
    var href=el.getAttribute('href')||'';
    if(/t\.me\/MezentsevaTech/i.test(href)) goal('click_tg_channel');
    else if(/t\.me\/LenMez/i.test(href)) goal('click_telegram');
    else if(/vk\.ru\/techspecgk/i.test(href)) goal('click_vk');
    else if(/^mailto:/i.test(href)) goal('click_email');
    else if(el.classList.contains('case-more')) goal('open_case');
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest('a,button,[data-goal]');
    if(t) goalFromClick(t);
  });

  // --- Бургер ---
  var b=document.querySelector('.burger'), n=document.querySelector('.nav');
  if(b&&n){
    b.addEventListener('click',function(){
      var on=n.classList.toggle('on'); b.setAttribute('aria-expanded',on);
    });
    n.addEventListener('click',function(e){ if(e.target.closest('a')){ n.classList.remove('on'); b.setAttribute('aria-expanded',false);} });
  }

  // --- Появление при прокрутке ---
  var els=[].slice.call(document.querySelectorAll('.rv'));
  if('IntersectionObserver' in window && !window.__noReveal){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(x){ if(x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target);} });
    },{threshold:.12,rootMargin:'0px 0px -40px 0px'});
    els.forEach(function(el,i){ io.observe(el); });
  } else { els.forEach(function(el){el.classList.add('in');}); }

  // --- Лёгкий параллакс телефона (выключен при prefers-reduced-motion) ---
  var ph=document.querySelector('.phone'), orb=document.querySelector('.orb');
  var rm=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(ph && !rm && !window.__noReveal){
    var tick=false;
    window.addEventListener('scroll',function(){
      if(tick) return; tick=true;
      requestAnimationFrame(function(){
        var y=Math.min(window.scrollY,700);
        ph.style.transform='translate3d(0,'+(y*-0.06).toFixed(1)+'px,0) rotate('+(2.5-y*0.003).toFixed(2)+'deg)';
        if(orb) orb.style.marginTop=(y*0.08).toFixed(1)+'px';
        tick=false;
      });
    },{passive:true});
  }

  // --- Кнопка «Смотреть отзывы»: показывается, только если задана ссылка ---
  var REVIEWS_URL = ''; // сюда вставить [ССЫЛКА НА ОТЗЫВЫ]
  document.querySelectorAll('[data-reviews]').forEach(function(a){
    if(REVIEWS_URL){ a.href=REVIEWS_URL; a.hidden=false; }
  });

  // --- Модалки кейсов ---
  var dlg=document.getElementById('case-modal');
  if(dlg){
    var body=dlg.querySelector('.dlg-body');
    var closer=dlg.querySelector('.dlg-x');
    var opener=null;
    var scrollY=0;
    var root=document.documentElement;
    function scrollbarWidth(){
      return Math.max(0, window.innerWidth - root.clientWidth);
    }
    function instantScroll(on){
      root.style.scrollBehavior = on ? 'auto' : '';
    }
    function snapTo(y){
      instantScroll(true);
      window.scrollTo(0, y);
    }
    var locked=false;
    function onWinScroll(){
      if(locked && window.scrollY!==scrollY) snapTo(scrollY);
    }
    function lock(){
      scrollY=window.scrollY||0;
      var sb=scrollbarWidth();
      if(sb) root.style.setProperty('--dlg-sb', sb+'px');
      else root.style.removeProperty('--dlg-sb');
      instantScroll(true);
      root.classList.add('dlg-lock');
      locked=true;
      window.addEventListener('scroll', onWinScroll, {passive:false});
      snapTo(scrollY);
    }
    function unlock(){
      locked=false;
      window.removeEventListener('scroll', onWinScroll);
      instantScroll(true);
      root.classList.remove('dlg-lock');
      root.style.removeProperty('--dlg-sb');
      snapTo(scrollY);
      requestAnimationFrame(function(){
        snapTo(scrollY);
        requestAnimationFrame(function(){ instantScroll(false); });
      });
    }
    function openCase(btn){
      var art=btn.closest('.case');
      var tpl=art && art.querySelector('template');
      if(!tpl) return;
      opener=btn;
      body.replaceChildren(tpl.content.cloneNode(true));
      lock();
      if(typeof dlg.showModal==='function') dlg.showModal();
      else dlg.setAttribute('open','');
      btn.setAttribute('aria-expanded','true');
      if(closer && closer.focus) closer.focus({preventScroll:true});
      snapTo(scrollY);
      requestAnimationFrame(function(){ snapTo(scrollY); });
    }
    function closeCase(){
      if(dlg.open) dlg.close();
    }
    document.querySelectorAll('.case-more').forEach(function(btn){
      btn.setAttribute('aria-expanded','false');
      btn.addEventListener('click',function(){ openCase(btn); });
    });
    if(closer) closer.addEventListener('click',closeCase);
    dlg.addEventListener('click',function(e){ if(e.target===dlg) closeCase(); });
    dlg.addEventListener('close',function(){
      var btn=opener;
      opener=null;
      if(btn) btn.setAttribute('aria-expanded','false');
      unlock();
      if(btn && btn.focus) btn.focus({preventScroll:true});
      body.replaceChildren();
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape' && dlg.open) closeCase();
    });
  }

  // --- Cookie-плашка: согласие включает Метрику ---
  var ck=document.getElementById('ck');
  var seen=false; try{seen=localStorage.getItem('ck-ok')==='1';}catch(e){}
  if(seen) loadMetrika();
  if(ck){
    if(!seen) ck.classList.add('on');
    ck.querySelector('button').addEventListener('click',function(){
      ck.classList.remove('on'); try{localStorage.setItem('ck-ok','1');}catch(e){}
      loadMetrika();
    });
  }
})();
