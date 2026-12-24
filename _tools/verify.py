#!/usr/bin/env python3
"""Control local AMME. Utilizare: python3 qa/verify.py EXPORT preview|production

Nu deschide conexiuni. Citește HTML-ul livrat, fără a executa JavaScript.
Verifică legăturile interne, nu disponibilitatea serviciilor externe.
"""
import argparse
import json
import re
import sys
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urljoin, urlsplit

LIVE = "https://amme.md/"
PREVIEW = "https://rt-stelian.github.io/amme-preview/"
VOID = set("area base br col embed hr img input link meta param source track wbr".split())
LANGS = ("ro", "ru")


def clean(value):
    return " ".join(value.split())


class Document(HTMLParser):
    """Separă metadatele, schema și elementele vizibile în absența scripturilor."""
    def __init__(self):
        super().__init__()
        self.stack, self.titles, self.headings, self.body = [], [], [], []
        self.meta, self.alts, self.canon, self.bases = defaultdict(list), defaultdict(list), [], []
        self.links, self.schemas, self.media, self.ids = [], [], [], set()
        self.lang, self.mains = "", 0

    def handle_starttag(self, tag, pairs):
        a = {k: (v or "").strip() for k, v in pairs}
        hidden = (self.stack and self.stack[-1][1]) or "hidden" in a or tag == "template"
        hidden = bool(hidden or re.search(r"(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b",
                                          a.get("style", ""), re.I))
        if tag not in VOID:
            self.stack.append((tag, hidden))
        if hidden:
            return
        if a.get("id"):
            self.ids.add(a["id"])
        in_main = any(t == "main" for t, _ in self.stack)
        in_head = any(t == "head" for t, _ in self.stack)
        href = a.get("href", "")
        if tag == "html":
            self.lang = a.get("lang", "").lower().split("-")[0]
        if in_head:
            if tag == "title" and not any(t == "svg" for t, _ in self.stack):
                self.titles.append("")
            if tag == "base" and "href" in a:
                self.bases.append(href)
            if tag == "meta":
                self.meta[(a.get("name") or a.get("property", "")).lower()].append(a.get("content", ""))
            if tag == "link":
                rel = a.get("rel", "").lower().split()
                if "canonical" in rel:
                    self.canon.append(href)
                if "alternate" in rel and "hreflang" in a:
                    code = a["hreflang"].lower()
                    self.alts["x-default" if code == "x-default" else code.split("-")[0]].append(href)
                if set(rel) & {"stylesheet", "icon", "preload", "modulepreload"}:
                    self.links.append(("link", href, False))
        if tag == "script" and a.get("type", "").lower().split(";")[0] == "application/ld+json":
            self.stack[-1] = ("jsonld", False)
            self.schemas.append("")
        if tag == "main":
            self.mains += 1
        if tag == "h1":
            self.headings.append("")
        if tag == "a":
            self.links.append(("a", href, in_main))
        if tag in {"img", "video", "iframe"}:
            self.media.append((tag, a))
        if "src" in a and tag in {"script", "img", "video", "audio", "source", "iframe", "track"}:
            self.links.append((tag, a["src"], False))
        if tag == "video" and "poster" in a:
            self.links.append(("poster", a["poster"], False))
        if tag in {"img", "source"} and "data:" not in a.get("srcset", ""):
            for part in a.get("srcset", "").split(","):
                if part.strip():
                    self.links.append(("srcset", part.split()[0], False))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            t = self.stack[i][0]
            if t == tag or (tag == "script" and t == "jsonld"):
                del self.stack[i:]
                break

    def handle_data(self, data):
        if not self.stack or self.stack[-1][1]:
            return
        tags = [t for t, _ in self.stack]
        if tags[-1] == "jsonld":
            self.schemas[-1] += data
        elif tags[-1] == "title" and "head" in tags and "svg" not in tags:
            self.titles[-1] += data
        elif not {"script", "style", "svg", "template"}.intersection(tags):
            if "h1" in tags:
                self.headings[-1] += data
            elif "main" in tags and "a" not in tags:
                self.body.append(data)


def schema_types(doc, fail):
    types = set()
    for i, raw in enumerate(doc.schemas, 1):
        try:
            data = json.loads(raw)
        except ValueError as exc:
            fail(f"JSON-LD #{i} invalid ({exc})")
            continue
        for obj in data if isinstance(data, list) else [data]:
            if not isinstance(obj, dict) or "schema.org" not in str(obj.get("@context", "")):
                fail(f"JSON-LD #{i} fără context schema.org")
                continue
            graph = obj.get("@graph", [obj])
            for node in graph if isinstance(graph, list) else [graph]:
                if not isinstance(node, dict) or not node.get("@type"):
                    fail(f"JSON-LD #{i} fără @type")
                    continue
                kind = node["@type"]
                types.update(str(x) for x in (kind if isinstance(kind, list) else [kind]))
    if not types:
        fail("lipsește schema JSON-LD validă")
    return types


