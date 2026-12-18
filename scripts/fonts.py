from pathlib import Path
import re,shutil
css=''
for name,weights in [('manrope',['index']),('ibm-plex-sans',['400','500','600']),('ibm-plex-mono',['500'])]:
 root=next(Path('node_modules').glob('@font*/'+name))
 shutil.copy(root/'LICENSE','public/fonts/'+name+'-LICENSE.txt')
 for w in weights:
  for face in re.findall(r'@font-face[^}]+}',(root/(w+'.css')).read_text()):
   if '-latin' not in face:continue
   f=re.search(r'files/(.*?woff2)',face)[1]
   shutil.copy(root/'files'/f,'public/fonts/'+f)
   css+=re.sub('src: .*;',f'src: url(/fonts/{f}) format("woff2");',face.replace('Manrope Variable','Manrope'))+'\n'
Path('app/fonts.css').write_text(css)
# Keep the requested Azerbaijani and English character sets in the loaded fonts.
# Preserve upstream licenses. These OFL subfonts are scoped to this site.
from fontTools import subset
from fontTools.ttLib import TTFont
for path in Path('public/fonts').glob('*.woff2'):
 font=TTFont(path)
 keep=set(range(0x20,0x100)) | set(map(ord,"Əə Ğğ Iı İi Öö Şş Üü Çç āčñūșȘțȚšŠŽžćČĆźŪ“”’‘–—•…←→−₼€′″°×"))
 sub=subset.Subsetter()
 sub.populate(unicodes=keep)
 sub.subset(font)
 font.save(path)
