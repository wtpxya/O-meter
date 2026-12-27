const KEY = "ometer-events-v1";
let events = load();
let deferredPrompt = null;
function load(){ try { const x=JSON.parse(localStorage.getItem(KEY)||"[]"); return Array.isArray(x)?x:[]; } catch { return []; } }
function save(){ localStorage.setItem(KEY, JSON.stringify(events)); }
function dateOf(e){ return new Date(e); }
function sameDay(a,b){ return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate(); }
function render(){
  const now=new Date();
  document.querySelector("#total").textContent=events.length;
  document.querySelector("#today").textContent=events.filter(e=>sameDay(dateOf(e),now)).length;
  document.querySelector("#month").textContent=events.filter(e=>dateOf(e).getFullYear()===now.getFullYear()&&dateOf(e).getMonth()===now.getMonth()).length;
  const last=events.length?dateOf(events[events.length-1]):null;
  document.querySelector("#since").textContent=last?elapsed(last,now):"—";
  document.querySelector("#lastDate").textContent=last?"Dernier : "+format(last):"Aucun enregistrement";
  document.querySelector("#undoBtn").disabled=!events.length;
  const box=document.querySelector("#history");
  if(!events.length){box.innerHTML='<p class="empty">Rien pour le moment. Ton premier enregistrement apparaîtra ici.</p>';return;}
  box.innerHTML=events.slice().reverse().slice(0,12).map((e,i)=>'<div class="history-item"><span>Enregistrement #'+(events.length-i)+'</span><time>'+format(dateOf(e))+'</time></div>').join("");
}
function format(d){return d.toLocaleDateString("fr-FR",{day:"2-digit",month:"short",year:"numeric"})+" · "+d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"});}
function elapsed(a,b){let ms=b-a;if(ms<0)ms=0;let mins=Math.floor(ms/60000),days=Math.floor(mins/1440);if(days)return days+" j";let hours=Math.floor(mins/60);if(hours)return hours+" h";return mins+" min";}
document.querySelector("#addBtn").addEventListener("click",()=>{events.push(new Date().toISOString());save();render();});
document.querySelector("#undoBtn").addEventListener("click",()=>{if(events.length&&confirm("Annuler la dernière saisie ?")){events.pop();save();render();}});
document.querySelector("#exportBtn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({app:"O-Meter",exportedAt:new Date().toISOString(),events},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="o-meter-sauvegarde.json";a.click();URL.revokeObjectURL(url);});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;document.querySelector("#installBtn").classList.remove("hidden");});
document.querySelector("#installBtn").addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;document.querySelector("#installBtn").classList.add("hidden");});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
render();