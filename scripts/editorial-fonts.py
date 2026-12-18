"""Rebuild local display fonts with fontTools and Brotli from Google Fonts OFL sources."""
import io
from pathlib import Path
from urllib.request import urlopen
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

for family,file,axes in [
    ('dmsans','DMSans',{'wght':(300,800)}),
    ('sourceserif4','SourceSerif4-Italic',{'wght':400, 'opsz':48}),
]:
    root='https://raw.githubusercontent.com/google/fonts/main/ofl/'+family+'/'
    license=urlopen(root+'OFL.txt').read()
    assert b'SIL Open Font License' in license
    Path(f'public/fonts/{family}-LICENSE.txt').write_bytes(license)
    font=TTFont(io.BytesIO(urlopen(root+file+'%5Bopsz,wght%5D.ttf').read()))
    font=instantiateVariableFont(font,axes)
    keep=set(range(0x20,0x180)) | set(range(0x2000,0x2070)) | set(map(ord,"ƏəșȘțȚ−₼€"))
    sub=subset.Subsetter()
    sub.populate(unicodes=keep)
    sub.subset(font)
    font.flavor='woff2'
    path=f'public/fonts/{family}.woff2'
    font.save(path)
    assert all(ord(c) in TTFont(path).getBestCmap() for c in "ƏəıİşŞçÇöÖüÜğĞ")
    print(path,Path(path).stat().st_size)
