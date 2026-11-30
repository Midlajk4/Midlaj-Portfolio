/**
 * Muhammed Midlaj K - Unity Game Developer Portfolio
 * Based strictly on Verified PDF Resume
 * Theme: Cinematic Dark + Subtle Orange Accent
 */

document.addEventListener('DOMContentLoaded', () => {
  initBackgroundParticles();
  initNavigation();
  initSoundToggle();
  initCvModal();
  initProjectModal();
  initCopyButtons();
  initContactSystem();
  initInteractiveCards();
});

/* ==========================================================================
   1. GLOBAL AUDIO SYNTHESIZER & SOUND FX (Web Audio API)
   ========================================================================== */
let globalAudioCtx = null;
let uiSoundEnabled = true;

function getAudioContext() {
  if (!globalAudioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      globalAudioCtx = new AudioCtx();
    }
  }
  if (globalAudioCtx && globalAudioCtx.state === 'suspended') {
    globalAudioCtx.resume();
  }
  return globalAudioCtx;
}

function playUiSound(type = 'click') {
  if (!uiSoundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.05);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === 'hover') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.linearRampToValueAtTime(540, now + 0.04);
      gain.gain.setValueAtTime(0.02, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.04);
      osc.start(now);
      osc.stop(now + 0.04);
    } else if (type === 'success') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.32);
      osc.start(now);
      osc.stop(now + 0.32);
    } else if (type === 'modal') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.12);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
  } catch (e) {
    // Graceful handling of browser autoplay restrictions
  }
}

function initSoundToggle() {
  const toggleBtn = document.getElementById('uiSoundToggle');
  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    uiSoundEnabled = !uiSoundEnabled;
    toggleBtn.textContent = uiSoundEnabled ? '🔊 SFX: ON' : '🔇 SFX: OFF';
    toggleBtn.classList.toggle('muted', !uiSoundEnabled);
    if (uiSoundEnabled) {
      playUiSound('success');
      showToast('Sound effects enabled');
    } else {
      showToast('Sound effects muted');
    }
  });

  // Attach hover sounds to major buttons & interactive cards
  const interactiveElements = document.querySelectorAll(
    '.btn, .nav-link, .info-card, .info-card-interactive, .copy-btn, .project-card, .skill-category-card'
  );
  interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => playUiSound('hover'), { passive: true });
    el.addEventListener('click', () => playUiSound('click'), { passive: true });
  });
}

/* ==========================================================================
   2. TOAST NOTIFICATION SYSTEM
   ========================================================================== */
function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast-message';
  toast.innerHTML = `
    <span class="toast-check">✓</span>
    <span class="toast-text">${message}</span>
  `;
  container.appendChild(toast);

  playUiSound('success');

  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.remove();
      }
    }, 300);
  }, 2600);
}

/* ==========================================================================
   3. AMBIENT EMBER & FLOATING PARTICLES CANVAS
   ========================================================================== */
function initBackgroundParticles() {
  const canvas = document.getElementById('bgParticlesCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const particles = [];
  const particleCount = Math.min(Math.floor((width * height) / 16000), 55);

  class Particle {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : height + 10;
      this.size = Math.random() * 2.2 + 0.8;
      this.speedY = Math.random() * 0.45 + 0.15;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.55 + 0.15;
      this.fadeSpeed = Math.random() * 0.004 + 0.002;
      this.hue = Math.random() > 0.3 ? 24 : 36; // Warm amber & golden orange
    }

    update() {
      this.y -= this.speedY;
      this.x += this.speedX;

      if (this.y < -10 || this.x < -10 || this.x > width + 10) {
        this.reset();
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${this.hue}, 95%, 55%, ${this.opacity})`;
      ctx.shadowBlur = 10;
      ctx.shadowColor = `hsla(${this.hue}, 100%, 50%, 0.7)`;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  let animationFrameId;
  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }

    animationFrameId = requestAnimationFrame(animate);
  }

  animate();

  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }, 150);
  });
}

/* ==========================================================================
   4. NAVIGATION & ACTIVE SECTION SPY
   ========================================================================== */
function initNavigation() {
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  const allNavAnchors = document.querySelectorAll('.nav-links .nav-link');

  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', () => {
      const isExpanded = mobileBtn.getAttribute('aria-expanded') === 'true';
      mobileBtn.setAttribute('aria-expanded', !isExpanded);
      mobileBtn.classList.toggle('active');
      navLinks.classList.toggle('open');
      playUiSound('click');
    });

    // Close menu when clicking a link
    allNavAnchors.forEach(link => {
      link.addEventListener('click', () => {
        mobileBtn.classList.remove('active');
        mobileBtn.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('open');
      });
    });
  }

  // Active section indicator on scroll
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 120;

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        allNavAnchors.forEach(a => {
          if (a.getAttribute('href') === `#${id}`) {
            a.classList.add('active');
          } else {
            a.classList.remove('active');
          }
        });
      }
    });
  }, { passive: true });
}