def resource(url, origin):
    """Întoarce calea locală, None pentru URL-uri externe."""
    parsed, base = urlsplit(url), urlsplit(origin)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise ValueError("URL HTTP(S) invalid")
    if parsed.hostname != base.hostname:
        return None
    path = unquote(parsed.path or "/")
    if not path.startswith(base.path):
        raise ValueError("în afara exportului")
    path = path[len(base.path):]
    if ".." in PurePosixPath(path).parts or "\\" in path or "\x00" in path:
        raise ValueError("cale invalidă")
    return path + ("index.html" if not path or path.endswith("/") else "")


def robots_groups(body):
    rules, agents, directives = defaultdict(list), [], []
    for line in body.splitlines() + ["User-agent: end"]:
        key, sep, val = line.split("#", 1)[0].partition(":")
        key, val = key.lower().strip(), val.strip()
        if not sep:
            continue
        if key == "user-agent":
            if directives:
                for agent in agents:
                    rules[agent].extend(directives)
                agents, directives = [], []
            agents.append(val.lower())
        elif key in {"allow", "disallow"}:
            directives.append((key, val))
    return rules


def allowed(groups, agent, path):
    matches = [(0, True)]
    for key, rule in groups.get(agent, groups.get("*", [])):
        if not rule:
            continue
        pattern = re.escape(rule.rstrip("$")).replace(r"\*", ".*")
        if re.match(pattern + ("$" if rule.endswith("$") else ""), path):
            matches.append((len(rule), key == "allow"))
    return max(matches)[1]


