/*
 * Motion layer: scroll reveal, animated counters, and tilt-on-hover.
 * Vanilla JS, no dependencies. Respects prefers-reduced-motion and
 * skips pointer effects on touch/coarse-pointer devices.
 */
(function () {
	"use strict";

	var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	var canHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

	// -------------------------------------------------
	// Scroll reveal
	// -------------------------------------------------
	function initReveal() {
		var targets = document.querySelectorAll(
			".about_text > p, .tokyo_tm_short_info, .cv_timeline_item, .cv_skill_group, " +
			".tokyo_tm_services .list_inner, .tokyo_tm_services .highlight_item, " +
			".tokyo_tm_portfolio_animation_wrap, .contact_info_item, .cv_award_item"
		);

		if (!targets.length) return;

		if (reduceMotion || typeof IntersectionObserver === "undefined") {
			targets.forEach(function (el) { el.classList.add("reveal-up", "revealed"); });
			return;
		}

		targets.forEach(function (el, i) {
			el.classList.add("reveal-up");
			el.style.transitionDelay = (Math.min(i % 8, 7) * 60) + "ms";
		});

		var observer = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (entry.isIntersecting) {
					entry.target.classList.add("revealed");
					observer.unobserve(entry.target);
				}
			});
		}, { threshold: 0.12 });

		targets.forEach(function (el) { observer.observe(el); });
	}

	// -------------------------------------------------
	// Animated stat counters (e.g. "50+", "8+", "100%")
	// -------------------------------------------------
	function initCounters() {
		var nodes = document.querySelectorAll(".service_highlights .highlight_item h3");
		if (!nodes.length) return;

		function animate(el) {
			var raw = el.textContent.trim();
			var match = raw.match(/^(\d+)(.*)$/);
			if (!match) return;
			var target = parseInt(match[1], 10);
			var suffix = match[2] || "";

			if (reduceMotion) {
				el.textContent = target + suffix;
				return;
			}

			var start = null;
			var duration = 1200;

			function step(ts) {
				if (!start) start = ts;
				var progress = Math.min((ts - start) / duration, 1);
				var eased = 1 - Math.pow(1 - progress, 3);
				el.textContent = Math.round(eased * target) + suffix;
				if (progress < 1) requestAnimationFrame(step);
			}
			requestAnimationFrame(step);
		}

		if (typeof IntersectionObserver === "undefined") {
			nodes.forEach(animate);
			return;
		}

		var observer = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (entry.isIntersecting) {
					animate(entry.target);
					observer.unobserve(entry.target);
				}
			});
		}, { threshold: 0.4 });

		nodes.forEach(function (el) { observer.observe(el); });
	}

	// -------------------------------------------------
	// Tilt-on-hover for project tiles
	// -------------------------------------------------
	function initTilt() {
		if (reduceMotion || !canHover) return;

		var tiles = document.querySelectorAll(".tokyo_tm_portfolio .inner");
		var maxTilt = 7;

		tiles.forEach(function (tile) {
			tile.style.transformStyle = "preserve-3d";
			tile.style.willChange = "transform";

			tile.addEventListener("mousemove", function (e) {
				var rect = tile.getBoundingClientRect();
				var x = (e.clientX - rect.left) / rect.width - 0.5;
				var y = (e.clientY - rect.top) / rect.height - 0.5;
				var rotateX = (-y * maxTilt).toFixed(2);
				var rotateY = (x * maxTilt).toFixed(2);
				tile.style.transform =
					"perspective(700px) rotateX(" + rotateX + "deg) rotateY(" + rotateY + "deg) scale3d(1.015, 1.015, 1.015)";
			});

			tile.addEventListener("mouseleave", function () {
				tile.style.transform = "perspective(700px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
			});
		});
	}

	function init() {
		initReveal();
		initCounters();
		initTilt();
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", init);
	} else {
		init();
	}
})();
