(() => {
  const stage=document.querySelector('#network-stage');
  if(!stage)return;
  const nodes=[...stage.querySelectorAll('.network-node')];
  const svg=document.querySelector('#network-edges');
  const detail=document.querySelector('#network-detail');
  const relations={data:['ml','programming','database'],ml:['data','deep','programming'],deep:['ml','infra'],programming:['data','ml','database'],infra:['deep','database'],database:['data','programming','infra']};
  const definitions={
    data:{title:'detailDataTitle',description:'detailDataDesc',level:'detailLevel3',tech:'detailDataTech',projects:'detailDataProjects'},
    ml:{title:'detailMLTitle',description:'detailMLDesc',level:'detailLevel2',tech:'detailMLTech',projects:'detailMLProjects'},
    deep:{title:'detailDeepTitle',description:'detailDeepDesc',level:'detailLevel2',tech:'detailDeepTech',projects:'detailDeepProjects'},
    programming:{title:'detailProgrammingTitle',description:'detailProgrammingDesc',level:'detailLevel3',tech:'detailProgrammingTech',projects:'detailProgrammingProjects'},
    infra:{title:'detailInfraTitle',description:'detailInfraDesc',level:'detailLevel2',tech:'detailInfraTech',projects:'detailInfraProjects'},
    database:{title:'detailDatabaseTitle',description:'detailDatabaseDesc',level:'detailLevel3',tech:'detailDatabaseTech',projects:'detailDatabaseProjects'}
  };
  let selected=null,hovered=null,startTime=null,lastWidth=0,lastHeight=0;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dict=()=>window.portfolioExtraTranslations?.[document.documentElement.lang]||window.portfolioExtraTranslations.en;
  function renderDetail(key){
    if(!key){detail.innerHTML=`<span class="education-label">${dict().networkPrompt}</span><h3>${dict().networkDefaultTitle}</h3><p>${dict().networkDefaultDesc}</p>`;return}
    const d=definitions[key],t=dict();
    detail.replaceChildren();
    const title=document.createElement('h3');title.textContent=t[d.title];
    const desc=document.createElement('p');desc.textContent=t[d.description];
    const level=document.createElement('p');level.className='network-level';level.textContent=t[d.level];
    const tags=document.createElement('div');tags.className='tag-list';
    (t[d.tech]||'').split('|').forEach(value=>{const tag=document.createElement('span');tag.textContent=value.trim();tags.append(tag)});
    const related=document.createElement('p');related.className='network-related';related.textContent=`${t.detailProjects}: ${t[d.projects]}`;
    detail.append(title,desc,level,tags,related);
  }
  function updateEdges(w,h){
    svg.replaceChildren();svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
    const cx=w/2,cy=h/2,all=nodes.map(n=>n.dataset.skill);
    function add(a,b,related=false){const p=positions.get(a);if(!p)return;let q=b==='core'?{x:cx,y:cy}:positions.get(b);if(!q)return;const line=document.createElementNS('http://www.w3.org/2000/svg','line');line.setAttribute('x1',p.x);line.setAttribute('y1',p.y);line.setAttribute('x2',q.x);line.setAttribute('y2',q.y);if(related)line.classList.add('is-related');svg.append(line)}
    const positions=new Map(nodes.map(n=>[n.dataset.skill,{x:Number(n.dataset.x||0),y:Number(n.dataset.y||0)}]));
    all.forEach(id=>add(id,'core',Boolean((hovered||selected)&&((hovered||selected)===id||relations[hovered||selected]?.includes(id)))));
    all.forEach(a=>(relations[a]||[]).forEach(b=>{if(a<b)add(a,b,Boolean((hovered||selected)&&a===hovered||a===selected||b===hovered||b===selected))}));
  }
  function frame(time){
    if(startTime===null)startTime=time;
    const rect=stage.getBoundingClientRect(),w=rect.width,h=rect.height,cx=w/2,cy=h/2;
    if(w!==lastWidth||h!==lastHeight){lastWidth=w;lastHeight=h;}
    const t=time-startTime,speed=(selected||hovered)?0.000035:0.00013;
    nodes.forEach((node,index)=>{
      const ring=index<3?0:1,pos=index%3,phase=(Math.PI*2*pos/3)+(ring?Math.PI/3:0)+t*speed*(ring?-.82:1);
      const rx=w*(ring?.25:.37),ry=h*(ring?.20:.31),x=cx+Math.cos(phase)*rx,y=cy+Math.sin(phase)*ry;
      node.style.left=`${x}px`;node.style.top=`${y}px`;node.dataset.x=x;node.dataset.y=y;
      const focus=hovered||selected,active=focus&&(focus===node.dataset.skill||relations[focus]?.includes(node.dataset.skill));
      node.classList.toggle('is-selected',selected===node.dataset.skill);node.classList.toggle('is-dimmed',Boolean(focus&&!active));node.setAttribute('aria-pressed',String(selected===node.dataset.skill));
    });
    updateEdges(w,h);
    if(!reduce)requestAnimationFrame(frame);
  }
  function activate(key){
    if(selected===key){selected=null;hovered=null;renderDetail(null)}else{selected=key;renderDetail(key)}
    if(reduce){startTime=null;frame(0)}
  }
  nodes.forEach(node=>{
    const key=node.dataset.skill;
    node.addEventListener('pointerenter',()=>{hovered=key;renderDetail(key);if(reduce)frame(0)});
    node.addEventListener('pointerleave',()=>{hovered=null;renderDetail(selected);if(reduce)frame(0)});
    node.addEventListener('focus',()=>{hovered=key;renderDetail(key);if(reduce)frame(0)});
    node.addEventListener('blur',()=>{hovered=null;renderDetail(selected);if(reduce)frame(0)});
    node.addEventListener('click',()=>activate(key));
  });
  const observer=new ResizeObserver(()=>{if(reduce)frame(0)});observer.observe(stage);
  requestAnimationFrame(frame);
  window.addEventListener('portfolio:languagechange', () => renderDetail(selected));
})();