def audit(root, production):
    origin = LIVE if production else PREVIEW
    errors, warnings = [], []
    docs, urls = {}, {}
    seen, graph, types = defaultdict(list), defaultdict(set), Counter()
    media_count = links_count = 0
    sitemap, robots = root / "sitemap.xml", root / "robots.txt"
    if not root.is_dir():
        print(f"Director inexistent: {root}", file=sys.stderr)
        return 2
    paths = sorted([*root.glob("ro/*.html"), *root.glob("ru/*.html")])
    if (root / "index.html").is_file():
        paths.insert(0, root / "index.html")
    else:
        errors.append("lipsește index.html")
    for lang in LANGS:
        if not any(p.parent == root / lang for p in paths):
            errors.append(f"lipsesc paginile {lang}/*.html")
    for path in paths:
        key = path.relative_to(root).as_posix()
        doc = Document()
        try:
            source = path.read_text(encoding="utf-8-sig")
            doc.feed(source)
            doc.close()
        except (ValueError, OSError, AssertionError) as exc:
            errors.append(f"{key} nu a putut fi citit ({exc})")
            continue
        docs[key] = doc
        if production and "rt-stelian.github.io/amme-preview" in source:
            errors.append(f"{key} conține URL-ul de preview")
        if len(doc.canon) == 1:
            urls[key] = doc.canon[0]
    for key, doc in docs.items():
        def fail(msg):
            errors.append(f"{key} — {msg}")

        expected = key.split("/")[0] if "/" in key else "ro"
        if doc.lang != expected:
            fail(f"lang={doc.lang!r}, așteptat {expected}")
        for field, values in (("title", doc.titles), ("description", doc.meta["description"])):
            if len(values) != 1 or not clean(values[0]):
                fail(f"{field} absent, gol sau multiplu")
            else:
                seen[doc.lang, field, clean(values[0]).casefold()].append(key)
        if len(doc.headings) != 1 or not clean(doc.headings[0]):
            fail(f"trebuie un H1 vizibil și complet ({len(doc.headings)} găsite)")
        if doc.mains != 1 or not clean(" ".join(doc.body)):
            fail("trebuie un singur main cu text în afara titlului și linkurilor")
        def tokens(name):
            content = re.sub(r":\s+", ":", " ".join(doc.meta[name]).lower())
            return set(re.split(r"[\s,]+", content))
        if production:
            for name in ("robots", "googlebot", "bingbot", "oai-searchbot"):
                blocked = tokens(name) & {"noindex", "none", "nofollow", "nosnippet", "max-snippet:0"}
                if blocked:
                    fail(f"meta {name} restrictiv ({', '.join(sorted(blocked))})")
        elif not tokens("robots") & {"noindex", "none"}:
            fail("preview fără meta robots noindex")
        types.update(schema_types(doc, fail))
        if len(doc.bases) > 1:
            fail("mai multe elemente base")
        page_url = urljoin(origin, key)
        base = page_url
        try:
            if doc.bases:
                base = urljoin(page_url, doc.bases[0])
                if resource(base, origin) is None:
                    fail("base în afara site-ului")
        except ValueError as exc:
            fail(f"base invalid ({exc})")
            base = page_url
        for tag, attrs in doc.media:
            media_count += 1
            label = attrs.get("src", attrs.get("poster", tag))[:110]
            if not all(re.fullmatch(r"[1-9]\d*", attrs.get(dim, "")) for dim in ("width", "height")):
                fail(f"{tag} fără width și height pozitive ({label})")
            if tag == "img" and "alt" not in attrs:
                fail(f"img fără atribut alt ({label})")
            if tag == "img" and not (attrs.get("src") or attrs.get("srcset")):
                fail("img fără src sau srcset")
        main_targets = set()
        for tag, href, in_main in doc.links:
            links_count += 1
            if not href:
                fail(f"URL gol la {tag}")
                continue
            if href.lower().startswith(("tel:", "mailto:", "sms:", "data:")):
                continue
            try:
                resolved = urljoin(base, href)
                target = resource(resolved, origin)
                anchor = unquote(urlsplit(resolved).fragment)
            except ValueError as exc:
                fail(f"{href} ({exc})")
                continue
            if target is None:
                continue
            if target not in docs:
                if not (root / target).is_file():
                    fail(f"destinație inexistentă ({href} → {target})")
                continue
            if anchor and anchor not in docs[target].ids:
                fail(f"ancoră absentă fără JS ({href} → {target}#{anchor})")
                continue
            if tag == "a" and target != key:
                graph[key].add(target)
                if in_main:
                    main_targets.add(target)
        if not main_targets:
            fail("niciun link din main către altă pagină HTML locală fără JS")
        if not production:
            continue
        try:
            canonical = urls.get(key, "")
            if (not canonical.startswith(LIVE) or resource(canonical, LIVE) != key
                    or "?" in canonical or "#" in canonical):
                fail(f"canonical lipsă, multiplu sau diferit de pagină ({doc.canon})")
        except ValueError as exc:
            fail(f"canonical invalid ({exc})")
        for code in sorted(set(LANGS) | set(doc.alts)):
            values = doc.alts[code]
            if len(values) != 1 or not values[0].startswith(LIVE):
                fail(f"hreflang {code} lipsă, multiplu sau neabsolut")
                continue
            try:
                other = resource(values[0], LIVE)
            except ValueError:
                other = None
            if other not in docs or urls.get(other) != values[0]:
                fail(f"hreflang {code} nu duce la o pagină canonică ({values[0]})")
            elif code != "x-default":
                if docs[other].lang != code or (code == doc.lang and other != key):
                    fail(f"hreflang {code} incorect ({other})")
                if docs[other].alts.get(doc.lang) != [canonical]:
                    fail(f"hreflang {code} fără legătură reciprocă ({other})")
    for (lang, field, _), names in seen.items():
        if len(names) > 1:
            errors.append(f"{lang} {field} duplicat — {', '.join(names)}")
    reached, todo = set(), ["index.html"]
    while todo:
        key = todo.pop()
        if key not in reached:
            reached.add(key)
            todo.extend(graph[key] - reached)
    for key in sorted(set(docs) - reached):
        errors.append(f"{key} — inaccesibil din index.html prin linkuri HTML statice")
    if robots.is_file():
        try:
            body = robots.read_text(encoding="utf-8-sig")
            groups = robots_groups(body)
            if not groups:
                errors.append("robots.txt fără grupuri User-agent și reguli")
            if production and not re.search(r"^sitemap:\s*https://amme\.md/sitemap\.xml\s*$", body, re.I | re.M):
                warnings.append("robots.txt nu indică sitemap.xml al domeniului AMME")
            for agent in ("googlebot", "bingbot", "oai-searchbot"):
                blocked = []
                for key in docs:
                    default = key.removesuffix("index.html") if PurePosixPath(key).name == "index.html" else key
                    url = urls.get(key) if production else None
                    path = urlsplit(url or urljoin(origin, default)).path
                    if not allowed(groups, agent, path):
                        blocked.append(key)
                if blocked:
                    (errors if production else warnings).append(
                        f"robots.txt blochează {agent} pentru {len(blocked)} pagini — {', '.join(blocked)}")
        except (OSError, ValueError) as exc:
            errors.append(f"robots.txt invalid ({exc})")
    elif production:
        errors.append("lipsește robots.txt în producție")
    if production:
        try:
            tree = ET.parse(sitemap).getroot()
            ns = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
            if tree.tag != ns + "urlset":
                errors.append("sitemap.xml fără urlset sau namespace standard")
            locations = Counter((item.findtext(ns + "loc") or "").strip() for item in tree.findall(ns + "url"))
            for url in sorted(set(locations) | set(urls.values())):
                if locations[url] != 1:
                    errors.append(f"sitemap.xml — {locations[url]} apariții pentru {url}")
                if url not in urls.values():
                    errors.append(f"sitemap.xml — URL necanonic sau necunoscut ({url})")
        except (ET.ParseError, OSError, ValueError) as exc:
            errors.append(f"sitemap.xml absent sau invalid ({exc})")
    elif sitemap.exists():
        errors.append("sitemap.xml prezent în preview")
    for msg in dict.fromkeys(warnings):
        print("AVERTISMENT", msg)
    for msg in dict.fromkeys(errors):
        print("EROARE", msg)
    print(f"{'production' if production else 'preview'} | {len(docs)} pagini | "
          f"{len(reached & set(docs))} accesibile din index | {links_count} referințe | "
          f"{media_count} elemente media | JSON-LD {dict(types)} | "
          f"{len(set(errors))} erori distincte | {len(set(warnings))} avertismente")
    return int(bool(errors))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("export", type=Path)
    parser.add_argument("mode", choices=("preview", "production"))
    args = parser.parse_args()
    raise SystemExit(audit(args.export.resolve(), args.mode == "production"))
