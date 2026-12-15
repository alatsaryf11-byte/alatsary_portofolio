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
  const wrap  = document.getElementById('navAudioWrap');
  const btn   = document.getElementById('navAudioBtn');
  const audio = document.getElementById('audioNasyid');

  if (!wrap || !btn || !audio) return;

  // === STATE ===
  const wasPaused  = sessionStorage.getItem('nasyid-paused') === 'true';
  const savedTime  = parseFloat(sessionStorage.getItem('nasyid-time') || '0');
  const wasUnmuted = sessionStorage.getItem('nasyid-unmuted') === 'true';

  const TARGET_VOLUME = 0.75;

  // === 1. MULAI DARI MUTED (browser izinkan ini) ===
  audio.muted = true;
  audio.volume = 0;

  // === 2. LANJUTKAN POSISI ===
  if (savedTime > 0) {
    const restore = () => {
      if (savedTime < audio.duration) {
        try { audio.currentTime = savedTime; } catch (e) {}
      }
    };
    if (audio.readyState >= 1) restore();
    else audio.addEventListener('loadedmetadata', restore, { once: true });
  }

  // === 3. FADE-IN VOLUME ===
  function fadeInVolume(duration = 1200) {
    const steps = 30;
    const stepVal = TARGET_VOLUME / steps;
    const interval = duration / steps;
    let current = 0;

    audio.muted = false;

    const fade = setInterval(() => {
      current += stepVal;
      if (current >= TARGET_VOLUME) {
        audio.volume = TARGET_VOLUME;
        clearInterval(fade);
      } else {
        audio.volume = current;
      }
    }, interval);
  }

  // === 4. PLAY + UNMUTE ===
  function playAndUnmute() {
    if (wasPaused) return;

    audio.play().then(() => {
      wrap.classList.add('playing');
      btn.setAttribute('aria-label', 'Pause Nasyid');

      // Coba unmute langsung (jika browser izinkan)
      audio.muted = false;
      audio.volume = TARGET_VOLUME;

      // Jika ternyata volume nol (diblokir), coba lagi saat interaksi
      if (audio.volume === 0) {
        audio.muted = true;
      }
    }).catch(() => {
      // Play diblokir — biarkan muted-autoplay yang jalan duluan
    });
  }

  // === 5. AUTOPLAY MUTED (instan, diizinkan browser) ===
  function startAutoplay() {
    if (wasPaused) return;

    audio.muted = true;
    audio.play().then(() => {
      wrap.classList.add('playing');
      btn.setAttribute('aria-label', 'Pause Nasyid');
      sessionStorage.setItem('nasyid-playing', 'true');

      // Coba langsung unmute (untuk browser longgar / user pernah interaksi)
      const tryUnmute = () => {
        audio.muted = false;
        audio.volume = TARGET_VOLUME;
      };

      // Jika user sudah pernah unmute sebelumnya di tab yang sama, langsung unmute
      if (wasUnmuted) {
        tryUnmute();
      } else {
        // Coba unmute juga (jika browser izinkan) — jika tidak, akan di-unmute saat interaksi
        tryUnmute();

        // Cek apakah unmute berhasil: jika audio.muted masih true, berarti diblokir
        setTimeout(() => {
          if (audio.muted) {
            // Browser blokir unmute — nanti di-unmute saat interaksi
            audio.muted = true;
            audio.volume = 0;
          } else {
            sessionStorage.setItem('nasyid-unmuted', 'true');
          }
        }, 150);
      }
    }).catch(() => {
      // Sangat jarang: browser blokir muted autoplay
      // Fallback: tunggu interaksi
    });
  }

  // === 6. JALANKAN AUTOPLAY SEGERA ===
  startAutoplay();

  // Coba lagi saat window load (untuk audio yang butuh waktu load)
  window.addEventListener('load', () => {
    if (audio.paused && !wasPaused) startAutoplay();
  });

  // === 7. UNMUTE SAAT INTERAKSI PERTAMA ===
  const interactionEvents = ['click', 'touchstart', 'keydown', 'scroll', 'pointerdown', 'mousemove', 'wheel'];
  let interacted = false;

  function onFirstInteraction() {
    if (interacted) return;
    interacted = true;

    if (wasPaused) return;

    // Jika audio sedang muted, unmute dengan fade-in
    if (audio.muted) {
      fadeInVolume(1000);
      sessionStorage.setItem('nasyid-unmuted', 'true');
    }
    // Jika audio sedang paused (karena browser blokir play), coba play + unmute
    else if (audio.paused) {
      audio.play().then(() => {
        wrap.classList.add('playing');
        sessionStorage.setItem('nasyid-playing', 'true');
      }).catch(() => {});
    }

    interactionEvents.forEach(ev => {
      document.removeEventListener(ev, onFirstInteraction, { passive: true });
    });
  }

  interactionEvents.forEach(ev => {
    document.addEventListener(ev, onFirstInteraction, { passive: true });
  });

  // === 8. TOGGLE MANUAL ===
  btn.addEventListener('click', (e) => {
    e.stopPropagation();

    if (audio.paused) {
      // Play manual
      audio.muted = false;
      audio.volume = TARGET_VOLUME;
      audio.play().then(() => {
        wrap.classList.add('playing');
        btn.setAttribute('aria-label', 'Pause Nasyid');
        sessionStorage.setItem('nasyid-paused', 'false');
        sessionStorage.setItem('nasyid-unmuted', 'true');
      }).catch(err => console.warn('Play failed:', err));
    } else {
      // Pause manual
      audio.pause();
      wrap.classList.remove('playing');
      btn.setAttribute('aria-label', 'Play Nasyid');
      sessionStorage.setItem('nasyid-paused', 'true');
      sessionStorage.setItem('nasyid-playing', 'false');
    }
  });

  // === 9. SINKRONISASI UI ===
  audio.addEventListener('play', () => {
    wrap.classList.add('playing');
    btn.setAttribute('aria-label', 'Pause Nasyid');
  });
  audio.addEventListener('pause', () => {
    wrap.classList.remove('playing');
    btn.setAttribute('aria-label', 'Play Nasyid');
  });

  // === 10. SIMPAN POSISI & STATE ===
  audio.addEventListener('timeupdate', () => {
    if (!isNaN(audio.currentTime)) {
      sessionStorage.setItem('nasyid-time', audio.currentTime.toString());
    }
  });

  window.addEventListener('beforeunload', () => {
    sessionStorage.setItem('nasyid-time', audio.currentTime.toString());
    sessionStorage.setItem('nasyid-playing', audio.paused ? 'false' : 'true');
    if (!audio.muted) sessionStorage.setItem('nasyid-unmuted', 'true');
  });

  // === 11. VISIBILITY ===
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && audio.paused && !wasPaused) {
      audio.muted = !wasUnmuted;
      audio.play().catch(() => {});
    }
  });
})();