/* ==========================================================================
   5. AUTHENTIC CV MODAL (PREVIEW & PRINT)
   ========================================================================== */
function initCvModal() {
  const openCvBtn = document.getElementById('openCvBtn');
  const cvModal = document.getElementById('cvModal');
  const closeCvModalBtn = document.getElementById('closeCvModalBtn');

  if (!cvModal) return;

  function openModal() {
    cvModal.classList.add('active');
    cvModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    playUiSound('modal');
  }

  function closeModal() {
    cvModal.classList.remove('active');
    cvModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    playUiSound('click');
  }

  if (openCvBtn) {
    openCvBtn.addEventListener('click', openModal);
  }

  if (closeCvModalBtn) {
    closeCvModalBtn.addEventListener('click', closeModal);
  }

  cvModal.addEventListener('click', (e) => {
    if (e.target === cvModal) {
      closeModal();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cvModal.classList.contains('active')) {
      closeModal();
    }
  });
}

/* ==========================================================================
   6. COPY TO CLIPBOARD BUTTONS
   ========================================================================== */
function initCopyButtons() {
  const copyBtns = document.querySelectorAll('.copy-btn');

  copyBtns.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();

      const textToCopy = btn.getAttribute('data-copy');
      if (!textToCopy) return;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(textToCopy);
        } else {
          // Fallback for older browsers
          const textArea = document.createElement('textarea');
          textArea.value = textToCopy;
          textArea.style.position = 'fixed';
          textArea.style.left = '-999999px';
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();
          document.execCommand('copy');
          textArea.remove();
        }

        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        btn.classList.add('copied');
        showToast(`Copied to clipboard: ${textToCopy}`);

        setTimeout(() => {
          btn.textContent = originalText;
          btn.classList.remove('copied');
        }, 2000);
      } catch (err) {
        showToast(`Error copying: ${textToCopy}`);
      }
    });
  });
}

/* ==========================================================================
   7. CONTACT FORM (EMAIL DISPATCH)
   ========================================================================== */
