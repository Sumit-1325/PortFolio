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

/* ===== Copy email button ===== */
(function copyEmailControl() {
    const timers = new WeakMap();
    let lastMessage = '';

    function legacyCopy(text) {
        const previousFocus = document.activeElement;
        const field = Object.assign(document.createElement('textarea'), { value: text });
        field.setAttribute('readonly', '');
        field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
        document.body.append(field);
        field.select();
        try {
            return document.execCommand('copy');
        } finally {
            field.remove();
            previousFocus?.focus({ preventScroll: true });
        }
    }

    function report(button, ok) {
        const tip = button.nextElementSibling;
        const icon = button.querySelector('i');
        clearTimeout(timers.get(button));
        button.removeAttribute('data-copied');
        button.removeAttribute('data-failed');

        let message = ok ? 'Copied' : 'Copy failed';
        if (message === lastMessage) message += '\u00A0';
        lastMessage = message;

        tip.textContent = '';
        void button.offsetWidth;
        button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
        if (icon) icon.className = ok ? 'fa-solid fa-check' : 'fa-regular fa-copy';
        requestAnimationFrame(() => { tip.textContent = message; });

        timers.set(button, setTimeout(() => {
            button.removeAttribute('data-copied');
            button.removeAttribute('data-failed');
            if (icon) icon.className = 'fa-regular fa-copy';
            tip.textContent = '';
        }, 2000));
    }

    async function copy(button, target) {
        const text = target.innerText.trim();
        if (!text) return;
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(text);
            } else if (!legacyCopy(text)) {
                throw new Error('Copy failed');
            }
            report(button, true);
        } catch {
            report(button, legacyCopy(text));
        }
    }

    if ('CommandEvent' in window) {
        document.addEventListener('command', event => {
            if (event.command === '--copy' && event.source && event.target) {
                copy(event.source, event.target);
            }
        }, true);
    } else {
        document.addEventListener('click', event => {
            if (event.defaultPrevented) return;
            const button = event.target.closest('button[command="--copy"]');
            if (!button) return;
            const target = document.getElementById(button.getAttribute('commandfor'));
            if (target) copy(button, target);
        });
    }
})();
