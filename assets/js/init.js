/*
 * Portfolio behaviour. No dependencies.
 * (jQuery is still loaded, but only for the contact form in email.js.)
 *
 * The address is the state: #work, #about/experience, #work/karkhana. Every link
 * is a plain link to one of those, so Back, refresh and sharing just work.
 */
(function () {
	"use strict";

	var root = document.documentElement;
	var $ = function (s, c) { return (c || document).querySelector(s); };
	var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
	var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

	/* ---- Theme ------------------------------------------------------ */

	function spreadFrom(x, y) {
		root.style.setProperty("--x", x + "px");
		root.style.setProperty("--y", y + "px");
		root.style.setProperty("--r", Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + "px");
	}

	// The new theme spreads from (x, y), where the cord was pulled
	window.change_mode = function (x, y) {
		var mode = root.classList.contains("dark") ? "light" : "dark";
		var apply = function () { root.classList.toggle("dark", mode === "dark"); };
		if (document.startViewTransition && !calm) {
			spreadFrom(x, y);
			document.startViewTransition(apply);
		} else apply();
		try { localStorage.setItem("mode", mode); } catch (e) { }
	};

	/* ---- Sections --------------------------------------------------- */

	var sections = $$(".section");
	var current = "home";

	function markNav(id) {
		$$(".nav a").forEach(function (a) {
			if (a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "page");
			else a.removeAttribute("aria-current");
		});
	}
	function showSection(id) {
		sections.forEach(function (s) { s.classList.toggle("is-current", s.id === id); });
		root.classList.toggle("off-home", id !== "home");
		current = id;
		window.scrollTo(0, 0);
	}

	function route(first) {
		var parts = location.hash.slice(1).split("/");
		var known = sections.some(function (s) { return s.id === parts[0]; });
		if (parts[0] && !known && first !== true) return; // an in-page anchor such as the skip link
		var id = known ? parts[0] : "home";

		closeMenu();
		if (service.open) service.close();
		markNav(id);
		var mine = ++visit, from = origin();
		function arrive() {
			if (id !== current) {
				showSection(id);
				if (first !== true) $("#content").focus({ preventScroll: true });
			}
			if (id === "about") selectTab(parts[1]);
			if (id === "work") showWork(parts[1]);
			if (id === "work" && parts[1]) openProject(parts[1]); else closeProject();
		}
		if (first === true || calm || id === current || !document.startViewTransition) return arrive();
		root.classList.add("is-paging");
		spreadFrom(from.x, from.y);
		var change = paging = document.startViewTransition(function () { if (mine === visit) arrive(); });
		change.ready.catch(function () { }); // skipped, as when the next click comes early
		change.finished.catch(function () { }).then(function () { if (paging === change) { root.classList.remove("is-paging"); paging = null; } });
	}

	// Sections change like the theme does: the new one spreads from where the visitor
	// clicked or swiped, or from the middle when they used Back.
	var visit = 0, paging = null, spot = { x: 0, y: 0, at: -1e4 };
	function touched(x, y) { spot = { x: x, y: y, at: performance.now() }; }
	function origin() {
		if (performance.now() - spot.at < 600) return spot;
		var r = $("#content").getBoundingClientRect();
		return { x: r.left + r.width / 2, y: innerHeight / 2 };
	}
	document.addEventListener("click", function (e) {
		if (paging && e.target === root) { // browsers hold clicks back while the circle opens: finish it, then pass the click on
			paging.finished.then(function () {
				var el = document.elementFromPoint(e.clientX, e.clientY);
				if (el && el !== root) el.click();
			});
			return paging.skipTransition();
		}
		if (e.detail) return touched(e.clientX, e.clientY);
		var r = e.target.getBoundingClientRect(); // the keyboard
		touched(r.left + r.width / 2, r.top + r.height / 2);
	}, true);

	/* ---- Menu (small screens) --------------------------------------- */

	var menu = $("#menu");
	var menuBtn = $(".menu_btn");

	function setMenu(open) {
		menu.classList.toggle("is-open", open);
		menuBtn.setAttribute("aria-expanded", String(open));
		document.body.classList.toggle("is-locked", open);
		$("#content").inert = open;
	}
	function closeMenu() { if (menu.classList.contains("is-open")) setMenu(false); }

	menuBtn.addEventListener("click", function () { setMenu(!menu.classList.contains("is-open")); });
	document.addEventListener("click", function (e) {
		if (e.target.closest("#menu a") || !e.target.closest("#menu, .topbar, .cord")) closeMenu();
	});
	document.addEventListener("keydown", function (e) {
		if (e.key === "Escape" && menu.classList.contains("is-open")) { closeMenu(); menuBtn.focus(); }
	});
	matchMedia("(max-width: 1040px)").addEventListener("change", closeMenu);

	/* ---- Pull past the end (small screens) ---------------------------- */

	// A swipe that starts at the very end of a section leads to the next one, at the very
	// top to the previous one. The top of Home is left to the browser's own pull to refresh.
	(function () {
		var small = matchMedia("(max-width: 1040px)"), pill = $(".pull"), text = $("span", pill);
		var START = 14, FAR = 110; // px: when the hint appears, when letting go counts
		var x = 0, y = 0, ends = null, way = 0, far = 0;

		function atEnd(w) { return w < 0 ? scrollY <= 2 : root.scrollHeight - innerHeight - scrollY <= 4; }
		function target(w) { return sections[sections.findIndex(function (s) { return s.id === current; }) + w]; }
		function typing() { return !!window.visualViewport && innerHeight - visualViewport.height > 120; } // the keyboard is open
		function stop() { ends = null; way = far = 0; pill.classList.remove("is-on", "is-ready"); }

		function hint(w) {
			var to = target(w), name = $('#menu .nav a[href="#' + to.id + '"]').lastChild.textContent.trim();
			way = w;
			text.textContent = (w > 0 ? "Next: " : "Previous: ") + name;
			pill.classList.toggle("at-top", w < 0);
		}

		document.addEventListener("touchstart", function (e) {
			stop();
			if (!small.matches || e.touches.length > 1 || document.body.classList.contains("is-locked")) return;
			var box = e.target.closest("textarea");
			if (typing() || e.target.closest(".cord") || (box && box.scrollHeight > box.clientHeight + 1) || (window.visualViewport && visualViewport.scale > 1.05)) return;
			x = e.touches[0].clientX; y = e.touches[0].clientY;
			ends = { "-1": atEnd(-1), "1": atEnd(1) };
		}, { passive: true });

		document.addEventListener("touchmove", function (e) {
			if (!ends) return;
			var dx = e.touches[0].clientX - x, dy = y - e.touches[0].clientY, w = dy > 0 ? 1 : -1;
			far = Math.abs(dy);
			if (e.touches.length > 1 || (!way && Math.abs(dx) > START && Math.abs(dx) > far)) return stop(); // a pinch, or a sideways swipe
			if (!way) {
				if (far < START) return;
				if (!ends[w] || !target(w) || String(getSelection())) return stop();
				hint(w);
			}
			if (w !== way) far = 0; // pulled back
			else if (!atEnd(way)) return stop();
			pill.style.setProperty("--pull", Math.max(0, Math.min(1, (far - START) / (FAR - START))).toFixed(3));
			pill.classList.toggle("is-on", far >= START);
			pill.classList.toggle("is-ready", far >= FAR);
		}, { passive: true });

		document.addEventListener("touchend", function (e) {
			var to = target(way), go = ends && way && far >= FAR;
			stop();
			if (!go) return;
			touched(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
			location.hash = "#" + to.id;
		});
		document.addEventListener("touchcancel", stop);
	})();

	/* ---- About tabs ------------------------------------------------- */

	var tabs = $$("#about .tab");

	function selectTab(name) {
		var tab = tabs.filter(function (t) { return t.dataset.tab === name; })[0] || tabs[0];
		tabs.forEach(function (t) {
			var on = t === tab;
			t.setAttribute("aria-selected", String(on));
			t.tabIndex = on ? 0 : -1;
			$("#tab-" + t.dataset.tab).hidden = !on;
		});
		var bar = tab.parentNode; // keep the chosen tab in view where the row scrolls
		bar.scrollLeft = tab.offsetLeft - bar.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
	}
	function goTab(tab) {
		history.replaceState(null, "", "#about" + (tab === tabs[0] ? "" : "/" + tab.dataset.tab));
		selectTab(tab.dataset.tab);
	}
	tabs.forEach(function (tab, i) {
		tab.addEventListener("click", function () { goTab(tab); });
		tab.addEventListener("keydown", function (e) {
			var to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
			if (to === undefined) return;
			e.preventDefault();
			to = tabs[(to + tabs.length) % tabs.length];
			goTab(to);
			to.focus();
		});
	});

	/* ---- Dialogs: shared behaviour ---------------------------------- */

	function openDialog(d) {
		d.showModal();
		d.scrollTop = 0;
		document.body.classList.add("is-locked");
	}
	$$("dialog").forEach(function (d) {
		d.addEventListener("close", function () { document.body.classList.remove("is-locked"); });
	});
	function wantsClose(d, e) { return e.target === d || e.target.closest("[data-close]"); }

	/* ---- Services --------------------------------------------------- */

	var service = $("#service_sheet");

	$$(".card").forEach(function (card) {
		$(".more", card).addEventListener("click", function () {
			$("#service_sheet_title").textContent = $("h3", card).textContent;
			$(".sheet_body", service).innerHTML = $(".card_more", card).innerHTML;
			openDialog(service);
			$("#service_sheet_title").focus();
		});
	});
	service.addEventListener("click", function (e) { if (wantsClose(service, e)) service.close(); });

	/* ---- Work ------------------------------------------------------- */

	// #work is the live products; #work/selected and #work/SLUG the projects on GitHub
	function showWork(part) {
		var live = part !== "selected" && !projects.some(function (p) { return p.dataset.slug === part; });
		$("#work_live").hidden = !live;
		$("#work_selected").hidden = live;
		$$("#work .tab").forEach(function (t) {
			if ((t.dataset.work === "live") === live) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
		});
	}

	var projects = $$(".project");
	var filters = $$(".filters button");

	filters.forEach(function (btn) {
		btn.addEventListener("click", function () {
			var key = btn.dataset.filter, shown = 0;
			filters.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
			projects.forEach(function (p) {
				p.hidden = key !== "*" && !p.classList.contains(key);
				if (!p.hidden) shown++;
			});
			$("#filter_status").textContent = shown + " projects shown";
		});
	});

	var sheet = $("#project_sheet");
	var openSlug = null;

	function openProject(slug) {
		var item = projects.filter(function (p) { return p.dataset.slug === slug; })[0];
		if (!item) return closeProject(); // #work/selected
		if (sheet.open && openSlug === slug) return;
		openSlug = slug;

		var img = $(".shot:not(.shot_icon) img", item), big = $(".sheet_shot img", sheet);
		sheet.classList.toggle("no-shot", !img);
		if (img) {
			["width", "height", "alt"].forEach(function (a) { big.setAttribute(a, img.getAttribute(a)); });
			big.sizes = "(max-width: 860px) 100vw, 790px";
			big.srcset = img.srcset;
			big.src = img.src;
		}
		$("#sheet_title").textContent = $("strong", item).textContent;
		$(".sheet_head .meta", sheet).textContent = $(".meta", item).textContent;
		$(".sheet_body", sheet).innerHTML = $(".project_more", item).innerHTML;
		if (!sheet.open) openDialog(sheet);
		sheet.scrollTop = 0;
		$("#sheet_title").focus({ preventScroll: true });
	}
	function closeProject() {
		if (!sheet.open) return;
		sheet.close();
		if (current === "work") $("#p-" + openSlug + " .project_link").focus({ preventScroll: true });
		openSlug = null;
	}
	function leaveProject() { history.pushState(null, "", "#work/selected"); closeProject(); }

	// The links lead to real pages, for search engines and new tabs; a plain click opens the sheet
	projects.forEach(function (p) {
		$(".project_link", p).addEventListener("click", function (e) {
			if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
			e.preventDefault();
			location.hash = "#work/" + p.dataset.slug;
		});
	});
	sheet.addEventListener("cancel", function (e) { e.preventDefault(); leaveProject(); });
	sheet.addEventListener("click", function (e) {
		var step = e.target.closest("[data-step]");
		if (step) {
			var all = projects.filter(function (p) { return !p.hidden; });
			var at = all.findIndex(function (p) { return p.dataset.slug === openSlug; });
			var to = all[(at + Number(step.dataset.step) + all.length) % all.length].dataset.slug;
			history.replaceState(null, "", "#work/" + to);
			openProject(to);
		} else if (wantsClose(sheet, e)) {
			leaveProject();
		}
	});

	/* ---- CV preview: a drawer with pictures of the pages ---------------- */

	var cv = $("#cv_preview_modal"), pages = $(".cv_pages", cv), zoomBtn = $(".cv_zoom", cv);

	// Zooms in and out around a point of the screen
	function zoomCv(on, x, y) {
		var page = document.elementFromPoint(x, y), r, u, v;
		page = page && page.closest(".cv_page") || $(".cv_page", cv);
		r = page.getBoundingClientRect(); u = (x - r.left) / r.width; v = (y - r.top) / r.height;
		cv.classList.toggle("is-zoomed", on); pages.classList.toggle("is-zoomed", on);
		pages.style.setProperty("--zoom", on ? (pages.clientWidth < 600 ? 2.3 : 1.6) : 1);
		zoomBtn.setAttribute("aria-pressed", String(on));
		if (on) $$("img[srcset]", pages).forEach(function (img) { img.sizes = "1600px"; }); // the sharper pictures
		r = page.getBoundingClientRect();
		pages.scrollLeft += r.left + u * r.width - x; pages.scrollTop += r.top + v * r.height - y;
	}
	// The pictures are fetched as soon as someone reaches for the button
	function loadCv() {
		$$("img[data-src]", pages).forEach(function (img) {
			var page = img.parentNode, src = img.dataset.src, again = false;
			img.addEventListener("load", function () { page.classList.add("is-ready"); page.classList.remove("is-missing"); });
			img.addEventListener("error", function () {
				if (again) { page.classList.add("is-missing"); return; }
				again = true; img.removeAttribute("srcset"); img.src = src + "&again";
			});
			img.srcset = img.dataset.srcset; img.src = src;
			img.removeAttribute("data-src");
		});
	}
	$$("[data-open-cv]").forEach(function (btn) {
		["pointerenter", "pointerdown", "focus"].forEach(function (n) { btn.addEventListener(n, loadCv); });
		btn.addEventListener("click", function () {
			loadCv();
			openDialog(cv);
			pages.focus({ preventScroll: true });
		});
	});
	pages.addEventListener("click", function (e) {
		if (e.target.closest(".cv_page") && !e.target.closest("a")) zoomCv(!pages.classList.contains("is-zoomed"), e.clientX, e.clientY);
	});
	zoomBtn.addEventListener("click", function () {
		var r = pages.getBoundingClientRect();
		zoomCv(!pages.classList.contains("is-zoomed"), r.left + r.width * .3, r.top + r.height * .3);
	});
	cv.addEventListener("click", function (e) { if (wantsClose(cv, e)) cv.close(); });
	cv.addEventListener("close", function () {
		if (pages.classList.contains("is-zoomed")) zoomCv(false, 0, 0);
		pages.scrollTop = pages.scrollLeft = 0;
	});

	/* ---- Motion graphics that need a hand --------------------------- */

	// Order of arrival
	[".card", ".project", ".live", ".skill"].forEach(function (s) {
		$$(s).forEach(function (el, i) { el.style.setProperty("--i", Math.min(i, 9)); });
	});

	// Counters: each digit becomes a strip of 0 to 9
	$$(".stats dd").forEach(function (dd) {
		var text = dd.textContent;
		dd.innerHTML = '<span class="sr">' + text + '</span><span class="roll" aria-hidden="true">' +
			text.split("").map(function (ch, i) {
				return /\d/.test(ch)
					? '<span style="--d:' + (10 + Number(ch)) + ";--n:" + i + '" data-strip="' + "01234567890123456789".split("").join("\n") + '">' + ch + "</span>"
					: "<span>" + ch + "</span>";
			}).join("") + "</span>";
	});

	// The crate on the career line follows the reading position
	(function () {
		var box = $(".experience"), queued = false;
		box.insertAdjacentHTML("afterbegin", '<div class="route_line" aria-hidden="true"><i></i></div>');
		function move() {
			queued = false;
			if (!box.offsetHeight) return;
			var r = box.getBoundingClientRect(), eye = innerHeight * .55;
			var end = document.documentElement.scrollHeight - innerHeight;
			var p = end - scrollY < 2 ? 1 : (eye - r.top - 50) / (r.height - 50);
			box.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(4));
		}
		function ask() { if (!queued) { queued = true; requestAnimationFrame(move); } }
		addEventListener("scroll", ask, { passive: true });
		new ResizeObserver(ask).observe(box);
	})();

	// Skills lean towards the pointer
	if (!calm && matchMedia("(hover: hover) and (pointer: fine)").matches) (function () {
		var area = $(".skills"), tags = $$(".skill li"), spots = null, x = 0, y = 0, queued = false;
		function measure() {
			spots = tags.map(function (t) { var r = t.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2 + scrollY]; });
		}
		area.addEventListener("pointerenter", measure);
		area.addEventListener("pointermove", function (e) {
			x = e.clientX; y = e.clientY + scrollY;
			if (queued) return;
			queued = true;
			requestAnimationFrame(function () {
				queued = false;
				if (!spots) measure();
				tags.forEach(function (t, i) {
					var d = Math.hypot(spots[i][0] - x, spots[i][1] - y);
					t.style.setProperty("--near", Math.max(0, 1 - d / 150).toFixed(2));
				});
			});
		});
		area.addEventListener("pointerleave", function () { tags.forEach(function (t) { t.style.setProperty("--near", 0); }); });
	})();

	// ink.js repaints the letterbox when email.js reports that the message left
	new MutationObserver(function () {
		if ($(".returnmessage .contact_success")) $("#contact").classList.add("is-sent");
	}).observe($(".returnmessage"), { childList: true });

	/* ---- The roles type themselves ------------------------------------ */

	if (!calm) (function () {
		var at = $(".typing"), roles = at.dataset.roles.split("|"), n = 0, shown = roles[0];
		var said = document.createElement("span"), live = document.createElement("span"), caret = document.createElement("i");
		said.className = "said"; said.textContent = roles[0]; // screen readers get one steady sentence
		live.setAttribute("aria-hidden", "true"); caret.setAttribute("aria-hidden", "true");
		at.textContent = ""; at.append(said, live, caret);
		function show(t, idle) { shown = t; live.textContent = t; caret.className = idle ? "caret is-idle" : "caret"; }
		function step() {
			var to = roles[n], wait;
			if (!at.offsetWidth || document.hidden) return setTimeout(step, 500);
			if (shown === to) { show(to, true); n = (n + 1) % roles.length; wait = 1800; }
			else if (to.indexOf(shown) === 0) { show(to.slice(0, shown.length + 1)); wait = 100; }
			else { show(shown.slice(0, -1)); wait = 60; }
			setTimeout(step, wait);
		}
		show(""); setTimeout(step, 500 + Math.max(0, 1500 - performance.now())); // once the curtain is open
	})();

	/* ---- The time in Dhaka; digits that change slide in ---------------- */

	(function () {
		var at = $(".clock"), was = "", parts = [], fmt;
		try { fmt = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dhaka", hour: "numeric", minute: "2-digit", second: "2-digit" }); } catch (e) { return; }
		(function tick() {
			var now = " · " + fmt.format(new Date());
			if (now.length !== was.length) {
				at.textContent = "";
				parts = now.split("").map(function (c) { var i = document.createElement("i"); i.textContent = c; at.appendChild(i); return i; });
			} else parts.forEach(function (i, n) {
				if (now[n] === was[n]) return;
				i.textContent = now[n];
				if (!calm && i.animate && at.offsetWidth) i.animate([{ transform: "translateY(-45%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "ease-out" });
			});
			was = now; at.hidden = false;
			setTimeout(tick, 1000 - Date.now() % 1000);
		})();
	})();

	/* ---- Cursor ring ------------------------------------------------ */

	if (!calm && matchMedia("(hover: hover) and (pointer: fine)").matches) (function () {
		var ring = $(".cursor");
		var x = 0, y = 0, rx = 0, ry = 0, raf = 0;
		function follow() {
			rx += (x - rx) * .25; ry += (y - ry) * .25;
			ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)";
			raf = Math.abs(x - rx) + Math.abs(y - ry) > .2 ? requestAnimationFrame(follow) : 0;
		}
		document.addEventListener("pointermove", function (e) {
			x = e.clientX; y = e.clientY;
			if (!ring.classList.contains("is-on")) { rx = x; ry = y; ring.classList.add("is-on"); }
			if (!raf) raf = requestAnimationFrame(follow);
		}, { passive: true });
		document.addEventListener("pointerover", function (e) {
			ring.classList.toggle("on-link", !!e.target.closest("a, button, input, textarea, .card"));
		});
		root.addEventListener("pointerleave", function () { ring.classList.remove("is-on"); });
	})();

	/* ---- Start ------------------------------------------------------ */

	$$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
	if ("scrollRestoration" in history) history.scrollRestoration = "manual";
	window.addEventListener("hashchange", route);
	route(true);
})();
