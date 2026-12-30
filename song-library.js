/* Private explicit score uploads to the user's Praim. Imported scores never go to GitHub. */
'use strict';
let gsRemoteSongs=[],gsSongBusy=false,gsSongMessage='Noch nicht verbunden.',gsSongGenreSupported=false;
const gsSongGenres={
 unassigned:'Nicht zugeordnet',blues:'Blues',classicRock:'Classic Rock',rock:'Rock',hardRock:'Hard Rock',metal:'Metal',classical:'Klassik',fingerstyle:'Fingerstyle / Akustik',pop:'Pop',jazz:'Jazz',folk:'Folk',country:'Country',latin:'Latin / Flamenco',film:'Filmmusik',other:'Sonstiges'
};
function gsSongGenre(value){return Object.hasOwn(gsSongGenres,value)?value:'unassigned'}
function gsSongGenreLabel(value){return gsSongGenres[gsSongGenre(value)]}
function gsSongGenreOptions(selected,all=false){return (all?'<option value="all" '+(selected==='all'?'selected':'')+'>Alle Musikrichtungen</option>':'')+Object.entries(gsSongGenres).map(([v,label])=>'<option value="'+v+'" '+(v===selected?'selected':'')+'>'+label+'</option>').join('')}
function gsSongMatches(item,genre,query,favorites){return (genre==='all'||gsSongGenre(item.genre)===genre)&&(!favorites||item.favorite)&&(!query||[item.title,item.artist,item.name,gsSongGenreLabel(item.genre)].some(v=>String(v||'').toLocaleLowerCase('de-DE').includes(query.trim().toLocaleLowerCase('de-DE'))))}
let gsSongFilter={genre:'all',query:'',favorites:false};
function gsSongFilterMarkup(){return '<div class="song-filter"><label>Musikrichtung<select id="gsGenreFilter">'+gsSongGenreOptions(gsSongFilter.genre,true)+'</select></label><label>Stück oder Künstler<input id="gsSongSearch" type="search" value="'+esc(gsSongFilter.query)+'" placeholder="Suchen …"></label><label class="song-favorites"><input id="gsSongFavorites" type="checkbox" '+(gsSongFilter.favorites?'checked':'')+'> Nur Favoriten</label></div><p class="small">Öffne ein Stück, um unter „Mein Stück“ die Musikrichtung zu wählen. Der Filter gilt auch für die Praim-Bibliothek.</p>'}
function gsSongFilterInit(){const filter=gsSongEl('gsGenreFilter'),search=gsSongEl('gsSongSearch'),favorites=gsSongEl('gsSongFavorites');if(filter)filter.onchange=()=>{gsSongFilter.genre=filter.value;repList();gsSongRender()};if(search)search.oninput=()=>{gsSongFilter.query=search.value;repList();gsSongRender()};if(favorites)favorites.onchange=()=>{gsSongFilter.favorites=favorites.checked;repList();gsSongRender()}}
function gsSongGenreBadge(item){return '<span class="song-genre">'+esc(gsSongGenreLabel(item.genre))+'</span>'}
function gsSongVisible(item){return gsSongMatches(item,gsSongFilter.genre,gsSongFilter.query,gsSongFilter.favorites)}

