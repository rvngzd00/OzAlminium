"""Rebuild the local families referenced in app/fonts.css with fontTools and Brotli."""
from pathlib import Path
import runpy
import shutil
from fontTools import subset
from fontTools.ttLib import TTFont

runpy.run_path(str(Path(__file__).with_name('editorial-fonts.py')))
root = Path('node_modules/@fontsource/ibm-plex-mono')
shutil.copy(root / 'LICENSE', 'public/fonts/ibm-plex-mono-LICENSE.txt')
keep = set(range(0x20,0x100)) | set(map(ord,"Əə Ğğ Iı İi Öö Şş Üü Çç āčñūșȘțȚšŠŽžćČĆźŪ“”’‘–—•…←→−₼€′″°×"))
for name in ['latin','latin-ext']:
    file = f'ibm-plex-mono-{name}-500-normal.woff2'
    font = TTFont(root / 'files' / file)
    sub = subset.Subsetter()
    sub.populate(unicodes=keep)
    sub.subset(font)
    font.save(Path('public/fonts') / file)
