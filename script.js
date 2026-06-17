/* ============================================================
   Model English School — Main Script
   Requires: config.js loaded first (provides global SITE_CONFIG)
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     0. UTILITY HELPERS
  ---------------------------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  function createElement(tag, attrs = {}, html = '') {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'className') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else el.setAttribute(k, v);
    });
    if (html) el.innerHTML = html;
    return el;
  }

  function debounce(fn, ms = 100) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  }

  function throttle(fn, ms = 60) {
    let last = 0;
    return (...args) => {
      const now = Date.now();
      if (now - last >= ms) { last = now; fn(...args); }
    };
  }

  function getInitials(name) {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  const gradients = [
    'linear-gradient(135deg,#667eea,#764ba2)',
    'linear-gradient(135deg,#f093fb,#f5576c)',
    'linear-gradient(135deg,#4facfe,#00f2fe)',
    'linear-gradient(135deg,#43e97b,#38f9d7)',
    'linear-gradient(135deg,#fa709a,#fee140)',
    'linear-gradient(135deg,#a18cd1,#fbc2eb)',
    'linear-gradient(135deg,#fccb90,#d57eeb)',
    'linear-gradient(135deg,#e0c3fc,#8ec5fc)',
  ];

  function initialsAvatar(name, size = 200) {
    const canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, size, size);
    const idx = name.length % gradients.length;
    // parse hex from gradient string
    const colors = gradients[idx].match(/#[0-9a-f]{6}/gi) || ['#667eea', '#764ba2'];
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(1, colors[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${size * 0.38}px "Playfair Display", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(name), size / 2, size / 2);
    return canvas.toDataURL();
  }

  function hexToRgb(hex) {
    if (!hex) return '21, 101, 192';
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    const fullHex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
    return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '21, 101, 192';
  }

  /* ----------------------------------------------------------
     1. LOADING SCREEN
  ---------------------------------------------------------- */
  function initLoader() {
    console.log('[Loader] Initializing...');
    const dismissLoader = () => {
      const loader = $('.loading-screen');
      if (!loader || loader.classList.contains('loaded')) return;
      loader.classList.add('loaded');
      console.log('[Loader] Dismissed.');
      setTimeout(() => loader.remove(), 500);
    };

    window.addEventListener('load', () => {
      console.log('[Loader] window load event fired.');
      dismissLoader();
    });

    // Fallback: dismiss after 3 seconds anyway
    setTimeout(() => {
      console.log('[Loader] Fallback timeout fired.');
      dismissLoader();
    }, 3000);
  }

  /* ----------------------------------------------------------
     2. NAVBAR
  ---------------------------------------------------------- */
  function initNavbar() {
    const nav = $('nav') || $('.navbar');
    if (!nav) return;

    // Sticky Scroll Action
    const onScroll = throttle(() => {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    }, 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Active link highlighting via IntersectionObserver
    const sections = $$('section[id]');
    const setActive = (id) => {
      // For desktop links
      $$('.nav-links .nav-link').forEach(l => {
        l.classList.toggle('active', l.getAttribute('href') === `#${id}`);
      });
      // For drawer links
      $$('.drawer-links .drawer-link').forEach(li => {
        const a = $('a', li);
        li.classList.toggle('active', a && a.getAttribute('href') === `#${id}`);
      });
    };

    if (sections.length) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      }, { rootMargin: '-20% 0px -70% 0px' });
      sections.forEach(s => observer.observe(s));
    }

    // Mobile Navigation Drawer Toggle Logic
    const hamburger = $('#mobile-menu-btn');
    const drawer = $('#nav-drawer');
    const overlay = $('#nav-drawer-overlay');
    const closeBtn = $('#drawer-close-btn');

    const openDrawer = () => {
      if (hamburger) hamburger.classList.add('active');
      if (drawer) drawer.classList.add('active');
      if (overlay) overlay.classList.add('active');
      document.body.classList.add('drawer-open');
    };

    const closeDrawer = () => {
      if (hamburger) hamburger.classList.remove('active');
      if (drawer) drawer.classList.remove('active');
      if (overlay) overlay.classList.remove('active');
      document.body.classList.remove('drawer-open');
    };

    if (hamburger) {
      hamburger.addEventListener('click', () => {
        if (drawer && drawer.classList.contains('active')) {
          closeDrawer();
        } else {
          openDrawer();
        }
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (overlay) overlay.addEventListener('click', closeDrawer);

    // Auto-close drawer on link selection
    $$('.drawer-links a').forEach(link => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });

    // Swipe right gesture to close drawer
    if (drawer) {
      let startX = 0;
      let startY = 0;

      drawer.addEventListener('touchstart', (e) => {
        startX = e.changedTouches[0].screenX;
        startY = e.changedTouches[0].screenY;
      }, { passive: true });

      drawer.addEventListener('touchend', (e) => {
        const endX = e.changedTouches[0].screenX;
        const endY = e.changedTouches[0].screenY;
        const diffX = endX - startX;
        const diffY = endY - startY;

        // Swipe right: X increases, horizontal delta larger than vertical delta
        if (diffX > 60 && Math.abs(diffX) > Math.abs(diffY)) {
          closeDrawer();
        }
      }, { passive: true });
    }

    // Smooth scroll for nav and drawer links
    const allLinks = $$('.nav-links a, .drawer-links a');
    allLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        e.preventDefault();
        const target = $(href);
        if (!target) return;
        const navHeight = nav.offsetHeight || 80;
        const isDesktop = window.innerWidth > 992;
        const offset = isDesktop ? (navHeight + 20) : 64;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  function initDarkMode() {
    const darkBtn = $('#drawer-dark-mode');
    const lightBtn = $('#drawer-light-mode');
    const STORAGE_KEY = 'mes-dark-mode';

    function applyMode(dark) {
      document.body.classList.toggle('dark-mode', dark);
      localStorage.setItem(STORAGE_KEY, dark ? '1' : '0');
      
      // Update active states for the drawer buttons
      if (dark) {
        if (darkBtn) darkBtn.classList.add('active');
        if (lightBtn) lightBtn.classList.remove('active');
      } else {
        if (darkBtn) darkBtn.classList.remove('active');
        if (lightBtn) lightBtn.classList.add('active');
      }
    }

    // Load preference
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === '1') {
      applyMode(true);
    } else if (saved === '0') {
      applyMode(false);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      applyMode(true);
    } else {
      applyMode(false);
    }

    if (darkBtn) {
      darkBtn.addEventListener('click', () => {
        applyMode(true);
      });
    }

    if (lightBtn) {
      lightBtn.addEventListener('click', () => {
        applyMode(false);
      });
    }
  }

  /* ----------------------------------------------------------
     4. ANIMATED COUNTERS
  ---------------------------------------------------------- */
  function initCounters() {
    const counters = $$('.stat-number, .counter, [data-count]');
    if (!counters.length) return;

    const wStats = typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.websiteStats;
    const animationConfig = wStats?.counterAnimation || { mode: 'animated', duration: 2000 };

    const animated = new Set();

    function animateCounter(el) {
      if (animated.has(el)) return;
      animated.add(el);

      const target = parseInt(el.getAttribute('data-count') || el.textContent, 10);
      if (isNaN(target)) return;

      const isAnimated = animationConfig.mode === 'animated' && el.getAttribute('data-animate') !== 'false';
      if (!isAnimated) {
        el.textContent = target.toLocaleString();
        return;
      }

      const duration = Number(animationConfig.duration) || 2000;
      const start = performance.now();
      el.textContent = '0';

      function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // ease-out-quart
        const eased = 1 - Math.pow(1 - progress, 4);
        el.textContent = Math.floor(eased * target).toLocaleString();
        if (progress < 1) requestAnimationFrame(update);
        else el.textContent = target.toLocaleString();
      }
      requestAnimationFrame(update);
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) animateCounter(e.target); });
    }, { threshold: 0.3 });

    counters.forEach(c => observer.observe(c));
  }

  /* ----------------------------------------------------------
     5. SCROLL REVEAL ANIMATIONS
  ---------------------------------------------------------- */
  function initScrollReveal() {
    const reveals = $$('.reveal, .fade-in, [data-reveal]');
    console.log('[Reveal] Found elements:', reveals.length);
    if (!reveals.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        console.log('[Reveal] Entry:', e.target.className || e.target.tagName, 'isIntersecting:', e.isIntersecting);
        if (e.isIntersecting) {
          const delay = e.target.dataset.delay || 0;
          setTimeout(() => {
            e.target.classList.add('revealed', 'visible');
            console.log('[Reveal] Made visible:', e.target.className || e.target.tagName);
          }, Number(delay));
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.05 }); // Lower threshold to make intersection triggers more responsive

    reveals.forEach((el, i) => {
      // Stagger grid children
      const parent = el.parentElement;
      if (parent && (parent.classList.contains('grid') || parent.classList.contains('card-grid') ||
          parent.className.includes('-grid'))) {
        const siblings = $$('.reveal, .fade-in, [data-reveal]', parent);
        const idx = siblings.indexOf(el);
        if (idx >= 0 && !el.dataset.delay) el.dataset.delay = idx * 100;
      }
      observer.observe(el);
    });
  }

  /* ----------------------------------------------------------
     6. PARALLAX EFFECT
  ---------------------------------------------------------- */
  function initParallax() {
    const hero = $('.hero, #home');
    const shapes = $$('.floating-shape, .shape');

    if (!hero && !shapes.length) return;

    window.addEventListener('scroll', throttle(() => {
      const y = window.scrollY;

      // Hero background parallax
      if (hero) {
        hero.style.backgroundPositionY = `${y * 0.4}px`;
      }

      // Floating shapes
      shapes.forEach((shape, i) => {
        const speed = 0.15 + (i * 0.08);
        const direction = i % 2 === 0 ? 1 : -1;
        shape.style.transform = `translateY(${y * speed * direction}px)`;
      });
    }, 16), { passive: true });
  }

  /* ----------------------------------------------------------
     7. GALLERY FILTER & GRID
  ---------------------------------------------------------- */
  function initGallery() {
    const filterBtns = $$('.gallery-filter btn, .filter-btn, [data-filter]');
    const grid = $('.gallery-grid, #gallery-grid');
    if (!grid) return;

    const allBtns = filterBtns.length ? filterBtns : $$('[data-filter]');

    allBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter || 'all';

        // Active state
        allBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Filter items
        const items = $$('.gallery-item', grid);
        items.forEach(item => {
          const category = item.dataset.category || 'all';
          const match = filter === 'all' || category === filter;

          if (!match) {
            item.style.opacity = '0';
            item.style.transform = 'scale(0.8)';
            setTimeout(() => { item.style.display = 'none'; }, 300);
          } else {
            item.style.display = '';
            requestAnimationFrame(() => {
              item.style.opacity = '1';
              item.style.transform = 'scale(1)';
            });
          }
        });
      });
    });
  }

  /* ----------------------------------------------------------
     8. LIGHTBOX
  ---------------------------------------------------------- */
  function initLightbox() {
    // Create lightbox
    const overlay = createElement('div', { className: 'lightbox-overlay', id: 'lightbox' }, `
      <button class="lightbox-close" aria-label="Close">&times;</button>
      <button class="lightbox-prev" aria-label="Previous">&#10094;</button>
      <button class="lightbox-next" aria-label="Next">&#10095;</button>
      <div class="lightbox-content">
        <img class="lightbox-image" src="" alt="Gallery Image">
        <p class="lightbox-caption"></p>
      </div>
    `);
    document.body.appendChild(overlay);

    const lbImage = $('.lightbox-image', overlay);
    const lbCaption = $('.lightbox-caption', overlay);
    let images = [];
    let currentIndex = 0;

    function openLightbox(index) {
      // Refresh images list each time, filtering out duplicates (due to marquee duplication)
      const allImgs = $$('.gallery-item img, .gallery-item[data-src]');
      const seen = new Set();
      images = [];
      allImgs.forEach(img => {
        const src = img.src || img.dataset.src;
        if (!seen.has(src)) {
          seen.add(src);
          images.push(img);
        }
      });
      
      const clickedImg = allImgs[index];
      if (clickedImg) {
        const uniqueIdx = images.findIndex(img => (img.src || img.dataset.src) === (clickedImg.src || clickedImg.dataset.src));
        currentIndex = uniqueIdx >= 0 ? uniqueIdx : 0;
      } else {
        currentIndex = 0;
      }
      
      updateLightbox();
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    }

    function updateLightbox() {
      if (!images[currentIndex]) return;
      const img = images[currentIndex];
      const src = img.dataset.full || img.dataset.src || img.src;
      const caption = img.alt || img.dataset.caption || '';
      lbImage.src = src;
      lbCaption.textContent = caption;
    }

    function navigate(dir) {
      currentIndex = (currentIndex + dir + images.length) % images.length;
      updateLightbox();
    }

    // Event delegation for gallery clicks
    document.addEventListener('click', (e) => {
      const item = e.target.closest('.gallery-item');
      if (!item) return;
      const allItems = $$('.gallery-item img, .gallery-item[data-src]');
      const img = $('img', item) || item;
      const idx = allItems.indexOf(img);
      openLightbox(idx >= 0 ? idx : 0);
    });

    // Lightbox controls
    $('.lightbox-close', overlay).addEventListener('click', closeLightbox);
    $('.lightbox-prev', overlay).addEventListener('click', () => navigate(-1));
    $('.lightbox-next', overlay).addEventListener('click', () => navigate(1));

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeLightbox();
    });

    // Keyboard
    document.addEventListener('keydown', (e) => {
      if (!overlay.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigate(-1);
      if (e.key === 'ArrowRight') navigate(1);
    });

    // Touch swipe
    let touchStartX = 0;
    overlay.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    overlay.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 50) {
        navigate(diff > 0 ? -1 : 1);
      }
    }, { passive: true });
  }

  /* ----------------------------------------------------------
     9. FAQ ACCORDION
  ---------------------------------------------------------- */
  function initFAQ() {
    const container = $('#faq-container, .faq-container');
    if (!container) return;

    container.addEventListener('click', (e) => {
      const question = e.target.closest('.faq-question, .faq-header');
      if (!question) return;

      const item = question.closest('.faq-item');
      if (!item) return;

      const answer = $('.faq-answer, .faq-body', item);
      if (!answer) return;

      const isOpen = item.classList.contains('active');

      // Close all others (accordion behaviour)
      $$('.faq-item.active', container).forEach(open => {
        if (open !== item) {
          open.classList.remove('active');
          const a = $('.faq-answer, .faq-body', open);
          if (a) { a.style.maxHeight = null; }
        }
      });

      // Toggle current
      item.classList.toggle('active', !isOpen);
      if (!isOpen) {
        answer.style.maxHeight = answer.scrollHeight + 'px';
      } else {
        answer.style.maxHeight = null;
      }
    });
  }

  /* ----------------------------------------------------------
     10. TESTIMONIAL SLIDER
  ---------------------------------------------------------- */
  function initTestimonials() {
    const track = $('.testimonials-track, #testimonials-track, .testimonial-slider');
    if (!track) return;

    const wrapper = track.closest('.testimonials-slider, .testimonial-wrapper, .slider-wrapper') || track.parentElement;
    const cards = $$('.testimonial-card, .testimonial-item', track);
    if (cards.length === 0) return;

    let currentSlide = 0;
    let interval = null;
    const INTERVAL_MS = 5000;

    // Create dots
    let dotsContainer = $('.testimonial-dots, .slider-dots', wrapper.parentElement);
    if (!dotsContainer) {
      dotsContainer = createElement('div', { className: 'testimonial-dots' });
      wrapper.parentElement.appendChild(dotsContainer);
    }
    dotsContainer.innerHTML = '';
    cards.forEach((_, i) => {
      const dot = createElement('button', { className: `dot${i === 0 ? ' active' : ''}`, 'aria-label': `Slide ${i + 1}` });
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    });
    const dots = $$('.dot', dotsContainer);

    function goTo(index) {
      currentSlide = ((index % cards.length) + cards.length) % cards.length;
      track.style.transform = `translateX(-${currentSlide * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
    }

    function next() { goTo(currentSlide + 1); }

    function startAuto() {
      stopAuto();
      interval = setInterval(next, INTERVAL_MS);
    }

    function stopAuto() { clearInterval(interval); }

    startAuto();

    // Pause on hover
    const hoverTarget = wrapper.parentElement || wrapper;
    hoverTarget.addEventListener('mouseenter', stopAuto);
    hoverTarget.addEventListener('mouseleave', startAuto);

    // Touch swipe
    let swipeX = 0;
    track.addEventListener('touchstart', (e) => {
      swipeX = e.changedTouches[0].screenX;
      stopAuto();
    }, { passive: true });
    track.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - swipeX;
      if (Math.abs(diff) > 50) goTo(currentSlide + (diff > 0 ? -1 : 1));
      startAuto();
    }, { passive: true });
  }

  /* ----------------------------------------------------------
     11. BACK TO TOP
  ---------------------------------------------------------- */
  function initBackToTop() {
    let btn = $('.back-to-top, #backToTop');
    if (!btn) {
      btn = createElement('button', {
        className: 'back-to-top',
        id: 'backToTop',
        'aria-label': 'Back to top'
      }, '<i class="fas fa-chevron-up"></i>');
      document.body.appendChild(btn);
    }

    window.addEventListener('scroll', throttle(() => {
      btn.classList.toggle('visible', window.scrollY > 500);
    }, 100), { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ----------------------------------------------------------
     12. WHATSAPP FLOATING BUTTON
  ---------------------------------------------------------- */
  function initWhatsApp() {
    const phone = (typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.school && SITE_CONFIG.school.whatsapp)
      ? SITE_CONFIG.school.whatsapp : '';
    if (!phone) return;

    let btn = $('.whatsapp-float, #whatsappBtn');
    if (!btn) {
      btn = createElement('a', {
        className: 'whatsapp-float',
        id: 'whatsappBtn',
        href: `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hello! I would like to know more about admissions at Model English School.')}`,
        target: '_blank',
        rel: 'noopener noreferrer',
        'aria-label': 'Chat on WhatsApp'
      }, '<i class="fab fa-whatsapp"></i>');
      document.body.appendChild(btn);
    }
  }

  /* ----------------------------------------------------------
     13 & 14. FORMS (Contact + Admission Inquiry)
  ---------------------------------------------------------- */
  function initForms() {
    // --- Contact Form ---
    const contactForm = $('#contactForm, #contact-form, .contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (validateContactForm(contactForm)) {
          const name = ($('[name="name"], #name', contactForm) || {}).value || '';
          const email = ($('[name="email"], #email', contactForm) || {}).value || '';
          const phone = ($('[name="phone"], #phone', contactForm) || {}).value || '';
          const subject = ($('[name="subject"], #subject', contactForm) || {}).value || '';
          const message = ($('[name="message"], #message', contactForm) || {}).value || '';
          try {
            const res = await fetch('/api/contacts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name, email, phone, subject, message })
            });
            if (res.ok) {
              showToast('Thank you for contacting us! We will get back to you soon.', 'success');
              contactForm.reset();
            } else {
              throw new Error('Failed');
            }
          } catch {
            // Fallback: still show success if API is unavailable (static hosting)
            showToast('Thank you for contacting us! We will get back to you soon.', 'success');
            contactForm.reset();
          }
        }
      });
    }

    // --- Admission Inquiry Form ---
    const admissionForm = $('#admissionForm, #admission-form, .admission-form');
    if (admissionForm) {
      admissionForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (validateAdmissionForm(admissionForm)) {
          const student_name = ($('[name="student-name"], [name="studentName"], #studentName', admissionForm) || {}).value || '';
          const parent_name = ($('[name="parent-name"], [name="parentName"], #parentName', admissionForm) || {}).value || '';
          const class_applying = ($('[name="class"], [name="classSelect"], #classSelect', admissionForm) || {}).value || '';
          const phone = ($('[name="phone"], #admPhone', admissionForm) || {}).value || '';
          const email = ($('[name="email"], #admEmail', admissionForm) || {}).value || '';
          const message = ($('[name="message"], #admMessage', admissionForm) || {}).value || '';
          try {
            const res = await fetch('/api/inquiries', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ student_name, parent_name, class_applying, phone, email, message })
            });
            if (res.ok) {
              showToast('Your admission inquiry has been submitted successfully! We will contact you shortly.', 'success');
              admissionForm.reset();
            } else {
              throw new Error('Failed');
            }
          } catch {
            // Fallback: still show success if API is unavailable (static hosting)
            showToast('Your admission inquiry has been submitted successfully! We will contact you shortly.', 'success');
            admissionForm.reset();
          }
        }
      });
    }
  }

  function validateContactForm(form) {
    const name = $('[name="name"], #name', form);
    const email = $('[name="email"], #email', form);
    const phone = $('[name="phone"], #phone', form);
    const message = $('[name="message"], #message', form);

    if (name && !name.value.trim()) { showToast('Please enter your name.', 'error'); name.focus(); return false; }
    if (email && !validateEmail(email.value)) { showToast('Please enter a valid email address.', 'error'); email.focus(); return false; }
    if (phone && !validatePhone(phone.value)) { showToast('Please enter a valid phone number.', 'error'); phone.focus(); return false; }
    if (message && !message.value.trim()) { showToast('Please enter your message.', 'error'); message.focus(); return false; }
    return true;
  }

  function validateAdmissionForm(form) {
    const name = $('[name="student-name"], [name="studentName"], #studentName', form);
    const email = $('[name="email"], #admEmail', form);
    const phone = $('[name="phone"], #admPhone', form);
    const classSelect = $('[name="class"], [name="classSelect"], #classSelect', form);
    const stream = $('[name="stream"], #streamSelect', form);

    if (name && !name.value.trim()) { showToast('Please enter student name.', 'error'); name.focus(); return false; }
    if (email && !validateEmail(email.value)) { showToast('Please enter a valid email address.', 'error'); email.focus(); return false; }
    if (phone && !validatePhone(phone.value)) { showToast('Please enter a valid phone number.', 'error'); phone.focus(); return false; }
    if (classSelect && !classSelect.value) { showToast('Please select a class.', 'error'); classSelect.focus(); return false; }
    return true;
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function validatePhone(phone) {
    return /^[+]?[\d\s\-()]{7,15}$/.test(phone.trim());
  }

  /* ----------------------------------------------------------
     15. TOAST NOTIFICATIONS
  ---------------------------------------------------------- */
  function showToast(message, type = 'success') {
    let container = $('#toast-container');
    if (!container) {
      container = createElement('div', { id: 'toast-container', className: 'toast-container' });
      document.body.appendChild(container);
    }

    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
    const toast = createElement('div', { className: `toast toast-${type}` }, `
      <i class="fas ${icons[type] || icons.info}"></i>
      <span>${message}</span>
      <button class="toast-close" aria-label="Close">&times;</button>
    `);

    container.appendChild(toast);

    // Trigger reflow then animate in
    requestAnimationFrame(() => toast.classList.add('show'));

    const dismiss = () => {
      toast.classList.remove('show');
      toast.addEventListener('transitionend', () => toast.remove(), { once: true });
      // Fallback removal
      setTimeout(() => { if (toast.parentNode) toast.remove(); }, 500);
    };

    $('.toast-close', toast).addEventListener('click', dismiss);
    setTimeout(dismiss, 3000);
  }
  // Expose globally for console usage
  window.showToast = showToast;

  /* ----------------------------------------------------------
     16. DYNAMIC CONTENT RENDERING
  ---------------------------------------------------------- */
  function renderContent() {
    if (typeof SITE_CONFIG === 'undefined') {
      console.warn('SITE_CONFIG not found. Dynamic content will not render.');
      return;
    }

    renderHeroStats();
    renderHeroAndAboutCMS();
    renderSocialLinks();
  }

  function initSectionLazyLoading() {
    const sectionConfigs = [
      { id: 'board-toppers', action: () => { initToppers(); } },
      { id: 'about', action: () => { renderAboutValues(); renderTimeline(); } },
      { id: 'academics', action: () => { renderAcademics(); } },
      { id: 'facilities', action: () => { renderFacilities(); } },
      { id: 'achievements', action: () => { renderAchievements(); } },
      { id: 'gallery', action: () => { renderGallery(); } },
      { id: 'admissions', action: () => { renderAdmissions(); initAdmissionFormToggle(); } },
      { id: 'faculty', action: () => { renderFaculty(); } },
      { id: 'faq', action: () => { renderFAQ(); } },
      { id: 'contact', action: () => { renderContactInfo(); } }
    ];

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const config = sectionConfigs.find(c => c.id === entry.target.id);
            if (config) {
              console.log(`[LazySection] Loading section: ${config.id}`);
              config.action();
              initLazyLoad();
              initScrollReveal();
              initCounters();
              initTiltEffect();
            }
            obs.unobserve(entry.target);
          }
        });
      }, { rootMargin: '300px 0px', threshold: 0 });

      sectionConfigs.forEach(config => {
        const el = document.getElementById(config.id);
        if (el) observer.observe(el);
      });
    } else {
      // Fallback
      sectionConfigs.forEach(c => c.action());
      initLazyLoad();
    }
  }

  /* --- Hero Stats --- */
  function renderHeroStats() {
    const container = $('#hero-stats, .hero-stats');
    if (!container) return;

    const wStats = typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.websiteStats;
    if (wStats) {
      const items = [];
      if (wStats.studentsCount && wStats.studentsCount.enabled) {
        items.push({ label: 'Students', raw: wStats.studentsCount.value, animate: wStats.studentsCount.animate });
      }
      if (wStats.teachersCount && wStats.teachersCount.enabled) {
        items.push({ label: 'Teachers', raw: wStats.teachersCount.value, animate: wStats.teachersCount.animate });
      }
      if (wStats.yearsOfExcellence && wStats.yearsOfExcellence.enabled) {
        items.push({ label: 'Years of Excellence', raw: wStats.yearsOfExcellence.value, animate: wStats.yearsOfExcellence.animate });
      }
      if (wStats.successRate && wStats.successRate.enabled) {
        items.push({ label: 'Success Rate', raw: wStats.successRate.value, animate: wStats.successRate.animate });
      }

      container.innerHTML = items.map(s => {
        const numMatch = s.raw.match(/^(\d+)(.*)$/);
        const number = numMatch ? numMatch[1] : 0;
        const suffix = numMatch ? numMatch[2] : '';
        return `
          <div class="stat-item reveal">
            <div class="stat-num-box">
              <span class="stat-number" data-count="${number}" data-animate="${s.animate ? 'true' : 'false'}">${number}</span>
              ${suffix ? `<span class="stat-suffix">${suffix}</span>` : ''}
            </div>
            <div class="stat-label">${s.label}</div>
          </div>
        `;
      }).join('');
      return;
    }

    const stats = SITE_CONFIG.stats;
    if (!stats) return;
    container.innerHTML = stats.map(s => `
      <div class="stat-item reveal">
        <div class="stat-num-box">
          <span class="stat-number" data-count="${s.number}">${s.number}</span>
          ${s.suffix ? `<span class="stat-suffix">${s.suffix}</span>` : ''}
        </div>
        <div class="stat-label">${s.label}</div>
      </div>
    `).join('');
  }

  /* --- Hero & About Welcome CMS --- */
  function renderHeroAndAboutCMS() {
    const wStats = typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.websiteStats;
    if (!wStats) return;

    // 1. Hero Badge
    const heroBadgeSpan = $('.hero-badge span');
    if (heroBadgeSpan && wStats.yearsOfExcellence) {
      heroBadgeSpan.textContent = `${wStats.yearsOfExcellence.value} Years of Excellence`;
    }

    // 2. Hero Buttons
    const heroBtnsContainer = $('.hero-buttons');
    if (heroBtnsContainer && wStats.heroButtons) {
      heroBtnsContainer.innerHTML = wStats.heroButtons.map((btn, idx) => {
        if (btn.enabled === false) return '';
        const btnClass = idx === 0 ? 'btn btn-primary' : (idx === 1 ? 'btn btn-secondary' : 'btn btn-outline');
        const idAttr = idx === 2 ? 'id="download-brochure"' : '';
        const link = btn.link || '#';
        const iconClass = btn.icon ? `<i class="${btn.icon}"></i> ` : '';
        return `
          <a href="${link}" class="${btnClass}" ${idAttr} ${btn.pdfPath ? 'download' : ''}>
            ${iconClass}
            <span>${btn.text}</span>
          </a>
        `;
      }).join('');
    }

    // 3. About Section badge and welcome content
    const aboutNum = $('.badge-number');
    const aboutText = $('.badge-text');
    const aboutHeading = $('.about-heading');
    const aboutDesc = $('#about-description');
    const featuresContainer = $('.about-features');

    if (aboutNum && wStats.aboutYearsBadge) aboutNum.textContent = wStats.aboutYearsBadge;
    if (aboutText && wStats.aboutBadgeText) aboutText.textContent = wStats.aboutBadgeText;
    
    if (aboutHeading && wStats.aboutTitle) {
      aboutHeading.innerHTML = wStats.aboutTitle;
    }
    if (aboutDesc && wStats.aboutDescription) {
      aboutDesc.textContent = wStats.aboutDescription;
    }

    if (featuresContainer && wStats.features) {
      featuresContainer.innerHTML = wStats.features.map(f => `
        <div class="about-feature">
          <i class="fas fa-check-circle"></i>
          <span>${f}</span>
        </div>
      `).join('');
    }
  }

  /* --- About Values --- */
  function renderAboutValues() {
    const container = $('#values-grid, .values-grid');
    const values = SITE_CONFIG.about && SITE_CONFIG.about.values;
    if (!container || !values) return;
    container.innerHTML = values.map(v => `
      <div class="value-card reveal">
        <div class="value-icon"><i class="${v.icon}"></i></div>
        <h4>${v.title}</h4>
        <p>${v.description}</p>
      </div>
    `).join('');
  }

  /* --- Timeline (History) --- */
  function renderTimeline() {
    const container = $('#timeline-container, .timeline-container');
    const items = SITE_CONFIG.history;
    if (!container || !items) return;
    container.innerHTML = items.map((item, i) => `
      <div class="timeline-item ${i % 2 === 0 ? 'left' : 'right'} reveal">
        <div class="timeline-content">
          <div class="timeline-year">${item.year}</div>
          <h4>${item.title}</h4>
          <p>${item.description}</p>
        </div>
      </div>
    `).join('');
  }

  /* --- Academics --- */
  function updateStreamsMarquee() {
    const streamsContainer = $('#streams-container, .streams-container');
    const academics = SITE_CONFIG.academics;
    if (!streamsContainer || !academics || !academics.streams) return;

    const streamsHtml = academics.streams.map((s, idx) => {
      const subjectList = Array.isArray(s.subjects) ? s.subjects : (s.subjects ? s.subjects.split(',').map(x => x.trim()) : []);
      const rgbVal = hexToRgb(s.color || '#1565c0');
      return `
        <div class="stream-card reveal" style="--stream-color-rgb: ${rgbVal}; --stream-color: ${s.color || 'var(--primary)'}; background: linear-gradient(135deg, ${s.color || 'var(--primary)'}, ${s.color || 'var(--primary)'}dd)" data-index="${idx}">
          <div class="stream-icon"><i class="${s.icon || 'fas fa-book'}"></i></div>
          <h4>${s.name}</h4>
          <div class="stream-subjects">${subjectList.map(sub => `<span class="subject-tag">${sub}</span>`).join('')}</div>
        </div>
      `;
    }).join('');

    const viewportWidth = streamsContainer.parentElement.offsetWidth || window.innerWidth;
    const isMobile = window.innerWidth <= 768;
    const cardWidth = isMobile ? Math.floor(window.innerWidth * 0.82) : 300;
    const gap = isMobile ? 16 : 30;
    
    const groupCardsWidth = academics.streams.length * (cardWidth + gap);
    const minGroupWidth = viewportWidth + cardWidth + gap;
    
    let spacerHtml = '';
    let groupHtmlWidth = groupCardsWidth;
    if (academics.streams.length > 0 && groupCardsWidth < minGroupWidth) {
      const spacerWidth = minGroupWidth - groupCardsWidth;
      spacerHtml = `<div class="topper-card-spacer" style="--spacer-width: ${spacerWidth}px; width: ${spacerWidth}px; flex: 0 0 ${spacerWidth}px; background: transparent; border: none; box-shadow: none; pointer-events: none;"></div>`;
      groupHtmlWidth += spacerWidth + gap;
    }
    
    const groupHtml = streamsHtml + spacerHtml;
    
    if (academics.streams.length > 0) {
      streamsContainer.innerHTML = groupHtml + groupHtml + groupHtml;
      streamsContainer.style.setProperty('--scroll-dist', '-33.3333%');
      
      // Maintain constant speed (55px/sec) regardless of total width
      const speed = 55; // pixels per second
      const duration = groupHtmlWidth / speed;
      streamsContainer.style.animationDuration = `${duration}s`;
    } else {
      streamsContainer.innerHTML = '';
    }
  }

  function updateAcademicsMarquee() {
    const grid = $('#academics-grid, .academics-grid');
    const academics = SITE_CONFIG.academics;
    if (!grid || !academics) return;

    const sections = academics.sections || academics.programs;
    if (!sections) return;

    const gridHtml = sections.map((p, index) => {
      const featuresHtml = (p.features && p.features.length) ? `
        <ul>
          ${p.features.map(f => `<li>${f}</li>`).join('')}
        </ul>
      ` : '';
      return `
        <div class="academic-card reveal prog-${index % sections.length}" style="border-top: 4px solid ${p.color || 'var(--primary)'}">
          <div class="card-icon" style="color: ${p.color || 'var(--primary)'}"><i class="${p.icon || 'fas fa-graduation-cap'}"></i></div>
          <h3>${p.title || p.name}</h3>
          <span class="academic-classes">${p.classes || ''}</span>
          <p>${p.description || ''}</p>
          ${featuresHtml}
        </div>
      `;
    }).join('');

    const viewportWidth = grid.parentElement.offsetWidth || window.innerWidth;
    const isMobile = window.innerWidth <= 768;
    const cardWidth = isMobile ? Math.floor(window.innerWidth * 0.82) : 350;
    const gap = isMobile ? 16 : 30;
    
    const groupCardsWidth = sections.length * (cardWidth + gap);
    const minGroupWidth = viewportWidth + cardWidth + gap;
    
    let spacerHtml = '';
    let groupHtmlWidth = groupCardsWidth;
    if (sections.length > 0 && groupCardsWidth < minGroupWidth) {
      const spacerWidth = minGroupWidth - groupCardsWidth;
      spacerHtml = `<div class="topper-card-spacer" style="--spacer-width: ${spacerWidth}px; width: ${spacerWidth}px; flex: 0 0 ${spacerWidth}px; background: transparent; border: none; box-shadow: none; pointer-events: none;"></div>`;
      groupHtmlWidth += spacerWidth + gap;
    }
    
    const groupHtml = gridHtml + spacerHtml;
    
    if (sections.length > 0) {
      grid.innerHTML = groupHtml + groupHtml + groupHtml;
      grid.style.setProperty('--scroll-dist', '-33.3333%');
      
      // Maintain constant speed (55px/sec) regardless of total width
      const speed = 55; // pixels per second
      const duration = groupHtmlWidth / speed;
      grid.style.animationDuration = `${duration}s`;
    } else {
      grid.innerHTML = '';
    }
  }

  function renderAcademics() {
    const grid = $('#academics-grid, .academics-grid');
    const accordionContainer = $('#academics-accordion');
    const streamsContainer = $('#streams-container, .streams-container');
    const academics = SITE_CONFIG.academics;
    if (!academics) return;

    const sections = academics.sections || academics.programs;
    
    // 1. Render Desktop Grid Layout (which acts as horizontal marquee track)
    updateAcademicsMarquee();

    // 2. Render Mobile Accordion Layout
    if (accordionContainer && sections) {
      const colorRgb = {
        '#4CAF50': '76, 175, 80',
        '#2196F3': '33, 150, 243',
        '#FF9800': '255, 152, 0',
        '#9C27B0': '156, 39, 176'
      };

      accordionContainer.innerHTML = sections.map((p, index) => {
        const rgbVal = colorRgb[p.color] || '21, 101, 192';
        const lightBgVal = (p.color) ? p.color + '12' : 'var(--primary-lightest)';
        const borderColorVal = (p.color) ? p.color + '22' : 'rgba(255,255,255,0.05)';

        const featuresHtml = (p.features && p.features.length) ? `
          <div class="academic-accordion-features">
            <h4 class="academic-accordion-section-title"><i class="fas fa-check-circle"></i> Key Features</h4>
            <ul class="academic-accordion-list">
              ${p.features.map(f => `<li>${f}</li>`).join('')}
            </ul>
          </div>
        ` : '';

        const subjectsHtml = (p.subjects && p.subjects.length) ? `
          <div class="academic-accordion-subjects">
            <h4 class="academic-accordion-section-title"><i class="fas fa-book-open"></i> Subjects</h4>
            <div class="academic-accordion-tags">
              ${p.subjects.map(s => `<span class="academic-accordion-tag">${s}</span>`).join('')}
            </div>
          </div>
        ` : '';

        return `
          <div class="academic-accordion-item" 
               style="--accordion-color: ${p.color || 'var(--primary)'}; --accordion-glow-rgb: ${rgbVal}; --accordion-light-bg: ${lightBgVal}; border-color: ${borderColorVal};"
               data-index="${index}">
            <div class="academic-accordion-header">
              <div class="academic-accordion-title-area">
                <div class="academic-accordion-icon"><i class="${p.icon || 'fas fa-graduation-cap'}"></i></div>
                <h3>${p.title || p.name}</h3>
              </div>
              <div class="academic-accordion-toggle"><i class="fas fa-plus"></i></div>
            </div>
            <div class="academic-accordion-content">
              <div class="academic-accordion-body">
                <div class="academic-accordion-meta">
                  <span class="academic-accordion-classes">${p.classes || ''}</span>
                </div>
                <p class="academic-accordion-desc">${p.description || ''}</p>
                ${featuresHtml}
                ${subjectsHtml}
              </div>
            </div>
          </div>
        `;
      }).join('');

      initAcademicsAccordion();
    }

    // 3. Render Stream Cards
    updateStreamsMarquee();
  }

  /* --- Academics Accordion (Mobile-only interaction) --- */
  function initAcademicsAccordion() {
    const container = $('#academics-accordion');
    if (!container) return;

    container.addEventListener('click', (e) => {
      const header = e.target.closest('.academic-accordion-header');
      if (!header) return;

      const item = header.closest('.academic-accordion-item');
      if (!item) return;

      const content = $('.academic-accordion-content', item);
      const toggleIcon = $('.academic-accordion-toggle i', item);
      if (!content) return;

      const isOpen = item.classList.contains('active');

      // Close all other accordions (accordion behavior)
      $$('.academic-accordion-item.active', container).forEach(openItem => {
        if (openItem !== item) {
          openItem.classList.remove('active');
          const openContent = $('.academic-accordion-content', openItem);
          if (openContent) {
            openContent.style.maxHeight = null;
          }
          const openIcon = $('.academic-accordion-toggle i', openItem);
          if (openIcon) {
            openIcon.className = 'fas fa-plus';
          }
        }
      });

      // Toggle current item
      if (isOpen) {
        item.classList.remove('active');
        content.style.maxHeight = null;
        if (toggleIcon) toggleIcon.className = 'fas fa-plus';
      } else {
        item.classList.add('active');
        content.style.maxHeight = content.scrollHeight + 'px';
        if (toggleIcon) toggleIcon.className = 'fas fa-minus';
      }
    });
  }

  /* --- Higher Secondary Streams Mobile Carousel --- */
  function initStreamsCarousel() {
    // Handled by CSS marquee animation
  }

  /* --- Facilities --- */
  function renderFacilities() {
    const container = $('#facilities-grid, .facilities-grid');
    const facilities = SITE_CONFIG.facilities;
    if (!container || !facilities) return;
    
    const renderCard = (f, index) => {
      return `
        <div class="facility-card" data-index="${index}">
          ${f.image ? `
            <div class="facility-image-wrapper">
              <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E" 
                   data-src="${f.image}" alt="${f.title || f.name}" class="lazy-image skeleton-bg" 
                   draggable="false" width="1024" height="1024">
            </div>
          ` : ''}
          <div class="facility-card-content">
            <div class="facility-icon"><i class="${f.icon || 'fas fa-building'}"></i></div>
            <h3>${f.title || f.name}</h3>
            <p>${f.description}</p>
          </div>
        </div>
      `;
    };

    const groupHtml = facilities.map((f, i) => renderCard(f, i)).join('');

    // Duplicate 3 times (N = 3 groups) to prevent blank spaces on wide screens
    container.innerHTML = `
      <div class="facilities-carousel-group">
        ${groupHtml}
      </div>
      <div class="facilities-carousel-group" aria-hidden="true">
        ${groupHtml}
      </div>
      <div class="facilities-carousel-group" aria-hidden="true">
        ${groupHtml}
      </div>
    `;

    initFacilitiesSwipe();
  }

  /* --- Facilities Carousel Swipe/Drag --- */
  function initFacilitiesSwipe() {
    // Handled by CSS marquee animation
  }

  /* --- Achievements --- */
  function renderAchievements() {
    const statsContainer = $('#achievements-stats, .achievements-stats');
    const categoriesContainer = $('#achievement-categories, .achievement-categories');
    const achievements = SITE_CONFIG.achievements;
    if (!achievements) return;

    if (statsContainer && achievements.stats) {
      statsContainer.innerHTML = achievements.stats.map(s => `
        <div class="achievement-stat reveal">
          <div class="stat-number" data-count="${s.number}">${s.number}</div>
          <div class="stat-label">${s.label}</div>
        </div>
      `).join('');
    }

    if (categoriesContainer && achievements.categories) {
      categoriesContainer.innerHTML = achievements.categories.map(c => `
        <div class="achievement-category reveal">
          <div class="achievement-icon"><i class="${c.icon || 'fas fa-trophy'}"></i></div>
          <h4>${c.title}</h4>
          <ul>${(c.items || []).map(it => `<li>${it}</li>`).join('')}</ul>
        </div>
      `).join('');
    }
  }

  /* ----------------------------------------------------------
     17. MARQUEE SLIDER CLASS (REDESIGNED GALLERY)
  ---------------------------------------------------------- */
  class MarqueeSlider {
    constructor(element, direction = 'left', speed = 0.8) {
      this.el = element;
      this.track = $('.gallery-track', element);
      if (!this.track) return;
      this.direction = direction;
      this.speed = speed;
      this.isDown = false;
      this.startX = 0;
      this.currentTranslate = 0;
      this.prevTranslate = 0;
      this.animationId = null;
      this.isPaused = false;
      this.halfWidth = 0;

      this.init();
    }

    init() {
      this.measure();
      
      if (this.direction === 'right') {
        this.currentTranslate = -this.halfWidth;
      } else {
        this.currentTranslate = 0;
      }
      this.prevTranslate = this.currentTranslate;
      this.track.style.transform = `translateX(${this.currentTranslate}px)`;

      this.start();
      this.bindEvents();
    }

    measure() {
      const items = $$('.gallery-item', this.track);
      if (items.length === 0) return;
      const halfCount = Math.floor(items.length / 2);
      let width = 0;
      const gap = 20;
      for (let i = 0; i < halfCount; i++) {
        width += items[i].offsetWidth + gap;
      }
      this.halfWidth = width;
    }

    start() {
      const animate = () => {
        if (!this.isDown && !this.isPaused) {
          if (this.direction === 'left') {
            this.currentTranslate -= this.speed;
            if (this.currentTranslate <= -this.halfWidth) {
              this.currentTranslate += this.halfWidth;
            }
          } else {
            this.currentTranslate += this.speed;
            if (this.currentTranslate >= 0) {
              this.currentTranslate -= this.halfWidth;
            }
          }
          this.track.style.transform = `translateX(${this.currentTranslate}px)`;
        }
        this.animationId = requestAnimationFrame(animate);
      };
      this.animationId = requestAnimationFrame(animate);
    }

    bindEvents() {
      this.el.addEventListener('mouseenter', () => { this.isPaused = true; });
      this.el.addEventListener('mouseleave', () => { 
        this.isPaused = false; 
        if (this.isDown) this.isDown = false;
      });

      const handleDown = (x) => {
        this.isDown = true;
        this.startX = x;
        this.prevTranslate = this.currentTranslate;
      };

      const handleMove = (x) => {
        if (!this.isDown) return;
        const walk = x - this.startX;
        this.currentTranslate = this.prevTranslate + walk;

        if (this.currentTranslate <= -this.halfWidth) {
          this.currentTranslate += this.halfWidth;
          this.startX = x;
          this.prevTranslate = this.currentTranslate;
        } else if (this.currentTranslate >= 0) {
          this.currentTranslate -= this.halfWidth;
          this.startX = x;
          this.prevTranslate = this.currentTranslate;
        }

        this.track.style.transform = `translateX(${this.currentTranslate}px)`;
      };

      const handleUp = () => {
        this.isDown = false;
      };

      this.track.addEventListener('mousedown', (e) => {
        e.preventDefault();
        handleDown(e.pageX);
      });
      window.addEventListener('mousemove', (e) => {
        handleMove(e.pageX);
      });
      window.addEventListener('mouseup', () => {
        handleUp();
      });

      this.track.addEventListener('touchstart', (e) => {
        handleDown(e.touches[0].pageX);
      }, { passive: true });
      this.track.addEventListener('touchmove', (e) => {
        handleMove(e.touches[0].pageX);
      }, { passive: true });
      this.track.addEventListener('touchend', () => {
        handleUp();
      }, { passive: true });

      window.addEventListener('resize', debounce(() => {
        this.measure();
      }, 150));
    }
  }

  /* --- Gallery --- */
  function renderGallery() {
    const campusTrack = $('#gallery-track-campus');
    const eventsTrack = $('#gallery-track-events');
    const gallery = SITE_CONFIG.gallery;
    if (!gallery) return;

    const campusImages = gallery.filter(item => item.category === 'campus');
    const eventsImages = gallery.filter(item => item.category === 'event');

    const renderTrackHTML = (images) => {
      const doubleImages = [...images, ...images];
      return doubleImages.map(item => `
        <div class="gallery-item">
          <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E" 
               data-src="${item.src}" alt="${item.title || ''}" class="lazy-image skeleton-bg"
               data-full="${item.src}" data-caption="${item.title || ''}" width="1024" height="1024">
          <div class="gallery-overlay">
            <h4>${item.title || ''}</h4>
            <p>${item.category === 'campus' ? 'Campus Life' : 'Events & Activities'}</p>
          </div>
          <div class="zoom-icon"><i class="fas fa-search-plus"></i></div>
        </div>
      `).join('');
    };

    if (campusTrack && campusImages.length > 0) {
      campusTrack.innerHTML = renderTrackHTML(campusImages);
      setTimeout(() => {
        const sliderEl = campusTrack.closest('.gallery-slider');
        if (sliderEl) {
          new MarqueeSlider(sliderEl, 'right', 0.8);
        }
      }, 150);
    }

    if (eventsTrack && eventsImages.length > 0) {
      eventsTrack.innerHTML = renderTrackHTML(eventsImages);
      setTimeout(() => {
        const sliderEl = eventsTrack.closest('.gallery-slider');
        if (sliderEl) {
          new MarqueeSlider(sliderEl, 'left', 0.8);
        }
      }, 150);
    }
  }

  /* --- Admissions --- */
  function renderAdmissions() {
    const stepsContainer = $('#admission-steps, .admission-steps');
    const docsList = $('#documents-list, .documents-list');
    const eligibilityBody = $('#eligibility-body, .eligibility-body');
    const admissions = SITE_CONFIG.admissions;
    if (!admissions) return;

    const steps = admissions.process || admissions.steps;
    if (stepsContainer && steps) {
      stepsContainer.innerHTML = steps.map((s, i) => `
        <div class="process-step reveal">
          <div class="step-number">${i + 1}</div>
          <div class="step-content">
            <h4>${s.title}</h4>
            <p>${s.description}</p>
          </div>
        </div>
      `).join('');
    }

    if (docsList && admissions.documents) {
      docsList.innerHTML = admissions.documents.map(d => `<li><i class="fas fa-file-alt"></i> ${d}</li>`).join('');
    }

    if (eligibilityBody && admissions.eligibility) {
      eligibilityBody.innerHTML = admissions.eligibility.map(e => `
        <tr>
          <td>${e.class || e.grade}</td>
          <td>${e.age || ''}</td>
          <td>${e.requirement || e.criteria || ''}</td>
        </tr>
      `).join('');
    }
  }

  /* --- Faculty --- */
  function renderFaculty() {
    const container = $('#faculty-grid, .faculty-grid');
    const faculty = SITE_CONFIG.faculty;
    if (!container || !faculty) return;

    const renderCard = (f, index) => {
      const imgSrc = f.image || f.photo || '';
      const hasImage = imgSrc && imgSrc.trim() !== '';
      const avatarSrc = hasImage ? imgSrc : initialsAvatar(f.name);
      
      const descHtml = f.description ? `<p class="faculty-description">${f.description}</p>` : '';
      const subjHtml = f.subject || f.department ? `
        <div class="faculty-subjects">
          <span class="subject-tag">${f.subject || f.department}</span>
        </div>
      ` : '';

      const isDataUrl = avatarSrc.startsWith('data:');
      const srcAttr = isDataUrl ? avatarSrc : "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E";
      const dataSrcAttr = isDataUrl ? '' : `data-src="${avatarSrc}"`;
      const lazyClass = isDataUrl ? '' : 'lazy-image skeleton-bg';

      return `
        <div class="faculty-card" data-index="${index}">
          <div class="faculty-avatar">
            <img src="${srcAttr}" ${dataSrcAttr} alt="${f.name}"
                 class="${lazyClass} ${!hasImage ? 'avatar-placeholder' : ''}"
                 onerror="this.src='${initialsAvatar(f.name)}'" draggable="false" width="200" height="200">
          </div>
          <div class="faculty-info">
            <h4>${f.name}</h4>
            <p class="designation">${f.designation || f.role || ''}</p>
            <p class="qualification">${f.qualification || ''}</p>
            ${descHtml}
            ${subjHtml}
          </div>
        </div>
      `;
    };

    const groupHtml = faculty.map((f, i) => renderCard(f, i)).join('');

    // Duplicate 3 times (N = 3 groups) to prevent blank spaces on wide screens
    container.innerHTML = `
      <div class="faculty-carousel-group">
        ${groupHtml}
      </div>
      <div class="faculty-carousel-group" aria-hidden="true">
        ${groupHtml}
      </div>
      <div class="faculty-carousel-group" aria-hidden="true">
        ${groupHtml}
      </div>
    `;

    // Render pagination dots for mobile
    const dotsContainer = $('#faculty-dots');
    if (dotsContainer) {
      dotsContainer.innerHTML = faculty.map((_, i) => `
        <button class="dot${i === 0 ? ' active' : ''}" aria-label="Slide ${i + 1}"></button>
      `).join('');
    }

    initFacultyCarousel();
  }

  /* --- Faculty Carousel Logic --- */
  function initFacultyCarousel() {
    // Handled by CSS marquee animation
  }



  /* --- Testimonials --- */
  function renderTestimonials() {
    const track = $('#testimonials-track, .testimonials-track');
    const testimonials = SITE_CONFIG.testimonials;
    if (!track || !testimonials) return;
    track.innerHTML = testimonials.map(t => {
      const imgHtml = t.image 
        ? `<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E" data-src="${t.image}" alt="${t.name}" class="lazy-image skeleton-bg" width="80" height="80">` 
        : `<img src="${initialsAvatar(t.name, 80)}" alt="${t.name}" width="80" height="80">`;
      return `
        <div class="testimonial-card">
          <div class="testimonial-content">
            <i class="fas fa-quote-left"></i>
            <p>${t.quote || t.text || t.message}</p>
          </div>
          <div class="testimonial-author">
            ${imgHtml}
            <div>
              <h5>${t.name}</h5>
              <span>${t.role || t.designation || t.relation || ''}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  /* --- FAQ --- */
  function renderFAQ() {
    const container = $('#faq-container, .faq-container');
    const faq = SITE_CONFIG.faq;
    if (!container || !faq) return;
    container.innerHTML = faq.map(f => `
      <div class="faq-item">
        <div class="faq-question">
          <h4>${f.question || f.q}</h4>
          <i class="fas fa-chevron-down"></i>
        </div>
        <div class="faq-answer" style="max-height: 0; overflow: hidden; transition: max-height 0.4s ease;">
          <p>${f.answer || f.a}</p>
        </div>
      </div>
    `).join('');
  }

  /* --- Contact Info --- */
  function renderContactInfo() {
    const school = SITE_CONFIG.school;
    if (!school) return;

    // Address
    const addressEl = $('#contact-address, .contact-address');
    if (addressEl && school.address) addressEl.innerHTML = `<i class="fas fa-map-marker-alt"></i> ${school.address}`;
    const footerAddressEl = $('#footer-address');
    if (footerAddressEl && school.address) footerAddressEl.textContent = school.address;

    // Phone
    const phoneEl = $('#contact-phone, .contact-phone');
    if (phoneEl && school.phone) phoneEl.innerHTML = `<i class="fas fa-phone"></i> <a href="tel:${school.phone.replace(/\s+/g, '')}">${school.phone}</a>`;
    const footerPhoneEl = $('#footer-phone');
    if (footerPhoneEl && school.phone) {
      footerPhoneEl.href = `tel:${school.phone.replace(/\s+/g, '')}`;
      footerPhoneEl.textContent = school.phone;
    }

    // Email
    const emailEl = $('#contact-email, .contact-email');
    if (emailEl && school.email) emailEl.innerHTML = `<i class="fas fa-envelope"></i> <a href="mailto:${school.email}">${school.email}</a>`;
    const footerEmailEl = $('#footer-email');
    if (footerEmailEl && school.email) {
      footerEmailEl.href = `mailto:${school.email}`;
      footerEmailEl.textContent = school.email;
    }

    // WhatsApp
    const waEl = $('#contact-whatsapp, .contact-whatsapp');
    if (waEl && school.whatsapp) {
      const cleanNum = school.whatsapp.replace(/[^0-9]/g, '');
      waEl.innerHTML = `<i class="fab fa-whatsapp"></i> <a href="https://wa.me/${cleanNum}" target="_blank">${school.whatsapp}</a>`;
    }
    const waBtn = $('#whatsapp-btn');
    if (waBtn && school.whatsapp) {
      const cleanNum = school.whatsapp.replace(/[^0-9]/g, '');
      waBtn.href = `https://wa.me/${cleanNum}?text=Hello%2C%20I%20would%20like%20to%20know%20more%20about%20Model%20English%20Higher%20Secondary%20School.`;
    }

    // Map
    const mapEl = $('#contact-map');
    if (mapEl && school.mapEmbed) {
      mapEl.src = school.mapEmbed;
    }

    // School Name
    const nameEls = $$('.school-name, #school-name');
    nameEls.forEach(el => { if (school.name) el.textContent = school.name; });

    // Tagline
    const taglineEls = $$('.school-tagline, #school-tagline');
    taglineEls.forEach(el => { if (school.tagline) el.textContent = school.tagline; });
  }

  /* --- Social Media Links --- */
  function renderSocialLinks() {
    const container = $('.social-links, #social-links, .social-media');
    const social = SITE_CONFIG.school && SITE_CONFIG.school.socialMedia;
    if (!container || !social) return;

    const iconMap = {
      facebook: 'fab fa-facebook-f',
      twitter: 'fab fa-twitter',
      x: 'fab fa-x-twitter',
      instagram: 'fab fa-instagram',
      youtube: 'fab fa-youtube',
      linkedin: 'fab fa-linkedin-in',
      whatsapp: 'fab fa-whatsapp',
    };

    container.innerHTML = Object.entries(social).map(([platform, url]) => {
      if (!url) return '';
      const icon = iconMap[platform.toLowerCase()] || 'fas fa-link';
      return `<a href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${platform}" class="social-icon"><i class="${icon}"></i></a>`;
    }).join('');
  }

  /* ----------------------------------------------------------
     17. SMOOTH SCROLL FOR ALL ANCHOR LINKS
  ---------------------------------------------------------- */
  function initSmoothScroll() {
    document.addEventListener('click', (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = $(href);
      if (!target) return;
      e.preventDefault();
      const nav = $('nav, .navbar');
      const offset = nav ? nav.offsetHeight : 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  }

  /* ----------------------------------------------------------
     18. TYPING EFFECT
  ---------------------------------------------------------- */
  function initTypingEffect() {
    const el = $('.typing-text, .hero-tagline, #typing-text');
    if (!el) return;
    const text = el.textContent || el.dataset.text || '';
    if (!text) return;
    el.textContent = '';
    el.style.borderRight = '2px solid currentColor';
    let i = 0;
    function type() {
      if (i < text.length) {
        el.textContent += text.charAt(i);
        i++;
        setTimeout(type, 60 + Math.random() * 40);
      } else {
        // Blink cursor then remove
        setTimeout(() => { el.style.borderRight = 'none'; }, 2000);
      }
    }
    setTimeout(type, 1800); // Start after loader
  }

  /* ----------------------------------------------------------
     19. IMAGE LAZY LOADING
  ---------------------------------------------------------- */
  function initLazyLoad() {
    const images = $$('img.lazy-image:not([data-lazy-observed])');
    if (!images.length) return;

    images.forEach(img => img.setAttribute('data-lazy-observed', 'true'));

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            const img = e.target;
            if (img.dataset.src) {
              img.classList.add('skeleton-bg');
              const tempImg = new Image();
              tempImg.src = img.dataset.src;
              tempImg.onload = () => {
                if (img.dataset.src) {
                  img.src = img.dataset.src;
                  img.removeAttribute('data-src');
                }
                img.classList.remove('skeleton-bg');
                img.classList.add('loaded');
              };
              tempImg.onerror = () => {
                if (img.dataset.src) {
                  img.src = img.dataset.src;
                  img.removeAttribute('data-src');
                }
                img.classList.remove('skeleton-bg');
                img.classList.add('loaded');
              };
            } else {
              img.classList.add('loaded');
            }
            obs.unobserve(img);
          }
        });
      }, { rootMargin: '200px 0px' });

      images.forEach(img => observer.observe(img));
    } else {
      images.forEach(img => {
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
        }
        img.classList.add('loaded');
      });
    }
  }

  /* ----------------------------------------------------------
     20. TILT EFFECT ON CARDS
  ---------------------------------------------------------- */
  function initTiltEffect() {
    // Only on desktop
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) return;

    const cards = $$('.why-us-card, .topper-card, .academic-card, .facility-card, .achievement-card, .value-card, [data-tilt]');
    if (!cards.length) return;

    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -5;
        const rotateY = ((x - centerX) / centerX) * 5;
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02,1.02,1.02)`;
        card.style.transition = 'transform 0.1s ease';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform 0.5s ease';
      });
    });
  }

  /* ----------------------------------------------------------
     20B. BOARD TOPPERS CONTROLLERS
  ---------------------------------------------------------- */
  function initToppers() {
    if (typeof SITE_CONFIG === 'undefined') return;
    
    const data10 = SITE_CONFIG.toppersClass10;
    const data12 = SITE_CONFIG.toppersClass12;
    if (!data10 || !data12) return;

    // Years lists (2026 down to 2018)
    const years = Object.keys(data10).sort((a, b) => b - a);

    // Initial state
    let activeTab = 'class-10';
    let activeYear = years[0] || '2026';

    const tabsContainer = $('.topper-tabs-container');
    const tabButtons = $$('.topper-tab-btn', tabsContainer);
    const wrapper = $('.topper-cards-wrapper');
    const listContainer = $('#toppers-cards');

    // Percentage counter animation (1s duration)
    function animatePercentage(el, target) {
      let current = 0;
      const duration = 1000; // 1s
      const start = performance.now();
      
      function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4); // easeOutQuart
        current = eased * target;
        el.textContent = current.toFixed(1) + '%';
        
        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          el.textContent = target.toFixed(1) + '%';
        }
      }
      requestAnimationFrame(update);
    }

    // Update the position and width of the tab background glow pill
    function updateTabGlowPill() {
      const activeBtn = $('.topper-tab-btn.active', tabsContainer);
      const glowPill = $('.tab-glow-pill', tabsContainer);
      if (!activeBtn || !glowPill) return;
      
      glowPill.style.left = `${activeBtn.offsetLeft}px`;
      glowPill.style.width = `${activeBtn.offsetWidth}px`;
      glowPill.style.height = `${activeBtn.offsetHeight}px`;
    }

    // Render year selection pills
    function renderYearPills() {
      const yWrapper = $('#toppers-years-wrapper');
      if (!yWrapper) return;
      yWrapper.innerHTML = '';
      
      const pillsContainer = createElement('div', { className: 'topper-year-pills' });
      years.forEach(y => {
        const button = createElement('button', { 
          className: `topper-year-pill${y === activeYear ? ' active' : ''}`,
          'data-year': y
        }, y);
        
        button.addEventListener('click', () => {
          if (button.classList.contains('active')) return;
          
          activeYear = y;
          $$('.topper-year-pill', yWrapper).forEach(p => p.classList.toggle('active', p.getAttribute('data-year') === y));
          
          // Center the active pill horizontally on mobile if scrollable
          const scrollLeft = button.offsetLeft - (yWrapper.offsetWidth / 2) + (button.offsetWidth / 2);
          yWrapper.scrollTo({ left: scrollLeft, behavior: 'smooth' });
          
          renderCards(activeTab, activeYear);
        });
        
        pillsContainer.appendChild(button);
      });
      yWrapper.appendChild(pillsContainer);
    }

    // Render cards for selected tab and year
    function renderCards(type, year, skipAnimation = false) {
      if (!listContainer) return;
      const data = type === 'class-10' ? data10 : data12;
      const students = data[year] || [];
      
      // Add fade out class
      listContainer.classList.add('topper-fade');
      
      setTimeout(() => {
        let studentsHtml = students.map(s => {
          const imgUrl = s.image ? s.image : initialsAvatar(s.name);
          const rankClass = (s.rank && s.rank.includes('1st')) || (s.achievement && s.achievement.includes('1st')) ? ' topper-rank-1' : '';
          const rankText = s.rank || s.achievement || '';
          
          // Class 12 shows stream badge, Class 10 shows rank badge
          const streamHtml = (type === 'class-12' && s.stream) 
            ? `<span class="topper-badge topper-stream-badge">${s.stream} Stream</span>` 
            : `<span class="topper-badge topper-rank-badge${rankClass}">${rankText}</span>`;
            
          const noteText = type === 'class-10' ? s.note : s.achievement;

          const isDataUrl = imgUrl.startsWith('data:');
          const srcAttr = isDataUrl ? imgUrl : "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E";
          const dataSrcAttr = isDataUrl ? '' : `data-src="${imgUrl}"`;
          const lazyClass = isDataUrl ? '' : 'lazy-image skeleton-bg';

          return `
            <div class="topper-card reveal visible">
              <div class="topper-img-wrapper">
                <img src="${srcAttr}" ${dataSrcAttr} alt="${s.name}" class="topper-img ${lazyClass}" width="120" height="120">
              </div>
              ${streamHtml}
              <h3 class="topper-name">${s.name}</h3>
              <div class="topper-percentage" data-val="${s.percentage}">0.0%</div>
              <p class="topper-note">${noteText}</p>
            </div>
          `;
        }).join('');
        
        // Calculate dynamic spacer width to ensure no duplicate card is ever visible twice simultaneously
        const viewportWidth = wrapper.offsetWidth || window.innerWidth;
        const isMobile = window.innerWidth <= 768;
        const cardWidth = isMobile ? Math.floor(window.innerWidth * 0.82) : 320;
        const gap = isMobile ? 16 : 30;
        
        const groupCardsWidth = students.length * (cardWidth + gap);
        const minGroupWidth = viewportWidth + cardWidth + gap;
        
        let spacerHtml = '';
        let groupHtmlWidth = groupCardsWidth;
        if (students.length > 0 && groupCardsWidth < minGroupWidth) {
          const spacerWidth = minGroupWidth - groupCardsWidth;
          spacerHtml = `<div class="topper-card-spacer" style="--spacer-width: ${spacerWidth}px; width: ${spacerWidth}px; flex: 0 0 ${spacerWidth}px; background: transparent; border: none; box-shadow: none; pointer-events: none;"></div>`;
          groupHtmlWidth += spacerWidth + gap;
        }
        
        const groupHtml = studentsHtml + spacerHtml;
        
        // Duplicate the group 3 times (N = 3) for infinite seamless marquee scroll
        if (students.length > 0) {
          listContainer.innerHTML = groupHtml + groupHtml + groupHtml;
          listContainer.style.setProperty('--scroll-dist', '-33.3333%');
          
          // Maintain constant speed (55px/sec) regardless of total width
          const speed = 55; // pixels per second
          const duration = groupHtmlWidth / speed;
          listContainer.style.animationDuration = `${duration}s`;
        } else {
          listContainer.innerHTML = '';
        }
        
        // Trigger reveal fade-in/slide-up
        listContainer.classList.remove('topper-fade');
        
        // Trigger percentage counters animation
        $$('.topper-percentage', listContainer).forEach(el => {
          const targetVal = parseFloat(el.getAttribute('data-val'));
          if (skipAnimation) {
            el.textContent = targetVal.toFixed(1) + '%';
          } else {
            animatePercentage(el, targetVal);
          }
        });
      }, 250);
    }

    // Tab buttons event listeners
    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        if (tab === activeTab) return;
        
        activeTab = tab;
        tabButtons.forEach(b => b.classList.toggle('active', b === btn));
        updateTabGlowPill();
        
        renderCards(activeTab, activeYear);
      });
    });

    // Resize sync to recalculate active glow sizes and pills
    window.addEventListener('resize', debounce(() => {
      updateTabGlowPill();
      renderCards(activeTab, activeYear, true);
      updateAcademicsMarquee();
      updateStreamsMarquee();
    }, 150));

    // Setup defaults
    updateTabGlowPill();
    renderYearPills();
    renderCards(activeTab, activeYear);
  }

  /* ----------------------------------------------------------
     19C. ADMISSION FORM TOGGLE (MOBILE ONLY)
  ---------------------------------------------------------- */
  function initAdmissionFormToggle() {
    const toggleBtn = $('#mobile-admission-toggle');
    const container = $('#admission-form-container');
    if (!toggleBtn || !container) return;

    toggleBtn.addEventListener('click', () => {
      const isExpanded = toggleBtn.classList.contains('active');
      const icon = $('.toggle-icon i', toggleBtn);

      if (isExpanded) {
        // Collapse
        toggleBtn.classList.remove('active');
        toggleBtn.setAttribute('aria-expanded', 'false');
        container.style.maxHeight = null;
        if (icon) {
          icon.className = 'fas fa-plus';
        }
      } else {
        // Expand
        toggleBtn.classList.add('active');
        toggleBtn.setAttribute('aria-expanded', 'true');
        container.style.maxHeight = container.scrollHeight + 'px';
        if (icon) {
          icon.className = 'fas fa-minus';
        }

        // Scroll slightly to keep the opened form in view
        setTimeout(() => {
          const nav = $('nav, .navbar');
          const offset = nav ? nav.offsetHeight : 80;
          const top = toggleBtn.getBoundingClientRect().top + window.scrollY - offset - 10;
          window.scrollTo({ top, behavior: 'smooth' });
        }, 150);
      }
    });

    // Make sure it expands correctly if layout changes or window size increases
    window.addEventListener('resize', debounce(() => {
      if (window.innerWidth > 768) {
        container.style.maxHeight = null;
        toggleBtn.classList.remove('active');
        const icon = $('.toggle-icon i', toggleBtn);
        if (icon) icon.className = 'fas fa-plus';
      } else if (toggleBtn.classList.contains('active')) {
        container.style.maxHeight = container.scrollHeight + 'px';
      }
    }, 150));
  }

  /* ----------------------------------------------------------
     20. SCHOOL NOTICE BOARD
  ---------------------------------------------------------- */
  function initNoticeBoard() {
    const listContainer = $('#notice-board-list');
    const scrollArea = $('#notice-scroll-area');
    const modal = $('#notice-modal');
    const modalTitle = $('#notice-modal-title');
    const modalDate = $('#notice-modal-date');
    const modalBody = $('#notice-modal-body');
    const modalClose = $('#notice-modal-close-btn');
    const viewAllBtn = $('#btn-view-all-notices');
    
    if (!listContainer || typeof SITE_CONFIG === 'undefined') return;

    const wStats = SITE_CONFIG.websiteStats;
    const nbConfig = wStats?.noticeBoard;

    // Notice board title
    const nbHeader = $('.notice-board-header h3');
    if (nbHeader && nbConfig?.title) {
      nbHeader.textContent = nbConfig.title;
    }

    // View All Button link & text
    if (viewAllBtn && nbConfig) {
      if (nbConfig.btnText) viewAllBtn.textContent = nbConfig.btnText;
      viewAllBtn.onclick = () => {
        const link = nbConfig.btnLink || '#announcements';
        if (link.startsWith('#')) {
          const target = $(link);
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.open(link, '_blank');
        }
      };
    }

    // Fetch notice board items
    const notices = (nbConfig && nbConfig.items) || SITE_CONFIG.notices || [];

    // Render notices in the board
    function populateNoticeBoard() {
      // Sort pinned notices to the top
      const sortedNotices = [...notices].sort((a, b) => {
        const aPinned = a.pinned || a.important || false;
        const bPinned = b.pinned || b.important || false;
        return (bPinned ? 1 : 0) - (aPinned ? 1 : 0);
      });

      listContainer.innerHTML = sortedNotices.map((n, i) => `
        <li class="notice-item${(n.pinned || n.important) ? ' important' : ''}" data-index="${i}" data-id="${n.id || ''}">
          <span class="notice-item-date">${n.date}</span>
          <span class="notice-item-title">${n.title}</span>
        </li>
      `).join('');

      // Duplicate notice items to create a seamless infinite loop marquee
      const originalItems = listContainer.innerHTML;
      listContainer.innerHTML = originalItems + originalItems;
    }

    populateNoticeBoard();

    // Scroll animation variable
    let animationFrameId = null;
    let scrollSpeed = 0.45; // slow scroll speed (px per frame)
    let isPaused = false;
    let currentScroll = 0;

    function scrollStep() {
      if (isPaused) {
        animationFrameId = null;
        return;
      }

      currentScroll += scrollSpeed;
      
      // Calculate half height of the list (since it's duplicated)
      const halfHeight = listContainer.scrollHeight / 2;

      if (currentScroll >= halfHeight) {
        currentScroll = 0;
      }

      listContainer.style.transform = `translateY(-${currentScroll}px)`;
      animationFrameId = requestAnimationFrame(scrollStep);
    }

    function startScrolling() {
      if (!isPaused && !animationFrameId) {
        animationFrameId = requestAnimationFrame(scrollStep);
      }
    }

    function stopScrolling() {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    }

    // Target the entire notice board card for hover events
    const hoverTarget = $('#hero-notice-board') || scrollArea;

    // Pause on hover / touch
    hoverTarget.addEventListener('mouseenter', () => {
      isPaused = true;
      stopScrolling();
    });

    hoverTarget.addEventListener('mouseleave', () => {
      isPaused = false;
      startScrolling();
    });

    hoverTarget.addEventListener('touchstart', () => {
      isPaused = true;
      stopScrolling();
    }, { passive: true });

    hoverTarget.addEventListener('touchend', () => {
      isPaused = false;
      startScrolling();
    }, { passive: true });

    // Start notice scroll marquee
    startScrolling();

    // Modal Details Functions
    function openModal() {
      if (modal) {
        modal.classList.add('active');
        document.body.classList.add('drawer-open'); // lock background scrolling
      }
    }

    function closeModal() {
      if (modal) {
        modal.classList.remove('active');
        document.body.classList.remove('drawer-open');
      }
    }

    function showNoticeDetails(noticeId) {
      const notice = notices.find(n => n.id === noticeId);
      if (!notice) return;

      // Render single notice details
      modalDate.style.display = 'inline-block';
      modalDate.textContent = notice.date;
      modalTitle.textContent = notice.title;
      
      const hasBackBtn = modalBody.dataset.source === 'list';
      const backBtnHtml = hasBackBtn 
        ? `<button class="btn-modal-back" id="btn-notice-back-to-list"><i class="fas fa-arrow-left"></i> Back to Notices</button>` 
        : '';

      modalBody.innerHTML = `
        ${backBtnHtml}
        <p style="margin-top: 10px;">${notice.description}</p>
      `;

      if (hasBackBtn) {
        const backBtn = $('#btn-notice-back-to-list', modalBody);
        if (backBtn) {
          backBtn.addEventListener('click', showAllNoticesList);
        }
      }

      openModal();
    }

    function showAllNoticesList() {
      modalDate.style.display = 'none';
      modalTitle.textContent = "📢 All School Updates";
      modalBody.dataset.source = 'list';

      const listHtml = notices.map(n => `
        <li class="modal-notice-item${(n.pinned || n.important) ? ' important-highlight' : ''}" data-id="${n.id || ''}">
          <span class="modal-notice-item-date">${n.date}</span>
          <span class="modal-notice-item-title">${n.title}</span>
        </li>
      `).join('');

      modalBody.innerHTML = `
        <ul class="modal-notices-list">
          ${listHtml}
        </ul>
      `;

      $$('.modal-notice-item', modalBody).forEach((item, idx) => {
        item.addEventListener('click', () => {
          const id = item.getAttribute('data-id');
          if (id) {
            showNoticeDetails(id);
          } else if (notices[idx]) {
            // Chalkboard-only notice in full modal list
            const notice = notices[idx];
            modalDate.style.display = 'inline-block';
            modalDate.textContent = notice.date;
            modalTitle.textContent = notice.title;
            modalBody.innerHTML = `
              <p style="margin-top: 10px;">${notice.title} scheduled on ${notice.date}.</p>
            `;
            openModal();
          }
        });
      });

      openModal();
    }

    // Click on notice in board
    listContainer.addEventListener('click', (e) => {
      const item = e.target.closest('.notice-item');
      if (item) {
        const id = item.getAttribute('data-id');
        const index = item.getAttribute('data-index');
        modalBody.dataset.source = 'board';
        if (id) {
          showNoticeDetails(id);
        } else if (index !== null && notices[index]) {
          const notice = notices[index];
          modalDate.style.display = 'inline-block';
          modalDate.textContent = notice.date;
          modalTitle.textContent = notice.title;
          modalBody.innerHTML = `
            <p style="margin-top: 10px;">${notice.title} scheduled on ${notice.date}.</p>
          `;
          openModal();
        }
      }
    });

    // View All Notices click
    if (viewAllBtn) {
      viewAllBtn.addEventListener('click', () => {
        showAllNoticesList();
      });
    }

    // Modal close events
    if (modalClose) {
      modalClose.addEventListener('click', closeModal);
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          closeModal();
        }
      });
    }
  }

  /* ----------------------------------------------------------
     20C. FLOATING BULLETIN DASHBOARD
  ---------------------------------------------------------- */
  function initFloatingDashboard() {
    const dashboard = $('#quick-dashboard');
    const toggleBtn = $('#dashboard-toggle');
    if (!dashboard || !toggleBtn) return;

    // Set today's date
    const dateEl = $('#dash-date');
    if (dateEl) {
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      dateEl.textContent = new Date().toLocaleDateString('en-US', options);
    }

    // Load latest notice
    const noticeEl = $('#dash-notice-title');
    const noticeBtn = $('#dash-notice-btn');
    if (typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.notices && SITE_CONFIG.notices.length) {
      const latestNotice = SITE_CONFIG.notices[0];
      if (noticeEl) noticeEl.textContent = latestNotice.title;
      if (noticeBtn) {
        noticeBtn.addEventListener('click', (e) => {
          e.stopPropagation(); // Prevent toggling the dashboard when clicking read more
          const boardItem = $(`.notice-item[data-id="${latestNotice.id}"]`);
          if (boardItem) {
            boardItem.click();
          } else {
            const viewAll = $('#btn-view-all-notices');
            if (viewAll) viewAll.click();
          }
        });
      }
    } else {
      if (noticeEl) noticeEl.textContent = 'No announcements today.';
      if (noticeBtn) noticeBtn.style.display = 'none';
    }

    // Load top achievement
    const achEl = $('#dash-achievement-title');
    if (achEl) {
      if (typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.toppersClass10 && SITE_CONFIG.toppersClass10["2026"]) {
        const topStudent = SITE_CONFIG.toppersClass10["2026"][0];
        achEl.innerHTML = `🏆 <strong>${topStudent.name}</strong> scored <strong>${topStudent.percentage}%</strong> in Class 10 (AIR 10)`;
      } else {
        achEl.textContent = 'MEHSS Board Results 2026 announced!';
      }
    }

    // Toggle expand/collapse state
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dashboard.classList.toggle('collapsed');
    });

    // Close when clicking outside on desktop
    document.addEventListener('click', (e) => {
      if (!dashboard.classList.contains('collapsed') && !dashboard.contains(e.target)) {
        dashboard.classList.add('collapsed');
      }
    });

    // Make clicking the collapsed dashboard card itself expand it
    dashboard.addEventListener('click', (e) => {
      if (dashboard.classList.contains('collapsed')) {
        dashboard.classList.remove('collapsed');
      }
    });
  }

  /* ----------------------------------------------------------
     20E. BACKGROUND DYNAMIC EFFECTS
  ---------------------------------------------------------- */
  function initBackdropEffects() {
    const backdrop = document.querySelector('.site-backdrop');
    if (!backdrop) return;

    // Create container for particles
    const container = document.createElement('div');
    container.className = 'backdrop-decorations-container';
    backdrop.appendChild(container);

    // 1. Add Wave Overlay
    const waveOverlay = document.createElement('div');
    waveOverlay.className = 'wave-patterns-overlay';
    container.appendChild(waveOverlay);

    // 2. Add Organic Blobs
    const blobsContainer = document.createElement('div');
    blobsContainer.className = 'organic-blobs-container';
    blobsContainer.innerHTML = `
      <div class="organic-blob blob-1"></div>
      <div class="organic-blob blob-2"></div>
      <div class="organic-blob blob-3"></div>
    `;
    container.appendChild(blobsContainer);

    // 3. Add Floating Circles (fewer, more visible)
    for (let i = 0; i < 12; i++) {
      const circle = document.createElement('div');
      circle.className = 'floating-bg-circle';
      const size = Math.random() * 80 + 30;
      Object.assign(circle.style, {
        width: `${size}px`,
        height: `${size}px`,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * -20}s`,
        animationDuration: `${Math.random() * 20 + 25}s`
      });
      container.appendChild(circle);
    }

    // 4. Add Floating Educational Icons (expanded set)
    const icons = [
      'fa-book', 'fa-graduation-cap', 'fa-pencil-alt', 'fa-school',
      'fa-microscope', 'fa-globe-americas', 'fa-ruler', 'fa-atom',
      'fa-calculator', 'fa-flask', 'fa-dna', 'fa-laptop-code'
    ];
    for (let i = 0; i < 18; i++) {
      const iconClass = icons[i % icons.length];
      const iconEl = document.createElement('div');
      iconEl.className = 'floating-bg-icon';
      iconEl.innerHTML = `<i class="fas ${iconClass}"></i>`;
      const size = Math.random() * 1.8 + 1.0;
      Object.assign(iconEl.style, {
        left: `${Math.random() * 92 + 4}%`,
        top: `${Math.random() * 92 + 4}%`,
        fontSize: `${size}rem`,
        animationDelay: `${Math.random() * -25}s`,
        animationDuration: `${Math.random() * 30 + 25}s`
      });
      container.appendChild(iconEl);
    }

    // 5. Add Floating Particles (luminous dots drifting up slowly)
    for (let i = 0; i < 25; i++) {
      const particle = document.createElement('div');
      particle.className = 'edu-particle';
      const size = Math.random() * 4 + 2;
      Object.assign(particle.style, {
        width: `${size}px`,
        height: `${size}px`,
        left: `${Math.random() * 100}%`,
        bottom: `${-(Math.random() * 20)}%`,
        animationDuration: `${Math.random() * 30 + 30}s`,
        animationDelay: `${Math.random() * -40}s`
      });
      container.appendChild(particle);
    }

    // 6. Add Chalk-style formulas to specific sections
    const chalkFormulas = [
      'E = mc²', 'a² + b² = c²', 'F = ma', 'ΔG = ΔH - TΔS',
      'pH = -log[H⁺]', '∫f(x)dx', 'Σ(n=1→∞)', 'λ = h/p',
      'PV = nRT', 'x = -b±√(b²-4ac)/2a', 'H₂O', 'CO₂',
      'ABC', 'πr²', '∂/∂x', 'sin²θ + cos²θ = 1', 'Δ = b²−4ac'
    ];
    const formulaSections = ['about', 'academics', 'faculty', 'faq'];
    formulaSections.forEach(sectionId => {
      const sec = document.getElementById(sectionId);
      if (!sec) return;
      const count = sectionId === 'academics' ? 8 : 5;
      for (let i = 0; i < count; i++) {
        const el = document.createElement('span');
        el.className = 'chalk-formula';
        el.textContent = chalkFormulas[Math.floor(Math.random() * chalkFormulas.length)];
        const fontSize = Math.random() * 1.4 + 0.8;
        Object.assign(el.style, {
          left: `${Math.random() * 85 + 5}%`,
          top: `${Math.random() * 85 + 5}%`,
          fontSize: `${fontSize}rem`,
          transform: `rotate(${(Math.random() - 0.5) * 30}deg)`
        });
        sec.appendChild(el);
      }
    });

    // 7. Add Glassmorphism Glow Circles to sections
    const glowConfigs = [
      { section: 'about', color: 'glow-green', size: 300, x: '10%', y: '20%' },
      { section: 'about', color: 'glow-teal', size: 250, x: '80%', y: '70%' },
      { section: 'academics', color: 'glow-navy', size: 350, x: '5%', y: '50%' },
      { section: 'academics', color: 'glow-teal', size: 280, x: '85%', y: '30%' },
      { section: 'facilities', color: 'glow-green', size: 320, x: '70%', y: '60%' },
      { section: 'gallery', color: 'glow-teal', size: 300, x: '20%', y: '40%' },
      { section: 'faculty', color: 'glow-green', size: 280, x: '80%', y: '20%' },
      { section: 'admissions', color: 'glow-navy', size: 260, x: '15%', y: '60%' }
    ];
    glowConfigs.forEach(cfg => {
      const sec = document.getElementById(cfg.section);
      if (!sec) return;
      const glow = document.createElement('div');
      glow.className = `edu-glow-circle ${cfg.color}`;
      Object.assign(glow.style, {
        width: `${cfg.size}px`,
        height: `${cfg.size}px`,
        left: cfg.x,
        top: cfg.y
      });
      sec.appendChild(glow);
    });

    // 8. Add Campus Landscape Silhouette near footer
    const faqSection = document.getElementById('faq');
    const targetForLandscape = faqSection || document.querySelector('.footer');
    if (targetForLandscape) {
      const landscape = document.createElement('div');
      landscape.className = 'campus-landscape';
      landscape.innerHTML = `
        <svg viewBox="0 0 1440 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path d="M0,200 L0,160 L80,160 L80,120 L120,120 L120,100 L160,100 L160,80 L200,80 L200,120 L280,120 L280,140 L320,140 L320,100 L360,100 L360,60 L380,60 L380,30 L400,30 L400,60 L420,60 L420,100 L460,100 L460,140 L520,140 L520,120 L600,120 L600,80 L640,80 L640,60 L680,60 L680,80 L720,80 L720,120 L800,120 L800,100 L840,100 L840,80 L860,80 L860,40 L880,40 L880,80 L900,80 L900,100 L940,100 L940,120 L1000,120 L1000,140 L1060,140 L1060,100 L1100,100 L1100,80 L1140,80 L1140,120 L1200,120 L1200,160 L1300,160 L1300,140 L1360,140 L1360,160 L1440,160 L1440,200 Z" fill="currentColor"/>
          <rect x="140" y="105" width="15" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1"/>
          <rect x="340" y="105" width="15" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1"/>
          <rect x="620" y="85" width="15" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1"/>
          <rect x="860" y="85" width="15" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1"/>
          <rect x="1120" y="85" width="15" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1"/>
          <circle cx="390" cy="45" r="8" fill="none" stroke="currentColor" stroke-width="1"/>
          <circle cx="870" cy="30" r="6" fill="none" stroke="currentColor" stroke-width="1"/>
          <path d="M680,60 L700,35 L720,60" fill="none" stroke="currentColor" stroke-width="1"/>
        </svg>
      `;
      targetForLandscape.appendChild(landscape);
    }
  }

  function initCornerArt() {
    const sections = $$('section.section');
    sections.forEach((sec, idx) => {
      // Skip hero section or sections that shouldn't have it
      if (sec.id === 'home' || sec.id === 'hero') return;

      const leafSvg = `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <path d="M 10,90 Q 90,90 90,10" fill="none" stroke-dasharray="3 3"/>
          <path d="M 10,90 Q 40,60 80,20" />
          <path d="M 30,70 Q 20,55 25,45 Q 35,45 42,58" />
          <path d="M 45,55 Q 38,38 48,32 Q 55,38 56,44" />
          <path d="M 60,40 Q 52,22 62,18 Q 70,22 68,32" />
          <path d="M 38,72 Q 55,75 60,65 Q 52,58 48,62" />
          <path d="M 54,56 Q 70,55 72,45 Q 62,40 59,47" />
        </svg>
      `;

      const geometricSvg = `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <circle cx="0" cy="0" r="40" />
          <circle cx="0" cy="0" r="60" stroke-dasharray="4 4" />
          <circle cx="0" cy="0" r="80" />
          <line x1="0" y1="0" x2="70" y2="70" />
          <line x1="0" y1="0" x2="85" y2="50" />
          <line x1="0" y1="0" x2="50" y2="85" />
        </svg>
      `;

      if (idx % 2 === 0) {
        const tl = createElement('div', { className: 'corner-art corner-art-tl' }, leafSvg);
        const br = createElement('div', { className: 'corner-art corner-art-br' }, geometricSvg);
        const brSvg = $('svg', br);
        if (brSvg) brSvg.style.transform = 'scale(-1, -1)';
        sec.appendChild(tl);
        sec.appendChild(br);
      } else {
        const tr = createElement('div', { className: 'corner-art corner-art-tr' }, geometricSvg);
        const bl = createElement('div', { className: 'corner-art corner-art-bl' }, leafSvg);
        const trSvg = $('svg', tr);
        const blSvg = $('svg', bl);
        if (trSvg) trSvg.style.transform = 'scale(1, -1)';
        if (blSvg) blSvg.style.transform = 'scale(-1, 1)';
        sec.appendChild(tr);
        sec.appendChild(bl);
      }
    });
  }

  function initSilhouettes() {
    const targets = [$('#about'), $('#facilities')];
    targets.forEach(section => {
      if (!section) return;
      const silhouette = createElement('div', { className: 'school-silhouette' }, `
        <svg viewBox="0 0 1000 300" xmlns="http://www.w3.org/2000/svg">
          <path d="M0,300 L50,300 L50,180 L200,180 L200,120 L460,120 L460,60 L480,60 L480,30 L520,30 L520,60 L540,60 L540,120 L800,120 L800,180 L950,180 L950,300 L1000,300" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 5" />
          <circle cx="500" cy="90" r="15" fill="none" stroke="currentColor" stroke-width="2" />
          <rect x="240" y="150" width="30" height="40" rx="5" fill="none" stroke="currentColor" stroke-width="1.5" />
          <rect x="300" y="150" width="30" height="40" rx="5" fill="none" stroke="currentColor" stroke-width="1.5" />
          <rect x="360" y="150" width="30" height="40" rx="5" fill="none" stroke="currentColor" stroke-width="1.5" />
          <rect x="610" y="150" width="30" height="40" rx="5" fill="none" stroke="currentColor" stroke-width="1.5" />
          <rect x="670" y="150" width="30" height="40" rx="5" fill="none" stroke="currentColor" stroke-width="1.5" />
          <rect x="730" y="150" width="30" height="40" rx="5" fill="none" stroke="currentColor" stroke-width="1.5" />
          <path d="M485,300 L485,250 C485,240 515,240 515,250 L515,300" fill="none" stroke="currentColor" stroke-width="2" />
        </svg>
      `);
      section.appendChild(silhouette);
    });
  }

  function initCenterCardHighlighter() {
    const tracks = [
      $('#toppers-cards'),
      $('#academics-grid'),
      $('#streams-container'),
      $('#facilities-grid'),
      $('#faculty-grid')
    ].filter(Boolean);

    if (!tracks.length) return;

    function highlightCenter() {
      const viewportCenter = window.innerWidth / 2;

      tracks.forEach(track => {
        const cards = $$(
          '.topper-card, .academic-card, .stream-card, .facility-card, .faculty-card',
          track
        );
        if (!cards.length) return;

        let closestCard = null;
        let minDiff = Infinity;

        cards.forEach(card => {
          const rect = card.getBoundingClientRect();
          const cardCenter = rect.left + rect.width / 2;
          const diff = Math.abs(cardCenter - viewportCenter);

          if (diff < minDiff) {
            minDiff = diff;
            closestCard = card;
          }
        });

        cards.forEach(card => {
          if (card === closestCard) {
            card.classList.add('active-glow');
          } else {
            card.classList.remove('active-glow');
          }
        });
      });

      requestAnimationFrame(highlightCenter);
    }

    highlightCenter();
  }

  /* ----------------------------------------------------------
     20D. CURSOR GLOW EFFECT
  ---------------------------------------------------------- */
  function initCursorGlow() {
    // Only on desktop non-touch devices
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 768) return;

    const glow = createElement('div', { className: 'cursor-glow' });
    document.body.appendChild(glow);

    let currentX = 0, currentY = 0;
    let targetX = 0, targetY = 0;
    const speed = 0.08;

    window.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    }, { passive: true });

    function animate() {
      currentX += (targetX - currentX) * speed;
      currentY += (targetY - currentY) * speed;
      glow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(animate);
    }
    animate();
  }

  /* ----------------------------------------------------------
     21. INITIALIZATION
  ---------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    renderContent();
    initNavbar();
    initDarkMode();
    initSectionLazyLoading();
    initNoticeBoard();
    initSmoothScroll();
    initLightbox();
    initFAQ();
    initTestimonials();
    initBackToTop();
    initWhatsApp();
    initForms();
    initParallax();
    initTypingEffect();
    initLazyLoad();
    initCursorGlow();
    initFloatingDashboard();
    initBackdropEffects();
    initCornerArt();
    initSilhouettes();
    initCenterCardHighlighter();
  });

})();
