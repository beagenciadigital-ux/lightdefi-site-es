#!/usr/bin/env python3
import os, re, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

TS = "20251011225948"
ROOT = os.path.dirname(os.path.abspath(__file__))
PAGES = {"/": "index.html", "/blog/": "blog/index.html", "/equipo/": "equipo/index.html"}
SKIP = ("/feed", "/comments", "wp-json", "xmlrpc", "oembed")
EXT = (".css", ".js", ".png", ".jpg", ".jpeg", ".webp", ".svg", ".ico", ".woff", ".woff2", ".ttf", ".eot", ".pdf", ".gif")

def fetch(url):
    wb = f"https://web.archive.org/web/{TS}id_/{url}"
    for i in range(6):
        try:
            req = urllib.request.Request(wb, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=45) as r:
                data = r.read()
                if b"Temporarily Offline" in data[:20000]: raise IOError("offline")
                return url, data, r.status
        except Exception:
            time.sleep(3)
    return url, None, 0

def lp_of(url):
    p = urllib.parse.urlparse(url).path
    if p in PAGES: return PAGES[p]
    p = urllib.parse.unquote(p)
    if p.endswith("/"): p += "index.html"
    return p.lstrip("/")

downloaded, failed, seen = {}, [], set()
queue = [f"https://es.lightdefi.org{p}" for p in PAGES]
while queue:
    batch = []
    for u in queue:
        clean = u.split("?")[0].split("#")[0]
        if clean in seen or any(s in clean for s in SKIP): continue
        if not (clean.endswith(EXT) or urllib.parse.urlparse(clean).path in PAGES): continue
        seen.add(clean); batch.append(clean)
    queue = []
    if not batch: break
    with ThreadPoolExecutor(max_workers=10) as ex:
        for url, data, status in ex.map(fetch, batch):
            if data is None or status != 200:
                failed.append((url, status)); print("FAIL", status, url, flush=True); continue
            lp = lp_of(url); dest = os.path.join(ROOT, lp)
            os.makedirs(os.path.dirname(dest) or ROOT, exist_ok=True)
            open(dest, "wb").write(data); downloaded[url] = lp
            print("OK", len(data), lp, flush=True)
            if lp.endswith((".html", ".css")):
                text = data.decode("utf-8", "ignore")
                queue += re.findall(r'(?:src|href)=["\'](https://es\.lightdefi\.org/[^"\']+)["\']', text)
                queue += re.findall(r'url\(["\']?(https://es\.lightdefi\.org/[^"\')]+)["\']?\)', text)
                for m in re.findall(r'srcset=["\']([^"\']+)["\']', text):
                    queue += [p.strip().split(" ")[0] for p in m.split(",")]
                if url.endswith(".css"):
                    base = url.rsplit("/", 1)[0] + "/"
                    for m in re.findall(r'url\(["\']?([^"\')]+)["\']?\)', text):
                        if not m.startswith(("data:", "http")):
                            queue.append(urllib.parse.urljoin(base, m))

for url, lp in downloaded.items():
    if not lp.endswith((".html", ".css")): continue
    dest = os.path.join(ROOT, lp)
    text = open(dest, encoding="utf-8", errors="ignore").read()
    prefix = "../" * lp.count("/")
    for u2, lp2 in sorted(downloaded.items(), key=lambda x: -len(x[0])):
        text = text.replace(u2, prefix + lp2)
    text = re.sub(r'https://es\.lightdefi\.org(/[^"\')\s]*)', lambda m: prefix + m.group(1).lstrip("/"), text)
    text = text.replace("https://pancakeswap.finance/swap?outputCurrency=0x842668E2B9A73240aBF6532DEdC89c9c3e050C98",
                        "https://dex.lightdefi.org")
    text = text.replace("https://pt.lightdefi.org/wp-content/uploads/2021/12/LightDeFi-Whitepaper_ENG_06112021.pdf",
                        "https://dex.lightdefi.org/whitepaper-light-defi.pdf")
    text = re.sub(r'(<li[^>]*menu-item-6649[^>]*><a[^>]*>White Paper</a></li>)',
                  r'\1<li class="menu-item menu-item-type-custom menu-item-object-custom"><a target="_blank" href="https://dex.lightdefi.org/certik-audit-light-defi.pdf" class="elementor-item">CertiK Audit</a></li>',
                  text)
    open(dest, "w", encoding="utf-8").write(text)

print(f"\nbaixados={len(downloaded)} falhas={len(failed)}")
for f in failed: print("FALHOU", f)
