"""Pages for search engines and for sharing: one for every project, a list of them, and the sitemap.

python tools/seo-pages.py       (run it after changing a project in index.html or tools/projects.py)

Writes work/index.html, work/<project>/index.html and sitemap.xml. Names, pictures, stacks and
links come from index.html; the rest from tools/projects.py. tools/share-images.js makes the
pictures that appear when a page is shared.
"""
import datetime
import html
import json
import os
import re
import sys

sys.dont_write_bytecode = True
from projects import P  # noqa: E402

SITE = "https://tahasinx.github.io/"
E = lambda t: html.escape(t, quote=True)
plain = lambda t: html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", t))).strip()
home = open("index.html", encoding="utf8").read()
V = re.search(r"style\.css\?v=([0-9.]+)", home)[1]
CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'self'"
BOOT = re.search(r"<script>\s*// Runs before first paint.*?</script>", home, re.S)[0]


def one(pattern, text, flags=re.S):
    m = re.search(pattern, text, flags)
    return m[1] if m else ""


items = []
for li in re.split(r'(?=<li class="project )', home)[1:]:
    li = li[: li.index("</li>\n            </ul>")] if "</li>\n            </ul>" in li else li
    slug = one(r'data-slug="([^"]+)"', li)
    more = li[li.index('class="project_more"'):]
    more = more[more.index(">") + 1:]
    img = one(r"(<img [^>]*>)", li)
    at = lambda a: one(rf'\b{a}="([^"]*)"', img)
    links = re.findall(r'<a class="btn[^"]*" href="([^"]+)"[^>]*>([^<]+)</a>', more[: more.index("</p>", more.index('class="actions"'))])
    items.append(dict(
        slug=slug, name=plain(one(r"<strong>(.*?)</strong>", li)), blurb=plain(one(r'project_blurb">(.*?)</span>', li)),
        meta=plain(one(r'class="meta">(.*?)</span>', li)), intro=more[: more.index('<ul class="stack">')].strip(),
        stack=[plain(x) for x in re.findall(r"<li>(.*?)</li>", one(r'<ul class="stack">(.*?)</ul>', more))],
        links=links, shot="assets/img/work/" in at("src"), src=at("src"), srcset=at("srcset"), w=at("width"), h=at("height"), alt=at("alt")))
assert len(items) == len(P) and all(i["slug"] in P for i in items), "index.html and tools/projects.py do not match"


def page(path, title, about, image, graph, crumbs, body):
    up = "../" * path.count("/")
    url = SITE + path
    trail = [("tahasinx", "")] + crumbs
    graph = graph + [{"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": n, "name": t, "item": SITE + p} for n, (t, p) in enumerate(trail, 1)]}]
    nav = " <span aria-hidden=\"true\">/</span> ".join(
        f'<a href="{up}{p}">{E(t)}</a>' if n < len(trail) else f'<span aria-current="page">{E(t)}</span>' for n, (t, p) in enumerate(trail, 1))
    nav = nav.replace(f'href="{up}"', f'href="{up or "./"}"')
    data = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=1).replace("</", "<\\/")
    return f'''<!DOCTYPE html>
<html lang="en">
<!-- Written by tools/seo-pages.py: change that, or tools/projects.py, and run it again -->

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{E(title)}</title>
    <meta name="description" content="{E(about)}">
    <meta name="author" content="Tahasin Islam">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
    <meta name="theme-color" content="#005c9e">
    <link rel="canonical" href="{url}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="tahasinx">
    <meta property="og:title" content="{E(title)}">
    <meta property="og:description" content="{E(about)}">
    <meta property="og:url" content="{url}">
    <meta property="og:image" content="{SITE}{image}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <meta http-equiv="Content-Security-Policy" content="{CSP}">
    <link rel="icon" href="{up}assets/img/icons/icon-192.png?v=2" type="image/png" sizes="192x192">
    <link rel="apple-touch-icon" href="{up}assets/img/icons/icon-180.png?v=2">
    <link rel="preload" href="{up}assets/fonts/saira-var.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="{up}assets/css/style.css?v={V}">
    {BOOT}
    <script type="application/ld+json">
{data}
    </script>
</head>

<body class="paper">
    <a class="skip" href="#content">Skip to content</a>
    <header class="paper_top">
        <a class="paper_me" href="{up}"><img src="{up}assets/img/home/hacker.webp?v=3" width="44" height="44" alt=""><span><b>Tahasin Islam</b><span>Senior Software Engineer</span></span></a>
        <nav aria-label="Main"><a href="{up}#about">About</a> <a href="{up}work/">Work</a> <a href="{up}#contact">Contact</a></nav>
    </header>
    <main class="paper_in" id="content">
        <nav class="crumbs" aria-label="Breadcrumb">{nav}</nav>
{body}
    </main>
    <footer class="paper_end">
        <p>Built by <a href="{up}">Tahasin Islam (tahasinx)</a>, a senior software engineer in Dhaka, Bangladesh. <a href="{up}#contact">Get in touch</a></p>
    </footer>
</body>

</html>
'''


