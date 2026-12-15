/* ============================================================
   PRELOADER / OPENING ANIMATION
   ============================================================ */
(function initPreloader() {
  const preloader = document.getElementById('preloader');
  const percentText = document.getElementById('preloadPercent');
  const bar = document.getElementById('preloadBar');
  
  if (!preloader) return;

  // Kunci scroll saat preloader tampil
  document.body.classList.add('preloader-active');

  let progress = 0;
  
  // Simulasi loading (berjalan dari 0 ke 100)
  const interval = setInterval(() => {
    // Acak kecepatan agar terasa natural
    progress += Math.floor(Math.random() * 8) + 2; 
    
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      
      // Teks mencapai 100%, tunggu sebentar lalu buka tirai
      setTimeout(() => {
        preloader.classList.add('finished');
        document.body.classList.remove('preloader-active');
        
        // Hapus elemen preloader dari DOM setelah animasi selesai
        setTimeout(() => {
          preloader.style.display = 'none';
        }, 900);
      }, 400);
    }
    
    // Update tampilan angka & garis progress
    percentText.textContent = progress;
    bar.style.width = progress + '%';
  }, 100); // Kecepatan update (40ms)
})();

/* ============ Global init: icons, clock, counters ============ */
(function () {
  // Lucide icons
  window.addEventListener('load', () => {
  if (window.lucide) window.lucide.createIcons();
});

  // Live clock (footer)
  const clock = document.getElementById('clock');
  if (clock) {
    const update = () => {
      const d = new Date();
      // Purwakarta = WIB (UTC+7)
      const wib = new Date(d.getTime() + (7 * 60 + d.getTimezoneOffset()) * 60000);
      const hh = String(wib.getHours()).padStart(2, '0');
      const mm = String(wib.getMinutes()).padStart(2, '0');
      clock.textContent = `${hh}:${mm} WIB`;
    };
    update();
    setInterval(update, 30000);
  }

  // Animated counters (single use per element)
  function animateCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = parseInt(el.dataset.count, 10) || 0;
    const suffix = el.dataset.suffix || '';
    const duration = 1600;
    const start = performance.now();

    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // Observe counters
  const counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && counters.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => io.observe(c));
  } else {
    counters.forEach(animateCounter);
  }
})();

/* ============================================================
   ULTIMATE TOAST FUNCTION
   ============================================================ */
window.showToast = function(type, title, message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icon = type === 'success' ? 'check' : 'alert-circle';
  
  // SVG Ring untuk hitung mundur 4 detik (Keliling = 2 * PI * r = 2 * 3.14 * 16 = 100.48)
  toast.innerHTML = `
    <div class="toast-icon-wrap">
      <svg class="toast-ring" viewBox="0 0 36 36">
        <circle class="ring-bg" cx="18" cy="18" r="16"></circle>
        <circle class="ring-progress" cx="18" cy="18" r="16"></circle>
      </svg>
      <div class="toast-icon"><i data-lucide="${icon}"></i></div>
    </div>
    <div class="toast-content">
      <span class="toast-title">${title}</span>
      <span class="toast-message">${message}</span>
    </div>
  `;

  container.appendChild(toast);
  if (window.lucide) window.lucide.createIcons();

  // Picu animasi masuk
  requestAnimationFrame(() => {
    setTimeout(() => toast.classList.add('show'), 10);
  });

  // Hapus setelah 4 detik (sinkron dengan animasi ring)
  setTimeout(() => {
    toast.classList.remove('show');
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 500);
  }, 4000);
};

/* ============================================================
   MUROTAL AUDIO PLAYER
   ============================================================ */
(function initMurotal() {
  const player = document.getElementById('murotalPlayer');
  const toggle = document.getElementById('murotalToggle');
  const audio = document.getElementById('murotalAudio');
  const progress = document.getElementById('murotalProgress');
  
  if (!player || !toggle || !audio) return;

  // Ambil status pemutaran sebelumnya dari sessionStorage agar tidak restart saat pindah halaman
  const wasPlaying = sessionStorage.getItem('murotal-playing') === 'true';
  const savedTime = parseFloat(sessionStorage.getItem('murotal-time') || '0');

  // Coba pulihkan posisi
  if (savedTime > 0) {
    audio.addEventListener('loadedmetadata', () => {
      if (savedTime < audio.duration) audio.currentTime = savedTime;
    }, { once: true });
  }

  // Fungsi play/pause
  function setPlaying(playing) {
    if (playing) {
      audio.play().then(() => {
        player.classList.add('playing');
        sessionStorage.setItem('murotal-playing', 'true');
      }).catch(err => {
        console.warn('Autoplay diblokir browser:', err);
        player.classList.remove('playing');
      });
    } else {
      audio.pause();
      player.classList.remove('playing');
      sessionStorage.setItem('murotal-playing', 'false');
    }
  }

  // Klik tombol toggle
  toggle.addEventListener('click', () => {
    if (audio.paused) setPlaying(true);
    else setPlaying(false);
  });

  // Update progress bar
  audio.addEventListener('timeupdate', () => {
    if (audio.duration && !isNaN(audio.duration)) {
      const pct = (audio.currentTime / audio.duration) * 100;
      if (progress) progress.style.width = pct + '%';
      
      // Simpan waktu agar bisa dilanjutkan
      sessionStorage.setItem('murotal-time', audio.currentTime.toString());
    }
  });

  // Jika sebelumnya sedang playing, coba lanjutkan otomatis
  // Catatan: browser modern mungkin blokir autoplay tanpa interaksi user
  if (wasPlaying) {
    audio.addEventListener('canplay', () => {
      setPlaying(true);
    }, { once: true });
  }

  // Simpan status saat user meninggalkan halaman
  window.addEventListener('beforeunload', () => {
    sessionStorage.setItem('murotal-time', audio.currentTime.toString());
  });
})(); 

