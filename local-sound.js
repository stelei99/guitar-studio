'use strict';
// Optional device-local General MIDI soundfont. Never uploaded or synchronized.
const gsLocalFontLimit=64*1024*1024;
let gsLocalFontDb=null,gsLocalFontMemory=undefined;
function gsLocalFontValid(bytes,size){
 return size>=12&&size<=gsLocalFontLimit&&bytes.length>=12&&String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='sfbk';
}
function gsLocalFontOpen(){
 if(gsLocalFontDb)return gsLocalFontDb;
 gsLocalFontDb=new Promise((resolve,reject)=>{
  if(typeof indexedDB==='undefined'){reject(Error('Lokaler Browserspeicher nicht verfügbar.'));return;}
  const req=indexedDB.open('gs-local-sound',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('settings');
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Browserspeicher gesperrt.'));
 }).catch(e=>{gsLocalFontDb=null;throw e;});return gsLocalFontDb;
}
async function gsLocalFontGet(){
 if(gsLocalFontMemory!==undefined)return gsLocalFontMemory;
 try{const db=await gsLocalFontOpen();return await new Promise((resolve,reject)=>{const q=db.transaction('settings').objectStore('settings').get('font');q.onsuccess=()=>{gsLocalFontMemory=q.result||null;resolve(gsLocalFontMemory);};q.onerror=()=>reject(q.error);});}catch{return null;}
}
async function gsLocalFontSet(value){
 gsLocalFontMemory=value;
 try{const db=await gsLocalFontOpen();await new Promise((resolve,reject)=>{const tx=db.transaction('settings','readwrite'),o=tx.objectStore('settings');if(value)o.put(value,'font');else o.delete('font');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});return true;}catch{return false;}
}
async function gsLocalFontChoose(file){
 if(!file||!Number.isFinite(file.size)||file.size>gsLocalFontLimit||file.size<12)throw Error('Bitte eine SF2-Datei bis 64 MiB wählen.');
 const header=new Uint8Array(await file.slice(0,12).arrayBuffer());
 if(!gsLocalFontValid(header,file.size))throw Error('Keine gültige SF2-SoundFont-Datei.');
 const value={name:file.name||'Eigener SoundFont',blob:file};return {value,persistent:await gsLocalFontSet(value)};
}
function gsLocalSoundMarkup(){return '<div class="gs-local-sound"><h3>SoundFont</h3><p class="small" id="gsLocalSoundStatus" role="status">Standard-SoundFont</p><div class="row"><label class="small">Eigener GM-SoundFont (.sf2, bis 64 MiB)<input type="file" id="gsLocalSoundFile" accept=".sf2"></label><button id="gsLocalSoundReset" type="button">Standardklang</button></div><p class="small">Die Klangdatei bleibt im Browser und wird nicht auf die Praim oder GitHub übertragen. Gilt für alle Notenplayer ab dem nächsten Öffnen einer Lektion oder eines Stücks.</p></div>';}

async function gsLocalSoundBind(){
 const status=document.getElementById('gsLocalSoundStatus'),file=document.getElementById('gsLocalSoundFile'),reset=document.getElementById('gsLocalSoundReset');
 if(!status||!file||!reset)return;
 const show=text=>{if(document.getElementById('gsLocalSoundStatus')===status)status.textContent=text;};
 const busy=on=>{file.disabled=on;reset.disabled=on;};
 busy(true);const current=await gsLocalFontGet();show(current?'Eigener SoundFont: '+current.name:'Standard-SoundFont');busy(false);
 file.onchange=async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;busy(true);try{const result=await gsLocalFontChoose(f);show('Eigener SoundFont: '+result.value.name+(result.persistent?' · gespeichert':' · nur für diese Sitzung (Browserspeicher nicht verfügbar)'));}catch(err){show(err.message+' Der bisherige Klang bleibt aktiv.');}finally{busy(false);}};
 reset.onclick=async()=>{busy(true);const saved=await gsLocalFontSet(null);show(saved?'Standard-SoundFont · gespeichert':'Standard-SoundFont · nur für diese Sitzung');busy(false);};
}
