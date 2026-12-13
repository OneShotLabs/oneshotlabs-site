// The first three credits share the essay date. The carousel dates the rebuild.
(()=>{
  const hero=document.querySelector('.fabric');
  if(!hero)return;
  const history=[
    ['Claude Sonnet','First concept','The original idea was to show how AI works. The earliest version followed a scrolling prompt through a commercial real estate analysis.'],
    ['ChatGPT Astra 6','Visual design','A network of tools became a continuous surface. Suspended silk gave the connections a shape visitors could turn and explore.'],
    ['Opus 5.5','Finishing touches','Opus helped polish the October design, where visitors could guide light across the folds and rotate the silk.'],
    ['Fable 5.2','November 9, 2026 · Rebuild','Stars settled into silk. The rebuild brought the weave into focus up close and carried light along individual threads.'],
    ['The Fabric in motion','December 13, 2026','A closer camera pass reveals the weave. Touch sends a wave through the cloth, and glints trace the tools behind the work.']
  ];
  const root=document.createElement('aside');
  root.className='silk-history';
  root.setAttribute('aria-label','The evolution of The Fabric');
  root.innerHTML=`<div class="history-line"><button class="history-name" type="button" aria-controls="history-note" aria-expanded="false">Evolution</button>
    <div class="history-stops">${history.map(([name],i)=>`<button type="button" aria-label="0${i+1} · ${name}" aria-controls="history-note" aria-expanded="false">0${i+1}</button>`).join('')}</div></div>
    <div id="history-note" hidden><div class="history-meta"></div><h2></h2><p></p><a href="https://oneshotlens.com/musings/the-fabric/#evolution">View the full history ↗</a></div>`;
  hero.append(root);
  const title=root.querySelector('.history-name'),stops=[...root.querySelectorAll('.history-stops button')],note=root.querySelector('#history-note');
  let active=-1,pinned=false,timer;
  function show(index){
    clearTimeout(timer);
    active=index;
    title.setAttribute('aria-expanded',String(index>=0));
    stops.forEach((b,i)=>b.setAttribute('aria-expanded',String(i===index)));
    note.hidden=index<0;
    if(index<0){pinned=false;return}
    const [name,meta,description]=history[index];
    note.querySelector('.history-meta').textContent=meta;
    note.querySelector('h2').textContent=name;
    note.querySelector('p').textContent=description;
  }
  root.addEventListener('click',e=>{if(e.target.closest('button')&&scrollY>8)window.scrollTo({top:0,behavior:'instant'})},true);
  title.onclick=()=>{if(active>=0)show(-1);else{show(0);pinned=true}};
  stops.forEach((button,i)=>{
    button.onpointerenter=e=>{if(e.pointerType==='mouse'&&!pinned)show(i)};
    button.onclick=()=>{if(pinned&&active===i)show(-1);else{show(i);pinned=true}};
    button.onkeydown=e=>{
      if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
      e.preventDefault();
      const j=e.key==='Home'?0:e.key==='End'?history.length-1:(i+(e.key==='ArrowRight'?1:-1)+history.length)%history.length;
      stops[j].focus({preventScroll:true});show(j);
    };
    button.onfocus=()=>{if(button.matches(':focus-visible'))show(i)};
  });
  root.onpointerenter=()=>clearTimeout(timer);
  root.onpointerleave=()=>{if(!pinned&&!root.contains(document.activeElement))timer=setTimeout(()=>show(-1),240)};
  root.onfocusout=e=>{if(!root.contains(e.relatedTarget))show(-1)};
  document.addEventListener('pointerdown',e=>{if(active>=0&&!root.contains(e.target))show(-1)},true);
  document.addEventListener('keydown',e=>{if(active>=0&&e.key==='Escape'){if(root.contains(document.activeElement))title.focus({preventScroll:true});show(-1)}});
  const rail=document.querySelector('.ai-rail');
  function align(){
    if(scrollY>80&&active>=0)show(-1);
    const r=root.getBoundingClientRect();
    rail?.classList.toggle('history-overlap',r.width>0&&r.bottom>innerHeight/2-50&&r.top<innerHeight/2+50);
  }
  window.addEventListener('scroll',align,{passive:true});
  window.addEventListener('resize',align);
  new ResizeObserver(align).observe(root);
})();
