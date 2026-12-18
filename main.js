(function(){
  'use strict';
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var root=document.documentElement, DATA={};
  try{DATA=JSON.parse($('#data').textContent)}catch(e){}

  /* theme */
  $('#theme').addEventListener('click',function(){
    var n=root.getAttribute('data-theme')==='dark'?'light':'dark';
    root.setAttribute('data-theme',n);
    try{localStorage.setItem('theme',n)}catch(e){}
  });

  /* top bar, progress, back to top */
  var bar=$('#bar'),prog=$('#prog'),topb=$('#topbtn');
  function onScroll(){
    var y=window.scrollY,h=document.documentElement.scrollHeight-window.innerHeight;
    bar.classList.toggle('solid',y>20);
    prog.style.width=(h>0?y/h*100:0)+'%';
    topb.classList.toggle('show',y>700);
  }
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  topb.addEventListener('click',function(){window.scrollTo({top:0})});

  /* mobile menu */
  var menu=$('#menu'),drawer=$('#drawer');
  function setMenu(o){drawer.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)}
  menu.addEventListener('click',function(){setMenu(!drawer.classList.contains('open'))});
  $$('#drawer a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});

  /* scrollspy */
  var links=$$('.nav a'),secs=links.map(function(a){return $(a.getAttribute('href'))});
  if('IntersectionObserver' in window){
    var spy=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})}});
    },{rootMargin:'-45% 0px -50% 0px'});
    secs.forEach(function(s){s&&spy.observe(s)});

    /* reveal */
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    $$('.rv').forEach(function(el){io.observe(el)});

    /* count up */
    var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var co=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting)return;co.unobserve(e.target);
      var el=e.target,end=parseFloat(el.dataset.count),dec=+el.dataset.dec||0,plus=el.dataset.plus;
      if(reduce)return;
      var t0=null,dur=1100;
      function fmt(v){return (dec?v.toFixed(dec):Math.round(v).toLocaleString('en-US'))+(plus&&v>=end?'+':'')}
      function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/dur,1),v=end*(1-Math.pow(1-p,3));el.textContent=fmt(v);if(p<1)requestAnimationFrame(step);else el.textContent=fmt(end)}
      requestAnimationFrame(step);
    })},{threshold:.6});
    $$('[data-count]').forEach(function(el){co.observe(el)});
  }else{$$('.rv').forEach(function(el){el.classList.add('in')})}

  /* filters */
  var chips=$$('.chip');
  chips.forEach(function(c){c.addEventListener('click',function(){
    var f=c.dataset.f;
    chips.forEach(function(x){x.setAttribute('aria-pressed',x===c)});
    $$('#grid .pc').forEach(function(card){card.hidden=!(f==='All'||card.dataset.cat===f);if(!card.hidden)card.classList.add('in')});
  })});

  /* modal */
  var dlg=$('#dlg'),dl=$('#dl'),opener=null;
  function esc(s){var d=document.createElement('div');d.textContent=s==null?'':s;return d.innerHTML}
  function open(id,push){
    var d=DATA[id];if(!d)return;
    var imgs=(d.img||[]).map(function(f){return '<img src="assets/img/'+f+'" alt="">'}).join('');
    dl.className='dl'+(imgs?' has-img':'');
    dl.innerHTML=(imgs?'<div class="dl-img'+(d.img.length>1?' two':'')+'">'+imgs+'</div>':'')+
      '<div class="dl-body"><p class="meta">'+esc(d.meta)+'</p><h3 id="dlg-t">'+esc(d.title)+'</h3>'+
      (d.body?'<p>'+esc(d.body)+'</p>':'')+
      '<ul>'+(d.pts||[]).map(function(p){return '<li>'+esc(p)+'</li>'}).join('')+'</ul>'+
      ((d.tags&&d.tags.length)?'<div class="tags">'+d.tags.map(function(t){return '<span class="tag hl">'+esc(t)+'</span>'}).join('')+'</div>':'')+'</div>';
    if(!dlg.open){ if(dlg.showModal)dlg.showModal(); else dlg.setAttribute('open','') }
    dlg.scrollTop=0;
    if(push!==false){try{history.replaceState(null,'','#'+id)}catch(e){}}
  }
  function close(){
    if(dlg.open){dlg.close&&dlg.close()}
    try{if(DATA[location.hash.slice(1)])history.replaceState(null,'',location.pathname+location.search)}catch(e){}
    if(opener){opener.focus();opener=null}
  }
  $$('[data-open]').forEach(function(b){b.addEventListener('click',function(){opener=b;open(b.dataset.open)})});
  $('#dlg-x').addEventListener('click',close);
  dlg.addEventListener('click',function(e){if(e.target===dlg)close()});
  dlg.addEventListener('cancel',function(e){e.preventDefault();close()});
  if(DATA[location.hash.slice(1)])open(location.hash.slice(1),false);

  /* copy email */
  var toast=$('#toast'),tt;
  function say(m){toast.textContent=m;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('on')},1800)}
  $('#copy').addEventListener('click',function(){
    var m='dhekorahmadanny17@gmail.com';
    if(navigator.clipboard){navigator.clipboard.writeText(m).then(function(){say('Email copied')},function(){say('Copy failed, please select it')})}
    else say('Copy not supported, please select it');
  });
})();
