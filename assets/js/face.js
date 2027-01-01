/*
 * The hacker, in the side panel (wide screens) or the top bar (small ones): one picture whose head, face and eyes follow the mouse or
 * a finger. hacker-parts.webp is a strip of square cells: 0 the whole picture, 1 his body,
 * 2 his head with no face on it, 3 the face with empty eyes, 4 the thought bubble.
 */
document.querySelectorAll(".face").forEach(function (box) {
	"use strict";

	var view = box.querySelector("canvas");
	var N = 244, PAD = N * .15, out = view.getContext("2d"), root = document.documentElement, strip = new Image();
	var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
	var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
	var canvas = function (w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
	var me = { x: 0, y: 0, gx: 0, gy: 0, pop: 1, open: 1 }; // x, y: the head; gx, gy: the eyes

	/* ---- Drawing ------------------------------------------------------ */

	function cell(c, n) { c.drawImage(strip, n * N, 0, N, N, 0, 0, N, N); }
	function eye(c, cx, top) { // heavy lids: the lower half of a circle
		var w = 19, h = 20.6, ix = cx + me.gx * 9, iy = top + 2.5 + me.gy * 6.5, lid = h * (1 - me.open);
		c.save(); c.beginPath(); c.ellipse(cx, top, w, h, 0, 0, Math.PI); c.closePath(); c.clip();
		c.beginPath(); c.arc(ix, iy, 11.6, 0, 7); c.fillStyle = "#c9d2e8"; c.fill();
		c.save(); c.clip(); c.beginPath(); c.arc(ix - 7, iy - 4, 9, 0, 7); c.fillStyle = "#eef1f8"; c.fill(); c.restore();
		c.lineWidth = 3; c.strokeStyle = "#000"; c.beginPath(); c.arc(ix, iy, 11.6, 0, 7); c.stroke();
		c.beginPath(); c.arc(ix + me.gx * 1.5, iy + me.gy, 4.6, 0, 7); c.fillStyle = "#000"; c.fill();
		if (lid > 0) { c.fillStyle = "#ffcc6e"; c.fillRect(cx - w - 1, top - 1, w * 2 + 2, lid + 1); c.fillStyle = "#000"; c.fillRect(cx - w - 1, top + lid - 3.4, w * 2 + 2, 3.4); }
		c.restore();
	}
	var head = canvas(1, 1), R = 3; // the head is put together here first, so that the face stays on it
	function scene(c) {
		var hop = me.pop < 1 ? Math.sin(me.pop * Math.PI * 3) * (1 - me.pop) * .13 : 0, h = head.getContext("2d"), x = me.x, y = me.y;
		if (calm) return cell(c, 0);
		if (head.width === 1) head.width = head.height = N * R;
		h.setTransform(R, 0, 0, R, 0, 0); h.globalCompositeOperation = "source-over"; h.clearRect(0, 0, N, N); cell(h, 2);
		h.globalCompositeOperation = "source-atop";
		h.translate(149 + x * 8.5, 118 + y * 8); h.scale(1 - Math.abs(x) * .05, 1 - Math.abs(y) * .03); h.translate(-149, -118);
		cell(h, 3); eye(h, 115, 108); eye(h, 182, 108);

		c.save(); c.translate(150, N); c.scale(1 + hop, 1 - hop); c.translate(-150, -N);
		c.save(); c.transform(1, 0, -x * .03, 1, x * .03 * N, 0); cell(c, 1); c.restore();
		c.save(); c.translate(149 + x * 5, 190 + y * 2.5); c.rotate(x * .075); c.scale(1, 1 - y * .02); c.translate(-149, -190);
		c.drawImage(head, 0, 0, N, N); c.restore();
		c.save(); c.translate(x * 3.5, y * 2 - hop * 40); c.translate(75, 66); c.rotate(x * .05 + hop * .6); c.translate(-75, -66); cell(c, 4); c.restore();
		c.restore();
	}

	var W = 0, age = calm || !window.inkWash ? 9 : -Math.max(0, 1500 - performance.now()) / 1000, lines, sketch, layer, mask, wash;
	function ready(c) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); var k = W / (N + PAD * 2); c.setTransform(k, 0, 0, k, PAD * k, PAD * k); }
	function tint() { // his black lines, in the ink of the page
		var x = lines.getContext("2d"), d;
		x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, N, N); cell(x, 0); d = x.getImageData(0, 0, N, N);
		for (var i = 0; i < d.data.length; i += 4) d.data[i + 3] *= clamp(1.35 - (d.data[i] + d.data[i + 1] + d.data[i + 2]) / 190, 0, 1);
		x.putImageData(d, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = getComputedStyle(root).getPropertyValue("--ink"); x.fillRect(0, 0, N, N);
	}
	function paint() {
		if (!W) return;
		out.imageSmoothingQuality = "high"; ready(out);
		if (age > 2.3) return scene(out);
		// The first time: his lines, then the colour soaks in
		var l = layer.getContext("2d"), m = mask.getContext("2d");
		out.drawImage(lines, 0, 0); ready(l); scene(l);
		m.clearRect(0, 0, mask.width, mask.height); wash(m, clamp((age - .5) / 1.7, 0, 1), 0);
		l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = "destination-in"; l.drawImage(mask, 0, 0, W, W); l.globalCompositeOperation = "source-over";
		out.setTransform(1, 0, 0, 1, 0, 0); out.drawImage(layer, 0, 0);
	}
	function fit() {
		var w = Math.round(box.clientWidth * 1.3 * clamp(devicePixelRatio || 1, 2, 3));
		if (!w || w === W) return;
		W = view.width = view.height = w;
		if (age < 3) { layer = canvas(W, W); mask = canvas(W / 2, W / 2); wash = window.inkWash(mask.width, mask.height, .6, .3); }
		paint();
	}

	/* ---- Movement ------------------------------------------------------ */

	var aim = { x: 0, y: 0 }, v = { x: 0, y: 0 }, raf = 0, last = 0, blink = 0, touched = 0;

	function frame(t) {
		raf = 0;
		if (!box.offsetWidth) { last = 0; return; }
		var dt = last ? Math.min(.04, (t - last) / 1000) : .016, busy = age < 3; last = t; age += dt;
		["x", "y"].forEach(function (k) { // the head is on a spring; the eyes get there first
			v[k] += ((aim[k] - me[k]) * 70 - v[k] * 12) * dt; me[k] += v[k] * dt;
			var g = "g" + k, d = aim[k] - me[g]; me[g] += d * (1 - Math.exp(-dt * 16));
			if (Math.abs(aim[k] - me[k]) > .002 || Math.abs(v[k]) > .004 || Math.abs(d) > .004) busy = true;
		});
		if (blink > 0) { blink = Math.max(0, blink - dt / .2); me.open = blink ? Math.abs(blink * 2 - 1) : 1; busy = true; }
		if (me.pop < 1) { me.pop = Math.min(1, me.pop + dt / .65); busy = true; }
		paint();
		if (busy) raf = requestAnimationFrame(frame); else last = 0;
	}
	function wake() { if (!raf && W) raf = requestAnimationFrame(frame); }

	function look(e) {
		var r = box.getBoundingClientRect();
		if (!r.width) return;
		var dx = e.clientX - (r.left + r.width * .61), dy = e.clientY - (r.top + r.height * .45), d = Math.hypot(dx, dy) || 1, far = 1 - Math.exp(-d / 130);
		aim.x = dx / d * far; aim.y = dy / d * far; touched = Date.now(); wake();
	}
	function follow() {
		window.addEventListener("pointermove", look, { passive: true });
		window.addEventListener("pointerdown", look, { passive: true });
		window.addEventListener("touchmove", function (e) { look(e.touches[0]); }, { passive: true }); // goes on while the page scrolls
		root.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { aim.x = aim.y = 0; wake(); } });
		box.addEventListener("click", function () { me.pop = 0; blink = 1; wake(); });
		// Left alone he blinks and looks around
		(function alive() {
			setTimeout(function () {
				if (box.offsetWidth && !document.hidden && age > 3) {
					blink = 1;
					if (Date.now() - touched > 5000) { aim.x = Math.random() * 1.6 - .8; aim.y = Math.random() * 1.1 - .5; }
					wake();
				}
				alive();
			}, 2200 + Math.random() * 2400);
		})();
	}

	strip.onload = function () {
		lines = canvas(N, N); tint();
		new ResizeObserver(function () { fit(); if (!calm) wake(); }).observe(box);
		new MutationObserver(function () { tint(); paint(); }).observe(root, { attributes: true, attributeFilter: ["class"] });
		box.classList.add("is-live"); fit();
		if (!calm) { follow(); wake(); }
	};
	strip.src = box.dataset.parts;
});
