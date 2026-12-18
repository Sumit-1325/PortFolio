// TODO: paste your Formspree (or similar) endpoint, e.g. 'https://formspree.io/f/xxxxxxx'.
// Left empty, the form falls back to opening the visitor's email app.
const FORM_ENDPOINT = '';
const CONTACT_EMAIL = 'sumit.thakur.dev@gmail.com';
const PLACEHOLDER_IMG = 'images/placeholder.svg';

/* ===== Mobile menu ===== */
const header = document.querySelector('.header');
const menuBtn = document.querySelector('.menu-btn');
const navLinks = document.querySelector('.nav-links');
const menuIcon = menuBtn.querySelector('i');

function setMenu(open) {
    navLinks.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuIcon.classList.toggle('fa-bars', !open);
    menuIcon.classList.toggle('fa-xmark', open);
}

menuBtn.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
document.addEventListener('click', e => { if (!header.contains(e.target)) setMenu(false); });
window.addEventListener('resize', () => { if (window.innerWidth > 600) setMenu(false); });

/* ===== Typing effect on the hero name ===== */
(function typeName() {
    const heading = document.querySelector('.about-text h1');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const text = heading.textContent;
    heading.setAttribute('aria-label', text);
    heading.textContent = '';
    const chars = [...text].map(c => {
        const span = document.createElement('span');
        span.className = 'ch';
        span.textContent = c;
        span.setAttribute('aria-hidden', 'true');
        heading.appendChild(span);
        return span;
    });

    const moveCaret = el => {
        heading.querySelector('.caret')?.classList.remove('caret', 'before');
        el.classList.add('caret');
    };

    const TYPE_SPEED = 110;   // ms per letter while typing
    const ERASE_SPEED = 60;   // ms per letter while erasing
    const HOLD_FULL = 2500;   // pause with the full name shown
    const HOLD_EMPTY = 600;   // pause before typing again

    const caretAtStart = () => {
        moveCaret(chars[0]);
        chars[0].classList.add('before');
    };

    let i = 0;
    function type() {
        chars[0].classList.remove('before');
        chars[i].classList.add('shown');
        moveCaret(chars[i]);
        if (++i < chars.length) setTimeout(type, TYPE_SPEED);
        else setTimeout(erase, HOLD_FULL);
    }

    function erase() {
        chars[--i].classList.remove('shown');
        if (i > 0) {
            moveCaret(chars[i - 1]);
            setTimeout(erase, ERASE_SPEED);
        } else {
            caretAtStart();
            setTimeout(type, HOLD_EMPTY);
        }
    }

    caretAtStart();
    setTimeout(type, 500);
})();

/* ===== Project video previews + shared modal player ===== */
(function videoShowcase() {
    const modal = document.getElementById('video-modal');
    const modalPanel = modal.querySelector('.video-modal-panel');
    const modalVideo = modal.querySelector('.modal-video');
    const closeBtn = modal.querySelector('.video-modal-close');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isModalOpen = () => modal.classList.contains('open');

    let opener = null;

    // One controller per card preview
    const previews = [...document.querySelectorAll('.project-video')].map(box => {
        const video = box.querySelector('.preview-video');
        const toggle = box.querySelector('.video-toggle');
        const state = { box, video, userPaused: reduceMotion, inView: false }; // never autoplay for reduced-motion visitors

        const markContain = () => video.classList.toggle('contain', Math.abs(video.videoWidth / video.videoHeight - 4 / 3) > .01);
        if (video.readyState >= 1) markContain();
        else video.addEventListener('loadedmetadata', markContain);

        const syncToggle = () => {
            const playing = !video.paused;
            toggle.querySelector('i').className = `fa-solid ${playing ? 'fa-pause' : 'fa-play'}`;
            toggle.setAttribute('aria-label', playing ? 'Pause preview' : 'Play preview');
        };
        video.addEventListener('play', syncToggle);
        video.addEventListener('pause', syncToggle);

        state.update = () => {
            if (state.inView && !state.userPaused && !isModalOpen()) video.play().catch(() => {});
            else video.pause();
        };

        new IntersectionObserver(([entry]) => {
            state.inView = entry.isIntersecting;
            state.update();
        }, { threshold: 0.4 }).observe(video);

        toggle.addEventListener('click', () => {
            state.userPaused = !video.paused;
            if (!state.userPaused) video.play().catch(() => {});
            else video.pause();
        });

        return state;
    });

    // Modal
    function openModal(e) {
        opener = e.currentTarget;
        const box = opener.closest('.project-card').querySelector('.project-video');
        if (modalVideo.getAttribute('src') !== box.dataset.video) {
            modalVideo.src = box.dataset.video;
            modalVideo.poster = box.dataset.poster;
        }
        modalPanel.setAttribute('aria-label', box.dataset.title);

        modal.classList.add('open');
        document.body.classList.add('modal-open');
        previews.forEach(p => p.video.pause());
        // wait a frame so the modal is no longer visibility:hidden, or focus() is ignored
        requestAnimationFrame(() => requestAnimationFrame(() => closeBtn.focus()));
        modalVideo.play().catch(() => {});
    }

    function closeModal() {
        if (!isModalOpen()) return;
        modal.classList.remove('open');
        document.body.classList.remove('modal-open');
        modalVideo.pause();
        modalVideo.currentTime = 0;
        opener?.focus();
        previews.forEach(p => p.update());
    }

    document.querySelectorAll('[data-modal-open]').forEach(btn => btn.addEventListener('click', openModal));
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

    document.addEventListener('keydown', e => {
        if (!isModalOpen()) return;
        if (e.key === 'Escape') closeModal();
        if (e.key === 'Tab') {
            // Focus trap: cycle between the close button and the player
            const focusables = [closeBtn, modalVideo];
            const i = focusables.indexOf(document.activeElement);
            e.preventDefault();
            focusables[(i + (e.shiftKey ? -1 : 1) + focusables.length) % focusables.length].focus();
        }
    });
})();

/* ===== Placeholder screenshots until the real files are added ===== */
document.querySelectorAll('img[data-fallback]').forEach(img => {
    const useFallback = () => {
        if (!img.src.endsWith(PLACEHOLDER_IMG)) img.src = PLACEHOLDER_IMG;
    };
    if (img.complete && img.naturalWidth === 0) useFallback();
    else img.addEventListener('error', useFallback, { once: true });
});

// Links still waiting for a real URL shouldn't jump to the top of the page
document.querySelectorAll('a[href="#"]').forEach(link => {
    link.addEventListener('click', e => e.preventDefault());
});

/* ===== Contact form ===== */
const form = document.getElementById('contact-form');
const emailInput = form.querySelector('input[name="email"]');
const submitBtn = form.querySelector('button[type="submit"]');
const statusEl = form.querySelector('.form-status');

function setStatus(message, isError = false) {
    statusEl.textContent = message;
    statusEl.classList.toggle('error', isError);
}

form.addEventListener('submit', async e => {
    e.preventDefault();
    if (form.elements._gotcha.value) return; // bot filled the honeypot

    const email = emailInput.value.trim();

    if (!FORM_ENDPOINT) {
        const subject = encodeURIComponent('Portfolio contact');
        const body = encodeURIComponent(`Hi Sumit, please get back to me at: ${email}`);
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
        setStatus('Opening your email app…');
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    setStatus('');

    try {
        const res = await fetch(FORM_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ email })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setStatus('Thanks! I’ll get back to you soon.');
        form.reset();
    } catch {
        setStatus('Something went wrong. Please email me directly.', true);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit';
    }
});
