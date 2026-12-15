/* ============ GSAP animation layer ============ */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || !window.gsap || !window.ScrollTrigger) {
    document.body.classList.add('no-gsap');
    // Ensure GSAP-hidden elements become visible
    document.querySelectorAll('.reveal-up, .reveal-scale').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    document.querySelectorAll('.reveal-line > span').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Hero title line reveal on load
  const heroLines = document.querySelectorAll('.hero-title .reveal-line > span');
  if (heroLines.length) {
    gsap.to(heroLines, {
      y: 0,
      opacity: 1,
      duration: 1.1,
      ease: 'power4.out',
      stagger: 0.12,
      delay: 0.2
    });
  }

  // Generic reveal-up on scroll
  gsap.utils.toArray('.reveal-up').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, y: 34 },
      {
        opacity: 1, y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      }
    );
  });

  // Reveal-scale on scroll
  gsap.utils.toArray('.reveal-scale').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, scale: 0.95 },
      {
        opacity: 1, scale: 1,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      }
    );
  });

  // Stagger cards inside grids (project/featured/stats)
  gsap.utils.toArray('.featured-grid, .stats-grid, .project-grid, .skill-grid').forEach(grid => {
    const items = grid.children;
    if (!items.length) return;
    gsap.fromTo(items,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: grid, start: 'top 85%', once: true }
      }
    );
  });

  // Subtle parallax for profile frame
  const frame = document.querySelector('.profile-frame');
  if (frame) {
    gsap.to(frame, {
      yPercent: -8,
      ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  }
})();