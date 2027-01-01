/*
 * The About page: he is sketched and coloured in, then holds out the CV. A click on him opens
 * it (init.js). cv-parts.webp is a strip of square cells: 0 desk, chair and body, 1 his head
 * with no face on it, 2 the face, 3 his fist, 4 the CV, 5 a sparkle. tools/cv-parts.py makes it.
 */
(function () {
	"use strict";

	var box = document.querySelector(".offer"), view = box && box.querySelector("canvas");
	if (!view || matchMedia("(prefers-reduced-motion: reduce)").matches || !window.inkWash) return; // the finished picture stays
	var N = 480, PAD = N * .05, out = view.getContext("2d"), root = document.documentElement, strip = new Image();
	var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
	var canvas = function (w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
	var span = function (t, a, b) { return clamp((t - a) / (b - a), 0, 1); };
	var ease = function (p) { return p * p * (3 - 2 * p); };
	var spring = function (p) { return p >= 1 ? 1 : 1 - Math.pow(2, -9 * p) * Math.cos(p * 9); };

	// Seconds: lines, colour, then up comes the CV
	var COLOUR = .4, HOLD = 2.4, DONE = 3.4;
	var age = 0, x = 0, y = 0, aimX = 0, aimY = 0, lift = 0, liftTo = 0, hop = 1, blink = 0, known = false; // known: the CV has been opened

	/* ---- Drawing ------------------------------------------------------ */

	function cell(c, n) { c.drawImage(strip, n * N, 0, N, N, 0, 0, N, N); }
	function about(c, px, py, turn, sx, sy) { c.translate(px, py); c.rotate(turn); c.scale(sx, sy); c.translate(-px, -py); }
	var head = canvas(N, N);
	function scene(c) {
		var hold = spring(span(age, HOLD, HOLD + .9)), jump = hop < 1 ? Math.sin(hop * Math.PI * 2) * (1 - hop) : 0, h = head.getContext("2d");
		var beat = (age - DONE) % 4, wave = !known && beat > 2.4 && beat < 3.5 ? Math.sin((beat - 2.4) / 1.1 * Math.PI) * Math.sin((beat - 2.4) * 17) : 0; // look here
		var up = lift + jump * .8 + Math.abs(wave) * .5, rise = Math.sin(span(age, HOLD, HOLD + .45) * Math.PI);
		cell(c, 0);

		h.globalCompositeOperation = "source-over"; h.clearRect(0, 0, N, N); cell(h, 1);
		h.save(); h.globalCompositeOperation = "source-atop"; h.translate(x * 5, y * 4); cell(h, 2); // the face is never drawn off his head
		if (blink > 0) { // lids
			h.fillStyle = "#ffcc6e"; h.strokeStyle = "#000"; h.lineWidth = 6; h.lineCap = "round";
			[[217, 258, 142, 183], [305, 359, 142, 183]].forEach(function (e) {
				h.fillRect(e[0] - 6, e[2] - 5, e[1] - e[0] + 12, e[3] - e[2] + 7);
				h.beginPath(); h.moveTo(e[0], e[3] - 8); h.quadraticCurveTo((e[0] + e[1]) / 2, e[3] + 3, e[1], e[3] - 8); h.stroke();
			});
		}
		h.restore();
		c.save(); about(c, 345, 285, x * .035 + jump * .05 + rise * .03, 1, 1 - jump * .03); c.drawImage(head, 0, 0, N, N); c.restore();

		c.save(); c.translate(0, rise * 9 - up * 7);
		if (age > HOLD) { c.save(); about(c, 208, 288, -.14 - up * .07 + wave * .09 + Math.sin(age * 1.7) * .012 - (1 - hold) * .9, Math.max(.01, hold), Math.max(.01, hold)); cell(c, 4); c.restore(); }
		cell(c, 3); c.restore();

		var glint = 1 - span(age, HOLD - .15, HOLD + .1); // it gives way to the CV
		if (glint > 0) { glint *= 1 + Math.sin(age * 5) * .06; c.save(); about(c, 123, 137, 0, glint, glint); cell(c, 5); c.restore(); }
	}

	/* ---- The first time: his lines, then the colour soaks in ------------ */

	var W = 0, lines, plain, layer, mask, wash, ready = false;
	function ground(c) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); var k = W / (N + PAD * 2); c.setTransform(k, 0, 0, k, PAD * k, PAD * k); }
	function tint() {
		var c = lines.getContext("2d"), d;
		c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, N, N); c.drawImage(plain, 0, 0); d = c.getImageData(0, 0, N, N);
		for (var i = 0; i < d.data.length; i += 4) d.data[i + 3] *= clamp(1.35 - (d.data[i] + d.data[i + 1] + d.data[i + 2]) / 190, 0, 1);
		c.putImageData(d, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = getComputedStyle(root).getPropertyValue("--ink"); c.fillRect(0, 0, N, N);
	}
	function paint() {
		if (!W) return;
		out.imageSmoothingQuality = "high"; ground(out);
		if (age > COLOUR + 1.7) return scene(out);
		var l = layer.getContext("2d"), m = mask.getContext("2d");
		out.drawImage(lines, 0, 0); ground(l); scene(l);
		m.clearRect(0, 0, mask.width, mask.height); wash(m, span(age, COLOUR, COLOUR + 1.6), 0);
		l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = "destination-in"; l.drawImage(mask, 0, 0, W, W); l.globalCompositeOperation = "source-over";
		out.setTransform(1, 0, 0, 1, 0, 0); out.drawImage(layer, 0, 0);
	}
	function fit() {
		var w = Math.round(box.clientWidth * 1.1 * clamp(devicePixelRatio || 1, 2, 3));
		if (!w || w === W) return;
		W = view.width = view.height = w;
		layer = canvas(W, W); mask = canvas(Math.round(W / 2), Math.round(W / 2)); wash = window.inkWash(mask.width, mask.height, .3, .5);
		paint();
	}

	/* ---- Movement ------------------------------------------------------ */

	var raf = 0, last = 0, seen = false, nextBlink = 0;
	function frame(t) {
		raf = 0;
		if (!seen || !box.offsetWidth) { last = 0; return; }
		var dt = last ? Math.min(.04, (t - last) / 1000) : 0, k = 1 - Math.exp(-dt * 9); last = t;
		age += dt; x += (aimX - x) * k; y += (aimY - y) * k; lift += (liftTo - lift) * (1 - Math.exp(-dt * 14)); hop = Math.min(1, hop + dt / .7);
		if (age > DONE) { if (!nextBlink) nextBlink = age + 2; if (age > nextBlink) { blink = .13; nextBlink = age + 2.5 + Math.random() * 3; } }
		blink = Math.max(0, blink - dt);
		box.classList.toggle("is-offering", age > HOLD + .45);
		paint(); wake();
	}
	function wake() { if (!raf && ready && seen) raf = requestAnimationFrame(frame); } // stops when he is out of sight
	window.addEventListener("pointermove", function (e) {
		if (!seen) return;
		var r = box.getBoundingClientRect(), dx = e.clientX - (r.left + r.width * .6), dy = e.clientY - (r.top + r.height * .35), d = Math.hypot(dx, dy) || 1, far = 1 - Math.exp(-d / 160);
		aimX = dx / d * far; aimY = dy / d * far;
	}, { passive: true });
	["pointerenter", "focus"].forEach(function (n) { box.addEventListener(n, function (e) { if (e.pointerType !== "touch") liftTo = 1; }); });
	["pointerleave", "blur"].forEach(function (n) { box.addEventListener(n, function () { liftTo = 0; }); });
	box.addEventListener("click", function () { known = true; });
	document.getElementById("cv_preview_modal").addEventListener("close", function () { if (age > DONE) hop = 0; });

	strip.onload = function () {
		plain = canvas(N, N); lines = canvas(N, N); scene(plain.getContext("2d")); tint();
		ready = true; fit(); box.classList.add("is-live");
		new ResizeObserver(fit).observe(box);
		new MutationObserver(function () { tint(); paint(); }).observe(root, { attributes: true, attributeFilter: ["class"] });
		wake();
	};
	new IntersectionObserver(function (e) {
		seen = e[e.length - 1].isIntersecting;
		if (seen && !strip.src) { age = -Math.max(0, 1500 - performance.now()) / 1000; strip.src = box.dataset.parts; } // fetched when it is needed
		if (!box.offsetWidth) { age = 0; nextBlink = 0; box.classList.remove("is-offering"); if (ready) paint(); } // the page was closed: a fresh sheet next time
		last = 0; wake();
	}, { threshold: .25 }).observe(box);
})();
