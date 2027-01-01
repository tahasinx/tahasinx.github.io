/*
 * The hand that draws the site's pictures: wobbly pencil lines, hatching, and
 * watercolour that pools at the edges. hand(w, h, scale, seed) is a fresh sheet;
 * finish() returns { pencil, paint }, two canvases: the lines in black on white,
 * and the finished picture, transparent. Needs the font "Caveat" (700).
 */
function hand(W, H, S, seed) {
	"use strict";
	var TAU = Math.PI * 2;
	function R() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
	function r(a, b) { return a + (b - a) * R(); }
	function layer() {
		var c = document.createElement("canvas"); c.width = W * S; c.height = H * S;
		var x = c.getContext("2d"); x.scale(S, S); x.lineCap = x.lineJoin = "round"; return x;
	}
	var ink = layer(), wet = layer();
	ink.lineCap = "butt"; // round ends would bead where strokes overlap

	/* ---- The hand ---- */
	var at = { x: 0, y: 0, k: 1 };
	function place(x, y, draw, k) { // draw a group somewhere else, k times as large
		var was = at; k = k || 1;
		[ink, wet].forEach(function (c) { c.save(); c.translate(x, y); c.scale(k, k); });
		at = { x: at.x + x * at.k, y: at.y + y * at.k, k: at.k * k }; draw(); at = was;
		ink.restore(); wet.restore();
	}
	function write(t, x, y, size, o) {
		o = o || {};
		ink.save(); ink.translate(x, y); ink.rotate(o.turn || 0); ink.font = "700 " + size + "px Caveat"; ink.textAlign = o.align || "center";
		ink.fillStyle = "rgba(0,0,0," + (o.a || .92) + ")"; ink.fillText(t, 0, 0); ink.restore();
	}
	function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
	function smooth(p, closed) { // Catmull-Rom through the points
		var out = [], n = p.length, g = function (i) { return closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; };
		for (var i = 0; i < (closed ? n : n - 1); i++) {
			var a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), k = Math.max(3, Math.ceil(dist(b, c) / 4));
			for (var j = 0; j < k; j++) {
				var t = j / k, f = function (q) { return .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); };
				out.push([f(0), f(1)]);
			}
		}
		if (!closed) out.push(p[n - 1]);
		return out;
	}
	function walk(p) { // points every 2.5 units
		var out = [p[0]];
		for (var i = 1; i < p.length; i++) {
			var d = dist(p[i - 1], p[i]), k = Math.max(1, Math.round(d / 2.5));
			for (var j = 1; j <= k; j++) out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * j / k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * j / k]);
		}
		return out;
	}
	function pencil(p, o) {
		o = o || {};
		var q = walk(p), w = o.w || 1.05, a = o.a || .8, n = o.n || 2;
		for (var k = 0; k < n; k++) {
			var f1 = r(.03, .07), f2 = r(.1, .17), p1 = r(0, 9), p2 = r(0, 9), p3 = r(0, 9), amp = (o.j === undefined ? .75 : o.j) * (k ? 1.1 : .7);
			for (var i = 1; i < q.length; i++) {
				var at = function (i) { return [q[i][0] + amp * (Math.sin(i * f1 * 2.5 + p1) * .8 + Math.sin(i * f2 * 2.5 + p2) * .4), q[i][1] + amp * (Math.cos(i * f1 * 2.5 + p2) * .8 + Math.sin(i * f2 * 2.5 + p3) * .4)]; };
				var u = at(i - 1), v = at(i), press = .72 + .28 * Math.sin(i * .09 + p3) + r(-.12, .12);
				ink.beginPath(); ink.moveTo(u[0] - (v[0] - u[0]) * .06, u[1] - (v[1] - u[1]) * .06); ink.lineTo(v[0], v[1]);
				ink.strokeStyle = "rgba(0,0,0," + Math.max(.05, a * press * (k ? .5 : .85)).toFixed(3) + ")";
				ink.lineWidth = w * (.7 + .45 * press); ink.stroke();
			}
		}
	}
	function trace(x, p) { x.beginPath(); p.forEach(function (q, i) { x[i ? "lineTo" : "moveTo"](q[0], q[1]); }); x.closePath(); }
	function bounds(p) {
		var xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; });
		return [Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys)];
	}
	function hatch(p, h) { // h: [angle in degrees, spacing, darkness]
		var b = bounds(p), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, L = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2 + 4;
		var a = h[0] * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a);
		ink.save(); trace(ink, p); ink.clip();
		for (var d = -L; d < L; d += h[1] * r(.7, 1.3)) {
			var s = -L + r(0, 6), e;
			while (s < L) {
				e = s + r(24, 90);
				var o = r(-.9, .9);
				pencil([[cx - dy * d + dx * s, cy + dx * d + dy * s], [cx - dy * (d + o) + dx * e, cy + dx * (d + o) + dy * e]], { w: .7, a: h[2] * r(.6, 1.1), n: 1, j: .4 });
				s = e + r(-4, 5);
			}
		}
		ink.restore();
	}
	function hex(c, a, k) { // colour, alpha, darken
		k = k || 1;
		return "rgba(" + [1, 3, 5].map(function (i) { return Math.round(Math.min(255, parseInt(c.substr(i, 2), 16) * k)); }).join() + "," + a + ")";
	}
	function watercolour(p, c, o) {
		var b = bounds(p), w = b[2] - b[0], h = b[3] - b[1], m = Math.max(w, h);
		wet.save(); trace(wet, p); wet.clip();
		wet.fillStyle = hex(c, o.t || .86); wet.fillRect(b[0], b[1], w, h);
		for (var i = 0; i < 16; i++) { // pigment settles unevenly
			var x = r(b[0], b[2]), y = r(b[1], b[3]), R0 = r(.12, .42) * m, g = wet.createRadialGradient(x, y, 0, x, y, R0), dark = i % 2;
			g.addColorStop(0, dark ? hex(c, .22, .74) : "rgba(255,253,246,.2)"); g.addColorStop(.75, dark ? hex(c, .12, .74) : "rgba(255,253,246,.1)"); g.addColorStop(1, "rgba(255,255,255,0)");
			wet.fillStyle = g; wet.fillRect(b[0], b[1], w, h);
		}
		var s = wet.createLinearGradient(b[0], b[1], b[2], b[3]); // light from the upper left
		s.addColorStop(0, "rgba(255,255,255,.2)"); s.addColorStop(.5, "rgba(255,255,255,0)"); s.addColorStop(1, hex(c, .38, .55));
		wet.fillStyle = s; wet.fillRect(b[0], b[1], w, h);
		trace(wet, p); wet.strokeStyle = hex(c, .5, .62); wet.lineWidth = 2.2; wet.stroke(); // and pools at the edge
		wet.restore();
	}
	// A solid thing: hides what is behind it, in both layers
	function thing(p, o) {
		o = o || {};
		if (o.curve) p = smooth(p, true);
		[ink, wet].forEach(function (x) { x.save(); x.globalCompositeOperation = "destination-out"; trace(x, p); x.fill(); x.restore(); });
		if (o.c) watercolour(p, o.c, o);
		if (o.h) hatch(p, o.h);
		if (o.h2) hatch(p, o.h2);
		if (o.line !== 0) pencil(p.concat([p[0]]), { w: o.w, a: o.a });
		return p;
	}
	function rect(x, y, w, h, o) { return thing([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o); }
	function round(x, y, w, h, q, o) {
		var p = [];
		[[x + w - q, y + q, -.25], [x + w - q, y + h - q, 0], [x + q, y + h - q, .25], [x + q, y + q, .5]].forEach(function (c) {
			for (var i = 0; i <= 5; i++) { var a = (c[2] + i / 20) * TAU; p.push([c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q]); }
		});
		return thing(p, o);
	}
	function oval(x, y, a, b, o) {
		var p = [], t = (o && o.turn) || 0;
		for (var i = 0; i < 44; i++) { var q = i / 44 * TAU, u = Math.cos(q) * a, v = Math.sin(q) * b; p.push([x + u * Math.cos(t) - v * Math.sin(t), y + u * Math.sin(t) + v * Math.cos(t)]); }
		return thing(p, o);
	}
	function line(p, o) { pencil(o && o.curve ? smooth(p) : p, o); }
	var marks = []; // signals and detections: pure colour, no pencil on top
	function mark(p, c, w, a) { marks.push([p.map(function (q) { return [q[0] * at.k + at.x, q[1] * at.k + at.y]; }), c, w * at.k, a]); }
	function brush(p, c, w, a) { // a stroke of paint without a shape
		wet.save(); wet.beginPath(); p.forEach(function (q, i) { wet[i ? "lineTo" : "moveTo"](q[0], q[1]); });
		wet.strokeStyle = hex(c, a || .8); wet.lineWidth = w; wet.stroke(); wet.restore();
	}
	function shadow(x, y, w) { // scribble on the floor
		for (var i = 0; i < 7; i++) line([[x + r(0, 14), y + i * 1.9 + r(-.5, .5)], [x + w - r(0, 18), y + i * 1.9 + r(-.5, .5)]], { w: .7, a: .34 - i * .035, n: 1 });
		var g = wet.createRadialGradient(0, 0, 0, 0, 0, 1);
		g.addColorStop(0, "rgba(96,104,124,.34)"); g.addColorStop(1, "rgba(96,104,124,0)");
		wet.save(); wet.translate(x + w / 2, y + 4); wet.scale(w * .56, 11); wet.fillStyle = g; wet.fillRect(-1, -1, 2, 2); wet.restore();
	}

	/* ---- Paper grain, in both layers ---- */
	function grain(x, lo, size) {
		var w = W * S, h = H * S, g = document.createElement("canvas"), c; g.width = w; g.height = h; c = g.getContext("2d");
		var d = c.createImageData(w, h);
		for (var i = 3; i < d.data.length; i += 4) d.data[i] = 255 * (lo + (1 - lo) * Math.min(1, R() * 1.35));
		c.putImageData(d, 0, 0);
		x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "destination-in"; if (size) x.filter = "blur(" + size + "px)"; x.drawImage(g, 0, 0); x.restore();
	}
	function finish() {
	grain(ink, .5, .5);
	// The finished picture: paint, with the pencil showing wherever there is paint
	wet.setTransform(1, 0, 0, 1, 0, 0); wet.globalCompositeOperation = "source-atop"; wet.globalAlpha = .9;
	wet.drawImage(ink.canvas, 0, 0);
	wet.setTransform(S, 0, 0, S, 0, 0); wet.globalCompositeOperation = "source-over"; wet.globalAlpha = 1;
	marks.forEach(function (m) { brush.apply(null, m); });
	// The pencil alone, black on white: a far smaller file than one with transparency
	ink.setTransform(1, 0, 0, 1, 0, 0); ink.globalCompositeOperation = "destination-over"; ink.fillStyle = "#fff";
	ink.fillRect(0, 0, W * S, H * S);
	return { pencil: ink.canvas, paint: wet.canvas };
	}
	var me = { R: R, r: r, ink: ink, wet: wet, place: place, write: write, smooth: smooth, pencil: pencil, thing: thing, rect: rect, round: round, oval: oval, line: line, mark: mark, brush: brush, shadow: shadow, hatch: hatch, trace: trace, hex: hex, finish: finish };
	me.hacker = function (x, y, k) { hacker(me, x, y, k); };
	return me;
}
// The site's character, as in the picture on the home page: blue curls, freckles, a grin.
// (x, y) is the middle of his face, which is 36 wide either side at k = 1.
function hacker(h, x, y, k) {
	"use strict";
	h.place(x, y, function () {
		var SKIN = "#ffce6b", HAIR = "#3b5a9d", i, a, p = [];
		[-1, 1].forEach(function (s) { h.oval(s * 37, 5, 7, 11, { c: SKIN }); });
		h.thing([[-35, -26], [-18, -40], [0, -42], [18, -40], [35, -26], [37, 2], [30, 28], [15, 44], [0, 48], [-15, 44], [-30, 28], [-37, 2]], { curve: 1, c: SKIN, h: [64, 9, .1] });
		for (i = 0; i < 11; i++) for (var j = 0; j < 5; j++) { // round the outside, curl by curl
			a = Math.PI * (1.07 - (i + j / 5) / 11 * 1.14); var out = Math.pow(Math.sin(Math.PI * j / 5), .6) * 8;
			p.push([Math.cos(a) * (40 + out), -12 - Math.sin(a) * (43 + out)]);
		}
		[[36, -6], [33, -14], [30, -12], [25, -23], [19, -20], [12, -29], [5, -25], [-3, -30], [-10, -25], [-17, -28], [-22, -19], [-29, -19], [-32, -9], [-37, -6]].forEach(function (q) { p.push(q); });
		h.thing(p, { curve: 1, c: HAIR, h: [-58, 3, .36] });
		[[-30, -38], [-12, -50], [8, -48], [28, -40], [-38, -22], [38, -24], [-4, -38], [18, -35]].forEach(function (q, j) { h.line([[q[0] - 4, q[1] + 1], [q[0] - 2, q[1] - 5], [q[0] + 4, q[1] - 4], [q[0] + 3, q[1] + 2]], { curve: 1, w: 1.1, a: .8 }); });
		[-1, 1].forEach(function (s) {
			h.thing([[s * 15 - 8.5, 5], [s * 15 - 7, -4], [s * 15, -8], [s * 15 + 7, -4], [s * 15 + 8.5, 5]], { curve: 0, c: "#ffffff", w: 1.3 });
			h.oval(s * 15 + 1.5, -1, 5, 5, { c: "#c6d0e4", w: 1.1 }); h.oval(s * 15 + 2.5, -1, 2, 2.1, { c: "#111111", w: 1.2 });
			h.line([[s * 8, -12 - (s > 0 ? 3 : 0)], [s * 15, -16 - (s > 0 ? 4 : 0)], [s * 24, -12 - (s > 0 ? 2 : 0)]], { curve: 1, w: 2 });
			[[20, 11], [26, 10], [24, 15]].forEach(function (f) { h.oval(s * f[0], f[1], .7, .7, { c: "#111111", w: .8 }); });
		});
		h.line([[1, 1], [-2, 12], [4, 12]], { w: 1.3 });
		h.thing([[-19, 20], [0, 24], [22, 16], [19, 28], [9, 36], [-5, 36], [-15, 30]], { curve: 1, c: "#ffffff", w: 1.5 });
		[-10, -2, 6, 14].forEach(function (q) { h.line([[q, 22], [q + 1.5, 34]], { w: .9, n: 1 }); });
	}, k);
}
var INKS = { WOOD: "#dba559", DARKWOOD: "#a8703c", BLUE: "#3d73a8", NAVY: "#35507a", STEEL: "#aab6c2", PALE: "#eef0ee", GREEN: "#84ac8c", LEAF: "#5f9a58", RED: "#c0504d", CARD: "#d0a06a", DARK: "#4c535e", CREAM: "#f4e9d2", AMBER: "#f2c14e", TEAL: "#5aa5a0", PINK: "#dd9a94" };
