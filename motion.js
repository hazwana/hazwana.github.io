/* Self-hosted GSAP. No analytics, external runtimes or hidden content. */
(() => {
  'use strict';
  const root = document.documentElement, motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  try { paused = sessionStorage.getItem('hazwana-motion-paused') === 'yes'; } catch {}
  let observer, visualObserver, active = [], frame = 0;
  const visual = document.querySelector('.visual');
  const control = document.querySelector('.motion-control');
  const header = document.querySelector('.top');
  const progress = document.createElement('div');
  progress.className = 'scroll-progress'; progress.setAttribute('aria-hidden','true');
  header?.append(progress);
  const engine = window.gsap;
  const reduce = () => paused || motion.matches;
  function cancelReveals() {
    active.forEach(t => t.kill());
    active = [];
    if (engine) engine.set('[data-motion-reveal]', {clearProps:'transform,opacity'});
    observer?.disconnect();
  }
  function reveal(el, delay = 0) {
    if (reduce() || !engine || el.dataset.motionDone) return;
    el.dataset.motionDone = 'true';
    const t = engine.fromTo(el,{opacity:.42,y:13},{opacity:1,y:0,delay,duration:.72,ease:'power2.out',clearProps:'transform,opacity',onComplete:()=>{active=active.filter(a=>a!==t);}});
    active.push(t);
  }
  function setupReveals() {
    if (reduce() || !engine) return;
    const heroItems = document.querySelectorAll('.hero > div:first-child > .eyebrow,.hero h1,.hero .role,.hero .intro,.hero .actions,.hero > .visual,.journal-header h1,.project-top h1,.archintro h1');
    heroItems.forEach((el,i)=>{el.dataset.motionReveal='true'; if (el.getBoundingClientRect().top < innerHeight) reveal(el,Math.min(i*.08,.32));});
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries=>entries.forEach(entry=>{
        if (entry.isIntersecting) {reveal(entry.target); observer.unobserve(entry.target);}
      }),{rootMargin:'0px 0px -6% 0px',threshold:0});
      document.querySelectorAll('.section-head,.facts,.journey,.journal-promo,.case,.diagram .block,.diagram .connector,.lead-grid article,.timeline-list article,.principles article,.expertise,.contact,.journal-card,.journal-post > h2,.flowrow,.tradeoffs > article').forEach(el=>{
        el.dataset.motionReveal='true'; if(!el.dataset.motionDone) observer.observe(el);
      });
    }
  }
  function sync() {
    root.classList.toggle('motion-paused',reduce());
    if (control) {
      control.hidden = false;
      control.disabled = motion.matches;
      control.setAttribute('aria-pressed',String(reduce()));
      control.textContent = motion.matches ? 'Reduced motion' : paused ? 'Play motion' : 'Pause motion';
    }
    if (reduce()) cancelReveals();
    else { observer?.disconnect(); setupReveals(); }
  }
  control?.addEventListener('click',()=>{
    paused=!paused;
    try {sessionStorage.setItem('hazwana-motion-paused',paused?'yes':'no');} catch {}
    sync();
  });
  motion.addEventListener?.('change',sync);
  root.classList.add('motion-ready');
  if (visual && 'IntersectionObserver' in window) {
    visualObserver = new IntersectionObserver(entries=>{
      visual.dataset.visible = String(entries[0].isIntersecting && !document.hidden);
    });
    visualObserver.observe(visual);
    document.addEventListener('visibilitychange',()=>{if(document.hidden) visual.dataset.visible='false';else visual.dataset.visible=String(visual.getBoundingClientRect().top<innerHeight&&visual.getBoundingClientRect().bottom>0);});
  }
  function measure() {
    frame=0;
    const max=root.scrollHeight-innerHeight;
    const amount=max>0?Math.max(0,Math.min(1,scrollY/max)):0;
    progress.style.transform='scaleX('+amount+')';
  }
  function queue() {if(!frame) frame=requestAnimationFrame(measure);}
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue,{passive:true});
  document.addEventListener('toggle',queue,true);
  sync(); queue();
})();
