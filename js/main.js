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

  const TARGET_VOLUME = 0.75;
  const isPausedByUser = sessionStorage.getItem('nasyid-paused') === 'true';
  const savedTime = parseFloat(sessionStorage.getItem('nasyid-time') || '0');
  let fadeTimer = null;
  let unlocked = false;

  function syncUI(isPlaying) {
    wrap.classList.toggle('playing', isPlaying);
    btn.setAttribute('aria-label', isPlaying ? 'Pause Nasyid' : 'Play Nasyid');
    sessionStorage.setItem('nasyid-playing', isPlaying ? 'true' : 'false');
  }

  function clearFade() {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function fadeInVolume(duration = 1000) {
    clearFade();
    const steps = 25;
    const stepVal = TARGET_VOLUME / steps;
    const interval = duration / steps;
    let current = 0;

    audio.muted = false;
    audio.volume = 0;

    fadeTimer = setInterval(() => {
      current += stepVal;
      if (current >= TARGET_VOLUME) {
        audio.volume = TARGET_VOLUME;
        clearFade();
      } else {
        audio.volume = current;
      }
    }, interval);
  }

  function restorePosition() {
    if (!isNaN(savedTime) && savedTime > 0) {
      try {
        if (!isFinite(audio.duration) || savedTime < audio.duration - 0.5) {
          audio.currentTime = savedTime;
        }
      } catch (_) {}
    }
  }

  if (audio.readyState >= 1) {
    restorePosition();
  } else {
    audio.addEventListener('loadedmetadata', restorePosition, { once: true });
  }

  async function tryMutedAutoplay() {
    if (sessionStorage.getItem('nasyid-paused') === 'true') return;

    audio.muted = true;
    audio.volume = 0;

    try {
      await audio.play();
      syncUI(true);

      // Cek apakah browser mengizinkan suara langsung tanpa interaksi
      audio.muted = false;
      audio.volume = TARGET_VOLUME;

      // Jika browser mem-mute kembali atau pause, kembali ke mode muted autoplay
      if (audio.muted || audio.paused) {
        audio.muted = true;
        audio.volume = 0;
        if (audio.paused) {
          await audio.play().catch(() => {});
        }
      } else {
        unlocked = true;
        sessionStorage.setItem('nasyid-unmuted', 'true');
      }
    } catch (_) {
      syncUI(false);
    }
  }

  const unlockEvents = ['pointerdown', 'click', 'keydown', 'touchstart'];

  function removeUnlockListeners() {
    unlockEvents.forEach((ev) => {
      document.removeEventListener(ev, handleFirstInteraction);
    });
  }

  async function handleFirstInteraction() {
    if (unlocked) return;
    if (sessionStorage.getItem('nasyid-paused') === 'true') {
      removeUnlockListeners();
      return;
    }

    unlocked = true;
    removeUnlockListeners();

    try {
      if (audio.paused) {
        audio.muted = true;
        audio.volume = 0;
        await audio.play();
      }
      fadeInVolume(1000);
      syncUI(!audio.paused);
      sessionStorage.setItem('nasyid-unmuted', 'true');
    } catch (_) {
      unlocked = false;
    }
  }

  unlockEvents.forEach((ev) => {
    document.addEventListener(ev, handleFirstInteraction, { passive: true });
  });

  if (!isPausedByUser) {
    tryMutedAutoplay();
  }

  window.addEventListener('load', () => {
    if (audio.paused && sessionStorage.getItem('nasyid-paused') !== 'true') {
      tryMutedAutoplay();
    }
  });

  btn.addEventListener('click', async (e) => {
    e.stopPropagation();
    clearFade();

    if (audio.paused) {
      sessionStorage.setItem('nasyid-paused', 'false');
      unlocked = true;
      removeUnlockListeners();
      audio.muted = false;
      audio.volume = TARGET_VOLUME;

      try {
        await audio.play();
        syncUI(true);
        sessionStorage.setItem('nasyid-unmuted', 'true');
      } catch (err) {
        console.warn('Play failed:', err);
      }
    } else {
      sessionStorage.setItem('nasyid-paused', 'true');
      audio.pause();
      syncUI(false);
    }
  });

  audio.addEventListener('play', () => syncUI(true));
  audio.addEventListener('pause', () => syncUI(false));

  audio.addEventListener('timeupdate', () => {
    if (!isNaN(audio.currentTime)) {
      sessionStorage.setItem('nasyid-time', String(audio.currentTime));
    }
  });

  window.addEventListener('beforeunload', () => {
    if (!isNaN(audio.currentTime)) {
      sessionStorage.setItem('nasyid-time', String(audio.currentTime));
    }
    sessionStorage.setItem('nasyid-playing', audio.paused ? 'false' : 'true');
    if (!audio.muted && !audio.paused) {
      sessionStorage.setItem('nasyid-unmuted', 'true');
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && audio.paused && sessionStorage.getItem('nasyid-paused') !== 'true') {
      tryMutedAutoplay();
    }
  });
})();