/* ============================================================
   NASYID AUTO-PLAYER — INSTANT AUTOPLAY + FADE-IN VOLUME
   ============================================================ */

(function initNasyidAudio() {
  const wrap = document.getElementById('navAudioWrap');
  const btn = document.getElementById('navAudioBtn');
  const audio = document.getElementById('audioNasyid');
  const preloader = document.getElementById('preloader');

  if (!audio) return;

  const TARGET_VOLUME = 0.75;

  const wasPaused =
    sessionStorage.getItem('nasyid-paused') === 'true';

  const savedTime = parseFloat(
    sessionStorage.getItem('nasyid-time') || '0'
  );

  let interacted = false;
  let fadeInterval = null;

  // === 1. PERSIAPAN AUDIO ===
  audio.volume = 0;
  audio.muted = true;

  // === 2. RESTORE POSISI MUSIK ===
  function restoreTime() {
    if (
      savedTime > 0 &&
      Number.isFinite(audio.duration) &&
      savedTime < audio.duration
    ) {
      audio.currentTime = savedTime;
    }
  }

  if (audio.readyState >= 1) {
    restoreTime();
  } else {
    audio.addEventListener('loadedmetadata', restoreTime, {
      once: true
    });
  }

  // === 3. UPDATE TOMBOL ===
  function updateUI(playing) {
    if (!wrap || !btn) return;

    wrap.classList.toggle('playing', playing);

    btn.setAttribute(
      'aria-label',
      playing ? 'Pause Nasyid' : 'Play Nasyid'
    );
  }

  // === 4. FADE IN ===
  function fadeInVolume(duration = 1200) {
    clearInterval(fadeInterval);

    audio.muted = false;

    const steps = 30;
    const interval = duration / steps;
    const stepValue = TARGET_VOLUME / steps;

    let current = audio.volume;

    fadeInterval = setInterval(() => {
      current = Math.min(
        current + stepValue,
        TARGET_VOLUME
      );

      audio.volume = current;

      if (current >= TARGET_VOLUME) {
        clearInterval(fadeInterval);
      }
    }, interval);
  }

  // === 5. MULAI MUSIK ===
  function startNasyid() {
    if (wasPaused) return;

    audio.play().then(() => {
      updateUI(true);

      sessionStorage.setItem(
        'nasyid-playing',
        'true'
      );

      // Jika belum ada interaksi, tetap muted
      if (interacted) {
        fadeInVolume(1200);
      }
    }).catch(error => {
      console.log('Autoplay menunggu interaksi:', error);
    });
  }

  // === 6. OPENING SELESAI ===
  function onOpeningFinished() {
    if (!wasPaused) {
      startNasyid();
    }
  }

  // Jalankan musik setelah preloader selesai
  if (preloader) {
    const observer = new MutationObserver(() => {
      const finished =
        preloader.classList.contains('hide') ||
        preloader.classList.contains('hidden');

      if (finished) {
        onOpeningFinished();
        observer.disconnect();
      }
    });

    observer.observe(preloader, {
      attributes: true,
      attributeFilter: ['class']
    });
  } else {
    onOpeningFinished();
  }

  // === 7. INTERAKSI PERTAMA ===
  const interactionEvents = [
    'click',
    'touchstart',
    'keydown',
    'pointerdown'
  ];

  function onFirstInteraction() {
    if (interacted) return;

    interacted = true;

    if (!wasPaused) {
      if (audio.paused) {
        audio.play().then(() => {
          updateUI(true);
          fadeInVolume(1200);
        }).catch(() => {});
      } else if (audio.muted) {
        fadeInVolume(1200);
      }
    }

    interactionEvents.forEach(event => {
      document.removeEventListener(
        event,
        onFirstInteraction
      );
    });
  }

  interactionEvents.forEach(event => {
    document.addEventListener(
      event,
      onFirstInteraction,
      { passive: true }
    );
  });

  // === 8. TOGGLE MANUAL ===
  if (btn) {
    btn.addEventListener('click', event => {
      event.stopPropagation();

      if (audio.paused) {
        audio.muted = false;
        audio.volume = TARGET_VOLUME;

        audio.play().then(() => {
          updateUI(true);

          sessionStorage.setItem(
            'nasyid-paused',
            'false'
          );

          sessionStorage.setItem(
            'nasyid-unmuted',
            'true'
          );
        }).catch(console.warn);

      } else {
        audio.pause();

        updateUI(false);

        sessionStorage.setItem(
          'nasyid-paused',
          'true'
        );

        sessionStorage.setItem(
          'nasyid-playing',
          'false'
        );
      }
    });
  }

  // === 9. SINKRONISASI AUDIO ===
  audio.addEventListener('play', () => {
    updateUI(true);
  });

  audio.addEventListener('pause', () => {
    updateUI(false);
  });

  // === 10. SIMPAN POSISI ===
  audio.addEventListener('timeupdate', () => {
    sessionStorage.setItem(
      'nasyid-time',
      audio.currentTime.toString()
    );
  });

  window.addEventListener('beforeunload', () => {
    sessionStorage.setItem(
      'nasyid-time',
      audio.currentTime.toString()
    );
  });

  // === 11. KEMBALI KE TAB ===
  document.addEventListener('visibilitychange', () => {
    if (
      !document.hidden &&
      audio.paused &&
      !wasPaused
    ) {
      startNasyid();
    }
  });

})();