def pic(i, up, sizes, eager=False):
    fix = lambda s: re.sub(r"(^|, )assets/", rf"\1{up}assets/", s)
    if i["shot"]:
        return f'<img class="paper_img" src="{fix(i["src"])}" srcset="{fix(i["srcset"])}" sizes="{sizes}" width="{i["w"]}" height="{i["h"]}" alt="{i["alt"]}"{"" if eager else " loading=" + chr(34) + "lazy" + chr(34)}>'
    art = i["slug"].replace("vanilla-spa-framework", "vanilla-spa")
    return f'<img src="{up}assets/img/spots/{art}.webp" width="640" height="800" alt="">'  # the upper half is the painted one


OLD = dict(re.findall(r"<loc>([^<]+)</loc>\s*<lastmod>([^<]+)", open("sitemap.xml", encoding="utf8").read())) if os.path.exists("sitemap.xml") else {}
TODAY = datetime.date.today().isoformat()
day = {}


def write(path, text):
    os.makedirs(path, exist_ok=True)
    was = open(path + "index.html", encoding="utf8").read() if os.path.exists(path + "index.html") else ""
    bare = lambda t: re.sub(r"\?v=[0-9.]+", "", t)
    day[path] = OLD.get(SITE + path, TODAY) if bare(was) == bare(text) else TODAY
    with open(path + "index.html", "w", encoding="utf8", newline="\n") as f:
        f.write(text)