function initContactSystem() {
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');

  function getFormValues() {
    const name = document.getElementById('userName')?.value.trim() || '';
    const email = document.getElementById('userEmail')?.value.trim() || '';
    const subject = document.getElementById('userSubject')?.value.trim() || '';
    const message = document.getElementById('userMessage')?.value.trim() || '';
    return { name, email, subject, message };
  }

  // Submit via Email
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const { name, email, subject, message } = getFormValues();

      if (!name || !email || !subject || !message) {
        if (formFeedback) {
          formFeedback.className = 'form-feedback error';
          formFeedback.textContent = 'Please complete all required fields.';
          formFeedback.classList.remove('hidden');
        }
        showToast('Please fill out all fields');
        return;
      }

      const mailtoSubject = encodeURIComponent(`[Portfolio Contact] ${subject} - ${name}`);
      const mailtoBody = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}\n\n---\nSent from Muhammed Midlaj K Portfolio`
      );
      const mailtoUrl = `mailto:muhammadmidlaj20109@gmail.com?subject=${mailtoSubject}&body=${mailtoBody}`;

      playUiSound('success');
      window.location.href = mailtoUrl;

      if (formFeedback) {
        formFeedback.className = 'form-feedback success';
        formFeedback.textContent = 'Opening your email client to dispatch the message. Thank you!';
        formFeedback.classList.remove('hidden');
      }
      showToast('Draft created in your email client');
      contactForm.reset();
    });
  }
}

/* ==========================================================================
   8. INTERACTIVE CARDS & HOVER TILT
   ========================================================================== */
function initInteractiveCards() {
  const cards = document.querySelectorAll('.project-card, .skill-category-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const deltaX = (x - centerX) / centerX;
      const deltaY = (y - centerY) / centerY;

      card.style.transform = `perspective(1000px) rotateY(${deltaX * 2}deg) rotateX(${-deltaY * 2}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ==========================================================================
   9. PROJECT DETAILS POPUP MODAL
   ========================================================================== */
function initProjectModal() {
  const projectCards = document.querySelectorAll('.project-card[data-project-id]');
  const modal = document.getElementById('projectModal');
  const closeBtn = document.getElementById('closeProjectModalBtn');
  const badgeEl = document.getElementById('projectModalBadge');
  const titleEl = document.getElementById('projectModalTitle');
  const mediaEl = document.getElementById('projectModalMedia');
  const tagsEl = document.getElementById('projectModalTags');
  const descEl = document.getElementById('projectModalDesc');
  const featuresHeadingEl = document.getElementById('projectModalFeaturesHeading');
  const bulletsEl = document.getElementById('projectModalBullets');
  const actionsEl = document.getElementById('projectModalActions');

  if (!modal) return;

  const projectsData = {
    'shark-drift': {
      title: 'Shark Drift',
      platform: 'Unity (Windows)',
      tags: ['Unity 2D', 'C#', 'Windows', 'Gameplay', 'Environment Design'],
      mediaType: 'image',
      mediaSrc: 'images/shark-drift.jpg',
      mediaAlt: 'Shark Drift - Unity Game by Muhammed Midlaj',
      overview: 'Developed an underwater shark game environment using Unity, focusing on shark movement and gameplay elements. Created an underwater scene with rocks, coral, plants, bubbles, and other visual elements to provide an immersive game experience.',
      featuresHeading: 'Key Highlights & Features',
      bullets: [
        'Developed an underwater shark game environment using Unity, focusing on shark movement and gameplay elements.',
        'Created an underwater environment with rocks, coral, plants, bubbles, and other visual elements to provide an immersive game experience.'
      ],
      youtube: 'https://youtu.be/4uXeLU1Eif4',
      playUrl: null,
      playLabel: null
    },
    'borrowed-time': {
      title: 'Borrowed Time',
      platform: 'Unity (Windows) • Team Project',
      tags: ['Unity 2D', 'C#', 'UI Developer', 'UI Designer', 'Team Project'],
      mediaType: 'gradient-borrowed',
      mediaIcon: '⏳',
      mediaAlt: 'Borrowed Time - Team Project',
      overview: 'Borrowed Time is a 2D platformer developed by a four-member team based on the theme "Everything is Temporary."',
      featuresHeading: 'My Contribution',
      bullets: [
        'Designed and implemented the complete game UI in Unity.',
        'Created UI screens for the Main Menu, Tutorial, Pause Menu, Game Over, and Level Completion.',
        'Implemented UI elements for gameplay information such as lives, keys, and game status.',
        'Worked with the team to integrate the UI into the overall game flow and ensure consistent navigation between different screens.',
        'Collaborated with the team leader and other members to integrate the UI with the final game build.'
      ],
      youtube: 'https://youtu.be/F9IgllWsBJ0',
      playUrl: 'https://abhijith-ta.itch.io/borrowed-time',
      playLabel: 'Play Game (itch.io)'
    },
    'leaf-falls': {
      title: 'Leaf Falls',
      platform: 'Unity (Windows)',
      tags: ['Unity 2D', 'C#', 'Windows', 'Physics & Gliding', 'Environment Design'],
      mediaType: 'image',
      mediaSrc: 'images/leaf-falls.jpg',
      mediaAlt: 'Leaf Falls - Unity Game by Muhammed Midlaj',
      overview: 'Developed an atmospheric 2D autumn game in Unity, focusing on fluid leaf drifting mechanics, gravity dynamics, and aerodynamic gliding physics.',
      featuresHeading: 'Key Highlights & Features',
      bullets: [
        'Developed an atmospheric 2D autumn game in Unity, focusing on fluid leaf drifting mechanics, gravity dynamics, and aerodynamic gliding physics.',
        'Designed an autumn forest visual environment with cliffs, foliage, falling leaf particle effects, and terrain obstacles.',
        'Engineered responsive physics controls, collision handling, and obstacle navigation for an engaging and relaxing gameplay experience.'
      ],
      youtube: 'https://youtu.be/PxahGotcpzQ',
      playUrl: null,
      playLabel: null
    },
    'pumpkin-survival': {
      title: 'Pumpkin Survival',
      platform: 'Unity (Windows)',
      tags: ['Unity 2D', 'C#', 'Windows', 'Survival Action', 'Gameplay Systems'],
      mediaType: 'image',
      mediaSrc: 'images/pumpkin-survival.jpg',
      mediaAlt: 'Pumpkin Survival - Unity Game by Muhammed Midlaj',
      overview: 'Developed an intense 2-minute survival challenge game in Unity, featuring a real-time survival countdown timer and dynamic scoring system.',
      featuresHeading: 'Key Highlights & Features',
      bullets: [
        'Developed an intense 2-minute survival challenge game in Unity, featuring a real-time survival countdown timer and dynamic scoring system.',
        'Programmed core gameplay and combat mechanics including ghost enemy AI, roaming fire hazards, and an interactive player health and damage system.',
        'Implemented clear Win and Game Over conditions alongside structured UI flow with Main Menu, Pause Menu, and Audio/Settings screens.'
      ],
      youtube: 'https://youtu.be/8fc96uk7Yrs',
      playUrl: null,
      playLabel: null
    },
    'jump-quest': {
      title: 'Jump Quest',
      platform: 'Unity (Windows)',
      tags: ['Unity 2D', 'C#', 'Windows', '2D Platformer', 'Gameplay Systems'],
      mediaType: 'image',
      mediaSrc: 'images/jump-quest.jpg',
      mediaAlt: 'Jump Quest - Unity Game by Muhammed Midlaj',
      overview: 'Developed a vibrant 2D platform-based game in Unity, featuring responsive platform jumping, fluid movement, and obstacle navigation.',
      featuresHeading: 'Key Highlights & Features',
      bullets: [
        'Developed a vibrant 2D platform-based game in Unity, featuring responsive platform jumping, fluid movement, and obstacle navigation.',
        'Implemented dynamic mechanics including hazard avoidance, active enemy interactions, and collectible coin collection systems.',
        'Engineered goal-oriented progression with an interactive finish-line and level completion system.'
      ],
      youtube: 'https://youtu.be/9GHSBbBgF8U',
      playUrl: null,
      playLabel: null
    }
  };

  function openProject(projectId) {
    const data = projectsData[projectId];
    if (!data) return;

    // Title & Badge
    if (titleEl) titleEl.textContent = data.title;
    if (badgeEl) badgeEl.textContent = data.platform;

    // Media
    if (mediaEl) {
      if (data.mediaType === 'image') {
        mediaEl.className = 'project-modal-media-wrapper';
        mediaEl.innerHTML = `<img src="${data.mediaSrc}" alt="${data.mediaAlt}" loading="lazy">`;
      } else {
        mediaEl.className = 'project-modal-media-wrapper media-gradient-borrowed';
        mediaEl.innerHTML = `<div class="project-icon-large" style="font-size: 4.5rem;">${data.mediaIcon || '⏳'}</div>`;
      }
    }

    // Tags
    if (tagsEl) {
      tagsEl.innerHTML = (data.tags || []).map(t => `<span>${t}</span>`).join('');
    }

    // Overview
    if (descEl) {
      descEl.textContent = data.overview;
    }

    // Features Heading & Bullets
    if (featuresHeadingEl) {
      featuresHeadingEl.textContent = data.featuresHeading || 'Key Highlights & Features';
    }
    if (bulletsEl) {
      bulletsEl.innerHTML = (data.bullets || []).map(b => `<li>${b}</li>`).join('');
    }

    // Actions
    if (actionsEl) {
      let actionsHtml = '';

      if (data.youtube) {
        actionsHtml += `
          <a href="${data.youtube}" target="_blank" rel="noopener noreferrer" class="btn btn-youtube" title="Watch ${data.title} Gameplay Video">
            <svg class="icon icon-youtube" viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
            <span>Watch Gameplay Video</span>
            <svg class="icon icon-external" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>
        `;
      }

      if (data.playUrl) {
        actionsHtml += `
          <a href="${data.playUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-itch" title="Play ${data.title}">
            <svg class="icon icon-gamepad" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="6" width="20" height="12" rx="4"></rect>
              <line x1="6" y1="12" x2="10" y2="12"></line>
              <line x1="8" y1="10" x2="8" y2="14"></line>
              <line x1="15" y1="11" x2="15.01" y2="11"></line>
              <line x1="18" y1="13" x2="18.01" y2="13"></line>
            </svg>
            <span>${data.playLabel || 'Play Game'}</span>
            <svg class="icon icon-external" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>
        `;
      }

      actionsEl.innerHTML = actionsHtml;
    }

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    playUiSound('modal');
  }

  function closeModal() {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    playUiSound('click');
  }

  projectCards.forEach(card => {
    card.addEventListener('click', () => {
      const projId = card.getAttribute('data-project-id');
      openProject(projId);
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const projId = card.getAttribute('data-project-id');
        openProject(projId);
      }
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });
}
