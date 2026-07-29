import json, os, urllib.request, urllib.parse

API = os.environ.get("API_URL")
QUERIES = ["server room", "data center", "network cables", "programming code", "cyber security", "circuit board"]
OUT = "/app/frontend/public/videos"
MAX = 16

opener = urllib.request.build_opener()
opener.addheaders = [("User-Agent", "Mozilla/5.0 (video-fetch)")]
urllib.request.install_opener(opener)

def get(url):
    with urllib.request.urlopen(url, timeout=40) as r:
        return json.load(r)

def pick_file(v):
    files = [f for f in v.get("video_files", []) if f.get("file_type") == "video/mp4" and f.get("link")]
    files.sort(key=lambda f: f.get("width") or 99999)
    for f in files:
        w = f.get("width") or 0
        if 400 <= w <= 960:
            return f["link"]
    return files[0]["link"] if files else None

cands, seen = [], set()
for q in QUERIES:
    for p in (1, 2, 3):
        try:
            data = get(f"{API}/api/pexels/videos?query={urllib.parse.quote(q)}&per_page=8&page={p}&orientation=landscape")
        except Exception as e:
            print("query fail", q, p, e); continue
        for v in data.get("videos", []):
            link = pick_file(v)
            if link and link not in seen:
                seen.add(link)
                cands.append((link, v.get("image", "")))

print("candidates:", len(cands))
os.makedirs(OUT, exist_ok=True)
manifest = []
i = 0
for link, poster in cands:
    if len(manifest) >= MAX:
        break
    i += 1
    vp = os.path.join(OUT, f"v{i}.mp4")
    pp = os.path.join(OUT, f"v{i}.jpg")
    try:
        urllib.request.urlretrieve(link, vp)
        size = os.path.getsize(vp)
        if size < 20000:  # too small / failed
            os.remove(vp); continue
        entry = {"src": f"/videos/v{i}.mp4", "poster": ""}
        if poster:
            try:
                urllib.request.urlretrieve(poster, pp)
                entry["poster"] = f"/videos/v{i}.jpg"
            except Exception:
                pass
        manifest.append(entry)
        print(f"  v{i}.mp4 {size//1024}KB")
    except Exception as e:
        print("download fail", link, e)

json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"))
print("DONE, downloaded", len(manifest), "videos")