function gsSongEl(id){return document.getElementById(id)}
function gsSongStatus(text){gsSongMessage=text;for(const id of ['gsSongStatus','gsSongDetailStatus']){const el=gsSongEl(id);if(el)el.textContent=text}}
function gsSongMeta(item,includeGenre=true){
 return {name:String(item.name||'').slice(0,250),title:String(item.title||item.name||'').slice(0,250),artist:String(item.artist||'').slice(0,250),bars:Number(item.bars)||1,passages:(item.passages||[]).slice(0,100).map(p=>({name:String(p.name||'').slice(0,150),a:Number(p.a),b:Number(p.b),speed:Number(p.speed),track:String(p.track),loop:!!p.loop})),speed:Math.max(25,Math.min(150,Math.round(Number(item.speed)||100))),notes:String(item.notes||'').slice(0,4000),favorite:!!item.favorite,...(includeGenre?{genre:gsSongGenre(item.genre)}:{})};
}
function gsSongRemoteMarkup(){
 return '<div class="panel"><div class="row space"><h2>Private Songbibliothek auf dem Praim</h2><button id="gsSongRefresh">↻ Aktualisieren</button></div><p class="small">Übertrage nur deine eigenen oder rechtmäßig zugänglichen Dateien. Die Übertragung erfolgt ausdrücklich per „Auf Praim sichern“ an deinen privaten Server. Maximal 30 MB pro Datei. Lokal geladene Stücke bleiben auch offline verfügbar.</p><div id="gsSongStatus" class="mic-status" role="status">'+esc(gsSongMessage)+'</div><div id="gsSongList"></div></div>';
}
function gsSongDetailsMarkup(){return '<div class="panel" id="gsSongDetails" hidden></div>'}
async function gsSongRequest(path,options={}){
 const c=gsSyncSettings();if(!c)throw Error('Verbinde zuerst den Praim unter Mein Lernstand.');
 const response=await fetch(c.endpoint+path,{...options,headers:{Authorization:'Bearer '+c.token,...(options.body?{'Content-Type':'application/json'}:{})},credentials:'omit',cache:'no-store',redirect:'error'});
 if(!response.ok)throw Error(response.status===404?'Songbibliothek nicht verfügbar. Praim-API auf Version 3 aktualisieren.':response.status===409?'Das Stück wurde auf einem anderen Gerät geändert. Bitte aktualisieren und die Serverversion laden.':response.status===401?'Zugangsschlüssel abgelehnt.':response.status===413?'Datei oder Speicherlimit überschritten.':'Serverfehler '+response.status);
 return response;
}
function gsSongRender(){
 const el=gsSongEl('gsSongList');if(!el)return;
 const visible=gsRemoteSongs.filter(s=>gsSongVisible(s.metadata));el.innerHTML=visible.length?'<p class="small">'+visible.length+' von '+gsRemoteSongs.length+' Stücken</p>'+visible.map(s=>'<div class="rep-item"><button data-song-download="'+esc(s.id)+'" class="rep-song"><strong>'+(s.metadata.favorite?'★ ':'')+esc(s.metadata.title||s.metadata.name)+'</strong><small>'+esc(s.metadata.artist||s.metadata.name)+' · '+s.metadata.bars+' Takte · '+s.metadata.speed+' % · '+(s.size/1024/1024).toFixed(2)+' MB</small>'+gsSongGenreBadge(s.metadata)+'</button><button data-song-download="'+esc(s.id)+'" title="Auf dieses Gerät laden">↓</button><button data-song-remove="'+esc(s.id)+'" title="Vom Praim entfernen">×</button></div>').join(''):'<p class="small">'+(gsRemoteSongs.length?'Keine Stücke entsprechen dem Filter.':'Keine zentralen Stücke geladen.')+'</p>';
}
async function gsSongRefresh(){
 if(gsSongBusy)return;gsSongBusy=true;gsSongStatus('Songbibliothek wird geladen …');
 try{const r=await gsSongRequest('/v1/songs'),data=await r.json();gsRemoteSongs=Array.isArray(data.songs)?data.songs:[];gsSongGenreSupported=!!data.features?.includes('genres-v1');gsSongStatus(gsRemoteSongs.length+' Stücke auf dem Praim.');gsSongRender()}
 catch(e){gsSongStatus(e.message)}finally{gsSongBusy=false}
}
function gsSongEncode(bytes){const u=new Uint8Array(bytes),chunks=[];for(let i=0;i<u.length;i+=0x6000)chunks.push(btoa(String.fromCharCode(...u.subarray(i,i+0x6000))));return chunks.join('')}
function gsSongDetails(item){
 const el=gsSongEl('gsSongDetails');if(!el||!item||item.courseLessonId)return;
 el.hidden=false;el.innerHTML='<div class="row space"><h2>Mein Stück</h2><span class="small">'+(item.remoteId?'Mit Praim verknüpft':'Nur lokal')+'</span></div><div class="rhythm-form"><label>Musikrichtung<select id="gsSongGenre">'+gsSongGenreOptions(gsSongGenre(item.genre))+'</select></label><label>Notizen / Lernziel<textarea id="gsSongNotes" maxlength="4000" rows="3">'+esc(item.notes||'')+'</textarea></label><label><input id="gsSongFavorite" type="checkbox" '+(item.favorite?'checked':'')+'> Favorit</label></div><div class="row"><button id="gsSongSaveLocal">Lokal speichern</button><button class="primary" id="gsSongUpload">Auf Praim sichern</button></div><p class="small">Übungspassagen und das aktuelle Tempo werden mitgesichert. Bei einer Änderung auf einem anderen Gerät wird nicht automatisch überschrieben.</p><p id="gsSongDetailStatus" class="small" role="status">'+esc(gsSongMessage)+'</p>';
 const save=async()=>{if(repCurrent?.id!==item.id||page!=='repertoire')return false;item.genre=gsSongGenre(gsSongEl('gsSongGenre').value);item.notes=gsSongEl('gsSongNotes').value;item.favorite=gsSongEl('gsSongFavorite').checked;item.speed=Number(gsSongEl('repSpeed')?.value)||item.speed||100;await repWrite(item);repList();return true};
 gsSongEl('gsSongSaveLocal').onclick=async()=>{try{if(await save()){repMessage('Lokal gespeichert.');gsSongStatus('Lokal gespeichert.')}}catch(e){repMessage(e.message,true);gsSongStatus(e.message)}};
 gsSongEl('gsSongUpload').onclick=async()=>{try{if(await save())await gsSongUpload(item)}catch(e){gsSongStatus(e.message)}};
}
async function gsSongUpload(item){
 if(gsSongBusy)return;if(!item.bytes||!item.bars){gsSongStatus('Bitte das Stück zuerst öffnen.');return}
 if(!window.confirm('Dieses Stück und deine Übungsdaten privat auf dem Praim speichern?'))return;
 gsSongBusy=true;gsSongStatus('Stück wird gesichert …');
 try{
  let data;
  // Detect capability again if the Praim has just been updated. Older APIs reject the new field.
  if(!gsSongGenreSupported){const listing=await (await gsSongRequest('/v1/songs')).json();gsSongGenreSupported=!!listing.features?.includes('genres-v1')}
  if(item.remoteId&&item.remoteRevision){data=await (await gsSongRequest('/v1/songs/'+item.remoteId+'/meta',{method:'POST',body:JSON.stringify({metadata:gsSongMeta(item,gsSongGenreSupported),revision:item.remoteRevision})})).json()}
  else{data=await (await gsSongRequest('/v1/songs',{method:'POST',body:JSON.stringify({metadata:gsSongMeta(item,gsSongGenreSupported),bytes:gsSongEncode(item.bytes)})})).json();if(data.existing){gsSongStatus('Diese Datei ist bereits auf dem Server. Lade die Serverversion, damit vorhandene Übungsdaten nicht überschrieben werden.');return}}
  item.remoteId=data.song.id;item.remoteRevision=data.song.revision;await repWrite(item);gsSongStatus(gsSongGenreSupported?'Stück, Musikrichtung und Übungsdaten auf dem Praim gespeichert.':'Stück gespeichert; Musikrichtung bleibt lokal (Praim-Update erforderlich).');if(page==='repertoire'&&repCurrent?.id===item.id)gsSongDetails(item);
  gsRemoteSongs=gsRemoteSongs.filter(s=>s.id!==data.song.id).concat(data.song);gsSongRender();
 }catch(e){gsSongStatus(e.message)}finally{gsSongBusy=false}
}
async function gsSongDownload(id){
 if(gsSongBusy)return;const s=gsRemoteSongs.find(x=>x.id===id);if(!s)return;
 const existing=repLibrary.find(x=>x.remoteId===id);
 if(existing&&!window.confirm('Serverversion herunterladen? Lokale Übungseinstellungen dieses Stücks werden dabei ersetzt.'))return;
 gsSongBusy=true;gsSongStatus('Stück wird auf dieses Gerät geladen …');
 try{
  const response=await gsSongRequest('/v1/songs/'+id),bytes=await response.arrayBuffer();
  if(bytes.byteLength!==s.size||bytes.byteLength>repMax)throw Error('Ungültige Dateigröße.');
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(digest!==id)throw Error('Dateiprüfsumme stimmt nicht.');
  if(!repDb)repLibrary=await repReadDb();
  const item={id:existing?.id||crypto.randomUUID?.()||gsSyncId(),...s.metadata,genre:gsSongGenre(s.metadata.genre??existing?.genre),bytes,remoteId:id,remoteRevision:s.revision};
  await repWrite(item);repLibrary=repLibrary.filter(x=>x.id!==item.id);repLibrary.unshift(item);gsSongStatus('Stück lokal gespeichert. Auch offline verfügbar.');
  if(page==='repertoire'){repList();await repOpen(item)}
 }catch(e){gsSongStatus(e.message)}finally{gsSongBusy=false}
}
async function gsSongRemove(id){
 if(gsSongBusy)return;const s=gsRemoteSongs.find(x=>x.id===id);if(!s||!window.confirm('Die zentrale Kopie samt Übungsdaten auf dem Praim löschen? Lokale Kopien bleiben erhalten.'))return;
 gsSongBusy=true;try{await gsSongRequest('/v1/songs/'+id+'?revision='+s.revision,{method:'DELETE'});gsRemoteSongs=gsRemoteSongs.filter(x=>x.id!==id);for(const item of repLibrary.filter(x=>x.remoteId===id)){delete item.remoteId;delete item.remoteRevision;await repWrite(item)}gsSongRender();gsSongStatus('Serverkopie gelöscht. Lokale Dateien bleiben erhalten.');if(repCurrent)gsSongDetails(repCurrent)}catch(e){gsSongStatus(e.message)}finally{gsSongBusy=false}
}
function gsSongInit(){gsSongGenreSupported=false;gsSongFilterInit();const btn=gsSongEl('gsSongRefresh');if(btn)btn.onclick=gsSongRefresh;gsSongRender();if(gsSyncSettings())gsSongRefresh()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||page!=='repertoire')return;if(b.dataset.songDownload)gsSongDownload(b.dataset.songDownload);if(b.dataset.songRemove)gsSongRemove(b.dataset.songRemove)});
