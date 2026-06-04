/* ============================================================
   Diogo Almeida — Portfólio · app.js
   ============================================================ */
(function(){
  "use strict";

  /* ---------- icons ---------- */
  var ICON_PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
  var ICON_ZOOM = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>';

  /* ---------- data ---------- */
  var DATA = {
    metaAds: [1,2,3,4,5,6].map(function(n){ return 'media/meta-ads/'+n+'.mp4'; }),
    bannersDesktop: [1,2,3,4,5,6,7,8,9,10].map(function(n){ return 'media/banners/desktop/'+n+'.png'; }),
    bannersMobile: [1,2,3,4,5,6,7,8,9,10].map(function(n){ return 'media/banners/mobile/'+n+'.png'; }),
    criativos: ['criativo-1','criativo-2','criativo-3','4','5','6'].map(function(n){ return 'media/criativos/'+n+'.png'; }),
    posts: [1,2,3,4,5,6,7,8].map(function(n){ return 'media/posts/'+n+'.png'; })
      .concat([1,2,3,4,5,6,7,8].map(function(n){ return 'media/posts/metrify-'+n+'.png'; }))
  };

  function el(html){ var d=document.createElement('div'); d.innerHTML=html.trim(); return d.firstChild; }

  /* ---------- build video tiles (Meta Ads) ---------- */
  var metaWrap = document.getElementById('meta-grid');
  DATA.metaAds.forEach(function(src,i){
    var t = el(
      '<div class="tile is-vertical" data-group="meta" data-index="'+i+'" data-type="video" data-src="'+src+'">'+
        '<video src="'+src+'" muted loop playsinline preload="metadata"></video>'+
        '<div class="tile__play"><span>'+ICON_PLAY+'</span></div>'+
        '<div class="tile__zoom">'+ICON_ZOOM+'</div>'+
      '</div>');
    metaWrap.appendChild(t);
  });

  /* ---------- build portrait image tiles ---------- */
  function fillGrid(id, list, group){
    var wrap = document.getElementById(id);
    list.forEach(function(src,i){
      var t = el(
        '<div class="tile is-portrait" data-group="'+group+'" data-index="'+i+'" data-type="image" data-src="'+src+'">'+
          '<img src="'+src+'" alt="" loading="lazy">'+
          '<div class="tile__zoom">'+ICON_ZOOM+'</div>'+
        '</div>');
      wrap.appendChild(t);
    });
  }
  fillGrid('criativos-grid', DATA.criativos, 'criativos');
  fillGrid('posts-grid', DATA.posts, 'posts');

  /* ---------- banners ---------- */
  var bdWrap = document.getElementById('banners-desktop');
  DATA.bannersDesktop.forEach(function(src,i){
    bdWrap.appendChild(el(
      '<div class="tile" data-group="bdesktop" data-index="'+i+'" data-type="image" data-src="'+src+'">'+
        '<img src="'+src+'" alt="" loading="lazy">'+
        '<div class="tile__zoom">'+ICON_ZOOM+'</div>'+
      '</div>'));
  });
  var bmWrap = document.getElementById('banners-mobile');
  DATA.bannersMobile.forEach(function(src,i){
    bmWrap.appendChild(el(
      '<div class="tile" data-group="bmobile" data-index="'+i+'" data-type="image" data-src="'+src+'">'+
        '<img src="'+src+'" alt="" loading="lazy">'+
        '<div class="tile__zoom">'+ICON_ZOOM+'</div>'+
      '</div>'));
  });

  var toggleBtns = document.querySelectorAll('.banner-toggle button');
  toggleBtns.forEach(function(b){
    b.addEventListener('click', function(){
      toggleBtns.forEach(function(x){ x.classList.remove('active'); });
      b.classList.add('active');
      var view = b.getAttribute('data-view');
      bdWrap.hidden = (view!=='desktop');
      bmWrap.hidden = (view!=='mobile');
    });
  });

  /* ---------- video autoplay when visible ---------- */
  if('IntersectionObserver' in window){
    var vObs = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        var v = e.target.querySelector('video');
        if(!v) return;
        if(e.isIntersecting){ var p=v.play(); if(p&&p.catch) p.catch(function(){}); }
        else { v.pause(); }
      });
    },{threshold:.4});
    metaWrap.querySelectorAll('.tile').forEach(function(t){ vObs.observe(t); });
  } else {
    metaWrap.querySelectorAll('video').forEach(function(v){ v.play&&v.play(); });
  }

  /* ============================================================
     LIGHTBOX
     ============================================================ */
  var lb = document.getElementById('lb');
  var lbStage = document.getElementById('lb-stage');
  var lbCounter = document.getElementById('lb-counter');
  var current = [];   // array of {type,src}
  var curIdx = 0;

  function groupItems(group){
    var nodes = document.querySelectorAll('.tile[data-group="'+group+'"]');
    return Array.prototype.map.call(nodes, function(n){
      return { type:n.getAttribute('data-type'), src:n.getAttribute('data-src') };
    });
  }

  function renderLb(){
    var item = current[curIdx];
    lbStage.querySelectorAll('img,video').forEach(function(m){
      if(m.tagName==='VIDEO'){ m.pause(); }
      m.remove();
    });
    var media;
    if(item.type==='video'){
      media = document.createElement('video');
      media.src = item.src; media.controls=true; media.autoplay=true;
      media.loop=true; media.playsInline=true;
    } else {
      media = document.createElement('img');
      media.src = item.src; media.alt='';
    }
    lbStage.appendChild(media);
    lbCounter.textContent = (curIdx+1)+' / '+current.length;
  }

  function openLb(group, index){
    current = groupItems(group);
    curIdx = index;
    lb.classList.add('open');
    document.body.style.overflow='hidden';
    renderLb();
  }
  function closeLb(){
    lb.classList.remove('open');
    document.body.style.overflow='';
    lbStage.querySelectorAll('video').forEach(function(v){ v.pause(); });
    lbStage.innerHTML='';
  }
  function step(d){
    curIdx = (curIdx + d + current.length) % current.length;
    renderLb();
  }

  document.body.addEventListener('click', function(e){
    var tile = e.target.closest('.tile');
    if(tile){
      openLb(tile.getAttribute('data-group'), parseInt(tile.getAttribute('data-index'),10));
    }
  });
  document.getElementById('lb-close').addEventListener('click', closeLb);
  document.getElementById('lb-prev').addEventListener('click', function(){ step(-1); });
  document.getElementById('lb-next').addEventListener('click', function(){ step(1); });
  lb.addEventListener('click', function(e){ if(e.target===lb) closeLb(); });
  document.addEventListener('keydown', function(e){
    if(!lb.classList.contains('open')) return;
    if(e.key==='Escape') closeLb();
    else if(e.key==='ArrowLeft') step(-1);
    else if(e.key==='ArrowRight') step(1);
  });

  /* ============================================================
     NAV
     ============================================================ */
  var nav = document.getElementById('nav');
  function onScroll(){ nav.classList.toggle('scrolled', window.scrollY>20); }
  onScroll(); window.addEventListener('scroll', onScroll, {passive:true});

  var burger = document.getElementById('burger');
  burger.addEventListener('click', function(){ nav.classList.toggle('open'); });
  document.querySelectorAll('.nav__links a').forEach(function(a){
    a.addEventListener('click', function(){ nav.classList.remove('open'); });
  });

  /* ============================================================
     REVEAL ON SCROLL
     ============================================================ */
  if('IntersectionObserver' in window){
    var rObs = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add('in'); rObs.unobserve(e.target); }
      });
    },{threshold:.12, rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('.reveal').forEach(function(n){ rObs.observe(n); });
  } else {
    document.querySelectorAll('.reveal').forEach(function(n){ n.classList.add('in'); });
  }
})();
