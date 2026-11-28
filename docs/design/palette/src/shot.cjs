const { chromium } = require(require.resolve('playwright',{paths:['/home/user/awanta/app']}));
const fs=require('fs');
(async()=>{
 const b=await chromium.launch();
 const which=(process.argv[2]||'a,b,c').split(',');
 for(const l of which){ for(const w of [1440,390]){
  const p=await b.newPage({viewport:{width:w,height:900}});
  await p.goto('file:///home/user/awanta/docs/design/palette/palette-'+l+'.html',{waitUntil:'networkidle'});
  await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:`/home/user/awanta/docs/design/palette/screenshots/palette-${l}-${w}.png`,fullPage:true});
  await p.screenshot({path:`/home/user/awanta/docs/design/palette/screenshots/palette-${l}-${w}-top.png`});
  const sw=await p.evaluate(()=>document.documentElement.scrollWidth);
  console.log(l,w,'scrollWidth',sw);
  await p.close();
 }}
 await b.close();
})();
