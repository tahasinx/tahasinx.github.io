/*
 * Draws the home page illustration, as two layers the browser can mix:
 * the pencil lines (black on white) and the finished watercolour (transparent).
 * Runs in any browser: drawing() returns { pencil, paint }, two canvases.
 * Coordinates are 1510 x 440; the output is 1.28 times that. Uses hand.js.
 */
function drawing() {
	"use strict";
	var TAU = Math.PI * 2, h = hand(1510, 440, 1.28, 7);
	var R = h.R, r = h.r, ink = h.ink, wet = h.wet, place = h.place, write = h.write, smooth = h.smooth, pencil = h.pencil, thing = h.thing, rect = h.rect, round = h.round, oval = h.oval, line = h.line, mark = h.mark, brush = h.brush, shadow = h.shadow, hatch = h.hatch, trace = h.trace, hex = h.hex;
	var WOOD = "#dba559", DARKWOOD = "#a8703c", BLUE = "#3d73a8", NAVY = "#35507a", STEEL = "#aab6c2", PALE = "#eef0ee", GREEN = "#84ac8c", LEAF = "#5f9a58",
		RED = "#c0504d", CARD = "#d0a06a", DARK = "#4c535e", CREAM = "#f4e9d2", AMBER = "#f2c14e", TEAL = "#5aa5a0", PINK = "#dd9a94";

	/* ---- 1. ERP: a sewing station in a garments factory ------------- */

	// Shirts on a rail
	line([[196, 32], [404, 32]], { w: 2.2 }); line([[196, 35.5], [404, 35.5]], { w: .9 });
	brush([[197, 33.5], [404, 33.5]], STEEL, 3.5);
	[[204, 4], [396, 4]].forEach(function (q) { line([[q[0], q[1]], [q[0], 32]], { w: 1.3 }); });
	function shirt(x, y, c, h) {
		line([[x, y - 6], [x + 4, y - 12], [x, y - 17], [x - 4, y - 14]], { curve: 1, w: 1 });
		thing([[x - 9, y], [x - 28, y + 9], [x - 38, y + 33], [x - 26, y + 39], [x - 21, y + 29], [x - 22, y + 82], [x + 22, y + 82], [x + 21, y + 29], [x + 26, y + 39], [x + 38, y + 33], [x + 28, y + 9], [x + 9, y], [x, y + 6]], { c: c, h: h });
		line([[x - 9, y], [x - 4, y + 11], [x, y + 6], [x + 4, y + 11], [x + 9, y]], { w: .9 });
		line([[x, y + 7], [x + .5, y + 82]], { w: .8, a: .6 });
		for (var i = 0; i < 5; i++) oval(x + 2.5, y + 18 + i * 13, 1, 1, { a: .7 });
		rect(x + 7, y + 25, 10, 12, { c: c, w: .8 });
	}
	shirt(240, 49, PALE, [70, 9, .16]); shirt(300, 49, BLUE, [70, 4, .34]); shirt(360, 49, PINK, [70, 7, .22]);

	// Hanging lamp
	line([[118, 0], [118, 44]], { w: 1.2 });
	wet.save(); wet.globalCompositeOperation = "destination-over";
	(function () {
		var g = wet.createLinearGradient(0, 76, 0, 236); g.addColorStop(0, "rgba(250,208,92,.62)"); g.addColorStop(1, "rgba(250,208,92,0)");
		wet.fillStyle = g; trace(wet, [[78, 78], [158, 78], [206, 236], [30, 236]]); wet.fill();
	})(); wet.restore();
	thing([[110, 44], [126, 44], [128, 54], [144, 62], [160, 78], [76, 78], [92, 62], [108, 54]], { c: NAVY, h: [80, 3.4, .42] });
	oval(118, 79, 41, 4.5, { c: AMBER, h: [0, 3, .15] });

	// Table
	shadow(40, 374, 350);
	[[62, 268, 12], [356, 268, 12]].forEach(function (q) {
		thing([[q[0], q[1]], [q[0] + q[2], q[1]], [q[0] + q[2] - 2, 376], [q[0] + 2, 376]], { c: WOOD, h: [88, 4, .3] });
	});
	rect(72, 342, 286, 8, { c: WOOD, h: [0, 3, .22] });
	// Rolls of cloth on the shelf under it
	[[92, 333, NAVY], [118, 333, RED], [144, 333, CREAM], [105, 311, TEAL], [131, 311, AMBER]].forEach(function (q) {
		oval(q[0], q[1] - 3.5, 12.5, 12, { c: q[2], h: [45, 4, .26] });
		line([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(function (i) { return [q[0] + Math.cos(i * .9) * i * .7, q[1] - 3.5 + Math.sin(i * .9) * i * .7]; }), { curve: 1, w: .8, n: 1 });
	});
	// A basket of finished pieces
	thing([[262, 300], [340, 300], [332, 342], [270, 342]], { c: CARD });
	for (var i = 0; i < 6; i++) line([[264 + i * 1.3, 306 + i * 6.5], [338 - i * 1.3, 306 + i * 6.5]], { w: .8, a: .55, n: 1 });
	for (i = 0; i < 12; i++) line([[267 + i * 6, 301], [272 + i * 5.2, 341]], { w: .7, a: .45, n: 1 });
	thing([[266, 300], [272, 286], [292, 290], [304, 282], [322, 289], [336, 300]], { curve: 1, c: PALE, h: [30, 7, .2] });
	thing([[38, 254], [392, 254], [404, 268], [26, 268]], { c: WOOD, h: [1, 3.2, .2] });
	rect(26, 268, 378, 10, { c: WOOD, h: [1, 2.6, .34] });

	// Sewing machine
	thing([[66, 244], [214, 244], [218, 259], [62, 259]], { c: STEEL, h: [0, 3.4, .22] });
	thing([[78, 168], [92, 158], [178, 158], [200, 162], [208, 176], [208, 244], [176, 244], [176, 204], [168, 192], [112, 192], [108, 212], [82, 212], [76, 200]], { c: PALE, h: [70, 6, .17] });
	thing([[176, 204], [208, 190], [208, 244], [176, 244]], { c: PALE, line: 0, h: [80, 3.2, .26] });
	line([[176, 204], [176, 244], [208, 244], [208, 184]], {});
	oval(212, 184, 7, 22, { c: NAVY, h: [80, 3, .4] }); oval(216, 184, 6, 20, { c: STEEL, h: [80, 4, .25] }); oval(216, 184, 2, 5, { c: DARK });
	rect(116, 166, 46, 12, { c: BLUE, w: .9 }); line([[122, 172], [156, 172]], { w: .8, a: .5 });
	oval(95, 178, 7, 7, { c: RED, w: .9 }); oval(95, 178, 2, 2, {});
	rect(92, 212, 5, 20, { c: STEEL, w: .9 }); line([[94.5, 232], [94.5, 245]], { w: 1.4 }); line([[88, 243], [102, 243]], { w: 2 });
	// Spools and thread
	[[126, RED], [150, TEAL]].forEach(function (q) {
		rect(q[0] - 8, 137, 16, 18, { c: q[1], h: [3, 2.3, .5] }); rect(q[0] - 10, 133, 20, 4, { c: WOOD, w: .9 }); rect(q[0] - 10, 154, 20, 4, { c: WOOD, w: .9 });
	});
	line([[118, 146], [104, 140], [92, 158], [90, 180], [94, 212]], { curve: 1, w: .7, a: .8, n: 1 });
	// Denim under the needle, falling over the edge
	thing([[38, 248], [70, 243], [104, 246], [134, 245], [146, 254], [120, 260], [104, 268], [98, 300], [84, 318], [72, 304], [58, 324], [46, 306], [32, 314], [30, 284], [28, 262]], { curve: 1, c: BLUE, h: [62, 3.6, .36] });
	[[[62, 262], [58, 288], [60, 312]], [[84, 264], [78, 286], [82, 306]], [[42, 262], [40, 284], [43, 300]]].forEach(function (q) { line(q, { curve: 1, w: 1, a: .6 }); });
	for (i = 0; i < 9; i++) line([[58 + i * 8, 251 + Math.sin(i) * .8], [62 + i * 8, 251 + Math.sin(i) * .8]], { w: 1, a: .8, n: 1 });

	// Laptop with the numbers
	thing([[246, 184], [336, 184], [340, 248], [242, 248]], { c: DARK, h: [70, 3, .4] });
	thing([[251, 189], [331, 189], [334, 243], [248, 243]], { c: "#f7f9fa" });
	rect(256, 194, 24, 8, { c: BLUE, w: .7 }); rect(284, 194, 18, 8, { c: GREEN, w: .7 }); rect(306, 194, 20, 8, { c: AMBER, w: .7 });
	[[258, 16], [268, 24], [278, 20], [288, 31]].forEach(function (q) { rect(q[0], 239 - q[1], 7, q[1], { c: BLUE, w: .7, h: [60, 2.6, .3] }); });
	line([[302, 232], [309, 222], [316, 226], [328, 210]], { w: 1.2 }); brush([[302, 232], [309, 222], [316, 226], [328, 210]], RED, 2);
	[[236], [238]].forEach(function (q) { line([[302, q[0]], [328, q[0]]], { w: .6, a: .4, n: 1 }); });
	thing([[242, 248], [340, 248], [352, 260], [230, 260]], { c: STEEL, h: [0, 2.6, .34] });
	rect(230, 260, 122, 3, { c: STEEL, w: .8 });
	// Folded stack
	[[362, 253, TEAL], [363, 245, CREAM], [361, 237, RED]].forEach(function (q) { round(q[0] - 4, q[1] - 2, 34, 9, 4, { c: q[2], h: [0, 3, .22] }); });

	/* ---- 2. Real-time: the server, the phone, the signal ------------ */

	place(326, 0, function () {
	shadow(486, 374, 268);
	// Cabinet behind: server rack with a cat on it
	thing([[496, 132], [586, 132], [586, 376], [496, 376]], { c: DARK, h: [86, 3.4, .44] });
	thing([[586, 132], [600, 124], [600, 368], [586, 376]], { c: DARK, h: [86, 2.2, .6] });
	thing([[496, 132], [510, 124], [600, 124], [586, 132]], { c: DARK, h: [0, 2.6, .3] });
	for (i = 0; i < 7; i++) {
		var y = 142 + i * 32;
		rect(504, y, 74, 25, { c: i === 3 ? BLUE : STEEL, h: [0, 5, .16] });
		for (var k = 0; k < 7; k++) line([[509 + k * 5, y + 6], [509 + k * 5, y + 19]], { w: .9, a: .6, n: 1 });
		[[553, GREEN], [562, i % 3 ? GREEN : AMBER], [571, i % 2 ? AMBER : "#6fc27a"]].forEach(function (q) { oval(q[0], y + 9, 2.5, 2.5, { c: q[1], w: .8 }); });
		line([[550, y + 18], [573, y + 18]], { w: .8, a: .6 });
	}
	// The cat
	thing([[508, 126], [506, 110], [518, 96], [542, 92], [566, 97], [580, 110], [582, 125], [546, 129]], { curve: 1, c: "#e0974d", h: [58, 4.2, .26] });
	thing([[578, 116], [590, 122], [574, 131], [538, 131], [530, 126], [556, 124]], { curve: 1, c: "#d18438", h: [20, 4, .26] });
	thing([[505, 117], [503, 104], [505, 92], [513, 98], [523, 98], [532, 92], [533, 105], [530, 118], [517, 124]], { c: "#e0974d", curve: 0, h: [58, 5, .16] });
	line([[509, 109], [512, 111.5], [515, 109]], { curve: 1, w: 1.1 }); line([[522, 109], [525, 111.5], [528, 109]], { curve: 1, w: 1.1 });
	line([[517, 114], [518.5, 115.5], [520, 114]], { w: 1.2 });
	[[-1], [1]].forEach(function (q) { line([[518 + q[0] * 6, 115], [518 + q[0] * 19, 113]], { w: .6, a: .6, n: 1 }); line([[518 + q[0] * 6, 117], [518 + q[0] * 18, 119]], { w: .6, a: .6, n: 1 }); });
	[[546, 94, 543, 106], [556, 95, 554, 107], [566, 98, 563, 109]].forEach(function (q) { line([[q[0], q[1]], [q[2], q[3]]], { w: 1.3, a: .6 }); });
	// z z
	[[532, 78, 7], [545, 62, 10]].forEach(function (q) { line([[q[0], q[1]], [q[0] + q[2], q[1]], [q[0], q[1] + q[2]], [q[0] + q[2], q[1] + q[2]]], { w: 1.1, a: .6 }); });

	// Sideboard
	[[622, 352], [736, 352]].forEach(function (q) { rect(q[0], q[1], 9, 24, { c: DARKWOOD, h: [86, 3, .4] }); });
	rect(612, 272, 142, 82, { c: GREEN, h: [88, 5, .2] });
	[[618, 280], [685, 280]].forEach(function (q) { rect(q[0], q[1], 62, 67, { c: GREEN, h: [88, 6, .14], w: .9 }); });
	oval(674, 314, 2.6, 2.6, { c: AMBER }); oval(692, 314, 2.6, 2.6, { c: AMBER });
	thing([[606, 262], [760, 262], [764, 273], [602, 273]], { c: WOOD, h: [0, 2.8, .26] });

	// Phone on a stand, mid conversation
	thing([[628, 263], [676, 263], [668, 254], [636, 254]], { c: DARKWOOD, h: [0, 3, .3] });
	round(624, 146, 58, 112, 8, { c: DARK, h: [80, 3, .4] });
	round(629, 153, 48, 98, 4, { c: "#f7f9fa" });
	round(633, 160, 29, 13, 5, { c: PALE, w: .8 }); round(645, 178, 28, 13, 5, { c: BLUE, w: .8 }); round(633, 196, 33, 20, 5, { c: PALE, w: .8 }); round(651, 221, 22, 13, 5, { c: BLUE, w: .8 });
	[[637, 166, 20], [649, 184, 19], [637, 203, 24], [637, 209, 16], [655, 227, 13]].forEach(function (q) { line([[q[0], q[1]], [q[0] + q[2], q[1]]], { w: .8, a: .5, n: 1 }); });
	[[634, 243], [639, 243], [644, 243]].forEach(function (q) { oval(q[0], q[1], 1.4, 1.4, { c: DARK, w: .7 }); });
	// Router with its signal
	line([[704, 246], [697, 196]], { w: 2.4 }); line([[744, 246], [751, 196]], { w: 2.4 }); brush([[704, 246], [697, 196]], DARK, 3); brush([[744, 246], [751, 196]], DARK, 3);
	round(694, 244, 60, 18, 5, { c: PALE, h: [0, 4, .2] });
	[[704, "#6fc27a"], [712, "#6fc27a"], [720, AMBER]].forEach(function (q) { oval(q[0], 253, 1.8, 1.8, { c: q[1], w: .7 }); });
	[14, 26, 38].forEach(function (q, i) {
		var p = []; for (var a = -2.3; a <= -.84; a += .08) p.push([724 + Math.cos(a) * q, 192 + Math.sin(a) * q]);
		mark(p, "#3f86c6", 4, .95 - i * .15); line(p, { w: 1.2, a: .7 });
	});
	oval(724, 191, 3.4, 3.4, { c: BLUE });
	// Cable from the rack
	line([[601, 330], [608, 356], [606, 368], [592, 372]], { curve: 1, w: 1.8 });
	// Clock
	oval(654, 84, 30, 30, { c: NAVY, h: [50, 3.4, .34] }); oval(654, 84, 24, 24, { c: "#fbf8ef" });
	for (i = 0; i < 12; i++) line([[654 + Math.cos(i / 12 * TAU) * 19, 84 + Math.sin(i / 12 * TAU) * 19], [654 + Math.cos(i / 12 * TAU) * 22, 84 + Math.sin(i / 12 * TAU) * 22]], { w: 1.1, n: 1 });
	line([[654, 84], [654, 69]], { w: 1.8 }); line([[654, 84], [665, 90]], { w: 2 }); line([[650, 92], [661, 66]], { w: .8 }); brush([[650, 92], [661, 66]], RED, 1.6); oval(654, 84, 2, 2, { c: RED });

	});

	/* ---- 3. Computer vision: a camera over a line of boxes ---------- */

	place(316, 0, function () {
	// Window with the lorry waiting: it ships
	rect(1034, 42, 144, 132, { c: WOOD, h: [88, 4, .22] });
	thing([[1042, 50], [1170, 50], [1170, 166], [1042, 166]], { c: "#bcdcea" });
	thing([[1042, 128], [1066, 112], [1094, 122], [1124, 104], [1152, 116], [1170, 110], [1170, 148], [1042, 148]], { c: "#8fb58a", h: [-20, 5, .22] });
	rect(1042, 146, 128, 20, { c: "#9ea3a8", h: [0, 4, .22] });
	rect(1062, 96, 62, 50, { c: PALE, h: [80, 7, .14] }); thing([[1124, 110], [1142, 110], [1152, 128], [1152, 148], [1124, 148]], { c: RED, h: [80, 4, .26] });
	thing([[1129, 115], [1140, 115], [1146, 127], [1129, 127]], { c: "#d7ebf2", w: .8 }); rect(1060, 146, 94, 5, { c: DARK, w: .8 });
	[[1076], [1138]].forEach(function (q) { oval(q[0], 153, 8, 8, { c: DARK, h: [40, 2.4, .5] }); oval(q[0], 153, 3, 3, { c: STEEL, w: .8 }); });
	line([[1072, 120], [1084, 110], [1096, 122], [1112, 108]], { w: 1.4 }); brush([[1072, 120], [1084, 110], [1096, 122], [1112, 108]], BLUE, 3);
	rect(1103, 50, 5, 116, { c: WOOD, w: .9 }); rect(1028, 172, 156, 8, { c: WOOD, h: [0, 3, .24] });

	shadow(792, 374, 384);
	// Legs, rollers, belt
	[[822], [960], [1120]].forEach(function (q) {
		thing([[q[0], 306], [q[0] + 13, 306], [q[0] + 13, 376], [q[0], 376]], { c: STEEL, h: [88, 3, .32] }); rect(q[0] - 5, 372, 23, 5, { c: DARK, w: .9 });
	});
	line([[835, 350], [960, 350]], { w: 1.2 }); line([[973, 350], [1120, 350]], { w: 1.2 }); brush([[835, 350], [960, 350]], STEEL, 3); brush([[973, 350], [1120, 350]], STEEL, 3);
	thing([[806, 268], [1166, 268], [1182, 284], [790, 284]], { c: "#5e6875", h: [0, 3, .36] });
	round(786, 284, 400, 24, 12, { c: STEEL, h: [0, 5, .2] });
	for (i = 0; i < 15; i++) { oval(801 + i * 26.4, 296, 7.4, 7.4, { c: PALE, h: [45, 3.6, .3] }); oval(801 + i * 26.4, 296, 1.5, 1.5, { c: DARK }); }

	// The camera's light falls on the middle box
	wet.save();
	(function () {
		var g = wet.createLinearGradient(0, 150, 0, 276); g.addColorStop(0, "rgba(250,208,92,.72)"); g.addColorStop(1, "rgba(250,208,92,.14)");
		wet.globalCompositeOperation = "destination-over"; wet.fillStyle = g; trace(wet, [[962, 148], [984, 148], [1044, 278], [902, 278]]); wet.fill();
	})(); wet.restore();
	line([[962, 148], [904, 274]], { w: .7, a: .45, n: 1 }); line([[984, 148], [1042, 274]], { w: .7, a: .45, n: 1 });

	function crate(x, w, h, c, hurt) {
		var t = 278 - h, d = 12;
		thing([[x + w, t], [x + w + d, t - 9], [x + w + d, 269], [x + w, 278]], { c: "#b58550", h: [86, 2.8, .44] });
		thing([[x, t], [x + d, t - 9], [x + w + d, t - 9], [x + w, t]], { c: "#e2bb86", h: [0, 4, .16] });
		rect(x, t, w, h, { c: c || CARD, h: [84, 6, .18] });
		thing([[x + w * .42, t], [x + w * .42 + d, t - 9], [x + w * .58 + d, t - 9], [x + w * .58, t], [x + w * .58, t + 13], [x + w * .42, t + 13]], { c: CREAM, w: .8 });
		if (hurt) {
			thing([[x + w - 27, t], [x + w - 20, t + 12], [x + w - 13, t + 9], [x + w - 8, t + 23], [x + w, t + 20], [x + w, t]], { c: DARK, h: [40, 2.2, .5] });
			line([[x + w - 20, t + 12], [x + w - 25, t + 21], [x + w - 19, t + 28]], { w: 1.1 });
		} else {
			rect(x + 6, 278 - 18, 20, 11, { c: "#fbf8ef", w: .8 });
			for (var i = 0; i < 6; i++) line([[x + 9 + i * 2.7, 262.5], [x + 9 + i * 2.7, 268.5]], { w: i % 2 ? .7 : 1.3, n: 1 });
		}
	}
	crate(808, 54, 46); crate(940, 62, 54, null, true); crate(1076, 58, 44);
	// What the camera sees
	(function () {
		var a = 926, b = 204, c = 1028, d = 284, l = 15;
		[[[a, b + l], [a, b], [a + l, b]], [[c - l, b], [c, b], [c, b + l]], [[c, d - l], [c, d], [c - l, d]], [[a + l, d], [a, d], [a, d - l]]].forEach(function (q) { mark(q, "#d9453f", 4, 1); line(q, { w: 2, a: .9 }); });
	})();
	// Camera on its arm
	rect(886, 100, 9, 168, { c: STEEL, h: [88, 2.6, .34] }); rect(878, 262, 25, 7, { c: DARK });
	rect(886, 92, 84, 9, { c: STEEL, h: [0, 2.6, .3] }); line([[895, 126], [918, 101]], { w: 1.8 }); brush([[895, 126], [918, 101]], STEEL, 4);
	rect(966, 90, 14, 16, { c: DARK, h: [80, 3, .4] });
	round(944, 104, 58, 32, 6, { c: BLUE, h: [76, 4, .3] }); rect(958, 136, 30, 12, { c: DARK, h: [88, 2.6, .5] }); oval(973, 148, 14, 3.6, { c: "#cfe6f2" });
	oval(954, 113, 2.6, 2.6, { c: RED, w: .8 }); line([[964, 114], [992, 114]], { w: .9, a: .6 }); line([[964, 119], [984, 119]], { w: .9, a: .6 });
	// Ticks for the ones that passed
	[[1102, 206]].forEach(function (q) { mark([[q[0] - 9, q[1]], [q[0] - 2, q[1] + 8], [q[0] + 13, q[1] - 10]], "#4fa35e", 5, 1); line([[q[0] - 9, q[1]], [q[0] - 2, q[1] + 8], [q[0] + 13, q[1] - 10]], { w: 1.6 }); });

	});

	/* ---- 4. The engineer, in the middle of it all -------------------- */

	place(428, 0, function () {
		var SKIN = "#ffce6b", HAIR = "#1d1d23", SUIT = "#3b5a9d";

		// On the wall: the years and the clients
		rect(18, 46, 78, 88, { c: "#fbf8ef", h: [80, 9, .1] }); rect(18, 46, 78, 19, { c: RED, h: [0, 3, .25] });
		[[34], [57], [80]].forEach(function (q) { line([[q[0], 40], [q[0], 54]], { w: 2.2 }); });
		write("9+", 57, 101, 44); write("years", 57, 124, 25);
		rect(274, 32, 96, 112, { c: DARKWOOD, h: [88, 4, .2] }); rect(280, 38, 84, 100, { c: "#dcb787", h: [30, 6, .12] });
		for (var i = 0; i < 6; i++) { // clients, as snapshots
			var x = 286 + (i % 3) * 25.5, y = 43 + Math.floor(i / 3) * 29 + r(-1, 1);
			rect(x, y, 21, 25, { c: "#fbf8ef", w: .8 }); rect(x + 2, y + 2, 17, 21, { c: [TEAL, AMBER, PINK, GREEN, BLUE, CREAM][i], w: .5, a: .4 });
			thing([[x + 4, y + 23], [x + 6, y + 17], [x + 15, y + 17], [x + 17, y + 23]], { c: [NAVY, RED, DARK, BLUE, RED, GREEN][i], w: .7 });
			oval(x + 10.5, y + 12, 4, 4.8, { c: ["#e0ac86", "#b97f58", "#e8bb97", "#c98f67", "#dca67f", "#a86f4b"][i], w: .7 });
			thing([[x + 6, y + 11], [x + 7, y + 6], [x + 14, y + 6], [x + 15, y + 11], [x + 10.5, y + 8.5]], { c: HAIR, w: .6 });
		}
		rect(284, 103, 76, 31, { c: "#fbf8ef", w: .9 }); write("100+", 322, 117.5, 21); write("clients", 322, 131, 17);

		// Chair
		round(128, 128, 114, 134, 20, { c: DARK, h: [86, 4, .3] });

		place(0, -16, function () {
			// Hoodie
			thing([[138, 196], [150, 176], [170, 184], [200, 184], [220, 176], [232, 196], [214, 212], [156, 212]], { curve: 1, c: "#2c477f", h: [60, 3, .4] });
			thing([[104, 282], [108, 236], [122, 210], [150, 198], [170, 190], [200, 190], [220, 198], [248, 210], [262, 236], [266, 282]], { c: SUIT, h: [74, 3.4, .34] });
			thing([[170, 160], [200, 160], [202, 190], [185, 208], [168, 190]], { c: SKIN, h: [60, 4, .26] });
			thing([[167, 188], [157, 196], [172, 216], [185, 208]], { c: SUIT }); thing([[203, 188], [213, 196], [198, 216], [185, 208]], { c: SUIT });
			line([[126, 226], [132, 280]], { w: 1, a: .6 }); line([[244, 226], [238, 280]], { w: 1, a: .6 });
			h.hacker(185, 129, 1.1);
		});

		// Desk
		shadow(0, 374, 372);
		rect(34, 276, 304, 76, { c: WOOD, h: [88, 6, .18] });
		[[14, 276, 14], [344, 276, 14]].forEach(function (q) { thing([[q[0], q[1]], [q[0] + q[2], q[1]], [q[0] + q[2] - 2, 376], [q[0] + 2, 376]], { c: WOOD, h: [88, 4, .3] }); });
		thing([[10, 254], [362, 254], [374, 267], [-2, 267]], { c: WOOD, h: [1, 3.2, .2] });
		rect(-2, 267, 376, 10, { c: WOOD, h: [1, 2.6, .34] });
		rect(128, 292, 114, 36, { c: CREAM, h: [0, 8, .1] }); write("Tahasin", 185, 319, 33);

		// His laptop, with the sleeves reaching round it
		thing([[100, 236], [120, 226], [136, 240], [134, 262], [94, 262]], { curve: 1, c: SUIT, h: [60, 3.6, .36] });
		thing([[270, 236], [250, 226], [234, 240], [236, 262], [276, 262]], { curve: 1, c: SUIT, h: [120, 3.6, .36] });
		thing([[126, 203], [244, 203], [250, 260], [120, 260]], { c: STEEL, h: [72, 6, .16] });
		rect(112, 259, 146, 5, { c: STEEL, w: .9 });
		write("</>", 185, 244, 38);
		// Tea, of course
		thing([[46, 232], [70, 232], [66, 261], [50, 261]], { c: "#c9793c", h: [86, 4, .2] }); thing([[45.5, 226], [70.5, 226], [70, 234], [46, 234]], { c: "#eef3f4", w: .9 });
		[[52, 0], [63, 3]].forEach(function (q) { line([[q[0], 219 - q[1]], [q[0] + 4, 211 - q[1]], [q[0] - 1, 203 - q[1]], [q[0] + 4, 194 - q[1]]], { curve: 1, w: 1, a: .5 }); });
		// Finished products, boxed
		rect(286, 224, 72, 37, { c: CARD, h: [84, 7, .14] }); rect(294, 189, 58, 35, { c: "#e2bb86", h: [84, 7, .12] });
		write("products", 322, 249, 20); write("30+", 323, 216, 32);
	});

	/* ---- Cables: everything here hangs off his laptop ---------------- */

	[
		[[540, 263], [500, 262], [434, 262], [418, 290], [412, 312], [404, 290], [396, 262], [352, 259]],
		[[686, 263], [780, 264], [798, 268], [804, 300], [808, 330], [814, 322], [824, 318]],
		[[1080, 254], [1092, 262], [1094, 300], [1112, 326], [1150, 318], [1188, 300], [1199, 266]]
	].forEach(function (q) { var p = smooth(q); mark(p, "#2f86cf", 3.4, 1); line(p, { w: 1.4, n: 1 }); });

	/* ---- Captions ---- */
	[[214, "ERPs for factories and shops", BLUE, 262], [613, "me, a software engineer in Dhaka", AMBER, 330], [946, "apps that talk live", "#4fa35e", 172], [1302, "cameras that spot damage", "#d9453f", 236]].forEach(function (q) {
		write(q[1], q[0], 417, 33);
		mark(smooth([[q[0] - q[3] / 2, 427], [q[0] - q[3] / 6, 425], [q[0] + q[3] / 5, 428], [q[0] + q[3] / 2, 425]]), q[2], 3, .95);
	});

	return h.finish();
}
