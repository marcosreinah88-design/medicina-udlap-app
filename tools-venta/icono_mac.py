"""logo-icono.svg → icon.png (1024 px, esquinas redondeadas) e icon.icns de la app de Mac.
Uso: python3 tools-venta/icono_mac.py   (la app ya instalada no cambia de ícono sola: hay que reinstalar o reemplazar electron.icns)"""
import os, subprocess
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI)
js = r"""
const {chromium}=require('playwright');const fs=require('fs');const [svg,out]=process.argv.slice(1);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1024,height:1024}});
 const src='data:image/svg+xml;base64,'+fs.readFileSync(svg).toString('base64');
 await p.setContent(`<body style="margin:0;background:transparent"><img src="${src}" style="position:absolute;left:100px;top:100px;width:824px;height:824px;border-radius:185px">`);
 await p.waitForTimeout(150);await p.screenshot({path:out,omitBackground:true});await b.close()})().catch(e=>{console.error(e);process.exit(1)});"""
png = os.path.join(RAIZ, 'icon.png')
subprocess.run(['node', '-e', js, os.path.join(AQUI, 'logo-icono.svg'), png], check=True, cwd=RAIZ)
Image.open(png).convert('RGBA').save(os.path.join(RAIZ, 'icon.icns'))
