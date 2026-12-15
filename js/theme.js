/* Theme management with Smooth Circular Reveal */
(function () {
  const STORAGE_KEY = 'fa-theme';
  const root = document.documentElement;
  const toggle = document.getElementById('themeToggle');

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) {}
  }

  function init() {
    let saved;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    const theme = saved || (prefersLight ? 'light' : 'dark');
    apply(theme);
  }

  if (toggle) {
    toggle.addEventListener('click', (e) => {
      const current = root.getAttribute('data-theme') || 'dark';
      const nextTheme = current === 'dark' ? 'light' : 'dark';

      // Cek apakah browser mendukung View Transitions API
      if (!document.startViewTransition) {
        // Fallback jika browser lama: transisi biasa
        apply(nextTheme);
        return;
      }

      // Hitung posisi tombol untuk titik pusat efek lingkaran
      const x = e.clientX;
      const y = e.clientY;
      const endRadius = Math.hypot(
        Math.max(x, innerWidth - x),
        Math.max(y, innerHeight - y)
      );

      // Mulai transisi view
      const transition = document.startViewTransition(() => {
        apply(nextTheme);
      });

      // Jalankan animasi lingkaran mekar
      transition.ready.then(() => {
        const clipPath = [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`
        ];
        
        document.documentElement.animate(
          { clipPath: clipPath },
          {
            duration: 700,
            easing: 'cubic-bezier(0.76, 0, 0.24, 1)', // Sangat mulus
            pseudoElement: '::view-transition-new(root)',
          }
        );
      });
    });
  }

  init();
})();