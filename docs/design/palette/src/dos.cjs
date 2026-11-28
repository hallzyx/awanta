const { chromium } = require(require.resolve('playwright',{paths:['/home/user/awanta/app']}));
const S='/home/user/awanta/docs/design/palette/screenshots/';
(async()=>{
 const b=await chromium.launch();
 const p=await b.newPage({viewport:{width:1440,height:900}});
 for(const l of ['a','b','c']){
  await p.goto('file:///home/user/awanta/docs/design/palette/palette-'+l+'.html',{waitUntil:'networkidle'});
  await p.evaluate(()=>document.fonts.ready);
  await p.locator('.tel').first().screenshot({path:`${S}tel-home-${l}.png`});
 }
 const items=[['A · La hora ámbar','tel-home-a.png',1],['B · Lomas','tel-home-b.png',1],['C · Chicha','tel-home-c.png',1],['Yape','refs/yape.png',0],['Plin','refs/plin.png',0],['Binance','refs/binance.png',0],['Nubank','refs/nubank.png',0],['Kambista','refs/kambista.png',0],['Lemon (AR)','refs/lemon.png',0],['Awanta hoy','../../../../app/docs-screenshots/p3-panel-390.png',1]];
 const html=`<html><body style="margin:0;background:#888;font-family:sans-serif;padding:20px"><p style="color:#fff">Prueba «a 2 metros»: miniatura de ~70 px de ancho con desenfoque 2 px</p><div style="display:flex;gap:22px;flex-wrap:wrap;align-items:flex-start">${items.map(([n,f,t])=>`<div style="text-align:center;color:#fff;font-size:12px"><div style="width:${t?72:150}px;height:150px;overflow:hidden;border-radius:10px;background:#000"><img src="file://${S}${f}" style="width:100%;height:100%;object-fit:cover;object-position:top;filter:blur(2px)"></div>${n}</div>`).join('')}</div></body></html>`;
 await p.setViewportSize({width:1100,height:420});
 await p.setContent(html); await p.waitForTimeout(800);
 await p.screenshot({path:S+'prueba-2-metros.png'});
 await b.close();
})();
