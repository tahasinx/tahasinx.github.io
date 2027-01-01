/*
 * The small pictures of the other sections, drawn with hand.js.
 * SPOTS[name] = [width, height, draw]; spot(name) returns { pencil, paint }.
 */
var SPOTS = (function () {
	"use strict";
	var I = INKS, TAU = Math.PI * 2, LED = "#6fc27a", HAIR = "#1d1d23", PAPER = "#fbf8ef", SCREEN = "#f7f9fa";

	/* ---- Things that appear more than once ---- */
	function screen(k, x, y, w, h) { k.round(x, y, w, h, 5, { c: I.DARK, h: [72, 3, .35] }); k.rect(x + 5, y + 5, w - 10, h - 10, { c: SCREEN }); }
	function monitor(k, x, y, w, h) {
		k.thing([[x + w * .42, y + h], [x + w * .58, y + h], [x + w * .61, y + h + 15], [x + w * .39, y + h + 15]], { c: I.STEEL, h: [88, 3, .3] });
		k.round(x + w * .28, y + h + 13, w * .44, 5, 2, { c: I.STEEL }); screen(k, x, y, w, h);
	}
	function laptop(k, x, y, w, h) {
		screen(k, x, y, w, h);
		k.thing([[x - 2, y + h], [x + w + 2, y + h], [x + w + 13, y + h + 10], [x - 13, y + h + 10]], { c: I.STEEL, h: [0, 2.4, .3] }); k.rect(x - 13, y + h + 10, w + 26, 3, { c: I.STEEL, w: .8 });
	}
	function bars(k, x, y, w, h) { [.45, .7, .55, .95].forEach(function (q, i) { k.rect(x + i * w / 4, y + h * (1 - q), w / 4 - 3, h * q, { c: i === 3 ? I.RED : I.BLUE, w: .7, h: [60, 2.6, .3] }); }); }
	function rows(k, x, y, w, n) { for (var i = 0; i < n; i++) k.line([[x, y + i * 6], [x + w * (i % 2 ? .65 : 1), y + i * 6]], { w: .9, a: .55, n: 1 }); }
	function server(k, x, y, w, n) {
		var h = n * 19 + 7;
		k.thing([[x, y], [x + 9, y - 6], [x + w + 9, y - 6], [x + w, y]], { c: I.DARK, h: [0, 2.6, .3] }); k.thing([[x + w, y], [x + w + 9, y - 6], [x + w + 9, y + h - 6], [x + w, y + h]], { c: I.DARK, h: [86, 2.2, .6] });
		k.rect(x, y, w, h, { c: I.DARK, h: [86, 3.4, .4] });
		for (var i = 0; i < n; i++) {
			k.rect(x + 5, y + 5 + i * 19, w - 10, 15, { c: i === 1 ? I.BLUE : I.STEEL, h: [0, 4, .18] });
			[[LED], [I.AMBER]].forEach(function (q, j) { k.oval(x + w - 11 - j * 7, y + 12.5 + i * 19, 2, 2, { c: q[0], w: .7 }); });
			k.line([[x + 10, y + 12.5 + i * 19], [x + w * .5, y + 12.5 + i * 19]], { w: .9, a: .6 });
		}
	}
	function drum(k, x, y, w, h, c) { // a database
		k.thing([[x, y], [x + w, y], [x + w, y + h], [x + w * .8, y + h + 6], [x + w * .5, y + h + 8], [x + w * .2, y + h + 6], [x, y + h]], { c: c, h: [86, 4, .24] });
		[.36, .7].forEach(function (q) { k.line([[x, y + h * q], [x + w * .25, y + h * q + 6], [x + w * .75, y + h * q + 6], [x + w, y + h * q]], { curve: 1, w: 1 }); });
		k.oval(x + w / 2, y, w / 2, 7, { c: c, h: [0, 4, .16] });
	}
	function bust(k, x, y, s, o) { // seen from the front; y is the chin
		k.place(x, y, function () {
			k.thing([[-30, 44], [-28, 24], [-16, 14], [-6, 9], [6, 9], [16, 14], [28, 24], [30, 44]], { c: o.top, h: [74, 3.2, .3] });
			k.thing([[-7, 9], [7, 9], [0, 24]], { c: o.shirt || "#fafafa", w: .9 }); k.thing([[-6, -4], [6, -4], [7, 10], [0, 15], [-7, 10]], { c: o.skin, h: [60, 4, .24] });
			if (o.me) { k.hacker(0, -19, .5); return; }
			if (o.long) k.thing([[-19, -18], [-15, -38], [0, -45], [15, -38], [19, -18], [20, 10], [-20, 10]], { curve: 1, c: o.hair, h: [84, 2.8, .4] });
			k.thing([[-15, -30], [0, -37], [15, -30], [15, -12], [8, 1], [0, 4], [-8, 1], [-15, -12]], { curve: 1, c: o.skin, h: [64, 9, .1] });
			k.line([[-5, -5], [0, -3], [5, -5]], { curve: 1, w: 1.1 });
			k.thing([[-16, -18], [-18, -34], [-8, -46], [8, -47], [18, -36], [16, -18], [12, -30], [0, -33], [-11, -29]], { curve: 1, c: o.hair, h: [-58, 2.6, .45] });
			[-6, 6].forEach(function (q) { k.oval(q, -19, 1.7, 1.9, { c: "#222222", w: .9 }); k.line([[q - 4, -24.5], [q + 4, -24.5]], { w: 1.4 }); });
			if (o.headset) { k.line([[-17, -20], [-12, -46], [0, -51], [12, -46], [17, -20]], { curve: 1, w: 2.4 }); k.round(-21, -24, 7, 13, 3, { c: I.RED }); k.round(14, -24, 7, 13, 3, { c: I.RED }); k.line([[-18, -12], [-14, -1], [-6, 0]], { curve: 1, w: 1.5 }); }
		}, s);
	}
	var ME = { me: true, top: "#3b5a9d", shirt: "#ffce6b", skin: "#ffce6b" };
	function back(k, x, y, c, hair) { // someone listening, from behind
		k.thing([[x - 23, y + 32], [x - 21, y + 12], [x - 8, y + 3], [x + 8, y + 3], [x + 21, y + 12], [x + 23, y + 32]], { c: c, h: [74, 3.2, .34] }); k.oval(x, y - 9, 12, 15, { c: hair, h: [84, 2.6, .45] });
	}
	function cat(k, x, y) { // sitting, with opinions
		k.place(x, y, function () {
			k.line([[14, 0], [30, 0], [34, -12], [27, -20]], { curve: 1, w: 5, a: .85 }); k.brush([[14, 0], [26, 1], [33, -6], [32, -16], [27, -20]], "#e0974d", 7, 1);
			k.thing([[-15, 2], [-17, -18], [-9, -40], [7, -40], [16, -18], [16, 2]], { curve: 1, c: "#e0974d", h: [70, 4, .26] });
			k.thing([[-18, -42], [-19, -62], [-11, -56], [6, -56], [13, -63], [14, -43], [8, -33], [-10, -33]], { c: "#e0974d", h: [58, 5, .16] });
			[-9, 4].forEach(function (q) { k.oval(q, -46, 2.3, 3, { c: "#3b6b3f", w: 1 }); }); k.line([[-4, -41], [-2.5, -39], [-1, -41]], { w: 1.2 });
			[[-22, -39, -11, -40], [-22, -35, -11, -38], [18, -39, 6, -40], [18, -35, 6, -38]].forEach(function (q) { k.line([[q[0], q[1]], [q[2], q[3]]], { w: .6, a: .6, n: 1 }); });
			k.line([[-6, 2], [-6, -12]], { w: 1 }); k.line([[4, 2], [4, -12]], { w: 1 }); [[-15, -20, -8, -18], [-14, -12, -8, -11], [15, -20, 9, -18]].forEach(function (q) { k.line([[q[0], q[1]], [q[2], q[3]]], { w: 1.3, a: .6 }); });
		});
	}
	function mug(k, x, y, c) { k.line([[x + 17, y + 5], [x + 25, y + 6], [x + 24, y + 15], [x + 16, y + 16]], { curve: 1, w: 2 }); k.thing([[x, y], [x + 18, y], [x + 16, y + 22], [x + 2, y + 22]], { c: c, h: [86, 3.6, .24] }); k.line([[x + 6, y - 5], [x + 9, y - 10], [x + 5, y - 15], [x + 9, y - 20]], { curve: 1, w: .9, a: .5 }); }
	function plane(k, x, y) { k.thing([[x, y], [x + 46, y - 20], [x + 30, y + 16], [x + 18, y + 5]], { c: PAPER, h: [30, 5, .16] }); k.thing([[x + 18, y + 5], [x + 46, y - 20], [x + 21, y + 17]], { c: I.STEEL, h: [60, 3, .3] }); }
	function envelope(k, x, y, w, h) { k.rect(x, y, w, h, { c: PAPER, h: [10, 8, .1] }); k.line([[x, y + h], [x + w * .4, y + h * .5]], { w: .9 }); k.line([[x + w, y + h], [x + w * .6, y + h * .5]], { w: .9 }); k.thing([[x, y], [x + w, y], [x + w / 2, y + h * .62]], { c: PAPER, h: [0, 6, .12] }); }
	function dots(k, p, c, w) { var q = k.smooth(p); for (var i = 0; i < q.length - 2; i += 4) k.mark([q[i], q[i + 1]], c, w || 2.4, .9); }

	return {
		/* ---- Services ---- */
		"full-stack": [300, 150, function (k) {
			k.shadow(14, 134, 272);
			monitor(k, 16, 34, 108, 74); k.rect(21, 39, 98, 9, { c: I.BLUE, w: .7 }); [26, 32, 38].forEach(function (q) { k.oval(q, 43.5, 1.5, 1.5, { c: PAPER, w: .6 }); }); bars(k, 28, 58, 38, 38); rows(k, 74, 60, 36, 6);
			server(k, 154, 50, 48, 4); drum(k, 232, 62, 48, 64, I.GREEN);
			[[[97, 125], [126, 134], [142, 122], [154, 112]], [[211, 104], [221, 98], [232, 96]]].forEach(function (p) { var q = k.smooth(p); k.mark(q, "#2f86cf", 3, 1); k.line(q, { w: 1.2, n: 1 }); });
		}],
		"leadership": [300, 150, function (k) {
			k.rect(118, 10, 168, 88, { c: PAPER, h: [80, 12, .07] }); k.rect(114, 96, 176, 6, { c: I.STEEL });
			[[136, 34, I.BLUE], [184, 34, I.GREEN], [232, 34, I.AMBER]].forEach(function (q, i) { k.rect(q[0], q[1], 32, 18, { c: q[2], h: [40, 4, .2] }); if (i < 2) k.line([[q[0] + 32, 43], [q[0] + 46, 43], [q[0] + 42, 39]], { w: 1.2 }); });
			k.line([[138, 84], [166, 74], [190, 78], [222, 62], [262, 66]], { w: 1.2 }); k.brush([[138, 84], [166, 74], [190, 78], [222, 62], [262, 66]], I.RED, 2.4);
			bust(k, 62, 82, 1.28, ME); k.thing([[86, 104], [96, 98], [122, 76], [127, 82], [104, 112], [92, 120]], { curve: 1, c: ME.top, h: [40, 3.2, .3] }); k.oval(127, 77, 5.5, 5, { c: ME.skin }); k.line([[130, 74], [150, 60]], { w: 1.8 });
			back(k, 158, 122, I.GREEN, "#3b2a20"); back(k, 210, 124, I.RED, HAIR); back(k, 260, 122, I.BLUE, "#5a3b26");
		}],
		"project-management": [300, 150, function (k) {
			k.rect(18, 12, 200, 118, { c: I.WOOD, h: [1, 4, .18] }); k.rect(25, 19, 186, 104, { c: PAPER });
			["to do", "doing", "done"].forEach(function (t, i) { k.write(t, 56 + i * 62, 35, 17); if (i) k.line([[25 + i * 62, 22], [25 + i * 62, 120]], { w: .9, a: .6 }); });
			[[36, 44, I.AMBER], [58, 72, I.PINK], [34, 92, I.AMBER], [98, 46, "#8cbbe0"], [116, 80, I.PINK], [160, 42, "#9bc79f"], [182, 62, "#9bc79f"], [158, 82, "#9bc79f"], [182, 96, "#9bc79f"]].forEach(function (q) { var a = k.r(-2, 2); k.thing([[q[0], q[1]], [q[0] + 24, q[1] + a], [q[0] + 24 - a, q[1] + 21], [q[0] - a, q[1] + 21]], { c: q[2], h: [20, 6, .14], w: .9 }); rows(k, q[0] + 4, q[1] + 8, 15, 2); });
			[[165, 50], [187, 70]].forEach(function (q) { k.mark([[q[0], q[1]], [q[0] + 4, q[1] + 5], [q[0] + 13, q[1] - 6]], "#2f8a45", 3, 1); });
			k.oval(254, 46, 27, 27, { c: I.NAVY, h: [50, 3.4, .34] }); k.oval(254, 46, 21, 21, { c: PAPER }); for (var i = 0; i < 12; i++) k.line([[254 + Math.cos(i / 12 * TAU) * 17, 46 + Math.sin(i / 12 * TAU) * 17], [254 + Math.cos(i / 12 * TAU) * 20, 46 + Math.sin(i / 12 * TAU) * 20]], { w: 1, n: 1 });
			k.line([[254, 46], [254, 32]], { w: 1.8 }); k.line([[254, 46], [264, 50]], { w: 2 }); k.oval(254, 46, 2, 2, { c: I.RED }); mug(k, 243, 107, I.RED);
		}],
		"architecture": [300, 150, function (k) {
			k.shadow(20, 130, 250);
			k.thing([[30, 30], [248, 18], [266, 120], [18, 130]], { c: "#2f6ea8", h: [-4, 7, .1] }); k.thing([[242, 18], [256, 15], [275, 117], [262, 122]], { c: "#5c93c4", h: [80, 3, .24] });
			var W = "#ffffff", box = function (x, y) { k.mark([[x, y], [x + 30, y - 1], [x + 31, y + 18], [x, y + 19], [x, y]], W, 2, .95); };
			[[48, 46], [48, 88], [112, 64], [176, 38], [180, 82]].forEach(function (q) { box(q[0], q[1]); });
			[[[78, 55], [96, 55], [96, 72], [112, 72]], [[78, 97], [96, 97], [96, 76], [112, 76]], [[143, 72], [160, 70], [160, 47], [176, 46]], [[143, 75], [160, 77], [160, 91], [180, 91]]].forEach(function (q) { k.mark(q, W, 1.8, .95); });
			k.mark([[219, 50], [228, 46], [236, 52], [228, 58], [219, 50]], W, 1.8, .95); k.mark([[222, 90], [231, 86], [239, 92], [231, 98], [222, 90]], W, 1.8, .95);
			k.thing([[92, 112], [222, 136], [219, 148], [89, 124]], { c: I.AMBER, h: [10, 5, .16] }); for (var i = 0; i < 16; i++) k.line([[98 + i * 7.6, 114 + i * 1.4], [97 + i * 7.6, 114 + i * 1.4 + (i % 4 ? 4 : 7)]], { w: .8, n: 1 });
			k.thing([[228, 76], [233, 79], [204, 122], [197, 125], [198, 117]], { c: I.RED, h: [56, 3, .2] }); k.thing([[198, 117], [204, 122], [195, 127]], { c: "#ecd2a8" });
		}],
		"mobile": [300, 150, function (k) {
			k.shadow(24, 134, 250); monitor(k, 26, 22, 138, 90); k.rect(31, 27, 34, 80, { c: I.NAVY, w: .8, h: [86, 4, .24] }); [[40], [52], [64], [76]].forEach(function (q) { k.line([[37, q[0]], [58, q[0]]], { w: 1, a: .7, n: 1 }); }); bars(k, 76, 48, 46, 50); rows(k, 128, 52, 26, 7); k.rect(74, 32, 82, 9, { c: I.AMBER, w: .7 });
			k.round(206, 24, 62, 112, 9, { c: I.DARK, h: [80, 3, .4] }); k.round(211, 32, 52, 95, 4, { c: SCREEN }); k.rect(211, 36, 52, 12, { c: I.NAVY, w: .8 }); bars(k, 218, 56, 40, 32); k.round(217, 97, 40, 9, 4, { c: I.AMBER, w: .8 }); rows(k, 218, 113, 36, 2); k.oval(237, 131.5, 2, 2, { c: PAPER, w: .7 });
			dots(k, [[166, 50], [178, 40], [190, 40], [202, 50]], "#2f86cf", 3); k.mark([[195, 50], [203, 51], [204, 42]], "#2f86cf", 3, 1); dots(k, [[202, 92], [190, 101], [178, 101], [168, 92]], "#2f86cf", 3); k.mark([[175, 92], [167, 91], [166, 100]], "#2f86cf", 3, 1);
		}],
		"problem-solving": [300, 150, function (k) {
			k.shadow(20, 132, 256); cat(k, 54, 130);
			k.oval(128, 104, 30, 28, { c: I.BLUE, h: [30, 4, .3] }); for (var i = 0; i < 8; i++) { var a = i * .8; k.line([[128 + Math.cos(a) * 28, 104 + Math.sin(a) * 26], [128 + Math.cos(a + 1.2) * 12, 104 + Math.sin(a + 1.2) * 11], [128 + Math.cos(a + 2.5) * 28, 104 + Math.sin(a + 2.5) * 26]], { curve: 1, w: 1.1, a: .8 }); }
			var t = k.smooth([[150, 122], [170, 130], [184, 104], [166, 96], [172, 118], [196, 126], [208, 108], [196, 98], [200, 120], [228, 124], [246, 112], [246, 94]]); k.mark(t, I.BLUE, 3.4, 1); k.line(t, { w: 1.1, n: 1 });
			k.oval(246, 50, 24, 25, { c: "#f6cf5e", h: [60, 7, .14] }); k.thing([[236, 70], [256, 70], [254, 80], [238, 80]], { c: "#f6cf5e" }); k.rect(238, 79, 16, 13, { c: I.STEEL, h: [0, 2.6, .5] }); k.line([[240, 70], [238, 54], [243, 48], [246, 56], [249, 48], [254, 54], [252, 70]], { curve: 1, w: 1.1 });
			[[-2.6], [-2.1], [-1.57], [-1.04], [-.5]].forEach(function (q) { k.mark([[246 + Math.cos(q[0]) * 31, 50 + Math.sin(q[0]) * 31], [246 + Math.cos(q[0]) * 41, 50 + Math.sin(q[0]) * 41]], I.AMBER, 3.4, 1); });
		}],

		/* ---- Experience, newest first ---- */
		"job-tecfiq": [220, 160, function (k) { // point of sale, documents
			k.shadow(18, 146, 190);
			k.thing([[30, 104], [126, 104], [136, 146], [20, 146]], { c: I.STEEL, h: [0, 4, .24] }); k.rect(20, 126, 116, 20, { c: I.DARK, h: [0, 3, .3] }); k.oval(78, 136, 4, 3, { c: I.AMBER });
			for (var i = 0; i < 8; i++) k.rect(40 + (i % 4) * 11, 109 + Math.floor(i / 4) * 8, 8, 5.5, { c: i === 7 ? I.GREEN : PAPER, w: .7 });
			k.thing([[92, 70], [116, 70], [114, 110], [95, 110]], { c: PAPER, h: [80, 9, .1] }); rows(k, 97, 77, 13, 5); k.round(26, 36, 62, 48, 4, { c: I.DARK, h: [72, 3, .35] }); k.rect(31, 41, 52, 38, { c: SCREEN }); bars(k, 36, 48, 24, 26); rows(k, 64, 50, 14, 4); k.rect(52, 84, 10, 20, { c: I.STEEL });
			k.thing([[152, 40], [188, 40], [200, 52], [200, 112], [152, 112]], { c: PAPER, h: [84, 10, .08] }); k.thing([[188, 40], [200, 52], [188, 52]], { c: I.STEEL }); rows(k, 160, 62, 30, 5); k.oval(194, 110, 14, 14, { c: I.GREEN, h: [50, 4, .2] }); k.mark([[187, 110], [192, 116], [202, 104]], "#ffffff", 3.4, 1);
		}],
		"job-try": [220, 160, function (k) { // the team, and its hundred businesses
			bust(k, 44, 88, 1.05, { top: I.GREEN, skin: "#e0b08c", hair: "#3b2418", long: true }); bust(k, 178, 88, 1.05, { top: I.RED, skin: "#b97f58", hair: HAIR, headset: true }); bust(k, 111, 84, 1.35, ME);
			k.rect(8, 134, 206, 9, { c: I.WOOD, h: [1, 3, .24] }); k.rect(24, 143, 174, 13, { c: I.WOOD, h: [88, 6, .2] });
			k.thing([[82, 108], [140, 108], [144, 134], [78, 134]], { c: I.STEEL, h: [72, 6, .16] }); k.write("100+", 111, 128, 22);
		}],
		"job-wazit": [220, 160, function (k) { // an internet provider
			k.shadow(14, 148, 194);
			k.line([[92, 148], [110, 40]], { w: 2.2 }); k.line([[128, 148], [110, 40]], { w: 2.2 }); k.brush([[92, 148], [110, 40]], I.RED, 4, .95); k.brush([[128, 148], [110, 40]], I.RED, 4, .95);
			[[62, 106.4, 113.6], [84, 102.6, 117.4], [106, 99, 121], [128, 95.3, 124.7]].forEach(function (q, i, all) { k.line([[q[1], q[0]], [q[2], q[0]]], { w: 1.5 }); if (i) { k.line([[all[i - 1][1], all[i - 1][0]], [q[2], q[0]]], { w: 1.1 }); k.line([[all[i - 1][2], all[i - 1][0]], [q[1], q[0]]], { w: 1.1 }); } });
			k.oval(110, 36, 5, 5, { c: I.AMBER }); [14, 25, 36].forEach(function (q, i) { [0, Math.PI].forEach(function (b) { var p = []; for (var a = -.75; a <= .75; a += .1) p.push([110 + Math.cos(a + b) * q, 36 + Math.sin(a + b) * q]); k.mark(p, "#3f86c6", 3, .95 - i * .15); }); });
			[[20, 108, I.AMBER], [148, 104, I.GREEN], [182, 116, I.PINK]].forEach(function (q) { var x = q[0], y = q[1], w = 34; k.rect(x, y, w, 148 - y, { c: q[2], h: [84, 5, .2] }); k.thing([[x - 5, y], [x + w / 2, y - 19], [x + w + 5, y]], { c: "#b5654a", h: [30, 3.4, .3] }); k.rect(x + 6, y + 8, 9, 9, { c: "#fbe9a8" }); k.rect(x + 20, 130, 9, 18, { c: I.DARKWOOD }); });
		}],
		"job-newzentech": [220, 160, function (k) { // the first computer
			k.shadow(26, 146, 170); k.thing([[46, 34], [144, 34], [150, 42], [150, 112], [144, 118], [46, 118], [42, 112], [42, 42]], { c: "#e5dcc4", h: [84, 5, .18] }); k.round(53, 44, 86, 60, 9, { c: I.DARK, h: [60, 3, .45] });
			[[62, 58, 26], [70, 67, 40], [70, 76, 30], [78, 85, 38], [62, 94, 22]].forEach(function (q, i) { k.mark([[q[0], q[1]], [q[0] + q[2], q[1]]], ["#7fd6a0", "#f2c14e", "#8cc8f5", "#7fd6a0", "#f2a09b"][i], 3.2, 1); });
			k.oval(138, 111, 2, 2, { c: LED }); k.rect(74, 118, 42, 8, { c: "#d8cdb0", h: [0, 3, .3] }); k.thing([[40, 130], [148, 130], [158, 146], [30, 146]], { c: "#e5dcc4", h: [0, 8, .1] }); for (var i = 0; i < 3; i++) for (var j = 0; j < 11 - i; j++) k.rect(44 - i * 2.6 + j * 9.6, 132.5 + i * 4.4, 7, 3, { c: PAPER, w: .6, line: 0 }), k.line([[44 - i * 2.6 + j * 9.6, 135.6 + i * 4.4], [51 - i * 2.6 + j * 9.6, 135.6 + i * 4.4]], { w: .7, n: 1, a: .7 });
			mug(k, 172, 124, I.TEAL);
		}],

		/* ---- Education, skills, awards ---- */
		"education": [420, 190, function (k) {
			k.shadow(20, 174, 380);
			[[92, 154, 150, 20, I.BLUE], [102, 134, 132, 20, I.RED], [88, 116, 140, 18, I.GREEN]].forEach(function (q) { k.rect(q[0], q[1], q[2], q[3], { c: q[4], h: [0, 5, .2] }); k.rect(q[0] + q[2] - 9, q[1] + 3, 9, q[3] - 6, { c: PAPER, h: [0, 2.4, .4] }); k.line([[q[0] + 12, q[1]], [q[0] + 12, q[1] + q[3]]], { w: 1.2 }); k.line([[q[0] + 18, q[1]], [q[0] + 18, q[1] + q[3]]], { w: .9 }); });
			k.write("SQL", 166, 131, 18); k.write("algorithms", 166, 150, 19); k.write("networks", 166, 170, 19);
			k.thing([[120, 76], [196, 76], [192, 108], [158, 116], [124, 108]], { c: I.NAVY, h: [84, 3.4, .4] }); k.thing([[158, 38], [236, 64], [158, 92], [80, 64]], { c: I.NAVY, h: [18, 3.4, .36] }); k.line([[158, 65], [214, 76], [216, 102]], { w: 1.6 }); k.brush([[158, 65], [214, 76], [216, 102]], I.AMBER, 3); k.thing([[212, 100], [221, 100], [224, 120], [209, 120]], { c: I.AMBER, h: [86, 2.4, .5] });
			k.thing([[268, 92], [392, 84], [396, 160], [272, 168]], { c: PAPER, h: [-4, 9, .1] }); k.write("BSc in CSE", 331, 121, 26, { turn: -.06 }); rows(k, 292, 136, 74, 2); k.oval(372, 152, 12, 12, { c: I.RED, h: [40, 3, .3] }); k.thing([[365, 161], [362, 180], [371, 174], [379, 180], [378, 161]], { c: I.RED, h: [84, 3, .3] });
			k.rect(24, 168, 44, 6, { c: I.DARK }); k.line([[46, 168], [34, 120], [58, 84]], { w: 3 }); k.brush([[46, 168], [34, 120], [58, 84]], I.STEEL, 4); k.thing([[50, 66], [76, 84], [60, 102], [36, 88]], { curve: 1, c: I.AMBER, h: [40, 4, .26] });
		}],
		"skills": [300, 150, function (k) { // the toolbox
			k.shadow(40, 136, 230);
			k.thing([[96, 72], [88, 18], [95, 8], [106, 9], [104, 20], [110, 24], [118, 18], [121, 28], [114, 36], [118, 72]], { c: I.STEEL, h: [84, 3.6, .26] });
			k.thing([[136, 72], [136, 40], [150, 40], [150, 72]], { c: I.RED, h: [86, 3, .34] }); k.thing([[140, 40], [141, 12], [145, 12], [146, 40]], { c: I.STEEL });
			k.thing([[168, 72], [168, 26], [175, 10], [182, 26], [182, 72]], { c: I.AMBER, h: [88, 4, .24] }); k.thing([[168, 26], [175, 10], [182, 26]], { c: "#ecd2a8" }); k.thing([[172.6, 15.4], [175, 10], [177.4, 15.4]], { c: I.DARK });
			k.thing([[200, 72], [200, 30], [228, 30], [228, 72]], { c: PAPER }); k.write("{ }", 214, 54, 24);
			k.rect(56, 66, 196, 24, { c: I.BLUE, h: [0, 4, .2] }); k.rect(48, 88, 212, 48, { c: I.BLUE, h: [0, 5, .26] }); k.rect(138, 82, 32, 15, { c: I.STEEL, h: [0, 3, .3] }); k.rect(84, 102, 140, 26, { c: I.CREAM }); k.write("9+ years in use", 154, 121, 23);
		}],
		"award": [180, 190, function (k) {
			k.shadow(34, 174, 112); [-1, 1].forEach(function (d) { k.line([[90 + d * 34, 34], [90 + d * 60, 34], [90 + d * 58, 66], [90 + d * 26, 84]], { curve: 1, w: 3 }); k.brush(k.smooth([[90 + d * 34, 34], [90 + d * 60, 34], [90 + d * 58, 66], [90 + d * 26, 84]]), "#e4ad36", 6, .95); });
			k.thing([[50, 20], [130, 20], [127, 58], [112, 88], [98, 100], [82, 100], [68, 88], [53, 58]], { c: "#f0bf4a", h: [80, 5, .22] }); k.oval(90, 20, 40, 6, { c: "#d99f2e", h: [0, 3, .3] }); k.rect(83, 100, 14, 24, { c: "#e4ad36", h: [88, 3, .36] }); k.thing([[68, 124], [112, 124], [118, 138], [62, 138]], { c: "#e4ad36", h: [0, 3, .3] }); k.rect(52, 138, 76, 36, { c: I.DARKWOOD, h: [0, 4, .3] }); k.rect(60, 145, 60, 21, { c: PAPER }); k.write("Task Master", 90, 160, 12.5); k.write("100%", 90, 66, 30);
			[[24, 20], [158, 12], [164, 104], [18, 110]].forEach(function (q) { k.mark([[q[0] - 7, q[1]], [q[0] + 7, q[1]]], I.AMBER, 2.8, 1); k.mark([[q[0], q[1] - 7], [q[0], q[1] + 7]], I.AMBER, 2.8, 1); });
		}],

		/* ---- Work, for the tools without a screenshot ---- */
		"qrshare": [320, 200, function (k) {
			k.shadow(18, 168, 284); laptop(k, 30, 84, 92, 68); laptop(k, 198, 84, 92, 68); var s = 7;
			["1110111", "1010101", "1110111", "0001010", "1110101", "1011011", "1110111"].forEach(function (l, j) { l.split("").forEach(function (q, i) { if (+q) k.rect(51 + i * s, 93 + j * s, s, s, { c: I.DARK, line: 0, t: 1 }); }); });
			k.oval(244, 118, 20, 20, { c: I.GREEN, h: [50, 4, .2] }); k.mark([[234, 118], [241, 126], [255, 109]], "#ffffff", 4.4, 1);
			dots(k, [[78, 78], [88, 48], [108, 32], [134, 26]], "#2f86cf", 3); dots(k, [[184, 26], [212, 32], [232, 48], [243, 74]], "#2f86cf", 3); k.mark([[234, 68], [243, 78], [251, 67]], "#2f86cf", 3.2, 1);
			k.thing([[140, 8], [168, 8], [178, 18], [178, 52], [140, 52]], { c: PAPER, h: [84, 10, .08] }); k.thing([[168, 8], [178, 18], [168, 18]], { c: I.STEEL }); rows(k, 147, 26, 22, 4);
		}],
		"live-connect": [320, 200, function (k) {
			k.shadow(40, 184, 240); monitor(k, 34, 16, 252, 146);
			k.rect(42, 24, 116, 108, { c: "#cfe0ea", w: .9 }); k.rect(162, 24, 116, 108, { c: "#ecdcc6", w: .9 }); k.ink.save(); k.wet.save(); [k.ink, k.wet].forEach(function (x) { x.beginPath(); x.rect(42, 24, 236, 108); x.clip(); });
			bust(k, 100, 92, 1.25, ME); bust(k, 220, 92, 1.25, { top: I.TEAL, skin: "#e0b08c", hair: "#3b2418", long: true }); k.ink.restore(); k.wet.restore();
			[[134, I.GREEN], [160, I.RED], [186, I.BLUE]].forEach(function (q) { k.oval(q[0], 145, 8, 8, { c: q[1], h: [40, 4, .2] }); }); [[196, 18], [208, 26], [220, 12], [232, 22], [244, 16]].forEach(function (q) { k.mark([[q[0] + 6, 145 - q[1] / 4], [q[0] + 6, 145 + q[1] / 4]], "#3f86c6", 3, 1); });
		}],
		"framecatcher": [320, 200, function (k) {
			var hill = function (x, y, w, h, c) { k.rect(x, y, w, h, { c: c, w: .9 }); k.oval(x + w * .75, y + h * .28, h * .12, h * .12, { c: I.AMBER, w: .8 }); k.thing([[x, y + h], [x, y + h * .7], [x + w * .3, y + h * .38], [x + w * .55, y + h * .72], [x + w * .75, y + h * .55], [x + w, y + h * .8], [x + w, y + h]], { c: I.LEAF, h: [-30, 5, .24], w: .9 }); };
			k.thing([[0, 96], [320, 84], [320, 168], [0, 180]], { c: I.DARK, h: [-2, 3.4, .36] });
			for (var i = 0; i < 17; i++) { k.rect(6 + i * 19, 99.5 - i * .7, 9, 7, { c: PAPER, w: .7 }); k.rect(6 + i * 19, 167 - i * .7, 9, 7, { c: PAPER, w: .7 }); }
			[[10, 112], [90, 109], [250, 103]].forEach(function (q, j) { hill(q[0], q[1], 70, 50, ["#bcdcea", "#e6d3c0", "#c9d7ee"][j]); });
			k.thing([[150, 34], [262, 22], [270, 116], [158, 128]], { c: PAPER, h: [80, 12, .07] }); k.place(158, 38, function () { hill(4, 2, 92, 62, "#bcdcea"); }); k.mark([[224, 108], [231, 115], [246, 98]], "#4fa35e", 4.4, 1);
			k.round(34, 26, 84, 54, 7, { c: I.NAVY, h: [76, 4, .28] }); k.rect(54, 17, 30, 10, { c: I.DARK }); k.oval(76, 54, 21, 21, { c: I.STEEL }); k.oval(76, 54, 14, 14, { c: I.DARK, h: [50, 3, .4] }); k.oval(71, 49, 4, 4, { c: "#cfe6f2", w: .7 }); k.rect(100, 33, 10, 6, { c: I.AMBER });
			[[130, 26, 144, 18], [132, 42, 148, 44], [126, 14, 132, 3]].forEach(function (q) { k.mark([[q[0], q[1]], [q[2], q[3]]], I.AMBER, 3.4, 1); });
		}],
		"vanilla-spa": [320, 200, function (k) {
			k.round(96, 22, 200, 146, 6, { c: I.STEEL, h: [0, 6, .12] }); k.rect(102, 42, 188, 120, { c: SCREEN }); [[108, I.RED], [118, I.AMBER], [128, I.GREEN]].forEach(function (q) { k.oval(q[0], 32, 3.2, 3.2, { c: q[1], w: .8 }); }); k.round(142, 26.5, 140, 11, 4, { c: PAPER, w: .8 }); k.write("/about", 168, 36, 13);
			k.rect(112, 52, 168, 30, { c: I.BLUE, h: [20, 6, .18] }); [[112, I.AMBER], [170, I.PINK], [228, I.GREEN]].forEach(function (q) { k.rect(q[0], 92, 50, 34, { c: q[1], h: [30, 6, .14] }); rows(k, q[0] + 2, 135, 42, 3); });
			k.shadow(14, 182, 90); k.rect(50, 44, 9, 140, { c: I.DARKWOOD, h: [88, 3, .36] });
			[["/home", 54, 1, I.CREAM], ["/about", 84, 1, I.AMBER], ["/user/{id}", 114, 1, I.CREAM]].forEach(function (q) { k.thing([[14, q[1]], [104, q[1]], [116, q[1] + 11], [104, q[1] + 22], [14, q[1] + 22]], { c: q[3], h: [1, 4, .16] }); k.write(q[0], 60, q[1] + 16.5, 19); });
		}],

		/* ---- Contact ---- */
		"contact": [470, 150, function (k) {
			k.shadow(330, 134, 126); k.rect(385, 84, 12, 54, { c: I.DARKWOOD, h: [88, 3, .36] });
			k.thing([[340, 86], [340, 52], [348, 38], [362, 33], [376, 38], [384, 52], [384, 86]], { c: I.DARK, h: [60, 3, .45] }); k.thing([[362, 33], [426, 33], [440, 39], [448, 53], [448, 86], [384, 86], [384, 52], [376, 38]], { c: I.RED, h: [0, 5, .22] }); k.write("Tahasin", 416, 70, 20); k.rect(430, 8, 5, 34, { c: I.STEEL }); k.rect(434, 8, 18, 12, { c: I.AMBER });
			envelope(k, 316, 50, 44, 28); k.thing([[334, 84], [334, 90], [380, 90], [384, 86]], { c: I.RED });
			dots(k, [[20, 118], [70, 128], [110, 92], [92, 62], [66, 78], [88, 108], [146, 96], [188, 52]], "#3f86c6", 2.6); plane(k, 190, 48); dots(k, [[244, 36], [266, 34], [290, 44], [308, 58]], "#3f86c6", 2.6);
			k.round(18, 30, 40, 72, 6, { c: I.DARK, h: [80, 3, .4] }); k.round(22, 36, 32, 58, 3, { c: SCREEN }); k.round(25, 42, 20, 10, 4, { c: I.PALE, w: .8 }); k.round(31, 57, 20, 10, 4, { c: I.BLUE, w: .8 }); k.round(25, 72, 20, 10, 4, { c: I.PALE, w: .8 });
		}]
	};
})();
function spot(name) { var s = SPOTS[name], k = hand(s[0], s[1], name === "contact" || name === "education" ? 1.9 : 2, 7 + name.length * 13); s[2](k); return k.finish(); }
