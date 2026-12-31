/*!
 * Developer Easter Egg — Tahasin Islam
 * https://github.com/tahasinx
 *
 * Secret activation:
 *   • Desktop: hold the physical "D" key for 7 seconds (not while typing in a field).
 *   • Touch:   press and hold an empty area of the page for 7 seconds.
 *
 * Single self-contained file: no dependencies, no external assets.
 * In this app it is served from public/js/ and loaded by public/js/scripts.js (the shared main script of every layout).
 * On any other site it also works standalone: <script src="/thedev.js" defer></script>
 */
(() => {
    'use strict';

    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return;
    }

    /** Symbol-keyed slot: prevents double initialization without adding a named global. */
    const INSTANCE_KEY = Symbol.for('tahasinx.developerEasterEgg');
    if (window[INSTANCE_KEY]) {
        return;
    }

    const CONFIG = Object.freeze({
        name: 'Tahasin Islam', // fallback; the live GitHub profile name is used when available
        username: 'tahasinx',
        profileUrl: 'https://github.com/tahasinx',
        avatarUrl: 'https://github.com/tahasinx.png?size=160',
        websiteUrl: 'https://tahasinx.github.io', // fallback; the website on the GitHub profile is used when available
        apiUrl: 'https://api.github.com/users/tahasinx',
        holdMs: 7000,
        toastMs: 9000,
        cooldownMs: 10000,
        moveTolerancePx: 12,
        prefetchAfterMs: 2500,
        requestTimeoutMs: 6000,
        cacheMs: 60 * 60 * 1000,
        cacheKey: 'tahasinx:dev-egg:github:v5',
        rateLimitKey: 'tahasinx:dev-egg:rate-limit:v1',
    });

    const SVG_NS = 'http://www.w3.org/2000/svg';
    const lifecycle = new AbortController();
    const reducedMotionQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    /** @type {{kind: 'keyboard'|'touch'|null, pointerId: number|null, x: number, y: number, timer: number, prefetchTimer: number}} */
    const hold = { kind: null, pointerId: null, x: 0, y: 0, timer: 0, prefetchTimer: 0 };
    const toast = { element: null, visible: false, timer: 0, remaining: 0, startedAt: 0, paused: false, returnFocus: null, removeTimer: 0 };
    let cooldownUntil = 0;
    let host = null;
    let shadow = null;
    let liveRegion = null;
    let profile = null;
    let profilePromise = null;
    let requestController = null;
    let audioContext = null;
    let audioSuspendTimer = 0;
    let destroyed = false;

    /* ------------------------------------------------------------------ *
     * Utilities
     * ------------------------------------------------------------------ */

    function listen(target, type, handler, options) {
        target.addEventListener(type, handler, Object.assign({ passive: true, signal: lifecycle.signal }, options || {}));
    }

    function prefersReducedMotion() {
        return !!(reducedMotionQuery && reducedMotionQuery.matches);
    }

    function storageGet(key) {
        try {
            const raw = window.localStorage.getItem(key);
            return raw ? JSON.parse(raw) : null;
        } catch (error) {
            return null;
        }
    }

    function storageSet(key, value) {
        try {
            window.localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            // Storage blocked or full — caching is best-effort.
        }
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) {
            node.className = className;
        }
        if (text !== undefined && text !== null) {
            node.textContent = String(text);
        }
        return node;
    }

    /** Builds a stroke icon from constant path data (never from external input). */
    function icon(paths, size, filled) {
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('width', String(size));
        svg.setAttribute('height', String(size));
        svg.setAttribute('viewBox', filled ? '0 0 16 16' : '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        if (filled) {
            svg.setAttribute('fill', 'currentColor');
        } else {
            svg.setAttribute('fill', 'none');
            svg.setAttribute('stroke', 'currentColor');
            svg.setAttribute('stroke-width', '2');
            svg.setAttribute('stroke-linecap', 'round');
            svg.setAttribute('stroke-linejoin', 'round');
        }
        paths.forEach((d) => {
            const path = document.createElementNS(SVG_NS, 'path');
            path.setAttribute('d', d);
            svg.appendChild(path);
        });
        return svg;
    }

    const ICONS = {
        github: ['M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z'],
        close: ['M18 6 6 18', 'm6 6 12 12'],
        globe: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z', 'M2 12h20', 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z'],
    };

    function formatCount(value) {
        try {
            return new Intl.NumberFormat(undefined, { notation: value >= 10000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(value);
        } catch (error) {
            return String(value);
        }
    }

    /** Accepts the free-text GitHub "blog" field ("example.com" or "https://example.com"); https only. */
    function safeWebsite(value) {
        if (typeof value !== 'string' || !value.trim()) {
            return null;
        }
        const candidate = /^[a-z][a-z\d+.-]*:/i.test(value.trim()) ? value.trim() : 'https://' + value.trim();
        try {
            const url = new URL(candidate);
            return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
        } catch (error) {
            return null;
        }
    }

    function toCount(value) {
        return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : null;
    }

    function safeUrl(value, allowedHost) {
        if (typeof value !== 'string') {
            return null;
        }
        try {
            const url = new URL(value);
            const hostname = url.hostname.toLowerCase();
            const hostOk = hostname === allowedHost || hostname.endsWith('.' + allowedHost);
            return url.protocol === 'https:' && hostOk && !url.username && !url.password ? url.href : null;
        } catch (error) {
            return null;
        }
    }

    /* ------------------------------------------------------------------ *
     * Target classification
     * ------------------------------------------------------------------ */

    const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);
    const EDITABLE_ROLES = new Set(['textbox', 'searchbox', 'combobox', 'spinbutton']);
    const INTERACTIVE_TAGS = new Set(['A', 'BUTTON', 'INPUT', 'TEXTAREA', 'SELECT', 'OPTION', 'LABEL', 'SUMMARY', 'VIDEO', 'AUDIO', 'IFRAME', 'EMBED', 'OBJECT', 'CANVAS', 'AREA', 'MAP']);
    const INTERACTIVE_ROLES = new Set(['button', 'link', 'checkbox', 'radio', 'switch', 'tab', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'option', 'slider', 'scrollbar', 'textbox', 'searchbox', 'combobox', 'spinbutton', 'treeitem', 'gridcell', 'listbox']);

    function isEditable(node) {
        if (!node || node.nodeType !== 1) {
            return false;
        }
        if (EDITABLE_TAGS.has(node.tagName) || node.isContentEditable) {
            return true;
        }
        const role = node.getAttribute('role');
        return !!role && EDITABLE_ROLES.has(role);
    }

    function deepActiveElement() {
        let active = document.activeElement;
        while (active && active.shadowRoot && active.shadowRoot.activeElement) {
            active = active.shadowRoot.activeElement;
        }
        return active;
    }

    function isTypingContext(event) {
        const path = typeof event.composedPath === 'function' ? event.composedPath() : [event.target];
        return path.some(isEditable) || isEditable(deepActiveElement());
    }

    /** True when the press started on something the visitor can interact with (or on this widget). */
    function isInteractiveTarget(event) {
        const path = typeof event.composedPath === 'function' ? event.composedPath() : [event.target];
        for (const node of path) {
            if (node === document.body || node === document.documentElement || node === document || node === window) {
                break;
            }
            if (!node || node.nodeType !== 1) {
                continue;
            }
            if (node === host || INTERACTIVE_TAGS.has(node.tagName) || isEditable(node)) {
                return true;
            }
            const role = node.getAttribute('role');
            if ((role && INTERACTIVE_ROLES.has(role)) || node.getAttribute('draggable') === 'true' || node.hasAttribute('onclick')) {
                return true;
            }
            if (node.hasAttribute('tabindex') && node.tabIndex >= 0) {
                return true;
            }
            if (window.getComputedStyle(node).cursor === 'pointer') {
                return true;
            }
        }
        return false;
    }

    /* ------------------------------------------------------------------ *
     * Hold detection
     * ------------------------------------------------------------------ */

    function canActivate() {
        return !destroyed && !toast.visible && Date.now() >= cooldownUntil && document.visibilityState !== 'hidden';
    }

    function startHold(kind, details) {
        cancelHold();
        if (!canActivate()) {
            return;
        }
        hold.kind = kind;
        hold.pointerId = details ? details.pointerId : null;
        hold.x = details ? details.x : 0;
        hold.y = details ? details.y : 0;
        hold.timer = window.setTimeout(completeHold, CONFIG.holdMs);
        hold.prefetchTimer = window.setTimeout(loadProfile, CONFIG.prefetchAfterMs);
    }

    function cancelHold() {
        window.clearTimeout(hold.timer);
        window.clearTimeout(hold.prefetchTimer);
        hold.kind = null;
        hold.pointerId = null;
        hold.timer = 0;
        hold.prefetchTimer = 0;
    }

    function completeHold() {
        cancelHold();
        activate();
    }

    // Keyboard: physical D key (event.code is layout/Caps Lock independent).
    listen(window, 'keydown', (event) => {
        if (event.code !== 'KeyD') {
            if (hold.kind === 'keyboard') {
                cancelHold();
            }
            return;
        }
        if (event.repeat) {
            return; // auto-repeat never restarts or extends a hold
        }
        if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing || isTypingContext(event)) {
            if (hold.kind === 'keyboard') {
                cancelHold();
            }
            return;
        }
        if (hold.kind !== 'keyboard') {
            startHold('keyboard');
        }
    }, { capture: true });

    listen(window, 'keyup', (event) => {
        if (event.code === 'KeyD' && hold.kind === 'keyboard') {
            cancelHold();
        }
    }, { capture: true });

    // Touch / pen: press-and-hold on non-interactive background.
    listen(window, 'pointerdown', (event) => {
        if (event.pointerType !== 'touch' && event.pointerType !== 'pen') {
            return;
        }
        if (!event.isPrimary) {
            cancelHold(); // a second finger (pinch/zoom) cancels
            return;
        }
        if (isInteractiveTarget(event)) {
            return;
        }
        startHold('touch', { pointerId: event.pointerId, x: event.clientX, y: event.clientY });
    }, { capture: true });

    listen(window, 'pointermove', (event) => {
        if (hold.kind === 'touch' && event.pointerId === hold.pointerId
            && Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > CONFIG.moveTolerancePx) {
            cancelHold();
        }
    }, { capture: true });

    const endTouch = (event) => {
        if (hold.kind === 'touch' && event.pointerId === hold.pointerId) {
            cancelHold();
        }
    };
    listen(window, 'pointerup', endTouch, { capture: true });
    listen(window, 'pointercancel', endTouch, { capture: true });

    listen(window, 'scroll', () => {
        if (hold.kind === 'touch') {
            cancelHold();
        }
    }, { capture: true });

    listen(window, 'blur', cancelHold);
    listen(window, 'pagehide', cancelHold);
    listen(document, 'visibilitychange', cancelHold);

    /* ------------------------------------------------------------------ *
     * Sound (Web Audio, synthesized — no files)
     * ------------------------------------------------------------------ */

    const AudioContextCtor = window.AudioContext || window.webkitAudioContext || null;

    /**
     * Browsers only allow audio after a real user gesture. The audio context is prepared on the
     * visitor's first activation-triggering interaction (key press / tap release / click) and then
     * suspended, so it can be resumed silently when the easter egg fires. Nothing plays before that.
     */
    function primeAudio(event) {
        if (!event.isTrusted || audioContext || !AudioContextCtor) {
            return;
        }
        try {
            audioContext = new AudioContextCtor({ latencyHint: 'interactive' });
            const resumed = audioContext.state === 'suspended' ? audioContext.resume() : Promise.resolve();
            resumed.then(() => suspendAudioSoon(400)).catch(() => {});
        } catch (error) {
            audioContext = null;
        }
    }
    ['keydown', 'pointerup', 'click'].forEach((type) => listen(window, type, primeAudio, { capture: true }));

    function suspendAudioSoon(delay) {
        window.clearTimeout(audioSuspendTimer);
        audioSuspendTimer = window.setTimeout(() => {
            if (audioContext && audioContext.state === 'running') {
                audioContext.suspend().catch(() => {});
            }
        }, delay);
    }

    function playActivationSound() {
        const context = audioContext;
        if (!context) {
            return; // no interaction yet or Web Audio unavailable → silent activation
        }
        window.clearTimeout(audioSuspendTimer);
        const play = () => {
            if (context.state !== 'running') {
                return;
            }
            try {
                synthesizeConfirm(context);
            } catch (error) {
                // Silent fallback.
            }
            suspendAudioSoon(1500);
        };
        if (context.state === 'running') {
            play();
        } else {
            context.resume().then(play).catch(() => {});
        }
    }

    /** A short two-stage sci-fi confirmation: tactile click, rising dual chime, subtle echo. */
    function synthesizeConfirm(context) {
        const start = context.currentTime + 0.02;

        const master = context.createGain();
        master.gain.value = 0.22;
        const compressor = context.createDynamicsCompressor();
        compressor.threshold.value = -18;
        compressor.ratio.value = 6;
        master.connect(compressor);
        compressor.connect(context.destination);

        const echo = context.createDelay(0.5);
        echo.delayTime.value = 0.11;
        const feedback = context.createGain();
        feedback.gain.value = 0.22;
        const wet = context.createGain();
        wet.gain.value = 0.28;
        echo.connect(feedback);
        feedback.connect(echo);
        echo.connect(wet);
        wet.connect(master);

        // 1) Tactile click: very short high-passed noise burst.
        const length = Math.floor(context.sampleRate * 0.025);
        const buffer = context.createBuffer(1, length, context.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
            samples[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 4);
        }
        const noise = context.createBufferSource();
        noise.buffer = buffer;
        const highpass = context.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.value = 2200;
        const clickGain = context.createGain();
        clickGain.gain.value = 0.55;
        noise.connect(highpass);
        highpass.connect(clickGain);
        clickGain.connect(master);
        noise.start(start);

        // 2) Low body thump.
        tone(context, master, null, 'sine', 180, 90, start, 0.12, 0.5);

        // 3) Rising dual chime (slightly detuned pairs for a synthetic shimmer).
        [[880, 0.015], [1318.5, 0.085]].forEach(([frequency, offset]) => {
            tone(context, master, echo, 'triangle', frequency * 0.96, frequency, start + offset, 0.22, 0.32);
            tone(context, master, echo, 'sine', frequency * 2.004, frequency * 2.004, start + offset, 0.14, 0.08);
        });
    }

    function tone(context, destination, send, type, fromHz, toHz, at, duration, peak) {
        const oscillator = context.createOscillator();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(fromHz, at);
        oscillator.frequency.exponentialRampToValueAtTime(toHz, at + Math.min(0.04, duration / 2));
        const gain = context.createGain();
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(peak, at + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
        const lowpass = context.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 7000;
        oscillator.connect(lowpass);
        lowpass.connect(gain);
        gain.connect(destination);
        if (send) {
            gain.connect(send);
        }
        oscillator.start(at);
        oscillator.stop(at + duration + 0.05);
    }

    /* ------------------------------------------------------------------ *
     * GitHub profile (public, unauthenticated, cached)
     * ------------------------------------------------------------------ */

    function sanitizeProfile(data) {
        if (!data || typeof data !== 'object' || typeof data.login !== 'string') {
            return null;
        }
        return {
            login: /^[a-z\d-]{1,39}$/i.test(data.login) ? data.login : null,
            name: typeof data.name === 'string' && data.name.trim() ? data.name.trim().slice(0, 80) : null,
            avatarUrl: safeUrl(data.avatar_url, 'githubusercontent.com'),
            profileUrl: safeUrl(data.html_url, 'github.com') || CONFIG.profileUrl,
            websiteUrl: safeWebsite(data.blog),
            publicRepos: toCount(data.public_repos),
            followers: toCount(data.followers),
        };
    }

    function loadProfile() {
        if (profile) {
            return Promise.resolve(profile);
        }
        if (profilePromise) {
            return profilePromise;
        }
        const cached = storageGet(CONFIG.cacheKey);
        if (cached && typeof cached.savedAt === 'number' && Date.now() - cached.savedAt < CONFIG.cacheMs && cached.profile) {
            profile = cached.profile;
            return Promise.resolve(profile);
        }
        const limit = storageGet(CONFIG.rateLimitKey);
        if (limit && typeof limit.until === 'number' && limit.until > Date.now()) {
            return Promise.resolve(null);
        }
        if (typeof window.fetch !== 'function') {
            return Promise.resolve(null);
        }

        requestController = new AbortController();
        const controller = requestController;
        const timeout = window.setTimeout(() => controller.abort(), CONFIG.requestTimeoutMs);
        profilePromise = window.fetch(CONFIG.apiUrl, {
            headers: { Accept: 'application/vnd.github+json' },
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            signal: controller.signal,
        }).then((response) => {
            if (response.ok) {
                return response.json().then(sanitizeProfile, () => null);
            }
            if (response.status === 403 || response.status === 429) {
                const reset = Number(response.headers.get('x-ratelimit-reset'));
                const retryAfter = Number(response.headers.get('retry-after'));
                const until = retryAfter > 0 ? Date.now() + retryAfter * 1000 : reset > 0 ? reset * 1000 : Date.now() + 15 * 60000;
                storageSet(CONFIG.rateLimitKey, { until });
            }
            return null;
        }).catch(() => null).then((result) => {
            if (result) {
                profile = result;
                storageSet(CONFIG.cacheKey, { savedAt: Date.now(), profile: result });
            }
            return result;
        }).finally(() => {
            window.clearTimeout(timeout);
            profilePromise = null;
            requestController = null;
        });
        return profilePromise;
    }

    /* ------------------------------------------------------------------ *
     * Styles
     * ------------------------------------------------------------------ */

    const CSS = `
:host{all:initial}
*,*::before,*::after{box-sizing:border-box}
.sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.dock{position:fixed;z-index:1;right:max(20px,calc(env(safe-area-inset-right) + 12px));bottom:max(20px,calc(env(safe-area-inset-bottom) + 12px));width:min(430px,calc(100vw - 24px));pointer-events:none;
  --ink:#f3f5f9;--slate:#a3abbc;--soft:#7d8698;--chip:rgba(255,255,255,.07);--strip:#0d1016;--line:rgba(255,255,255,.07);--accent:#f0562b;--card:#161a23;
  font-family:"Inter",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif;
  font-size:14px;line-height:1.45;font-weight:400;letter-spacing:normal;text-align:left;color:var(--ink);
  -webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;-webkit-text-size-adjust:100%;text-size-adjust:100%}
.toast{position:relative;display:flex;pointer-events:auto;overflow:hidden;border-radius:10px;background:var(--card);
  box-shadow:0 26px 60px -22px rgba(0,0,0,.85),0 8px 20px -12px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.08),inset 0 1px 0 rgba(255,255,255,.05);
  -webkit-user-select:none;user-select:none;animation:enter .55s cubic-bezier(.2,.9,.25,1.05) both}
.toast[data-state=leave]{animation:leave .24s ease-in both}
.main{flex:1;min-width:0;padding:20px 18px 20px 22px}
.head{display:flex;align-items:flex-start;gap:14px}
.who{flex:1;min-width:0}
.kicker{margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}
.name{display:block;margin:0;font-size:23px;font-weight:800;line-height:1.15;letter-spacing:-.025em;color:var(--ink);text-decoration:none;overflow-wrap:anywhere}
.name:hover{color:#fff}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:11px}
.chip{display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:4px 9px;border-radius:5px;background:var(--chip);font-size:12.5px;line-height:1.35;color:var(--slate)}
.chip b{font-weight:700;color:var(--ink);white-space:nowrap}
.photo-wrap{position:relative;flex:none;width:58px;height:58px;border-radius:7px;overflow:hidden;background:linear-gradient(135deg,#232836,#1b1f2a);box-shadow:0 8px 20px -8px rgba(0,0,0,.8),0 0 0 1px rgba(255,255,255,.08)}
.photo{position:absolute;inset:0;width:100%;height:100%}
.photo{object-fit:cover;opacity:0;transform:scale(1.04);transition:opacity .45s ease,transform .6s ease}
.photo[data-loaded]{opacity:1;transform:none}
.stats{display:flex;gap:28px;margin-top:16px}
.stats:empty{display:none}
.stat{display:flex;flex-direction:column;gap:2px;min-width:0;animation:pop .4s ease-out both}
.stat:nth-child(2){animation-delay:.06s}
.num{font-size:21px;font-weight:800;letter-spacing:-.02em;line-height:1.1;color:var(--ink);font-variant-numeric:tabular-nums}
.lbl{font-size:12.5px;color:var(--slate)}
.stat.loading .num,.stat.loading .lbl{border-radius:5px;background:var(--chip);color:transparent;position:relative;overflow:hidden}
.stat.loading .num{width:54px}.stat.loading .lbl{width:92px}
.stat.loading .num::after,.stat.loading .lbl::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.1),transparent);transform:translateX(-100%);animation:shimmer 1.2s ease-in-out infinite}
.strip{display:flex;flex:none;flex-direction:column;align-items:center;justify-content:space-between;width:58px;padding:10px 0 14px;background:var(--strip);border-left:1px solid var(--line)}
.links{display:flex;flex-direction:column;gap:8px}
.close,.gh,.web{position:relative;display:grid;place-items:center;width:40px;height:40px;padding:0;border:0;border-radius:7px;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .2s,color .2s,transform .2s}
.close{background:transparent;color:var(--soft)}
.close:hover{background:rgba(255,255,255,.08);color:var(--ink)}
.gh{color:#12151d;background:var(--ink);text-decoration:none;box-shadow:0 8px 18px -10px rgba(0,0,0,.9)}
.gh:hover{color:#fff;background:var(--accent);transform:translateY(-1px)}
.web{color:var(--ink);background:rgba(255,255,255,.07);text-decoration:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.web:hover{color:#fff;background:var(--accent);box-shadow:none;transform:translateY(-1px)}
.close:active,.gh:active,.web:active{transform:scale(.93)}
.close::after,.gh::after,.web::after{content:"";position:absolute;inset:-3px}
.close:focus-visible,.gh:focus-visible,.web:focus-visible,.name:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.timer{position:absolute;left:0;right:0;bottom:0;height:3px;background:transparent}
.timer span{display:block;height:100%;background:var(--accent);transform-origin:left;animation:countdown var(--duration,9s) linear forwards}
.toast[data-paused] .timer span{animation-play-state:paused}
@media (max-width:520px){
  .dock{left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));bottom:max(12px,calc(env(safe-area-inset-bottom) + 8px));width:auto;max-width:440px;margin:0 auto}
}
@media (max-width:380px){
  .main{padding:16px 14px 18px 16px}.name{font-size:19px}.photo-wrap{width:48px;height:48px;border-radius:6px}
  .strip{width:52px}.stats{gap:20px}.num{font-size:18px}.chip{font-size:12px}
}
@media (hover:none){.gh:hover{transform:none;color:#12151d;background:var(--ink)}.web:hover{transform:none;color:var(--ink);background:rgba(255,255,255,.07)}}
@media (forced-colors:active){.toast{border:1px solid CanvasText}}
@keyframes enter{0%{opacity:0;transform:translateY(18px) scale(.95)}100%{opacity:1;transform:none}}
@keyframes leave{to{opacity:0;transform:translateY(10px) scale(.97)}}
@keyframes pop{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@keyframes shimmer{to{transform:translateX(100%)}}
@keyframes countdown{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@media (prefers-reduced-motion:reduce){
  .toast,.toast[data-state=leave]{animation-duration:1ms}
  .stat,.stat.loading .num::after,.stat.loading .lbl::after{animation:none}
  .photo,.gh,.close{transition:none}
}`;

    /* ------------------------------------------------------------------ *
     * Toast
     * ------------------------------------------------------------------ */

    function ensureHost() {
        if (!host) {
            host = document.createElement('tahasinx-dev-egg');
            [['all', 'initial'], ['position', 'fixed'], ['top', '0'], ['left', '0'], ['width', '0'], ['height', '0'],
                ['margin', '0'], ['padding', '0'], ['border', '0'], ['display', 'block'], ['z-index', '2147483000']]
                .forEach(([property, value]) => host.style.setProperty(property, value, 'important'));
            shadow = host.attachShadow({ mode: 'open' });
            let adopted = false;
            try {
                if ('adoptedStyleSheets' in shadow && typeof CSSStyleSheet === 'function' && 'replaceSync' in CSSStyleSheet.prototype) {
                    const sheet = new CSSStyleSheet();
                    sheet.replaceSync(CSS);
                    shadow.adoptedStyleSheets = [sheet];
                    adopted = true;
                }
            } catch (error) {
                adopted = false;
            }
            if (!adopted) {
                shadow.appendChild(el('style', null, CSS));
            }
            liveRegion = el('div', 'sr');
            liveRegion.setAttribute('role', 'status');
            liveRegion.setAttribute('aria-live', 'polite');
            const dock = el('div', 'dock');
            shadow.append(liveRegion, dock);
        }
        if (!host.isConnected) {
            (document.body || document.documentElement).appendChild(host);
        }
        return shadow.querySelector('.dock');
    }

    function activate() {
        if (!canActivate()) {
            return;
        }
        cooldownUntil = Date.now() + CONFIG.cooldownMs;
        playActivationSound();
        showToast();
    }

    function showToast() {
        const dock = ensureHost();
        window.clearTimeout(toast.removeTimer);
        if (toast.element) {
            toast.element.remove();
        }

        const card = el('aside', 'toast');
        card.setAttribute('aria-labelledby', 'egg-name');
        card.style.setProperty('--duration', CONFIG.toastMs + 'ms');

        // Title: the developer's GitHub name, linking to the profile.
        const kicker = el('p', 'kicker', 'The Developer');
        const name = el('a', 'name', CONFIG.name);
        name.id = 'egg-name';
        name.href = CONFIG.profileUrl;
        name.target = '_blank';
        name.rel = 'noopener noreferrer';

        const handle = el('b', null, '@' + CONFIG.username);
        const handleChip = el('span', 'chip');
        handleChip.append('by ', handle);
        const chips = el('div', 'chips');
        chips.append(handleChip);

        const who = el('div', 'who');
        who.append(kicker, name, chips);

        // Photo loads straight from github.com/<user>.png (no API call, unaffected by rate limits).
        const photoWrap = el('div', 'photo-wrap');
        photoWrap.setAttribute('aria-hidden', 'true');
        const photo = el('img', 'photo');
        photo.alt = '';
        photo.width = 58;
        photo.height = 58;
        photo.decoding = 'async';
        photo.referrerPolicy = 'no-referrer';
        photo.draggable = false;
        let fallbackAvatar = null;
        photo.addEventListener('load', () => photo.setAttribute('data-loaded', ''));
        photo.addEventListener('error', () => {
            if (fallbackAvatar && photo.src !== fallbackAvatar) {
                photo.src = fallbackAvatar;
            }
        });
        photo.src = CONFIG.avatarUrl;
        photoWrap.appendChild(photo);

        const head = el('div', 'head');
        head.append(who, photoWrap);


        const stats = el('div', 'stats');
        stats.setAttribute('aria-label', 'GitHub statistics');

        const main = el('div', 'main');
        main.append(head, stats);

        const close = el('button', 'close');
        close.type = 'button';
        close.setAttribute('aria-label', 'Dismiss');
        close.appendChild(icon(ICONS.close, 18));
        close.addEventListener('click', () => hideToast());

        const github = el('a', 'gh');
        github.href = CONFIG.profileUrl;
        github.target = '_blank';
        github.rel = 'noopener noreferrer';
        github.title = 'View GitHub profile';
        github.setAttribute('aria-label', 'Open GitHub profile @' + CONFIG.username + ' (opens in a new tab)');
        github.appendChild(icon(ICONS.github, 20, true));

        const strip = el('div', 'strip');
        const website = el('a', 'web');
        website.href = CONFIG.websiteUrl;
        website.target = '_blank';
        website.rel = 'noopener noreferrer';
        website.title = 'Visit website';
        website.setAttribute('aria-label', 'Visit website ' + new URL(CONFIG.websiteUrl).host + ' (opens in a new tab)');
        website.appendChild(icon(ICONS.globe, 19));

        const links = el('div', 'links');
        links.append(github, website);
        strip.append(close, links);

        const timer = el('div', 'timer');
        timer.setAttribute('aria-hidden', 'true');
        timer.appendChild(el('span'));

        card.append(main, strip, timer);
        card.addEventListener('pointerenter', pauseTimer);
        card.addEventListener('pointerleave', () => {
            if (!card.contains(shadow.activeElement)) {
                resumeTimer();
            }
        });
        card.addEventListener('focusin', (event) => {
            if (!toast.returnFocus && event.relatedTarget && !card.contains(event.relatedTarget)) {
                toast.returnFocus = event.relatedTarget;
            }
            pauseTimer();
        });
        card.addEventListener('focusout', (event) => {
            if (!event.relatedTarget || !card.contains(event.relatedTarget)) {
                resumeTimer();
            }
        });
        card.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                event.stopPropagation();
                hideToast();
            }
        });

        dock.appendChild(card);
        toast.element = card;
        toast.visible = true;
        toast.paused = false;
        toast.returnFocus = null;
        toast.remaining = CONFIG.toastMs;
        startTimer();

        liveRegion.textContent = '';
        window.setTimeout(() => {
            if (liveRegion) {
                liveRegion.textContent = 'Easter egg found. The developer: ' + name.textContent + ', @' + handle.textContent.replace(/^@/, '') + ' on GitHub.';
            }
        }, 80);

        const render = (data) => {
            if (toast.element !== card) {
                return;
            }
            stats.replaceChildren();
            if (!data) {
                return; // fallback: configured name + github.com photo, stats row collapses
            }
            if (data.name) {
                name.textContent = data.name;
            }
            if (data.login) {
                handle.textContent = '@' + data.login;
            }
            fallbackAvatar = data.avatarUrl || null;
            const profileUrl = data.profileUrl || CONFIG.profileUrl;
            name.href = profileUrl;
            github.href = profileUrl;
            if (data.websiteUrl) {
                website.href = data.websiteUrl;
                website.setAttribute('aria-label', 'Visit website ' + new URL(data.websiteUrl).host + ' (opens in a new tab)');
            }
            if (data.publicRepos !== null) {
                stats.appendChild(stat(data.publicRepos, 'Public repositories'));
            }
            if (data.followers !== null) {
                stats.appendChild(stat(data.followers, data.followers === 1 ? 'Follower' : 'Followers'));
            }
        };

        if (profile) {
            render(profile);
        } else {
            stats.append(loadingStat(), loadingStat());
            loadProfile().then(render);
        }
    }

    function stat(value, label) {
        const node = el('div', 'stat');
        node.setAttribute('aria-label', value + ' ' + label.toLowerCase());
        node.append(el('span', 'num', formatCount(value)), el('span', 'lbl', label));
        return node;
    }

    function loadingStat() {
        const node = el('div', 'stat loading');
        node.setAttribute('aria-hidden', 'true');
        node.append(el('span', 'num', '0'), el('span', 'lbl', 'loading'));
        return node;
    }

    function startTimer() {
        window.clearTimeout(toast.timer);
        toast.startedAt = Date.now();
        toast.timer = window.setTimeout(hideToast, toast.remaining);
    }

    function pauseTimer() {
        if (!toast.visible || toast.paused) {
            return;
        }
        toast.paused = true;
        window.clearTimeout(toast.timer);
        toast.remaining = Math.max(1200, toast.remaining - (Date.now() - toast.startedAt));
        toast.element.setAttribute('data-paused', '');
    }

    function resumeTimer() {
        if (!toast.visible || !toast.paused) {
            return;
        }
        toast.paused = false;
        toast.element.removeAttribute('data-paused');
        startTimer();
    }

    function hideToast() {
        if (!toast.visible || !toast.element) {
            return;
        }
        const card = toast.element;
        const hadFocus = shadow && card.contains(shadow.activeElement);
        const returnFocus = toast.returnFocus;
        toast.visible = false;
        toast.paused = false;
        toast.returnFocus = null;
        window.clearTimeout(toast.timer);

        if (hadFocus) {
            if (returnFocus && returnFocus.isConnected && typeof returnFocus.focus === 'function') {
                returnFocus.focus({ preventScroll: true });
            } else if (shadow.activeElement) {
                shadow.activeElement.blur();
            }
        }

        const remove = () => {
            window.clearTimeout(toast.removeTimer);
            card.remove();
            if (toast.element === card) {
                toast.element = null;
            }
        };
        if (prefersReducedMotion()) {
            remove();
            return;
        }
        card.setAttribute('data-state', 'leave');
        card.addEventListener('animationend', (event) => {
            if (event.target === card) {
                remove();
            }
        });
        toast.removeTimer = window.setTimeout(remove, 400);
    }

    /* ------------------------------------------------------------------ *
     * Instance handle (symbol-keyed, non-enumerable) for cleanup
     * ------------------------------------------------------------------ */

    function destroy() {
        if (destroyed) {
            return;
        }
        destroyed = true;
        cancelHold();
        lifecycle.abort();
        window.clearTimeout(toast.timer);
        window.clearTimeout(toast.removeTimer);
        window.clearTimeout(audioSuspendTimer);
        if (requestController) {
            requestController.abort();
        }
        if (audioContext && typeof audioContext.close === 'function') {
            audioContext.close().catch(() => {});
        }
        if (host) {
            host.remove();
        }
        toast.element = null;
        toast.visible = false;
        host = null;
        shadow = null;
        liveRegion = null;
        audioContext = null;
        delete window[INSTANCE_KEY];
    }

    Object.defineProperty(window, INSTANCE_KEY, {
        value: Object.freeze({ version: '1.0.0', destroy }),
        configurable: true,
        enumerable: false,
        writable: false,
    });
})();
