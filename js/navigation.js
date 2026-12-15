(function () {
  const navWrap = document.getElementById('navbar');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const overlay = document.getElementById('pageOverlay'); // Ambil elemen overlay

  // Efek scroll pada navbar
  function onScroll() {
    if (window.scrollY > 30) navWrap.classList.add('scrolled');
    else navWrap.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Hamburger menu
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      menuToggle.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
    });
  }

  // Fungsi Transisi Halaman Mulus
  function smoothNavigate(url) {
    // 1. Tutup menu hamburger (jika terbuka)
    navLinks.classList.remove('open');
    menuToggle.classList.remove('open');
    document.body.classList.remove('menu-open');

    // 2. Munculkan overlay (meluncur turun dari atas)
    document.body.classList.add('is-loading');
    document.body.classList.remove('is-ready');

    // 3. Tunggu animasi overlay selesai (0.6 detik), lalu pindah halaman
    setTimeout(() => {
      window.location.href = url;
    }, 600);
  }

  // Pasang event klik pada semua link internal (termasuk link navbar)
  document.querySelectorAll('a').forEach(a => {
    const href = a.getAttribute('href');
    
    // Pastikan hanya menangkap link halaman internal (.html) dan bukan external (http)
    if (href && href.endsWith('.html') && !a.target) {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        smoothNavigate(href);
      });
    }
  });

  // Saat halaman baru dimuat, picu animasi membuka layar (overlay meluncur ke bawah menjauh)
  window.addEventListener('load', () => {
    // Hapus status loading lama
    document.body.classList.remove('is-loading');
    
    // Picu status ready agar overlay bergerak turun menjauh
    setTimeout(() => {
      document.body.classList.add('is-ready');
    }, 50); // Delay super singkat agar browser sempat render frame pertama
  });

  // Set active state navigasi
  const page = document.body.getAttribute('data-page');
  if (page) {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.nav === page);
    });
  }
})();