// Set to false once client payment is completed to restore the wedding site
const SITE_SUSPENDED = true;

function initMatrixError() {
  const canvas = document.getElementById('matrixCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const fontSize = 14;
  let columns = Math.floor(canvas.width / fontSize);
  let drops = Array.from({ length: columns }, () => Math.random() * -50);

  window.addEventListener('resize', () => {
    columns = Math.floor(canvas.width / fontSize);
    drops = Array.from({ length: columns }, () => Math.random() * -50);
  });

  function draw() {
    ctx.fillStyle = 'rgba(2, 10, 4, 0.14)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = `${fontSize}px monospace`;
    for (let i = 0; i < drops.length; i++) {
      const bit = Math.random() > 0.5 ? '1' : '0';
      ctx.fillStyle = Math.random() > 0.85 ? '#a8ffcf' : '#18b85a';
      ctx.fillText(bit, i * fontSize, drops[i] * fontSize);

      if (drops[i] * fontSize > canvas.height && Math.random() > 0.96) {
        drops[i] = 0;
      }
      drops[i] += 0.65;
    }
    requestAnimationFrame(draw);
  }
  draw();
}

document.addEventListener('DOMContentLoaded', () => {
  if (SITE_SUSPENDED) {
    document.body.classList.add('site-suspended');
    initMatrixError();
    return;
  }
  document.body.classList.remove('site-suspended');
  const introCoverOverlay = document.getElementById('introCoverOverlay');
  const videoIntroOverlay = document.getElementById('videoIntroOverlay');
  const introVideo = document.getElementById('introVideo');
  const bgMusic = document.getElementById('bgMusic');
  const musicBtn = document.getElementById('musicBtn');
  const namesContainer = document.getElementById('namesContainer');
  const scrollHint = document.getElementById('scrollHint');
  const addToCalendarBtn = document.getElementById('addToCalendarBtn');

  let isMusicPlaying = false;
  let wasPlayingBeforeHide = false;

  function startMusic() {
    if (!bgMusic) return;
    bgMusic.play().then(() => {
      isMusicPlaying = true;
      musicBtn.textContent = '🔊';
      musicBtn.classList.add('playing');
    }).catch(() => {
      // Autoplay blocked until next user gesture
    });
  }

  function pauseMusic() {
    if (!bgMusic) return;
    bgMusic.pause();
    isMusicPlaying = false;
    musicBtn.textContent = '🎵';
    musicBtn.classList.remove('playing');
  }

  // Music button toggle
  if (musicBtn) {
    musicBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isMusicPlaying) {
        pauseMusic();
      } else {
        startMusic();
      }
    });
  }

  // Pause music when tab/window loses focus
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      wasPlayingBeforeHide = isMusicPlaying;
      if (isMusicPlaying) pauseMusic();
    } else if (wasPlayingBeforeHide) {
      startMusic();
    }
  });

  window.addEventListener('blur', () => {
    wasPlayingBeforeHide = isMusicPlaying;
    if (isMusicPlaying) pauseMusic();
  });

  window.addEventListener('focus', () => {
    if (wasPlayingBeforeHide && !document.hidden) {
      startMusic();
    }
  });

  // Intro Cover -> Envelope Video -> Main Page
  function openInvitation() {
    if (!introCoverOverlay) return;
    introCoverOverlay.classList.add('hidden');
    startMusic();

    if (videoIntroOverlay && introVideo) {
      videoIntroOverlay.classList.add('active');
      introVideo.play().then(() => {
        introVideo.addEventListener('ended', () => {
          videoIntroOverlay.classList.add('fade-out');
          setTimeout(() => {
            videoIntroOverlay.style.display = 'none';
          }, 800);
        }, { once: true });
      }).catch(() => {
        videoIntroOverlay.style.display = 'none';
      });
    }
  }

  if (introCoverOverlay) {
    introCoverOverlay.addEventListener('click', openInvitation);
  }

  // Confetti burst on couple names tap
  if (namesContainer) {
    namesContainer.addEventListener('click', () => {
      if (typeof window.confetti === 'function') {
        window.confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.55 },
          colors: ['#C5A059', '#0F1F38', '#F2E6CE', '#FFFFFF']
        });
      }
    });
  }

  // Smooth scroll hint
  if (scrollHint) {
    scrollHint.addEventListener('click', () => {
      window.scrollTo({
        top: window.innerHeight * 0.85,
        behavior: 'smooth'
      });
    });
  }

  // Scroll-driven Couple Join & Wedding Car Animations
  const coupleJoinSection = document.getElementById('coupleJoinSection');
  const cp1Img = document.getElementById('cp1Img');
  const cp2Img = document.getElementById('cp2Img');
  const carTrack = document.getElementById('carAnimationTrack');
  const weddingCarImg = document.getElementById('weddingCarImg');

  function updateScrollAnimations() {
    const vh = window.innerHeight;

    if (coupleJoinSection && cp1Img && cp2Img) {
      const rect = coupleJoinSection.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.65)));
      const offset = (1 - progress) * 150;
      cp1Img.style.transform = `translate(calc(-100% - ${offset}px), -50%)`;
      cp2Img.style.transform = `translate(calc(0% + ${offset}px), -50%)`;
    }

    if (carTrack && weddingCarImg) {
      const rect = carTrack.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
      const xOffset = (progress - 0.5) * 240;
      weddingCarImg.style.transform = `translate(calc(-50% + ${xOffset}px), -50%)`;
    }
  }

  window.addEventListener('scroll', updateScrollAnimations, { passive: true });
  updateScrollAnimations();

  // Countdown Timer to Sunday, 27 December 2026 at 12:00 PM
  const targetDate = new Date('December 27, 2026 12:00:00').getTime();
  const elDays = document.getElementById('cdDays');
  const elHours = document.getElementById('cdHours');
  const elMins = document.getElementById('cdMins');
  const elSecs = document.getElementById('cdSecs');

  function updateCountdown() {
    const now = Date.now();
    const distance = targetDate - now;

    if (distance <= 0) {
      if (elDays) elDays.textContent = '00';
      if (elHours) elHours.textContent = '00';
      if (elMins) elMins.textContent = '00';
      if (elSecs) elSecs.textContent = '00';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((distance % (1000 * 60)) / 1000);

    if (elDays) elDays.textContent = String(days).padStart(2, '0');
    if (elHours) elHours.textContent = String(hours).padStart(2, '0');
    if (elMins) elMins.textContent = String(mins).padStart(2, '0');
    if (elSecs) elSecs.textContent = String(secs).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Add to Calendar (.ics on mobile, Google Calendar on desktop)
  if (addToCalendarBtn) {
    addToCalendarBtn.addEventListener('click', () => {
      const title = 'Nikkah Ceremony — Husna & Najim';
      const location = 'Ideal Auditorium, Puthiyakavu, Karunagappally';
      const details = 'Wedding Nikkah Ceremony of Husna (D/O Thaha Muhammad & Bushra) & Najim (S/O Nizam & Rahuma). Reception on 26 Dec 2026 at 3:00 PM.';
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

      if (isMobile) {
        const icsContent = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//Husna & Najim Wedding//EN',
          'BEGIN:VEVENT',
          'DTSTART:20261227T063000Z',
          'DTEND:20261227T093000Z',
          `SUMMARY:${title}`,
          `DESCRIPTION:${details}`,
          `LOCATION:${location}`,
          'END:VEVENT',
          'END:VCALENDAR'
        ].join('\r\n');

        const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'husna-najim-wedding.ics';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const gcalUrl = new URL('https://calendar.google.com/calendar/render');
        gcalUrl.searchParams.set('action', 'TEMPLATE');
        gcalUrl.searchParams.set('text', title);
        gcalUrl.searchParams.set('dates', '20261227T063000Z/20261227T093000Z');
        gcalUrl.searchParams.set('details', details);
        gcalUrl.searchParams.set('location', location);
        window.open(gcalUrl.toString(), '_blank', 'noopener,noreferrer');
      }
    });
  }
});
