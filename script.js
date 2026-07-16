(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const keyword = document.querySelector('#rotating-keyword');
  const words = ['経営サポート', 'マーケティング', 'セールス', '経理'];
  let wordIndex = 0;

  if (keyword && !reduceMotion) {
    window.setInterval(() => {
      keyword.className = 'out';
      window.setTimeout(() => {
        wordIndex = (wordIndex + 1) % words.length;
        keyword.textContent = words[wordIndex];
        keyword.className = 'in';
      }, 350);
    }, 2400);
  }

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
    reveals.forEach((element, index) => {
      element.style.transitionDelay = `${Math.min(index % 6, 3) * 70}ms`;
      observer.observe(element);
    });
  } else {
    reveals.forEach((element) => element.classList.add('visible'));
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  const header = document.querySelector('.site-header');
  const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 24);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  const canvas = document.querySelector('#particles');
  const context = canvas?.getContext('2d');
  if (!canvas || !context || reduceMotion) return;
  let particles = [];
  let animationFrame;
  const pointer = { x: -1000, y: -1000 };

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(90, Math.floor((window.innerWidth * window.innerHeight) / 18000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
      vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18,
      radius: Math.random() * 1.25 + .35
    }));
  }

  function draw() {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles.forEach((particle, index) => {
      const dx = particle.x - pointer.x, dy = particle.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 120) { particle.x += (dx / distance) * .45; particle.y += (dy / distance) * .45; }
      particle.x += particle.vx; particle.y += particle.vy;
      if (particle.x < 0 || particle.x > window.innerWidth) particle.vx *= -1;
      if (particle.y < 0 || particle.y > window.innerHeight) particle.vy *= -1;
      context.beginPath(); context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = index % 7 === 0 ? 'rgba(184,255,50,.7)' : 'rgba(255,255,255,.45)'; context.fill();
    });
    animationFrame = requestAnimationFrame(draw);
  }
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (event) => { pointer.x = event.clientX; pointer.y = event.clientY; }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(animationFrame); else draw();
  });
  resize(); draw();
})();
