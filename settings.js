'use strict';
// Shared, device-local defaults. Lesson-specific controls remain available while practicing.
const gsFlowSounds=[['nylon','Klassik · Nylon'],['steel','Akustik · Stahl'],['clean','E-Gitarre · Clean'],['drive','Crunch / Overdrive'],['delay','Lead / Delay'],['hall','Clean / Hall']];
const gsViewOptions=[['auto','Automatisch (Kurs: Noten + TAB, Repertoire: Original)'],['0','Original'],['1','Noten + TAB'],['2','Noten mit Fingersatz'],['3','TAB']];
const gsSwitchOptions=[['auto','Automatisch (in Kursen an, sonst aus)'],['on','Ein'],['off','Aus']];
function gsPlayerPrefs(){
 const p=storage.get('playerDefaults',{})||{};
 return {view:gsViewOptions.some(([v])=>v===p.view)?p.view:'auto',metro:gsSwitchOptions.some(([v])=>v===p.metro)?p.metro:'auto',loop:gsSwitchOptions.some(([v])=>v===p.loop)?p.loop:'auto'};
}
function gsPlayerDefaults(course){
 const p=gsPlayerPrefs();return {view:p.view==='auto'?(course?'1':'0'):p.view,metro:p.metro==='auto'?!!course:p.metro==='on',loop:p.loop==='auto'?!!course:p.loop==='on'};
}
function gsSettingsSelect(id,label,options,value){
 return '<label>'+esc(label)+'<select id="'+id+'">'+options.map(([v,n])=>'<option value="'+esc(v)+'" '+(String(v)===String(value)?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';
}
function gsSettingsRange(id,label,min,max,step,value,unit){
 return '<label>'+label+' <strong id="'+id+'Label">'+value+unit+'</strong><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>';
}
function gsSettingsPage(){
 const p=gsPlayerPrefs(),flow=proFlowSettings(),programs=courseSounds.map(s=>[String(s.id),s.name]),global=storage.get('courseSoundGlobal','auto'),effect=storage.get('flowEffect','nylon'),volume=Math.max(10,Math.min(100,Number(storage.get('flowVolume',80))||80));
 const select=gsSettingsSelect,range=gsSettingsRange;
 document.getElementById('content').innerHTML='<h1>Einstellungen</h1><p class="small">Einmal einstellen – in allen Kursen und Playern nutzen. Änderungen werden auf diesem Gerät gespeichert.</p><section class="panel gs-settings-panel"><h2>Notenplayer · Klang</h2>'+gsLocalSoundMarkup()+'<div class="gs-settings-grid">'+select('gsCourseGlobal','Gitarrenklang für alle Kurse',[['auto','Automatisch nach Stilrichtung'],...programs],global)+'</div><details><summary>Klang je Stilrichtung (bei Automatisch)</summary><div class="gs-settings-grid">'+courses.map(c=>select('gsCourseSound-'+c.id,c.name,programs,storage.get('courseSound:'+c.id,courseDefaultSound(c.id)))).join('')+'</div></details><p class="small">Importierte Stücke behalten ihre Originalinstrumente. Der SoundFont bestimmt deren Klang.</p></section><section class="panel gs-settings-panel"><h2>Notenplayer · Standardansicht</h2><div class="gs-settings-grid">'+select('gsDefaultView','Notenansicht',gsViewOptions,p.view)+select('gsDefaultMetro','Metronom',gsSwitchOptions,p.metro)+select('gsDefaultLoop','Wiederholung (Loop)',gsSwitchOptions,p.loop)+'</div><p class="small">Diese Vorgaben gelten beim Öffnen einer Lektion oder eines Stücks. Während des Übens lassen sie sich vorübergehend ändern.</p></section><section class="panel gs-settings-panel"><h2>Guitar Flow · Klang</h2><div class="gs-settings-grid">'+select('gsFlowEffect','Gitarrenklang / Effekt',gsFlowSounds,effect)+range('gsFlowVolume','Lautstärke',10,100,5,volume,' %')+range('gsFlowBass','Bass',-12,12,1,flow.bass,' dB')+range('gsFlowTreble','Höhen',-12,12,1,flow.treble,' dB')+range('gsFlowFx','Effektintensität',0,100,5,flow.fx,' %')+'</div><p class="small">Guitar Flow nutzt eine eigene Gitarrensynthese, unabhängig vom SF2-SoundFont. Die Lautstärke bleibt auch direkt im Player verstellbar.</p></section>';
 const el=id=>document.getElementById(id);
 for(const [id,key] of [['gsDefaultView','view'],['gsDefaultMetro','metro'],['gsDefaultLoop','loop']])el(id).onchange=e=>storage.set('playerDefaults',{...gsPlayerPrefs(),[key]:e.target.value});
 el('gsCourseGlobal').onchange=e=>storage.set('courseSoundGlobal',e.target.value);
 for(const c of courses)el('gsCourseSound-'+c.id).onchange=e=>storage.set('courseSound:'+c.id,Number(e.target.value));
 el('gsFlowEffect').onchange=e=>storage.set('flowEffect',e.target.value);
 for(const [id,key,unit] of [['gsFlowVolume','volume',' %'],['gsFlowBass','bass',' dB'],['gsFlowTreble','treble',' dB'],['gsFlowFx','fx',' %']])el(id).oninput=e=>{const value=Number(e.target.value);el(id+'Label').textContent=value+unit;if(key==='volume')storage.set('flowVolume',value);else storage.set('flowPro',{...proFlowSettings(),[key]:value});};
 gsLocalSoundBind();
}
