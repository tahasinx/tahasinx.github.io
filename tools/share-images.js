/*
 * The pictures shown when a page is shared: assets/img/share/*.jpg, 1200 x 630.
 * Run tools/seo-pages.py first, then, from the top folder, with puppeteer-core installed:
 *   node tools/share-images.js "C:/Program Files/Google/Chrome/Application/chrome.exe" [project]
 */
const fs = require("fs"), path = require("path"), { pathToFileURL } = require("url");
const puppeteer = require("puppeteer-core");
const root = process.cwd(), at = p => pathToFileURL(path.join(root, p)).href;

const css = `
@font-face { font-family: S; src: url(${at("assets/fonts/saira-var.woff2")}); font-weight: 100 900; font-stretch: 50% 125%; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: #f8f8f8; color: #5b5f68; font: 400 30px/1.35 S; font-stretch: 78%; }
.t { position: absolute; left: 64px; top: 64px; bottom: 64px; width: 470px; display: flex; flex-direction: column; }
h1 { color: #17181c; font-size: 76px; line-height: 1.04; font-weight: 700; }
.t p { margin-top: 20px; color: #005c9e; font-size: 35px; line-height: 1.25; text-wrap: balance; }
.me { margin-top: auto; display: flex; align-items: center; gap: 18px; font-size: 24px; line-height: 1.3; }
.me img { width: 84px; } .me b { display: block; color: #17181c; font-size: 29px; font-weight: 600; }
.shot { position: absolute; left: 584px; top: 84px; height: 462px; width: 700px; object-fit: cover; object-position: left top; border: 1px solid #c9ccd2; }
.art { position: absolute; left: 570px; top: 130px; width: 590px; height: 346px; overflow: hidden; } .art img { width: 100%; }
.home .t { width: 640px; justify-content: center; } .home h1 { font-size: 104px; } .home .t p { font-size: 42px; } .home .t .s { margin-top: 28px; color: #5b5f68; font-size: 31px; }
.home .big { position: absolute; right: 56px; bottom: 0; width: 470px; }
`;

(async () => {
	const browser = await puppeteer.launch({ executablePath: process.argv[2], headless: "new", args: ["--allow-file-access-from-files"] });
	const page = await browser.newPage();
	await page.setViewport({ width: 1200, height: 630 });
	const out = "assets/img/share/", face = at("assets/img/home/hacker.webp");
	fs.mkdirSync(out, { recursive: true });
	async function make(name, cls, body) {
		await page.setContent(`<style>${css}</style><body class="${cls}">${body}`);
		await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]));
		await page.screenshot({ path: out + name + ".jpg", type: "jpeg", quality: 86 });
	}
	const only = process.argv[3];
	for (const slug of fs.readdirSync("work").filter(d => fs.existsSync(`work/${d}/index.html`) && (!only || only === d))) {
		await page.goto(at(`work/${slug}/index.html`));
		const d = await page.evaluate(() => {
			const i = document.querySelector("main figure img"), all = i.srcset.split(", ").pop().split(" ")[0];
			return { h: document.querySelector("h1").innerHTML, p: document.querySelector(".paper_lead").innerHTML, src: new URL(all || i.src, document.baseURI).href, art: !all };
		});
		await make(slug, "", `<div class="t"><h1>${d.h}</h1><p>${d.p}</p><div class="me"><img src="${face}"><span><b>Tahasin Islam</b>Senior Software Engineer</span></div></div>` +
			(d.art ? `<div class="art"><img src="${d.src}"></div>` : `<img class="shot" src="${d.src}">`));
	}
	if (!only || only === "home") {
		await page.goto(at("404.html"));
		await make("home", "home", `<div class="t"><h1>Tahasin Islam</h1><p>Senior Software Engineer</p><p class="s">ERP, CRM and SaaS platforms in Laravel, .NET and Next.js</p></div><img class="big" src="${face}">`);
	}
	await browser.close();
})();
