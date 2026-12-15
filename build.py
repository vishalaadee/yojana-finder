"""Build dist/: index.html (markup + inline CSS) plus the scripts beside it in dist/js/, loaded in order."""
import pathlib
import shutil

root = pathlib.Path(__file__).parent
src = root / "src"
dist = root
FILES = ["engine.js", "schemes.js", "ui_data.js", "hi_dict.js", "hi_schemes_1.js", "hi_schemes_2.js", "app.js"]

css = (src / "styles.css").read_text(encoding="utf-8")
page = (src / "template.html").read_text(encoding="utf-8").replace("/*__CSS__*/", css)
block = "<script>\n/*__JS__*/\n</script>"
assert block in page, "script placeholder not found"
page = page.replace(block, "\n".join(f'<script src="js/{name}"></script>' for name in FILES))

(dist / "js").mkdir(parents=True, exist_ok=True)
for name in FILES:
    shutil.copy(src / name, dist / "js" / name)
(dist / "index.html").write_text(page, encoding="utf-8")
for f in ["index.html"] + [f"js/{n}" for n in FILES]:
    print(f"{f}: {(dist / f).stat().st_size / 1024:.1f} KB")
