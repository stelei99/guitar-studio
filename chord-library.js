/* Guitar Studio: generated, pitch-verified chord voicings for standard tuning. */
'use strict';
const clTuning=[40,45,50,55,59,64],clStrings=['E','A','D','G','H','e'];
const clRoots=['C','Cis / Des','D','Es / Dis','E','F','Fis / Ges','G','As / Gis','A','B / Ais','H'];
const clPitch=['C','Cis','D','Es','E','F','Fis','G','As','A','B','H'];
const clTypes=[
 ['major','Dur','',[0,4,7],[0,4,7],['1','3','5']],
 ['minor','Moll','m',[0,3,7],[0,3,7],['1','♭3','5']],
 ['7','Dominantsept','7',[0,4,7,10],[0,4,7,10],['1','3','5','♭7']],
 ['maj7','Major-Sept','maj7',[0,4,7,11],[0,4,7,11],['1','3','5','7']],
 ['m7','Mollsept','m7',[0,3,7,10],[0,3,7,10],['1','♭3','5','♭7']],
 ['dim','Vermindert','°',[0,3,6],[0,3,6],['1','♭3','♭5']],
 ['aug','Übermäßig','+',[0,4,8],[0,4,8],['1','3','♯5']],
 ['dim7','Verminderter Septakkord','°7',[0,3,6,9],[0,3,6,9],['1','♭3','♭5','♭♭7']],
 ['m7b5','Halbvermindert','m7♭5',[0,3,6,10],[0,3,6,10],['1','♭3','♭5','♭7']],
 ['mMaj7','Moll-Major-Sept','mMaj7',[0,3,7,11],[0,3,7,11],['1','♭3','5','7']],
 ['sus2','Sus2','sus2',[0,2,7],[0,2,7],['1','2','5']],
 ['sus4','Sus4','sus4',[0,5,7],[0,5,7],['1','4','5']],
 ['6','Dur-Sext','6',[0,4,7,9],[0,4,7,9],['1','3','5','6']],
 ['m6','Moll-Sext','m6',[0,3,7,9],[0,3,7,9],['1','♭3','5','6']],
 ['add9','Add9','add9',[0,4,7,14],[0,4,7,14],['1','3','5','9']],
 ['madd9','Moll-Add9','madd9',[0,3,7,14],[0,3,7,14],['1','♭3','5','9']],
 ['9','Dominant-None','9',[0,4,7,10,14],[0,4,10,14],['1','3','5','♭7','9']],
 ['maj9','Major-None','maj9',[0,4,7,11,14],[0,4,11,14],['1','3','5','7','9']],
 ['m9','Moll-None','m9',[0,3,7,10,14],[0,3,10,14],['1','♭3','5','♭7','9']],
 ['11','Dominant-Undezime','11',[0,4,7,10,14,17],[0,10,14,17],['1','3','5','♭7','9','11']],
 ['13','Dominant-Tredezime','13',[0,4,7,10,14,17,21],[0,4,10,21],['1','3','5','♭7','9','11','13']],
 ['power','Powerchord','5',[0,7],[0,7],['1','5']],
 ['7sus4','Septakkord sus4','7sus4',[0,5,7,10],[0,5,7,10],['1','4','5','♭7']],
 ['7b9','Dominantsept ♭9','7♭9',[0,4,7,10,13],[0,4,10,13],['1','3','5','♭7','♭9']]
].map(([id,name,suffix,formula,required,intervals])=>({id,name,suffix,formula,required,intervals}));
const clMod=x=>((x%12)+12)%12;
function clType(id){return clTypes.find(t=>t.id===id)||clTypes[0]}
function clName(root,t){return clPitch[root]+t.suffix}
function clSpell(root,t){
 const names=['C','D','E','F','G','A','H'],natural=[0,2,4,5,7,9,11],letter=root===10?'H':clPitch[root][0],start=names.indexOf(letter);
 return t.formula.map((interval,i)=>{const degree=Number(t.intervals[i].replace(/[^0-9]/g,'')),j=(start+degree-1)%7,pc=clMod(root+interval),acc=clMod(pc-natural[j]);const a=acc>6?acc-12:acc;let n=names[j];return a===0?n:a===1?n+'is':a===2?n+'isis':a===-1?({A:'As',E:'Es',H:'B'})[n]||n+'es':a===-2?({A:'Asas',E:'Eses',H:'Heses'})[n]||n+'eses':clPitch[pc]});
}
function clParse(value){
 let s=String(value).trim().replace(/♯/g,'#').replace(/♭/g,'b').replace(/−/g,'-').replace(/\s+/g,'');
 if(!s)return null;s=s.replace(/^([EeAa])s(?!us)/,(_,x)=>x+'b');
 const m=s.match(/^([cdefgahb])((?:isis|eses|is|es|#|b)?)(.*)$/i);if(!m)return null;
 const base=m[1].toUpperCase(),acc=m[2].toLowerCase(),roots={C:0,D:2,E:4,F:5,G:7,A:9,H:11,B:10};let root=roots[base];
 // B is German B-flat, Bb is accepted as its international equivalent.
 if(base==='B'&&acc==='b')root=10;else if(acc==='#'||acc==='is')root++;else if(acc==='b'||acc==='es')root--;else if(acc==='isis')root+=2;else if(acc==='eses')root-=2;
 let suffix=m[3].replace(/^-(?=dur|moll)/i,''),bass='any';if(suffix.includes('/')){const parts=suffix.split('/');if(parts.length!==2)return null;const p=clParse(parts[1]);if(!p||p.type!=='major'||p.bass!=='any')return null;bass=String(p.root);suffix=parts[0];}
 const exact={'M':'major','M7':'maj7','M9':'maj9','-':'minor','-7':'m7','°':'dim','°7':'dim7','ø':'m7b5','ø7':'m7b5','+':'aug'};
 const aliases={'':'major','dur':'major','maj':'major','major':'major','m':'minor','moll':'minor','min':'minor','minor':'minor','7':'7','maj7':'maj7','m7':'m7','min7':'m7','dim':'dim','dim7':'dim7','aug':'aug','m7b5':'m7b5','mmaj7':'mMaj7','sus2':'sus2','sus4':'sus4','sus':'sus4','6':'6','m6':'m6','add9':'add9','madd9':'madd9','9':'9','maj9':'maj9','m9':'m9','11':'11','13':'13','5':'power','7sus4':'7sus4','7b9':'7b9'};
 const type=exact[suffix]||aliases[suffix.toLowerCase()];return type?{root:clMod(root),type,bass}:null;
}
function clFingering(f){
 const ps=f.map((v,i)=>({fret:v,string:6-i})).filter(p=>p.fret>=0);
 const shapes=sfShape(ps,sfModes.efficient,8);if(!shapes.length)return null;
 const sorted=shapes.sort((a,b)=>{const cost=s=>ps.reduce((r,p)=>r+(p.fret?Math.abs(p.fret-s.anchor-(s.fingers.get(p.string)-1)):0),0)+(s.barre?.2:0);return cost(a)-cost(b);});
 const shape=sorted[0];return {g:f.map((x,i)=>x<0?-1:x===0?0:shape.fingers.get(6-i)),barre:shape.barre};
}
function clVoicingMeta(f,root,t,g,barre){
 const notes=f.flatMap((v,i)=>v>=0?[{m:clTuning[i]+v,row:i,fret:v}]:[]),pcs=[...new Set(notes.map(n=>clMod(n.m-root)))],frets=f.filter(x=>x>0),low=Math.min(...frets),high=Math.max(0,...frets),bass=clMod(Math.min(...notes.map(n=>n.m))),open=f.includes(0),holes=notes.at(-1).row-notes[0].row+1-notes.length;
 const missing=t.formula.filter(x=>!pcs.includes(clMod(x)));
 const cost=(high-(frets.length?low:high))*.55+high*.12+holes*1.6+(bass===root?0:1.2)+(barre?.7:0)-notes.length*.15-(open?.65:0)+missing.length*.65;
 const label=(open?'Offen':barre?'Barré':'Lage '+(Number.isFinite(low)?low:1))+(barre&&open?' · Barré':'')+' · '+notes.length+' Saiten';
 return {f:[...f],g,barre,open,bass,holes,count:notes.length,low:Number.isFinite(low)?low:0,high,missing,cost,label,notes};
}
const clCache=new Map();
function clGenerate(root,type,max=19){
 const t=clType(type),key=[root,t.id,max].join(':');if(clCache.has(key))return clCache.get(key);
 const target=new Set(t.formula.map(x=>clMod(root+x))),required=t.required.map(x=>clMod(root+x)),raw=new Map();
 // Four to five fret windows, including open strings separately. Only chord tones are enumerated.
 for(let start=1;start<=max;start++){
  const end=Math.min(max,start+(start>=9?4:3));
  const options=clTuning.map(m=>[-1,...(target.has(m%12)?[0]:[]),...Array.from({length:end-start+1},(_,i)=>start+i).filter(f=>target.has((m+f)%12))]);
  const visit=(i,arr,mask,n,lowest)=>{
   if(i===6){
    if(n<(t.id==='power'?2:3)||required.some(pc=>!(mask&(1<<pc))))return;
    if(!arr.includes(start)&&arr.some(v=>v>0))return;
    const k=arr.join(',');if(raw.has(k))return;
    const meta=clVoicingMeta(arr,root,t,null,false);raw.set(k,meta);return;
   }
   if(n+(6-i)<required.length)return;
   for(const f of options[i])visit(i+1,[...arr,f],f>=0?mask|(1<<((clTuning[i]+f)%12)):mask,n+(f>=0?1:0),lowest);
  };visit(0,[],0,0,null);
 }
 // Keep diverse candidates: roots and inversions, open and closed, across fretboard.
 const buckets=new Map();
 for(const v of raw.values()){const id=[v.bass,v.open?'open':'closed',Math.floor(v.low/4),v.count<=3?'small':'full'].join(':');const a=buckets.get(id)||[];a.push(v);buckets.set(id,a);}
 const result=[];
 for(const a of buckets.values()){
  a.sort((x,y)=>x.cost-y.cost);
  for(const v of a.slice(0,24)){const f=clFingering(v.f);if(f)result.push(clVoicingMeta(v.f,root,t,f.g,f.barre));}
 }
 // Preserve the established hand-authored beginner shapes when available.
 if(typeof chordLibrary!=='undefined')for(const c of chordLibrary){const p=clParse(c.name);if(p?.root!==root||p.type!==t.id)continue;for(const v of c.variants){if(Math.max(...v.f)>max)continue;const pcs=new Set(v.f.flatMap((f,i)=>f<0?[]:[clMod(clTuning[i]+f)]));if([...pcs].some(pc=>!target.has(pc))||required.some(pc=>!pcs.has(pc)))continue;const m=clVoicingMeta(v.f,root,t,v.g,!!v.barre);m.label=v.label;m.curated=true;m.cost-=3;const old=result.findIndex(x=>x.f.join()===v.f.join());if(old>=0)result.splice(old,1);result.unshift(m);}}
 result.sort((a,b)=>a.cost-b.cost||a.low-b.low||b.count-a.count);
 if(clCache.size>=24)clCache.delete(clCache.keys().next().value);clCache.set(key,result);return result;
}
function clMatch(v,style,bass,position){
 if(bass!=='any'&&v.bass!==Number(bass))return false;
 if(style==='open'&&!v.open||style==='barre'&&!v.barre||style==='small'&&v.count>3||style==='closed'&&v.open)return false;
 if(position==='first'&&v.high>5||position==='mid'&&(v.low<5||v.high>12)||position==='high'&&v.low<12)return false;
 return true;
}
function clDiagram(v,root,t,small=false){
 const positive=v.f.filter(x=>x>0),min=positive.length?Math.min(...positive):1,high=Math.max(0,...v.f),base=high<=4?1:min,rows=Math.max(4,high-base+1),top=26,dy=25,dx=25,x0=27,bottom=top+rows*dy,notes=clSpell(root,t),names=new Map(t.formula.map((n,i)=>[clMod(n+root),notes[i]]));
 let s='<svg viewBox="0 0 180 '+(bottom+37)+'" class="cl-diagram" role="img" aria-label="'+esc(clName(root,t)+' · '+v.f.map(f=>f<0?'×':f).join(' '))+'">';
 for(let i=0;i<6;i++)s+='<line x1="'+(x0+i*dx)+'" x2="'+(x0+i*dx)+'" y1="'+top+'" y2="'+bottom+'" stroke="currentColor" opacity=".65" stroke-width="'+(2-i*.23)+'"/>';
 for(let j=0;j<=rows;j++){const y=top+j*dy;s+='<line x1="'+x0+'" x2="'+(x0+5*dx)+'" y1="'+y+'" y2="'+y+'" stroke="currentColor" opacity=".65" stroke-width="'+(base===1&&j===0?4:1)+'"/>';if(j<rows)s+='<text x="10" y="'+(y+16)+'" text-anchor="middle" fill="currentColor" font-size="9">'+(base+j)+'</text>';}
 for(let finger=1;finger<=4;finger++){const a=v.g.map((g,i)=>g===finger?i:-1).filter(i=>i>=0);if(a.length>1&&a.every(i=>v.f[i]===v.f[a[0]])){const y=top+(v.f[a[0]]-base+.5)*dy;s+='<rect x="'+(x0+a[0]*dx-8)+'" y="'+(y-8)+'" width="'+((a.at(-1)-a[0])*dx+16)+'" height="16" rx="8" fill="#28634e"/>';}}
 v.f.forEach((f,i)=>{const x=x0+i*dx;if(f<0)s+='<text x="'+x+'" y="17" font-size="15" text-anchor="middle" fill="currentColor">×</text>';else if(f===0)s+='<circle cx="'+x+'" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="1.5"/>';else{const y=top+(f-base+.5)*dy,pc=clMod(clTuning[i]+f);s+='<circle cx="'+x+'" cy="'+y+'" r="9" fill="'+(pc===root?'#b57b3b':'#28634e')+'" stroke="#f7eee3" stroke-width=".8"/><text x="'+x+'" y="'+(y+3.5)+'" text-anchor="middle" font-size="10" font-weight="700" fill="white">'+v.g[i]+'</text>';}s+='<text x="'+x+'" y="'+(bottom+13)+'" text-anchor="middle" font-size="10" fill="currentColor">'+clStrings[i]+'</text>';if(!small)s+='<text x="'+x+'" y="'+(bottom+27)+'" text-anchor="middle" font-size="9" fill="currentColor">'+(f<0?'–':esc(names.get(clMod(clTuning[i]+f))||clPitch[clMod(clTuning[i]+f)]))+'</text>';});
 return s+'</svg>';
}
let clState={root:0,type:'major',style:'all',bass:'any',position:'any',limit:12,selected:null,onlyFav:false,filtersOpen:false},clRows=[];
function clFavorites(){const x=storage.get('clFavorites',[]);return Array.isArray(x)?x:[];}
function clKey(root,type,v){return root+':'+type+':'+v.f.join(',')}
function clSetFavorite(v){const id=clKey(clState.root,clState.type,v),f=clFavorites(),found=f.findIndex(x=>x.id===id);if(found>=0)f.splice(found,1);else f.push({id,root:clState.root,type:clState.type,f:v.f});storage.set('clFavorites',f);clRender();}
function clEl(id){return document.getElementById(id)}
function clPage(){
 clState={root:clState.root,type:clState.type,style:'all',bass:'any',position:'any',limit:12,selected:null,onlyFav:false,filtersOpen:false};
 clEl('content').innerHTML='<div class="eyebrow">Griffe lernen</div><h1>Akkordbibliothek</h1><div class="panel cl-panel"><div class="cl-search"><input id="clQuery" aria-label="Akkord suchen" placeholder="Akkord suchen: Am7, C/E" autocomplete="off"><button id="clFind" class="primary">Suchen</button></div><p id="clSearchFeedback" class="small" role="status" hidden></p><div class="cl-controls cl-main-controls"><label>Grundton<select id="clRoot">'+clRoots.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label><label>Akkordtyp<select id="clType">'+clTypes.map(t=>'<option value="'+t.id+'">'+esc(t.name+(t.suffix?' ('+t.suffix+')':''))+'</option>').join('')+'</select></label></div><div class="cl-search-actions"><button id="clFilterToggle" aria-expanded="false" aria-controls="clAdvanced">Weitere Filter</button><button id="clFavFilter">☆ Merkliste</button></div><div id="clAdvanced" class="cl-advanced" hidden><div class="cl-controls"><label>Griffart<select id="clStyle"><option value="all">Alle</option><option value="open">Mit Leersaiten</option><option value="closed">Ohne Leersaiten</option><option value="barre">Barré</option><option value="small">2–3 Saiten</option></select></label><label>Lage<select id="clPosition"><option value="any">Alle</option><option value="first">0–5</option><option value="mid">5–12</option><option value="high">Ab 12</option></select></label><label>Bass / Umkehrung<select id="clBass"></select></label></div><div class="cl-advanced-footer"><button id="clReset">Filter zurücksetzen</button><small>H = internationales B · B = B♭</small></div></div><div id="clFavList" hidden></div></div><section id="clDetail" class="panel"></section><div class="panel"><div class="row space"><h2>Griffvarianten</h2><span id="clCount" class="small"></span></div><div id="clGrid" class="cl-grid"></div><button id="clMore">Weitere Griffe anzeigen</button></div>';
 const feedback=message=>{const el=clEl('clSearchFeedback');el.textContent=message;el.hidden=!message;};feedback('');
 const root=clEl('clRoot'),type=clEl('clType');root.value=String(clState.root);type.value=clState.type;
 const change=()=>{stop();clState.root=Number(root.value);clState.type=type.value;clState.bass='any';clState.selected=null;clState.limit=12;clState.onlyFav=false;clRender();};
 root.onchange=type.onchange=change;
 for(const [id,p] of [['clStyle','style'],['clPosition','position'],['clBass','bass']])clEl(id).onchange=e=>{stop();clState[p]=e.target.value;clState.selected=null;clState.limit=12;clRender();};
 const search=()=>{const p=clParse(clEl('clQuery').value);if(!p){feedback('Akkord nicht erkannt. Versuche z. B. Am7, Fis, Dsus4 oder C/E.');return;}if(p.bass!=='any'&&!clType(p.type).formula.some(n=>clMod(n+p.root)===Number(p.bass))){feedback('Der gewünschte Bass ist kein Akkordton. Nur Umkehrungen werden unterstützt.');return;}stop();Object.assign(clState,p,{selected:null,limit:12,onlyFav:false,style:'all',position:'any'});root.value=String(p.root);type.value=p.type;feedback('');clRender();};
 clEl('clFind').onclick=search;clEl('clQuery').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search();}};
 clEl('clFilterToggle').onclick=()=>{clState.filtersOpen=!clState.filtersOpen;clUpdateFilters();};
 clEl('clReset').onclick=()=>{stop();Object.assign(clState,{style:'all',bass:'any',position:'any',limit:12,selected:null,onlyFav:false});clRender();};
 clEl('clFavFilter').onclick=()=>{clState.onlyFav=!clState.onlyFav;clState.selected=null;clState.limit=12;clRender();};
 clEl('clMore').onclick=()=>{clState.limit+=12;clRender();};clRender();
}
function clUpdateFilters(){
 const count=Number(clState.style!=='all')+Number(clState.position!=='any')+Number(clState.bass!=='any'),toggle=clEl('clFilterToggle');
 toggle.textContent=(clState.filtersOpen?'▴':'▾')+' Filter'+(count?' ('+count+')':'');
 toggle.setAttribute('aria-expanded',String(clState.filtersOpen));toggle.classList.toggle('active',count>0);clEl('clAdvanced').hidden=!clState.filtersOpen;
}
function clRender(){
 const {root,type,style,bass,position}=clState,t=clType(type),names=clSpell(root,t),favorites=clFavorites();
 clUpdateFilters();clEl('clStyle').value=style;clEl('clPosition').value=position;
 clEl('clBass').innerHTML='<option value="any">Beliebig</option>'+t.formula.map((n,i)=>'<option value="'+clMod(root+n)+'">'+esc(names[i])+(i===0?' · Grundstellung':' · '+t.intervals[i]+' im Bass')+'</option>').join('');
 clEl('clBass').value=bass;clEl('clFavFilter').textContent=(clState.onlyFav?'★':'☆')+' Merkliste ('+favorites.length+')';clEl('clFavList').hidden=!clState.onlyFav;
 if(clState.onlyFav){clEl('clFavList').innerHTML=favorites.length?'<div class="cl-fav-list">'+favorites.map((x,i)=>'<button data-cl-fav="'+i+'">'+esc(clName(x.root,clType(x.type))+' · '+x.f.map(f=>f<0?'×':f).join(' '))+'</button>').join('')+'</div>':'<p class="small">Noch keine Griffe gemerkt. Wähle einen Griff und tippe auf den Stern.</p>';
 clEl('clFavList').querySelectorAll('[data-cl-fav]').forEach(e=>e.onclick=()=>{const x=favorites[Number(e.dataset.clFav)];if(!x)return;stop();Object.assign(clState,{root:x.root,type:x.type,style:'all',bass:'any',position:'any',selected:x.f.join(','),limit:12,onlyFav:false});clEl('clRoot').value=String(x.root);clEl('clType').value=x.type;clRender();});}
 const all=clGenerate(root,type,fretCount),rows=all.filter(v=>clMatch(v,style,bass,position)&&(!clState.onlyFav||favorites.some(f=>f.id===clKey(root,type,v))));
 clRows=rows;
 clEl('clCount').textContent=rows.length+' Griffvarianten';
 const current=rows.find(v=>v.f.join(',')===clState.selected)||rows[0];clState.selected=current?.f.join(',')||null;
 clEl('clGrid').innerHTML=rows.length?rows.slice(0,clState.limit).map((v,i)=>'<button data-cl-variant="'+i+'" class="cl-variant '+(v===current?'active':'')+'" aria-pressed="'+(v===current)+'"><span class="cl-variant-label">'+esc(v.label)+'</span>'+clDiagram(v,root,t,true)+'<span class="small">'+esc(v.f.map(f=>f<0?'×':f).join(' · '))+'</span></button>').join(''):'<p class="small">Keine passende Griffvariante. Ändere einen Filter oder wähle einen anderen Akkord.</p>';
 clEl('clGrid').querySelectorAll('[data-cl-variant]').forEach(e=>e.onclick=()=>{stop();clState.selected=rows[Number(e.dataset.clVariant)].f.join(',');clRender();clEl('clDetail').scrollIntoView?.({behavior:'smooth',block:'start'});});
 clEl('clMore').hidden=rows.length<=clState.limit;
 if(!current){clEl('clDetail').innerHTML='<h2>'+esc(clName(root,t))+'</h2><p class="small">'+esc(names.join(' · '))+'</p>';return;}
 const v=current,fav=favorites.some(f=>f.id===clKey(root,type,v)),bassLabel=names[t.formula.findIndex(n=>clMod(n+root)===v.bass)]||clPitch[v.bass];
 clEl('clDetail').innerHTML='<div class="row space"><h2>'+esc(clName(root,t)+(v.bass!==root?'/'+bassLabel:''))+'</h2><button id="clFavorite" aria-pressed="'+fav+'" aria-label="'+(fav?'Griff aus Merkliste entfernen':'Griff merken')+'">'+(fav?'★ Gemerkt':'☆ Merken')+'</button></div><div class="cl-detail-grid"><div>'+clDiagram(v,root,t)+'</div><div><h3>'+esc(v.label)+'</h3><div class="cl-tones">'+names.map((n,i)=>'<span class="'+(v.missing.includes(t.formula[i])?'cl-omitted':'')+'"><strong>'+esc(n)+'</strong><small>'+esc(t.intervals[i])+'</small></span>').join('')+'</div><p class="small">'+(v.missing.length?'Ausgelassene Töne: '+esc(v.missing.map(n=>names[t.formula.indexOf(n)]).join(', '))+'. ':'')+'Bass: '+esc(bassLabel)+' · '+(v.holes?'Zwischensaiten dämpfen oder einzeln zupfen. ':'')+'○ leer · × nicht anschlagen · 1–4 Greiffinger.</p><div class="row cl-audio"><button id="clPlay" class="primary">▶ Akkord</button><button id="clArp">♪ Arpeggio</button><button id="clStop">■ Stopp</button></div><button id="clBoard">Auf Griffbrett anzeigen →</button></div></div>';
 clEl('clFavorite').onclick=()=>clSetFavorite(v);clEl('clPlay').onclick=()=>clPlay(v,false);clEl('clArp').onclick=()=>clPlay(v,true);clEl('clStop').onclick=stop;
 clEl('clBoard').onclick=()=>{chordOverlay={c:{name:clName(root,t),label:clName(root,t)},v};go('tools');clEl('scale').value='chord';clEl('position').value=v.high<=5?'0':v.high<=12?'12':'full';drawFret();clEl('fretSection').scrollIntoView?.({behavior:'smooth',block:'start'});};
}
async function clPlay(v,arp){stop();const token=playToken;try{await context()}catch{return;}if(token!==playToken||page!=='chords')return;const start=audio.currentTime+.035;v.notes.forEach((n,i)=>pluck(n.m,start+i*(arp?.25:.024),1.6,audio,.24/Math.sqrt(v.notes.length)));}
