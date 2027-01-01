/*
 * Watercolour reveals. A picture starts as pencil (or grey), and colour soaks in
 * from one point as a few dozen ragged blots that grow until they meet.
 *
 * Used for: the character on the home page (face.js); the drawing on the About page, scene by
 * scene; the small drawings in every other section; and the project screenshots.
 */
(function () {
	"use strict";

	var $ = function (s, c) { return (c || document).querySelector(s); };
	var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
	var root = document.documentElement;
	var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
	var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
	var canvas = function (w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
	var loaded = function (img) { return img.decode ? img.decode() : new Promise(function (ok) { if (img.complete) ok(); else img.onload = ok; }); };

	/* ---- Blots ------------------------------------------------------ */

	var seed = 11;
	function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

	// Four stamps with an uneven rim and a soft, grainy edge
	var stamps = [0, 1, 2, 3].map(function () {
		var n = 160, c = canvas(n, n), x = c.getContext("2d"), d = x.createImageData(n, n);
		var a = rnd() * 9, b = rnd() * 9, e = rnd() * 9;
		for (var i = 0; i < n * n; i++) {
			var px = (i % n) / n * 2 - 1, py = Math.floor(i / n) / n * 2 - 1, q = Math.atan2(py, px);
			var rim = .8 + .08 * Math.sin(q * 3 + a) + .05 * Math.sin(q * 7 + b) + .03 * Math.sin(q * 15 + e) + (rnd() - .5) * .07;
			d.data[i * 4 + 3] = 255 * clamp((rim - Math.hypot(px, py)) / .24);
		}
		x.putImageData(d, 0, 0);
		return c;
	});

	// A wash over a w by h area, starting from (ox, oy), all in 0..1 of that area
	function Wash(w, h, ox, oy) {
		var step = Math.min(w, h) / 3.4, far = 0, blots = [];
		for (var y = step / 2; y < h + step / 2; y += step) for (var x = step / 2; x < w + step / 2; x += step) {
			var b = { x: x + (rnd() - .5) * step * .7, y: y + (rnd() - .5) * step * .7, r: step * (1.25 + rnd() * .35), s: stamps[Math.floor(rnd() * 4)], j: rnd() };
			b.d = Math.hypot(b.x - ox * w, b.y - oy * h); far = Math.max(far, b.d); blots.push(b);
		}
		return function (x, p, left) { // paint progress p into x, shifted by left
			if (p <= 0) return;
			if (p >= 1) { x.fillRect(left, 0, w, h); return; }
			blots.forEach(function (b) {
				var q = clamp((p - b.d / far * .56 - b.j * .1) / .34);
				if (!q) return;
				var r = b.r * (1 - Math.pow(1 - q, 2.4));
				x.globalAlpha = clamp(q * 3);
				x.drawImage(b.s, left + b.x - r, b.y - r, r * 2, r * 2);
			});
			x.globalAlpha = 1;
		};
	}

	window.inkWash = Wash; // face.js colours the home page with it

	/* ---- The drawing on the About page ------------------------------------------- */

	(function () {
		var box = $(".world"), img = $("img", box), view = $("canvas", box), out = view.getContext("2d");
		// Left to right edges of each scene, and where its colour starts. First the
		// engineer, then along his cables to the things he builds.
		var scenes = {
			me: { a: .2808, b: .5384, ox: .48, oy: .26 },
			erp: { a: 0, b: .2808, ox: .95, oy: .6 },
			rt: { a: .5384, b: .726, ox: .05, oy: .7 },
			cv: { a: .726, b: 1, ox: .1, oy: .6 }
		};
		var keys = Object.keys(scenes);
		keys.forEach(function (k) { scenes[k].p = scenes[k].to = calm ? 1 : 0; });
		var W, H, lines, tinted, mask, wet, raf = 0, last = 0, clock = 0, solo = null, ready = false, intro = !calm, inView = false;

		function tint() {
			tinted = tinted || canvas(W, H);
			var x = tinted.getContext("2d");
			x.globalCompositeOperation = "copy"; x.drawImage(lines, 0, 0);
			x.globalCompositeOperation = "source-in"; x.fillStyle = getComputedStyle(root).getPropertyValue("--ink"); x.fillRect(0, 0, W, H);
		}
		function draw() {
			var m = mask.getContext("2d"), w = wet.getContext("2d");
			m.clearRect(0, 0, mask.width, mask.height);
			keys.forEach(function (k) {
				var s = scenes[k], x = s.a * mask.width;
				m.save(); m.beginPath(); m.rect(x, 0, (s.b - s.a) * mask.width, mask.height); m.clip();
				s.wash(m, s.p, x); m.restore();
			});
			w.globalCompositeOperation = "copy"; w.drawImage(mask, 0, 0, W, H);
			w.globalCompositeOperation = "source-in"; w.drawImage(img, 0, 0, W, H);
			out.clearRect(0, 0, W, H);
			out.globalAlpha = .88; out.drawImage(tinted, 0, 0); out.globalAlpha = 1;
			out.drawImage(wet, 0, 0);
		}
		function aim() { // who should be in colour now?
			keys.forEach(function (k, i) {
				scenes[k].to = solo ? +(solo === k) : +(!intro || clock > .35 + i * 1.1);
			});
		}
		function frame(now) {
			raf = 0;
			if (!box.offsetWidth || (intro && !inView)) { last = 0; return; } // wait until someone is looking
			var dt = last ? Math.min(.05, (now - last) / 1000) : 0, moving = intro; last = now;
			clock += dt;
			if (intro && clock > 5) { intro = false; follow("me"); } // and back to who this is about
			aim();
			if (intro) follow(keys[Math.max(0, Math.min(3, Math.floor((clock - .25) / 1.1)))]);
			keys.forEach(function (k) {
				var s = scenes[k], d = s.to - s.p;
				if (!d) return;
				s.p += d > 0 ? Math.min(d, dt / 1.35) : Math.max(d, -dt / .6);
				moving = true;
			});
			draw();
			if (moving) raf = requestAnimationFrame(frame); else last = 0;
		}
		function wake() { if (ready && !raf) { last = 0; raf = requestAnimationFrame(frame); } }

		// Small screens show one scene at a time and slide along with the colour
		var shown = null;
		function follow(k) {
			if (shown === k || box.scrollWidth <= box.clientWidth) return;
			shown = k;
			box.scrollTo({ left: (scenes[k].a + scenes[k].b) / 2 * box.scrollWidth - box.clientWidth / 2, behavior: calm ? "auto" : "smooth" });
		}
		function only(k) {
			if (solo === k || calm) return;
			solo = k; if (k) intro = false;
			wake();
		}

		// Nothing is fetched until the drawing is about to be seen
		new IntersectionObserver(function (e, me) {
			if (!e[e.length - 1].isIntersecting) return;
			me.disconnect();
			var pencil = new Image(); pencil.src = box.dataset.pencil;
			Promise.all([loaded(pencil), loaded(img)]).then(function () { start(pencil); })
				.catch(function () { box.classList.add("is-plain"); }); // show the finished picture as it is
		}, { rootMargin: "300px" }).observe(box);
		function start(pencil) {
			W = img.naturalWidth; H = img.naturalHeight;
			lines = canvas(W, H);
			var x = lines.getContext("2d", { willReadFrequently: true });
			x.drawImage(pencil, 0, 0, W, H);
			var d = x.getImageData(0, 0, W, H); // black on white becomes see-through
			for (var i = 0; i < d.data.length; i += 4) d.data[i + 3] = 255 - d.data[i];
			x.putImageData(d, 0, 0);
			view.width = W; view.height = H;
			mask = canvas(W / 3, H / 3); wet = canvas(W, H);
			keys.forEach(function (k) { var s = scenes[k]; s.wash = Wash((s.b - s.a) * mask.width, mask.height, s.ox, s.oy); });
			tint(); ready = true; aim(); draw();
			box.classList.add("is-drawn");
			wake();
			new MutationObserver(function () { tint(); draw(); }).observe(root, { attributes: true, attributeFilter: ["class"] });
			new ResizeObserver(wake).observe(box);
			new IntersectionObserver(function (e) { inView = e[e.length - 1].isIntersecting; wake(); }, { threshold: .4 }).observe(box);
		}

		box.addEventListener("pointermove", function (e) {
			if (e.pointerType !== "mouse") return;
			var r = view.getBoundingClientRect(), u = (e.clientX - r.left) / r.width;
			only(u < 0 || u > 1 ? null : keys.filter(function (k) { return u >= scenes[k].a && u <= scenes[k].b; })[0]);
		});
		box.addEventListener("pointerleave", function () { only(null); });
		["pointerdown", "wheel"].forEach(function (n) { box.addEventListener(n, function () { shown = "theirs"; if (intro) { clock = 9; wake(); } }, { passive: true }); });
	})();

	/* ---- The small drawings ------------------------------------------ */

	(function () {
		var all = $$(".spot").map(function (box) {
			return { box: box, img: $("img", box), p: calm ? 1 : 0, to: calm ? 1 : 0, wait: 0, seen: false };
		});
		var raf = 0, last = 0;

		function tint(s) {
			var x = s.tinted.getContext("2d");
			x.globalCompositeOperation = "copy"; x.drawImage(s.lines, 0, 0);
			x.globalCompositeOperation = "source-in"; x.fillStyle = getComputedStyle(root).getPropertyValue("--ink"); x.fillRect(0, 0, s.W, s.H);
		}
		function wash(s, ox, oy) { s.wash = Wash(s.mask.width, s.mask.height, ox, oy); }
		function draw(s) {
			var m = s.mask.getContext("2d"), w = s.wet.getContext("2d"), out = s.out;
			m.clearRect(0, 0, s.mask.width, s.mask.height); s.wash(m, s.p, 0);
			w.globalCompositeOperation = "copy"; w.drawImage(s.mask, 0, 0, s.W, s.H);
			w.globalCompositeOperation = "source-in"; w.drawImage(s.img, 0, 0, s.W, s.H, 0, 0, s.W, s.H);
			out.clearRect(0, 0, s.W, s.H);
			out.globalAlpha = .88; out.drawImage(s.tinted, 0, 0); out.globalAlpha = 1;
			out.drawImage(s.wet, 0, 0);
		}
		function frame(now) {
			raf = 0;
			var dt = last ? Math.min(.05, (now - last) / 1000) : 0, moving = false; last = now;
			all.forEach(function (s) {
				if (!s.out || (s.p === s.to && !s.again)) return;
				moving = true;
				if (s.wait > 0) { s.wait -= dt; return; }
				s.p += s.to > s.p ? Math.min(s.to - s.p, dt / 1.5) : Math.max(s.to - s.p, -dt / .6);
				if (s.again && s.p === 0) { wash(s, s.again[0], s.again[1]); s.again = null; s.to = 1; }
				draw(s);
			});
			if (moving) raf = requestAnimationFrame(frame); else last = 0;
		}
		function wake() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
		function aim(s, to) { if (!calm && s.seen && !s.again && s.to !== to) { s.to = to; wake(); } }
		function again(s, ox, oy) { if (calm || !s.out || s.p < 1 || s.again) return; s.again = [ox, oy]; s.to = 0; wake(); }

		function start(s) { // split the file into its two halves: painted above, pencil below
			var W = s.W = s.img.naturalWidth, H = s.H = s.img.naturalHeight / 2, view = canvas(W, H);
			s.lines = canvas(W, H); s.tinted = canvas(W, H); s.wet = canvas(W, H); s.mask = canvas(W / 2, H / 2);
			var x = s.lines.getContext("2d", { willReadFrequently: true });
			x.drawImage(s.img, 0, H, W, H, 0, 0, W, H);
			var d = x.getImageData(0, 0, W, H); // black on white becomes see-through
			for (var i = 0; i < d.data.length; i += 4) d.data[i + 3] = i < W * 16 ? 0 : 255 - d.data[i]; // (the top 4 rows carry a trace of the other half)
			x.putImageData(d, 0, 0);
			s.out = view.getContext("2d"); view.setAttribute("aria-hidden", "true");
			wash(s, .15, .3); tint(s); draw(s); s.box.appendChild(view); wake();
		}

		// Lines as soon as a drawing is near, colour once it is properly in view
		var near = new IntersectionObserver(function (list) {
			list.forEach(function (e) {
				if (!e.isIntersecting) return;
				var s = all.filter(function (s) { return s.box === e.target; })[0];
				near.unobserve(s.box);
				loaded(s.img).then(function () { start(s); }).catch(function () { s.box.classList.add("is-plain"); });
			});
		}, { rootMargin: "250px" });
		var inView = new IntersectionObserver(function (list) {
			var n = 0;
			list.forEach(function (e) {
				var s = all.filter(function (s) { return s.box === e.target; })[0];
				if (e.isIntersecting && !s.seen) { s.seen = true; s.to = 1; s.wait = .5 + n++ * .3; wake(); }
				else if (!s.box.offsetWidth && s.seen) { s.seen = false; s.again = null; s.p = s.to = 0; if (s.out) draw(s); } // the section was closed: fresh paper next time
			});
		}, { threshold: .35 });
		all.forEach(function (s) { near.observe(s.box); if (!calm) inView.observe(s.box); });
		new MutationObserver(function () { all.forEach(function (s) { if (s.out) { tint(s); draw(s); } }); }).observe(root, { attributes: true, attributeFilter: ["class"] });

		// Point at one of a group and only that one keeps its colour
		$$(".cards, .projects, .experience").forEach(function (group) {
			var mine = all.filter(function (s) { return group.contains(s.box); });
			mine.forEach(function (s) {
				var item = s.box.closest(".card, .project, .job");
				item.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") mine.forEach(function (o) { aim(o, +(o === s)); }); });
				item.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") mine.forEach(function (o) { aim(o, 1); }); });
				s.grouped = true;
			});
		});
		// One on its own is painted again from where you touch it
		all.forEach(function (s) {
			if (s.grouped) return;
			s.box.addEventListener("pointerenter", function (e) {
				var r = s.box.getBoundingClientRect();
				again(s, clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height));
			});
		});
		// A message that was sent paints the letterbox again, from the phone to the post
		new MutationObserver(function () {
			all.forEach(function (s) { if ($("#contact.is-sent") && $("#contact").contains(s.box)) again(s, 0, .6); });
		}).observe($("#contact"), { attributes: true, attributeFilter: ["class"] });
	})();

	if (calm) return;

	/* ---- A picture soaking in over another --------------------------- */

	// paint(x, w, h) draws the top picture; cut = true starts full and is washed away
	function soak(host, paint, o) {
		var w = host.clientWidth, h = host.clientHeight, k = Math.min(devicePixelRatio || 1, 2);
		var c = canvas(w * k, h * k), x = c.getContext("2d"), top = canvas(w * k, h * k), t = top.getContext("2d");
		var m = canvas(w / 2, h / 2), mx = m.getContext("2d"), wash = Wash(m.width, m.height, o.ox, o.oy), start = 0;
		t.scale(k, k); paint(t, w, h);
		c.className = "soak"; c.setAttribute("aria-hidden", "true");
		function step(now) {
			start = start || now;
			var p = clamp((now - start) / o.ms);
			mx.clearRect(0, 0, m.width, m.height); wash(mx, p, 0);
			x.globalCompositeOperation = "copy"; x.drawImage(o.cut ? top : m, 0, 0, c.width, c.height);
			x.globalCompositeOperation = o.cut ? "destination-out" : "source-in"; x.drawImage(o.cut ? m : top, 0, 0, c.width, c.height);
			if (p < 1 && host.offsetWidth) requestAnimationFrame(step); else { if (o.done) o.done(); c.remove(); }
		}
		step(performance.now()); host.appendChild(c);
	}

	/* ---- Project screenshots: grey, then colour ------------------------ */

	(function () {
		var seen = new IntersectionObserver(function (list) {
			list.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) {
				var host = e.target, img = $("img", host);
				seen.unobserve(host);
				Promise.all([loaded(img), new Promise(function (ok) { setTimeout(ok, 450 + i * 160); })]).then(function () {
					if (!host.offsetWidth) { seen.observe(host); return; } // left before it began
					soak(host, function (x, w, h) {
						var s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
						x.drawImage(img, 0, 0, img.naturalWidth * s, img.naturalHeight * s);
						x.globalCompositeOperation = "saturation"; x.fillStyle = "#808080"; x.fillRect(0, 0, w, h);
						x.globalCompositeOperation = "source-over"; x.globalAlpha = .45;
						x.fillStyle = getComputedStyle(host).backgroundColor; x.fillRect(0, 0, w, h);
					}, { ox: .15, oy: .2, ms: 1500, cut: true });
					host.classList.add("is-wet");
				}, function () { host.classList.add("is-wet"); });
			});
		}, { threshold: .3 });
		$$(".shot:not(.shot_icon)").forEach(function (s) { if ($("img", s)) { s.classList.add("is-dry"); seen.observe(s); } });
	})();
})();
