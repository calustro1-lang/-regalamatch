// Pega aquí la Project URL y la clave pública anon de Supabase.
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";
const ready = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");
const db = ready ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const $ = id => document.getElementById(id);
let people = [], current = null, gifts = [];
const say = (s,bad=false) => { $("notice").textContent=s; $("notice").style.color=bad?"#9b4e3f":"#416b56"; };
const esc = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function loadPeople(){
 if(!db){$("peoplegrid").innerHTML='<div class="empty">La interfaz está preparada. Falta conectar Supabase para compartir los datos entre dispositivos.</div>';return;}
 const {data,error}=await db.from("participants").select("id,name").order("name");
 if(error){say(error.message,true);return;} people=data||[]; $("count").textContent=people.length+" / 10 participantes";
 $("peoplegrid").innerHTML=people.length?people.map(p=>`<button class="person" data-id="${p.id}"><span class="avatar">${esc(p.name[0].toUpperCase())}</span><span><strong>${esc(p.name)}</strong><small>Ver lista de deseos →</small></span></button>`).join(""):'<div class="empty">Todavía no hay participantes. Registra tu nombre para comenzar.</div>';
 document.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>openList(b.dataset.id));
}
$("join").onsubmit=async e=>{e.preventDefault();if(!db)return say("Primero configura Supabase siguiendo el README.",true);
 const name=$("name").value.trim();if(!name)return;let p=people.find(x=>x.name.toLowerCase()===name.toLowerCase());
 if(!p){if(people.length>=10)return say("Ya se registraron los 10 participantes.",true);
 const r=await db.from("participants").insert({name}).select().single();if(r.error)return say(r.error.message,true);p=r.data;}
 $("name").value="";await loadPeople();say("¡Hola, "+p.name+"!");openList(p.id);
};
async function openList(id){current=people.find(p=>p.id===id);if(!current)return;$("list").hidden=false;$("listtitle").textContent="Lista de "+current.name;$("list").scrollIntoView({behavior:"smooth"});await loadGifts();}
async function loadGifts(){const r=await db.from("gifts").select("*").eq("participant_id",current.id).order("created_at",{ascending:false});if(r.error)return say(r.error.message,true);gifts=r.data||[];$("giftcount").textContent=gifts.length+" regalos";
 $("giftgrid").innerHTML=gifts.length?gifts.map(g=>`<article class="gift">${g.image_url?`<img src="${esc(g.image_url)}" alt="${esc(g.title)}">`:'<div class="placeholder">🎁</div>'}<div class="giftbody"><h4>${esc(g.title)}</h4>${g.description?`<p>${esc(g.description)}</p>`:""}${g.url?`<a href="${esc(g.url)}" target="_blank" rel="noopener noreferrer">Abrir enlace de tienda ↗</a>`:""}<div class="giftactions"><button data-edit="${g.id}">Editar</button><button class="del" data-del="${g.id}">Eliminar</button></div></div></article>`).join(""):'<div class="empty">Esta lista aún no tiene regalos. Añade la primera idea.</div>';
 document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editGift(b.dataset.edit));document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>deleteGift(b.dataset.del));
}
function reset(){ $("giftform").reset();$("giftid").value="";$("formtitle").textContent="Añadir un regalo";$("save").textContent="Guardar regalo";$("cancel").hidden=true;}
function editGift(id){const g=gifts.find(x=>x.id===id);if(!g)return;$("giftid").value=g.id;$("title").value=g.title;$("url").value=g.url||"";$("description").value=g.description||"";$("formtitle").textContent="Editar regalo";$("save").textContent="Guardar cambios";$("cancel").hidden=false;}
async function saveGift(e){e.preventDefault();const title=$("title").value.trim(),url=$("url").value.trim();if(url&&!/^https?:\/\//i.test(url))return say("El enlace debe comenzar con http:// o https://",true);
 const btn=$("save");btn.disabled=true;try{const id=$("giftid").value,old=gifts.find(g=>g.id===id),file=$("photo").files[0];let image_url=old?.image_url||null;
 if(file){if(file.size>5*1024*1024)throw Error("La foto supera 5 MB.");if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw Error("Formato de imagen no admitido.");const path=crypto.randomUUID()+"-"+file.name.replace(/[^a-z0-9.-]/gi,"-");const up=await db.storage.from("gift-photos").upload(path,file,{contentType:file.type});if(up.error)throw up.error;image_url=db.storage.from("gift-photos").getPublicUrl(path).data.publicUrl;}
 const payload={participant_id:current.id,title,url,description:$("description").value.trim(),image_url};
 const r=id?await db.from("gifts").update(payload).eq("id",id):await db.from("gifts").insert(payload);if(r.error)throw r.error;reset();await loadGifts();say("Regalo guardado correctamente.");
 }catch(err){say("No se pudo guardar: "+err.message,true);}finally{btn.disabled=false;}
}
async function deleteGift(id){if(!confirm("¿Eliminar este regalo?"))return;const r=await db.from("gifts").delete().eq("id",id);if(r.error)return say(r.error.message,true);await loadGifts();say("Regalo eliminado.");}
$("giftform").onsubmit=saveGift;$("cancel").onclick=reset;$("close").onclick=()=>{$("list").hidden=true;current=null;};
if(!ready){$("setup").innerHTML="<strong>Conecta Supabase para activar la aplicación</strong><p>Consulta el README: crea el proyecto, ejecuta el SQL y pega la URL y la clave anon en app.js.</p>";}
loadPeople();