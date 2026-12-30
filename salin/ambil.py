"""Ambil isi publik si.widyatama.ac.id: halaman, berita, dan gambar yang dipakai.
Permintaan dikirim satu per satu dengan jeda, supaya tidak membebani server kampus."""
import html, io, json, os, re, sys, time
from urllib.parse import quote, unquote, urlsplit
import requests
from PIL import Image, ImageOps

ASAL = "https://si.widyatama.ac.id"
D = "salin/data"
M = "media"
JEDA = 1.0
S = requests.Session()
S.headers["User-Agent"] = "SalinanProdiSI/1.0 (+https://siwidyatama.github.io/; si@widyatama.ac.id)"
# Kunci pengecualian dari Biro IT, disimpan sebagai rahasia GitHub KUNCI_SALIN (boleh kosong).
# Hanya dikirim ke situs kampus lewat HTTPS.
if os.environ.get("KUNCI_SALIN"):
    S.headers["X-Salin-Prodi-SI"] = os.environ["KUNCI_SALIN"]


def ambil(url, coba=3):
    for i in range(coba):
        try:
            r = S.get(url, timeout=120)
            if r.status_code == 200:
                time.sleep(JEDA)
                return r
            print("status", r.status_code, r.headers.get("server"), r.headers.get("cf-mitigated"), url, flush=True)
            if r.status_code in (401, 403, 404, 410):
                return None
        except requests.RequestException as e:
            print("gagal", type(e).__name__, str(e)[:160], url, flush=True)
        time.sleep(10 * (i + 1))
    return None


def semua(jenis, kolom):
    hasil, n = [], 1
    while True:
        r = ambil(f"{ASAL}/wp-json/wp/v2/{jenis}?per_page=100&page={n}&_fields={kolom}")
        if r is None:
            sys.exit(f"Tidak bisa mengambil {jenis}; salinan lama dibiarkan.")
        hasil += r.json()
        if n >= int(r.headers.get("X-WP-TotalPages", 1)):
            print(jenis, len(hasil), flush=True)
            return hasil
        n += 1


def kunci(url):
    """URL gambar -> nama berkas .webp di folder media/."""
    p = unquote(urlsplit(url).path).split("/wp-content/uploads/")[1]
    return re.sub(r"[^A-Za-z0-9/_-]+", "-", os.path.splitext(p)[0]).strip("-") + "-" + os.path.splitext(p)[1][1:].lower() + ".webp"


POLA = re.compile(r"https?://si\.widyatama\.ac\.id/wp-content/uploads/[^\"'()<>\s,\\]+?\.(?:jpe?g|png|webp|gif)(?=[\"'()<>\s,\\?]|$)", re.I)


def main():
    os.makedirs(D, exist_ok=True)
    pages = semua("pages", "id,link,title,content,modified,parent")
    posts = semua("posts", "id,link,title,content,date,modified,excerpt,featured_media,categories")
    kat = semua("categories", "id,name,slug")
    media = {m["id"]: m["source_url"] for m in semua("media", "id,source_url")}
    if len(pages) < 20 or len(posts) < 60:
        sys.exit("Isi yang diterima terlalu sedikit; salinan lama dibiarkan.")
    for p in posts:
        p["gambar"] = media.get(p["featured_media"], "")
    urls = set()
    for x in pages + posts:
        urls |= set(POLA.findall(html.unescape(x["content"]["rendered"]) + " " + x.get("gambar", "")))
    peta, gagal = {}, []
    for i, u in enumerate(sorted(urls)):
        f = f"{M}/{kunci(u)}"
        if not os.path.exists(f):
            r = ambil(quote(u, safe=":/%"))
            try:
                im = ImageOps.exif_transpose(Image.open(io.BytesIO(r.content)))
                im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
                im.thumbnail((1400, 1400), Image.LANCZOS)
                os.makedirs(os.path.dirname(f), exist_ok=True)
                im.save(f, "WEBP", quality=76, method=5)
            except Exception as e:
                gagal.append(u); print("gambar dilewati", u, e, flush=True); continue
        with Image.open(f) as im:
            peta[u] = [f, *im.size]
        if i % 50 == 0:
            print("gambar", i, "/", len(urls), flush=True)
    json.dump({"pages": pages, "posts": posts, "kategori": kat, "gambar": peta, "gagal": gagal,
               "waktu": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())},
              open(f"{D}/isi.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print("gambar tersalin", len(peta), "gagal", len(gagal))


main()