LANG = lambda stack: next(l for k, l in (("Python", "Python"), ("TypeScript", "TypeScript"), ("Next", "TypeScript"), (".NET", "C#"), ("Laravel", "PHP"), ("", "JavaScript")) if any(k in s for s in stack))
ME = {"@id": SITE + "#me"}
for n, i in enumerate(items):
    p, path = P[i["slug"]], f'work/{i["slug"]}/'
    url, up = SITE + path, "../../"
    code = next((u for u, t in i["links"] if "github.com/" in u), None)
    demo = next((u for u, t in i["links"] if "github.com/" not in u), None)
    thing = {"@type": "SoftwareSourceCode", "@id": url + "#code", "name": i["name"], "description": p["about"], "url": url,
             "codeRepository": code, "programmingLanguage": LANG(i["stack"]), "keywords": ", ".join(i["stack"]), "image": f'{SITE}assets/img/share/{i["slug"]}.jpg', "author": ME, "inLanguage": "en"}
    graph = [thing, {"@type": "Person", "@id": SITE + "#me", "name": "Tahasin Islam", "alternateName": "tahasinx", "url": SITE}]
    if demo:
        graph.append({"@type": "WebApplication", "name": i["name"], "url": demo, "description": p["about"], "applicationCategory": p["app"],
                      "operatingSystem": "Any, in a web browser", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "author": ME})
    does = "\n".join(f"                <li><b>{E(a)}.</b> {E(b)}</li>".replace("?.</b>", "?</b>") for a, b in p["does"])
    facts = ("\n        <h2>Good to know</h2>\n        <ul class=\"bullets\">\n" + "\n".join(f"            <li>{E(f)}</li>" for f in p["facts"]) + "\n        </ul>") if p["facts"] else ""
    near = [items[(n + k) % len(items)] for k in (1, 2, 3)]
    shot = f'\n        <figure class="paper_{"shot" if i["shot"] else "art"}">{pic(i, up, "(max-width: 900px) 100vw, 860px", True)}</figure>'
    buttons = " ".join(f'<a class="btn{"" if k == len(i["links"]) - 1 else " btn_line"}" href="{u}" target="_blank" rel="noopener">{E(t)}</a>' for k, (u, t) in enumerate(i["links"]))
    body = f'''        <h1>{E(i["name"])}</h1>
        <p class="paper_lead">{E(p["title"])}</p>
        <div class="paper_text">
            {i["intro"]}
        </div>
        <p class="actions">{buttons}</p>{shot}
        <h2>What it does</h2>
        <ul class="bullets">
{does}
        </ul>{facts}
        <h2>Built with</h2>
        <ul class="stack">{"".join(f"<li>{E(s)}</li>" for s in i["stack"])}</ul>
        <h2>More projects</h2>
        <ul class="paper_list">
''' + "\n".join(f'            <li><a href="../{m["slug"]}/"><b>{E(m["name"])}</b> <span>{E(m["blurb"])}</span></a></li>' for m in near) + '''
        </ul>
        <p class="paper_all"><a href="../">All projects</a></p>'''
    write(path, page(path, f'{i["name"]}: {p["title"]}', p["about"], f'assets/img/share/{i["slug"]}.jpg', graph, [("Work", "work/"), (i["name"], path)], body))

rows = "\n".join(f'            <li><a href="{i["slug"]}/"><b>{E(i["name"])}</b> <i>{E(P[i["slug"]]["title"])}</i> <span>{E(i["blurb"])}</span></a></li>' for i in items)
about = "Fourteen apps by Tahasin Islam (tahasinx), built end to end, open on GitHub: ERP, warehouse, garments, quality and maintenance systems, computer vision, WebRTC."
write("work/", page("work/", "tahasinx: projects by Tahasin Islam, ERP to web apps", about, "assets/img/share/home.jpg",
      [{"@type": "CollectionPage", "name": "Projects by Tahasin Islam", "url": SITE + "work/", "author": ME, "mainEntity": {"@type": "ItemList", "itemListElement": [
          {"@type": "ListItem", "position": n, "name": i["name"], "url": f'{SITE}work/{i["slug"]}/'} for n, i in enumerate(items, 1)]}},
       {"@type": "Person", "@id": SITE + "#me", "name": "Tahasin Islam", "alternateName": "tahasinx", "url": SITE}],
      [("Work", "work/")], f'''        <h1>Selected projects</h1>
        <div class="paper_text"><p>{plain(one(r'<p class="work_intro">(.*?)</p>', home)).split(" Click any")[0]}</p></div>
        <ul class="paper_list">
{rows}
        </ul>'''))

day[""] = datetime.date.fromtimestamp(os.path.getmtime("index.html")).isoformat()


def entry(path, images):
    return f"  <url>\n    <loc>{SITE}{path}</loc>\n    <lastmod>{day[path]}</lastmod>\n" + "".join(f"    <image:image><image:loc>{SITE}{u}</image:loc></image:image>\n" for u in images) + "  </url>\n"


big = lambda i: re.findall(r"(assets/\S+) \d+w", i["srcset"])[-1:] if i["shot"] else []
with open("sitemap.xml", "w", encoding="utf8", newline="\n") as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
            + entry("", ["assets/img/share/home.jpg"]) + entry("work/", []) + "".join(entry(f'work/{i["slug"]}/', big(i)) for i in items) + "</urlset>\n")
for i in items:
    t = f'{i["name"]}: {P[i["slug"]]["title"]}'
    print(len(t), len(P[i["slug"]]["about"]), t)
