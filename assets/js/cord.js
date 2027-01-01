/*
 * The light switch: a cord that hangs from the top of the window.
 * Pull it down and the theme changes; let go and it swings back. A click, a tap
 * or Enter gives it a tug. The rope is a chain of points (Verlet integration):
 * each keeps its speed, falls, and is then pulled back to its neighbour.
 */
(function () {
	"use strict";

	var cord = document.querySelector(".cord"), path = cord.querySelector("path"), knob = cord.querySelector("button");
	var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, small = matchMedia("(max-width: 1040px)");
	var N = 14, GIVE = 34, MAX = 78;      // pull this far to switch; it stretches no further
	var L, pts = [], held = null, fired = false, moved = false, raf = 0, last = 0, rest = 0, sound = null;

	function hang(x, y) { // laid out in a straight line towards (x, y)
		pts = [];
		for (var i = 0; i <= N; i++) pts.push({ x: x * i / N, y: y * i / N, px: x * i / N, py: y * i / N });
	}
	function draw() {
		var d = "M0 -4L0 0";
		for (var i = 1; i < N; i++) d += "Q" + pts[i].x.toFixed(1) + " " + pts[i].y.toFixed(1) + " " + ((pts[i].x + pts[i + 1].x) / 2).toFixed(1) + " " + ((pts[i].y + pts[i + 1].y) / 2).toFixed(1);
		path.setAttribute("d", d + "L" + pts[N].x.toFixed(1) + " " + pts[N].y.toFixed(1));
		knob.style.transform = "translate(" + pts[N].x.toFixed(1) + "px," + pts[N].y.toFixed(1) + "px)";
	}
	function step(h) {
		var i, k, a, b, dx, dy, d, go = 0, end = pts[N];
		for (i = 1; i <= N; i++) {
			a = pts[i]; dx = (a.x - a.px) * .989; dy = (a.y - a.py) * .989;
			d = Math.hypot(dx, dy); if (d > 5) { dx *= 5 / d; dy *= 5 / d; } // no whiplash
			a.px = a.x; a.py = a.y; a.x += dx; a.y += dy + 2600 * h * h;
			go = Math.max(go, Math.abs(dx) + Math.abs(dy));
		}
		var seg = (held ? Math.max(L, Math.hypot(held.x, held.y)) : L) / N;
		for (k = 0; k < 24; k++) {
			if (held) { end.x = held.x; end.y = held.y; }
			for (i = 0; i < N; i++) {
				a = pts[i]; b = pts[i + 1]; dx = b.x - a.x; dy = b.y - a.y; d = Math.hypot(dx, dy) || .001;
				if (d <= seg && !held) continue; // a rope pulls, it does not push
				d = (d - seg) / d * .5;
				if (i) { a.x += dx * d; a.y += dy * d; b.x -= dx * d; b.y -= dy * d; } else { b.x -= dx * d * 2; b.y -= dy * d * 2; }
			}
		}
		return go;
	}
	function frame(now) {
		raf = 0;
		var t = last ? Math.min(.034, (now - last) / 1000) : .016, go = 0; last = now;
		for (var s = Math.max(1, Math.round(t * 120)); s > 0; s--) go = step(1 / 120);
		draw();
		rest = go < .012 && !held && Math.abs(pts[N].x) < .6 ? rest + 1 : 0;
		if (rest < 30) raf = requestAnimationFrame(frame); else last = 0;
	}
	function wake() { rest = 0; if (!raf && !calm) raf = requestAnimationFrame(frame); }

	// Two soft clicks, like a pull switch
	function click() {
		try {
			sound = sound || new (window.AudioContext || window.webkitAudioContext)();
			if (sound.state === "suspended") sound.resume();
			[0, .07].forEach(function (at, i) {
				var o = sound.createOscillator(), g = sound.createGain(), t = sound.currentTime + at;
				o.type = "triangle"; o.frequency.setValueAtTime(i ? 1500 : 1000, t); o.frequency.exponentialRampToValueAtTime(220, t + .03);
				g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.0005, t + .045);
				o.connect(g); g.connect(sound.destination); o.start(t); o.stop(t + .05);
			});
		} catch (e) { }
	}
	function flip() {
		var r = knob.getBoundingClientRect();
		click();
		window.change_mode(r.left + r.width / 2, r.top + r.height / 2);
		cord.classList.add("is-known");
		try { localStorage.setItem("cord", "1"); } catch (e) { }
	}
	function tug() {
		if (held) return;
		if (calm) { flip(); return; }
		held = { x: pts[N].x, y: pts[N].y };
		var from = held.y, t0 = performance.now();
		wake();
		(function pull(now) {
			var u = Math.min(1, (now - t0) / 130);
			held.y = from + (L + GIVE - from) * u;
			if (u < 1) requestAnimationFrame(pull); else { held = null; flip(); wake(); }
		})(t0);
	}

	// Listening on the window: the page is a picture of itself while the theme changes
	var grab = null;
	knob.addEventListener("pointerdown", function (e) {
		if (e.button) return;
		grab = { id: e.pointerId, x: e.clientX - pts[N].x, y: e.clientY - pts[N].y, sx: e.clientX, sy: e.clientY };
		fired = moved = false;
	});
	addEventListener("pointermove", function (e) {
		if (!grab || e.pointerId !== grab.id) return;
		if (!moved && Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy) < 5) return;
		moved = true; cord.classList.add("is-held");
		var x = e.clientX - grab.x, y = Math.max(8, e.clientY - grab.y), d = Math.hypot(x, y), k = Math.min(1, (L + MAX) / d);
		held = { x: x * k, y: y * k };
		if (calm) { hang(held.x, held.y); draw(); }
		wake();
		if (!fired && d >= L + GIVE) { fired = true; flip(); }
	});
	["pointerup", "pointercancel"].forEach(function (n) {
		addEventListener(n, function (e) {
			if (!grab || e.pointerId !== grab.id) return;
			grab = null; held = null; cord.classList.remove("is-held");
			if (calm) { hang(0, L); draw(); }
			wake();
		});
	});
	knob.addEventListener("click", function () { if (moved) moved = false; else tug(); });
	knob.addEventListener("pointerenter", function () { // it notices you
		if (held || calm) return;
		pts[N].px -= 1.1; wake();
	});

	function fit() {
		L = small.matches ? 34 : 128;
		if (calm) hang(0, L); else hang(-L * .3, L * .8); // let go at an angle, so it swings in
		draw(); wake();
	}
	try { if (localStorage.getItem("cord")) cord.classList.add("is-known"); } catch (e) { }
	small.addEventListener("change", fit);
	fit();
})();
