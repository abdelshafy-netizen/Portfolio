/* ===========================================================
   MAHMOUD ALAA — PORTFOLIO INTERACTIONS
   - Scroll progress bar
   - Mobile nav toggle + active-link highlighting
   - Scroll-triggered reveal animations (IntersectionObserver)
   - Animated skill bars (fill on view)
   - Work carousel: arrows, dots, drag-to-scroll, snap sync
=========================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Scroll progress bar ---------- */
  const progressBar = document.getElementById('scrollProgress');
  const updateProgress = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct + '%';
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------- Mobile nav toggle ---------- */
  const burger = document.getElementById('navBurger');
  const navLinks = document.getElementById('navLinks');
  burger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    burger.setAttribute('aria-expanded', isOpen);
    burger.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      burger.setAttribute('aria-expanded', false);
    });
  });

  /* ---------- Scroll-triggered reveal ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* Stagger children inside sections a little so groups don't pop together */
  document.querySelectorAll('.skills__grid, .about__chips').forEach(group => {
    [...group.children].forEach((child, i) => {
      child.style.transitionDelay = (i * 90) + 'ms';
    });
  });

  /* ---------- Animated skill bars ---------- */
  const bars = document.querySelectorAll('.bar');
  bars.forEach(bar => {
    const level = bar.getAttribute('data-level') || '0';
    bar.style.setProperty('--w', level + '%');
  });
  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        barObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  bars.forEach(bar => barObserver.observe(bar));

  /* ---------- Work carousel ---------- */
  const track = document.getElementById('carouselTrack');
  const dotsWrap = document.getElementById('carouselDots');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const cards = Array.from(track.children);

  // Build dots
  cards.forEach((_, i) => {
    const dot = document.createElement('span');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => scrollToCard(i));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  function cardWidth() {
    return cards[0].getBoundingClientRect().width + 22; // + gap
  }

  function scrollToCard(i) {
    track.scrollTo({ left: i * cardWidth(), behavior: 'smooth' });
  }

  function currentIndex() {
    return Math.round(track.scrollLeft / cardWidth());
  }

  function syncDots() {
    const idx = Math.min(currentIndex(), dots.length - 1);
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  }

  prevBtn.addEventListener('click', () => scrollToCard(Math.max(0, currentIndex() - 1)));
  nextBtn.addEventListener('click', () => scrollToCard(Math.min(cards.length - 1, currentIndex() + 1)));

  let scrollTimeout;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(syncDots, 80);
  }, { passive: true });

  // Drag-to-scroll for desktop mouse users (touch works natively)
  let isDown = false, startX, scrollStart;
  track.addEventListener('mousedown', (e) => {
    isDown = true;
    track.classList.add('dragging');
    startX = e.pageX;
    scrollStart = track.scrollLeft;
  });
  window.addEventListener('mouseup', () => { isDown = false; track.classList.remove('dragging'); });
  window.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    track.scrollLeft = scrollStart - (e.pageX - startX);
  });

  window.addEventListener('resize', syncDots);

});
