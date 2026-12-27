(() => {
  const escape = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  function blocks(items,commands) {
    if (!items.length) return '<small>Sense blocs</small>';
    return '<ol class="code">'+items.map(b=>{
      const c=commands[b.type];
      const option=c.options?.[b.option];
      const name=b.type==='distance'?option:c.label+(option?' · '+option:'');
      const target={both:'Tots dos',left:'Esquerre',right:'Dret'}[b.target];
      const value=target || (c.unit ? b.value.toLocaleString('ca-ES')+' '+c.unit : '');
      return '<li class="'+c.family+'">'+escape(name)+(value?' <b>'+escape(value)+'</b>':'')+
        (b.children?blocks(b.children,commands):'')+
        (b.otherwise?'<strong>Si no</strong>'+blocks(b.otherwise,commands):'')+'</li>';
    }).join('')+'</ol>';
  }
  const css=`
  *{box-sizing:border-box}body{margin:0;background:#e6eeef;color:#162f40;font:15px/1.48 system-ui,sans-serif}
  main{max-width:860px;margin:20px auto;background:white;box-shadow:0 6px 30px #152b3912}
  header{background:#102e41;color:white;padding:28px 5%;border-bottom:5px solid #21b99f}
  small,.eyebrow{font-size:.77rem;letter-spacing:.1em;font-weight:750;text-transform:uppercase;color:#157461}
  header .eyebrow{color:#7ef4cc}h1{font-size:clamp(22px,4vw,32px);line-height:1.15;margin:12px 0}
  h2{font-size:1.1rem;margin:20px 0 7px;break-after:avoid}h2 span{color:#07806d;margin-right:10px;font-size:.84em}
  p{margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere}article{padding:0 5% 26px}
  .stats{display:flex;flex-wrap:wrap;gap:12px 24px;padding:14px 0;border-bottom:1px solid #d5e0e5}
  .stats b{display:block;font-size:1.2em}.stats div{flex:auto;font-size:.9em;color:#315065}
  .columns{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start}
  img{width:100%;max-height:310px;object-fit:contain;border-radius:8px}figure{margin:0;break-inside:avoid}
  figcaption,footer{font-size:.84em;color:#486072}footer{border-top:1px solid #d5e0e5;margin-top:22px;padding-top:10px}
  .code{padding-left:24px;margin:6px 0}.code li{border-left:4px solid #2984c2;border-radius:5px;padding:5px 9px;margin:4px 0;background:#eff6fc;font-weight:550;overflow-wrap:anywhere}
  .code li::marker{font-size:.84em;color:#4f6472}.code b{color:#11364a;background:#fff;padding:1px 5px;border-radius:4px;white-space:nowrap}
  .code .control{background:#fff4d8;border-color:#efac2b}.code .light{background:#ebf9ec;border-color:#259660}
  .code .sensor{background:#f2effe;border-color:#875bc8}.code .sound{background:#ffe9ed;border-color:#d25e76}
  .box{background:#edf8f6;padding:12px 16px;border-radius:9px;margin:12px 0;break-inside:avoid}
  a{color:#076b62}svg{display:block;width:100%}section{break-inside:avoid}
  @media screen and (max-width:570px){.columns{grid-template-columns:1fr;gap:0}main{margin:0}}
  @page{size:A4;margin:14mm}
  @media print{svg{width:80%;margin:auto}.columns img{max-height:225px}body{background:white;font-size:10pt;print-color-adjust:exact;-webkit-print-color-adjust:exact}main{margin:0;box-shadow:none;max-width:none}header{padding:15px 3%;background:white;color:#102e41;border-top:3px solid #102e41}header .eyebrow{color:#157461}article{padding:0 3%}h1{font-size:19pt}h2{margin-top:12px}.code li{break-inside:avoid}.columns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.no-print{display:none}}
  `;
  const page=(title,body,extra='')=>'<!doctype html><html lang="ca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(title)+'</title><style>'+css+extra+'</style></head><body><main>'+body+'</main></body></html>';
  const api={escape,blocks,page};
  if(typeof module!=='undefined') module.exports=api;
  else window.robotDocument=api;
})();
