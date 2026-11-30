(function(){'use strict';
const $=id=>document.getElementById(id), main=document.querySelector('main.shell');
const original=Array.from(main.children), nav=document.querySelector('.jocad-unified-nav .shell'), navOriginal=Array.from(nav.children);
let current=null, loading=false, saving=false, revision=0;
const cacheKey='jocad.portal.settings.v1:'+String(window.JOCAD_CONFIG?.url||location.pathname);
const valid=s=>s&&['event','closing'].includes(s.mode)&&['show_podium','show_finals','show_schedule'].every(k=>typeof s[k]==='boolean')&&typeof s.message==='string';
function reveal(){document.documentElement.classList.remove('layout-pending');}
function remember(s){try{localStorage.setItem(cacheKey,JSON.stringify(s));}catch(e){}}
function cached(){try{const s=JSON.parse(localStorage.getItem(cacheKey));return valid(s)?s:null;}catch(e){return null;}}
function fallback(){if(!current){apply({mode:'closing',show_podium:true,show_finals:true,show_schedule:true,message:'Celebrando nossas conquistas!'}); }reveal();}

const schedule=$('programacao'), marker=document.createComment('programacao'), details=document.createElement('details');
details.className='section closing-memory';details.innerHTML='<summary>Memória da programação</summary>';schedule.before(marker);
function apply(s){const was=document.body.classList.contains('closing-mode'), closing=s.mode==='closing';current=s;document.body.classList.toggle('closing-mode',closing);$('closingIntro').hidden=!closing;$('closingMessage').textContent=s.message;$('overallPodium').hidden=!closing||!s.show_podium;$('finais').hidden=closing&&!s.show_finals;
if(closing){for(const id of ['closingIntro','medalhas','finais','jogos','boletins'])main.append($(id));main.append(details);details.append(schedule);details.hidden=!s.show_schedule;nav.append(...['#medalhas','#jogos','#boletins','#programacao'].map(h=>navOriginal.find(a=>a.getAttribute('href')===h)));navOriginal.find(a=>a.getAttribute('href')==='#programacao').hidden=!s.show_schedule;document.querySelector('#finais h2').textContent='Campeões por modalidade';if(!was){day='all';document.querySelector('[data-ranking-view="points"]').click();document.querySelector('[data-award-filter="all"]').click();}}
else{marker.after(schedule);details.remove();main.append(...original);nav.append(...navOriginal);navOriginal.forEach(a=>a.hidden=false);document.querySelector('#finais h2').textContent='Confrontos decisivos';if(was)day=jocadDefaultDay();}
if(was!==closing)render();reveal();}
window.jocadLoadSettings=async function(client){if(loading||saving)return;loading=true;const rev=revision;try{const {data,error}=await client.from('portal_settings').select('mode,show_podium,show_finals,show_schedule,message').eq('id',1).single();if(error)throw error;if(!valid(data))throw Error("Configuração inválida");if(rev===revision&&!saving){if(JSON.stringify(data)!==JSON.stringify(current))apply(data);remember(data);reveal();}}catch(e){console.warn('Configurações do portal indisponíveis:',e.message);fallback();}finally{loading=false;}};
const admin=()=>window.JOCAD_ONLINE?.session&&window.JOCAD_ONLINE.role==='admin';
function visibility(){$('settingsTab').hidden=!admin();if(!admin()&&$('settingsTab').classList.contains('active'))document.querySelector('[data-sec-tab="resultados"]').click();}
function options(){$('closingOptions').hidden=$('portalMode').value!=='closing';}
function fill(s){$('portalMode').value=s.mode;$('showPodium').checked=s.show_podium;$('showFinals').checked=s.show_finals;$('showSchedule').checked=s.show_schedule;$('portalMessage').value=s.message;options();}
navOriginal.find(a=>a.getAttribute('href')==='#programacao').addEventListener('click',()=>{if(document.body.classList.contains('closing-mode'))details.open=true;});
$('portalMode').onchange=options;
$('settingsTab').addEventListener('click',async()=>{if(!admin())return;$('settingsSave').disabled=true;$('settingsFeedback').textContent='Carregando…';try{const {data,error}=await window.JOCAD_ONLINE.client.from('portal_settings').select('mode,show_podium,show_finals,show_schedule,message').eq('id',1).single();if(error)throw error;fill(data);$('settingsSave').disabled=false;$('settingsFeedback').textContent='';}catch(e){$('settingsFeedback').textContent='Não foi possível carregar: '+e.message;}});
$('settingsForm').onsubmit=async e=>{e.preventDefault();if(!admin()||saving)return;const payload={mode:$('portalMode').value,show_podium:$('showPodium').checked,show_finals:$('showFinals').checked,show_schedule:$('showSchedule').checked,message:$('portalMessage').value.trim()};if(!payload.message)return;saving=true;revision++;$('settingsSave').disabled=true;try{const {data,error}=await window.JOCAD_ONLINE.client.from('portal_settings').update(payload).eq('id',1).select('mode,show_podium,show_finals,show_schedule,message').single();if(error)throw error;apply(data);remember(data);$('settingsFeedback').textContent='Configuração publicada com sucesso.';}catch(e){$('settingsFeedback').textContent='Não foi possível salvar: '+e.message;}finally{saving=false;$('settingsSave').disabled=false;}};
const initial=cached();if(initial)apply(initial);setTimeout(fallback,5000);
document.addEventListener('DOMContentLoaded',()=>{const open=window.openAdmin;window.openAdmin=function(){open();visibility();};visibility();});
})();
