(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const keyword = document.querySelector('#rotating-keyword');
  const words = ['経営サポート', 'マーケティング', 'セールス', '経理'];
  let wordIndex = 0;

  if (keyword && !reduceMotion) {
    window.setInterval(() => {
      keyword.classList.add('out');
      keyword.classList.remove('in');
      window.setTimeout(() => {
        wordIndex = (wordIndex + 1) % words.length;
        keyword.textContent = words[wordIndex];
        keyword.classList.remove('out');
        keyword.classList.add('in');
      }, 350);
    }, 2800);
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
      const group = element.closest('section') || element.parentElement;
      const siblings = Array.from(group.querySelectorAll('.reveal'));
      const position = siblings.indexOf(element);
      element.style.transitionDelay = `${Math.min(position % 6, 3) * 90}ms`;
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

      const menu = document.querySelector('#main-nav');
      const toggle = document.querySelector('.menu-toggle');
      if (menu && toggle && menu.getAttribute('aria-hidden') === 'false') {
        menu.setAttribute('aria-hidden', 'true');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  });

  const header = document.querySelector('.site-header');
  const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 24);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  const menuToggle = document.querySelector('.menu-toggle');
  const mainNav = document.querySelector('#main-nav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mainNav.setAttribute('aria-hidden', String(expanded));
    });
  }

  const workflowItems = document.querySelectorAll('.workflow-item');
  if ('IntersectionObserver' in window && workflowItems.length && !reduceMotion) {
    const workflowObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('lit');
          workflowObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5, rootMargin: '0px 0px -20%' });
    workflowItems.forEach((item) => workflowObserver.observe(item));
  } else {
    workflowItems.forEach((item) => item.classList.add('lit'));
  }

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
    const count = Math.min(70, Math.floor((window.innerWidth * window.innerHeight) / 22000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - .5) * .16,
      vy: (Math.random() - .5) * .16,
      radius: Math.random() * 1.1 + .3
    }));
  }

  function draw() {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles.forEach((particle, index) => {
      const dx = particle.x - pointer.x;
      const dy = particle.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 110 && distance > 0) {
        particle.x += (dx / distance) * .4;
        particle.y += (dy / distance) * .4;
      }
      particle.x += particle.vx;
      particle.y += particle.vy;
      if (particle.x < 0 || particle.x > window.innerWidth) particle.vx *= -1;
      if (particle.y < 0 || particle.y > window.innerHeight) particle.vy *= -1;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = index % 7 === 0 ? 'rgba(184,255,50,.7)' : 'rgba(255,255,255,.42)';
      context.fill();
    });
    animationFrame = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(animationFrame);
    else draw();
  });

  resize();
  draw();
})();
