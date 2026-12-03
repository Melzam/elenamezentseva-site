// Мини-скрипт: меню, появление блоков, cookie-плашка, цели Яндекс Метрики
(function(){
  document.documentElement.classList.add('js');

  // --- Цели Метрики: безопасно, даже если счётчик ещё не подключён ---
  var YM_ID = window.YM_ID || null; // сюда подставится номер счётчика (см. комментарий в index.html)
  function goal(name){
    try{ if(YM_ID && typeof window.ym === 'function'){ window.ym(YM_ID,'reachGoal',name); } }catch(e){}
  }
  document.addEventListener('click',function(e){
    var a = e.target.closest('[data-goal]');
    if(a) goal(a.getAttribute('data-goal'));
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
    function lock(){
      scrollY=window.scrollY||0;
      document.documentElement.classList.add('dlg-lock');
      document.body.style.position='fixed';
      document.body.style.top='-'+scrollY+'px';
      document.body.style.left='0';
      document.body.style.right='0';
    }
    function unlock(){
      document.documentElement.classList.remove('dlg-lock');
      document.body.style.position='';
      document.body.style.top='';
      document.body.style.left='';
      document.body.style.right='';
      window.scrollTo(0,scrollY);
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
      if(closer) closer.focus();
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
      unlock();
      body.replaceChildren();
      if(opener){ opener.setAttribute('aria-expanded','false'); opener.focus(); opener=null; }
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape' && dlg.open) closeCase();
    });
  }

  // --- Cookie-плашка ---
  var ck=document.getElementById('ck');
  if(ck){
    var seen=false; try{seen=localStorage.getItem('ck-ok')==='1';}catch(e){}
    if(!seen) ck.classList.add('on');
    ck.querySelector('button').addEventListener('click',function(){
      ck.classList.remove('on'); try{localStorage.setItem('ck-ok','1');}catch(e){}
    });
  }
})();
