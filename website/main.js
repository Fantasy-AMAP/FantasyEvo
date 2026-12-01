// FantasyEvo project page — small enhancements only.
// Everything here is optional: the page is fully usable with JS disabled.

(function () {
  'use strict';

  // --- Copy BibTeX -------------------------------------------------------
  const copyBtn = document.querySelector('.cite-copy');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const target = document.getElementById(copyBtn.dataset.copy);
      if (!target) return;
      const text = target.textContent;

      try {
        await navigator.clipboard.writeText(text);
      } catch (err) {
        // Fallback for non-secure contexts (file://, plain http).
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        try { document.execCommand('copy'); } catch (e) { /* ignore */ }
        document.body.removeChild(area);
      }

      const original = copyBtn.textContent;
      copyBtn.textContent = 'Copied';
      setTimeout(() => { copyBtn.textContent = original; }, 1600);
    });
  }

  // --- Highlight the nav link for the section in view --------------------
  const links = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = links
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const visible = new Set();

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      });

      // Pick the topmost visible section.
      const current = sections
        .filter(s => visible.has(s.id))
        .sort((a, b) => a.offsetTop - b.offsetTop)[0];

      links.forEach(a => {
        const active = current && a.getAttribute('href') === '#' + current.id;
        a.style.color = active ? 'var(--blue)' : '';
      });
    }, { rootMargin: '-72px 0px -60% 0px', threshold: 0 });

    sections.forEach(s => observer.observe(s));
  }

  // --- Gallery clips: play while on screen, pause when scrolled away ------
  // Each card is a single pre-composited video, so the panels inside it are
  // in sync by construction; the only job here is to avoid decoding a dozen
  // clips that nobody is looking at.
  const clips = Array.from(document.querySelectorAll('.vcard video'));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (clips.length && !reduceMotion && 'IntersectionObserver' in window) {
    const clipObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const v = entry.target;
        if (entry.isIntersecting) {
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      });
    }, { rootMargin: '200px 0px', threshold: 0.1 });

    clips.forEach((v) => {
      v.muted = true;
      v.loop = true;
      clipObserver.observe(v);
    });
  }
})();
