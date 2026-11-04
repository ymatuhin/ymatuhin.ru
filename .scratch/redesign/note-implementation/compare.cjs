const {chromium}=require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const pairs={short:'claude-ai-easier-to-sign-up',long:'amp',title:'11grade',personal:'experiment_good_habits_21_days',links:'git_guidelines_in_russian'};
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?r.continue():r.abort());const report={cases:[],differences:[],notes:['Production keeps typographic nonbreaking spaces, published block links, existing comments and full-site recommendations. Prototype reactions/form are omitted.']};try{
for(const width of [390,1100,1440])for(const [sample,slug] of Object.entries(pairs)){
 const row={width,sample};await p.setViewportSize({width,height:900});
 for(const variant of ['prototype','site']){await p.goto(variant==='prototype'?`http://127.0.0.1:4175/?sample=${sample}&clean=1`:`http://127.0.0.1:4177/posts/${slug}/`);await p.evaluate(()=>document.fonts.ready);await p.evaluate(async()=>{for(const i of document.querySelectorAll('main img')){i.loading='eager';await i.decode().catch(()=>{})}});row[variant]=await p.evaluate(()=>Object.fromEntries(['.note','.site-author','h1','.prose','.prose p','.prose h2'].map(sel=>{const e=document.querySelector(sel);if(!e)return[sel,null];const s=getComputedStyle(e);return[sel,{font:s.fontFamily,size:s.fontSize,line:s.lineHeight,color:s.color,weight:s.fontWeight,x:e.getBoundingClientRect().x,width:e.getBoundingClientRect().width}]})));
 await p.screenshot({path:path.join(__dirname,`${sample}-${width}-${variant}.png`),fullPage:sample==='short'});
 }
 for(const [selector,values] of Object.entries(row.site)){if(!values||!row.prototype[selector])continue;for(const [property,value] of Object.entries(values)){const other=row.prototype[selector][property];if(typeof value==='number'?Math.abs(value-other)>1:value!==other)report.differences.push({sample,width,selector,property,site:value,prototype:other})}}
 report.cases.push(row);
}fs.writeFileSync(path.join(__dirname,'comparison.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({cases:report.cases.length,differences:report.differences}));assert.equal(report.differences.length,0);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
