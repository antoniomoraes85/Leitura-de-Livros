"use strict";
const one = s => document.querySelector(s);
const view = one("#view"), modal = one("#modal"), key = "estante.ordem.v1";
const issue = "https://github.com/antoniomoraes85/Leitura-de-Livros/issues/1";
const byId = n => books[n-1];
const pad = n => String(n).padStart(3,"0");
const safe = x => String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const fold = x => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const iso = d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,0), String(d.getDate()).padStart(2,0)].join("-");
const today = () => iso(new Date());
const fmt = d => d.split("-").reverse().join("/");
const validDay = d => typeof d==="string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && d<=today() && iso(new Date(d+"T12:00:00"))===d;
const duration = m => m>=60 ? Math.floor(m/60)+"h "+String(m%60).padStart(2,"0")+"min" : m+" min";
const btn = (text,action,n="",cls="") => `<button class="${cls}" data-action="${action}" data-n="${n}" type="button">${text}</button>`;
// Alguns leitores de HTML no celular não implementam o elemento dialog.
function closeBox(){
  if(typeof modal.close==="function") modal.close();
  else {modal.removeAttribute("open");document.body.classList.remove("modal-open")}
}
let tab="hoje", query="", filter="Todos", topic="", limit=30, noteQuery="", noticeTimer;
let state={v:1,done:{},logs:[],reviews:{},goal:30};
let saved="", writable=true;
const current=()=>books.find(([n])=>!state.done[n]);
const historyOf=n=>state.logs.filter(x=>x.n===n);
function validate(d){
  const obj=x=>x && typeof x==="object" && !Array.isArray(x);
  const num=(x,m)=>Number.isInteger(x)&&x>=0&&x<=m;
  const id=n=>num(n,books.length)&&n>0;
  if(!obj(d)||d.v!==1||!obj(d.done)||!obj(d.reviews)||!Array.isArray(d.logs)||!num(d.goal,720)||!d.goal)return false;
  for(const [k,v] of Object.entries(d.done)){
    if(!id(+k)||String(+k)!==k||!(v==="anterior"||validDay(v)))return false;
  }
  for(const [k,v] of Object.entries(d.reviews)){
    if(!/^[1-9]\d*-(1|7|30)$/.test(k)||!d.done[k.split("-")[0]]||v!==true)return false;
  }
  return d.logs.every(x=>obj(x)&&id(x.n)&&validDay(x.date)&&num(x.m,1440)&&
    num(x.p,99999)&&num(x.total,99999)&&(!x.total||x.total>=x.p)&&
    typeof x.note==="string"&&x.note.length<=6000&&typeof x.next==="string"&&x.next.length<=250);
}
function warning(t){one("#warning").hidden=false;one("#warning").textContent=t}
function toast(t){
  clearTimeout(noticeTimer);const el=one("#notice");el.textContent=t;el.hidden=false;
  noticeTimer=setTimeout(()=>el.hidden=true,4200);
}
try {
  saved=localStorage.getItem(key)||"";
  if(saved){const parsed=JSON.parse(saved);if(!validate(parsed))throw Error();state=parsed}
  localStorage.setItem(key+".test","1");localStorage.removeItem(key+".test");
} catch {
  writable=false;warning("Não foi possível acessar os dados salvos. Nesta sessão, exporte uma cópia antes de sair. O arquivo anterior será preservado.");
}
function save(message){
  if(writable)try{
    if((localStorage.getItem(key)||"")!==saved)throw Error();
    saved=JSON.stringify(state);localStorage.setItem(key,saved);
  }catch{
    writable=false;warning("O armazenamento mudou em outra aba ou está indisponível. Exporte seus dados antes de fechar.");
  }
  closeBox();render();toast(writable?message:"Alteração só nesta aba. Exporte uma cópia em Dados.");
}
function openBox(title,html,submit){
  modal.innerHTML=`<form class="stack"><div class="flex"><h2 id="heading">${safe(title)}</h2>${btn("×","close","","close")}</div>${html}</form>`;
  modal.querySelector(".close").setAttribute("aria-label","Fechar");
  modal.querySelector("form").onsubmit=e=>{e.preventDefault();if(submit)submit(new FormData(e.currentTarget))};
  if(typeof modal.showModal==="function"){
    if(!modal.open)modal.showModal();
  }else{
    document.body.classList.add("modal-open");
    modal.setAttribute("open","");modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");
  }
  modal.scrollTop=0;
}
const submitBtn=t=>`<button type="submit" class="primary">${t}</button>`;
function line([n,t,a,k]){
  const tag=state.done[n]?"Lido":current()?.[0]===n?"Agora":"";
  return `<button class="line" data-action="detail" data-n="${n}"><span class="no">${pad(n)}</span>
  <span class="grow"><b>${safe(t)}</b><small>${safe(a)} · ${safe(k)}</small></span>
  ${tag?`<span class="tag">${tag}</span>`:""}</button>`;
}
function cover(n,t,a){
  const ink=["#b4472c","#25588a","#6a465d","#88612c","#226568"][(n-1)%5];
  return `<div aria-hidden="true" class="cover"><div class="book" style="--jacket:${ink}">
  <em>ESTANTE &nbsp; / &nbsp; ${pad(n)}</em><b>${safe(t.length>48?t.slice(0,45)+"…":t)}</b>
  <svg viewBox="0 0 140 65" fill="none" stroke="#ffe1ad" stroke-width="1.2">
  <circle cx="91" cy="20" r="16" fill="#ffe1ad"/>
  ${Array.from({length:8},(_,i)=>`<path d="M0 ${19+i*6} Q40 ${4+i*5} 71 ${36+i*4} T140 ${18+i*5}"/>`).join("")}</svg>
  <em>${safe(a.split(",")[0].split(" e ")[0].slice(0,24))}</em></div></div>`;
}
function pageMap(t){
  const map=maps[t];if(!Array.isArray(map))return "";
  const [total,last,first,chapters,final]=map;
  return `<details><summary>Mapa da edição digital · ${total} páginas</summary><p>Confira a edição antes de usar. Numeração do arquivo. Abertura na p. ${first}. Texto principal até a p. ${last}.</p><p>${chapters.map((p,i)=>"Cap. "+(i+1)+" · p. "+p).join(" / ")}${final?" / Fecho · p. "+final:""}</p></details>`;
}
function reviewList(){
  const due=[];
  for(const [n,date] of Object.entries(state.done)){
    if(date==="anterior")continue;
    for(const gap of [1,7,30]){
      const d=new Date(date+"T12:00:00");d.setDate(d.getDate()+gap);
      if(iso(d)<=today()&&!state.reviews[n+"-"+gap])due.push([iso(d),+n,gap]);
    }
  }
  return due.sort(([a],[b])=>a.localeCompare(b));
}
function home(){
  const active=current(), count=Object.keys(state.done).length;
  const total=state.logs.reduce((s,x)=>s+x.m,0);
  const minutes=state.logs.reduce((s,x)=>s+(x.date===today()?x.m:0),0);
  let hero="<div class='box'><h1>Fila concluída</h1>Consulte o caderno e exporte seu histórico antes de ampliar a lista.</div>";
  if(active){
    const [n,t,a,k,q]=active;
    const logs=historyOf(n).filter(x=>!x.summary),recent=logs[logs.length-1],page=logs.slice().reverse().find(x=>x.p>0),lastTotal=page?.total||0;
    const pages=page?`<div class="small">Última página lida · <b>${page.p}</b>${lastTotal?" de "+lastTotal:""}
    ${lastTotal?`<progress aria-label="Progresso no livro" value="${page.p}" max="${lastTotal}"></progress>`:""}</div>`:"";
    hero=`<article class="hero" style="border:1px solid var(--rule);border-radius:18px;background:#fffefa">
      ${cover(n,t,a)}<div class="info">
      <div class="eyebrow">${logs.length?"Continuar":"Ler agora"} &nbsp; ${pad(n)} &nbsp; / &nbsp; ${safe(k)}</div>
      <div><h1>${safe(t)}</h1><p class="by">${safe(a)}</p></div><p class="question">${safe(q)}</p>
      ${pages}${recent?.next?`<p><b>Retomar em</b> · ${safe(recent.next)}</p>`:""}
      ${pageMap(t)}<div class="actions">${btn("Registrar sessão","session",n,"primary")}${btn("Concluir livro","finish",n)}${btn("Ficha","detail",n,"link")}</div></div></article>`;
  }
  const due=reviewList().filter((x,i,list)=>list.findIndex(y=>y[1]===x[1])===i);
  const next=books.filter(([n])=>!state.done[n]).slice(1,4);
  view.innerHTML=hero+`<section class="strip">
    <div class="metric"><small>Livros concluídos</small><strong>${count} de ${books.length}</strong><progress aria-label="Livros concluídos" value="${count}" max="${books.length}"></progress></div>
    <div class="metric"><small>Hoje · meta de ${state.goal} min</small><strong>${duration(minutes)}</strong><progress aria-label="Meta de hoje" value="${Math.min(minutes,state.goal)}" max="${state.goal}"></progress></div>
    <div class="metric"><small>Tempo acumulado</small><strong>${duration(total)}</strong></div>
    <div class="metric"><small>Sessões</small><strong>${state.logs.filter(x=>!x.summary).length}</strong></div></section>
    ${due.length?`<div class="section"><h2>Para recordar</h2><small>${due.length} pendente(s)</small></div>`+due.slice(0,3).map(([d,n,g])=>`<article class="box stack"><b>${safe(byId(n)[1])} · ${fmt(d)}</b>${safe(byId(n)[4])}<div class="actions">${btn("Revisar de memória","review",n,"primary")}</div></article>`).join(""):""}
    <div class="section"><h2>Na sequência</h2>${btn("Ver fila completa","queue","","link")}</div>${next.map(line).join("")}`;
}
function queue(){
  view.innerHTML=`<h1>Fila de leitura</h1><div class="tools"><input id="search" type="search" aria-label="Buscar" placeholder="Nº, título ou autor" value="${safe(query)}">
  <select id="status" aria-label="Situação"><option>Todos</option><option>A ler</option><option>Lidos</option></select>
  <select id="topic" aria-label="Tema"><option value="">Todos os temas</option>${[...new Set(books.map(x=>x[3]))].sort((a,b)=>a.localeCompare(b,"pt")).map(x=>`<option>${safe(x)}</option>`).join("")}</select></div>
  <div id="results"></div>`;
  one("#status").value=filter;one("#topic").value=topic;
  for(const el of view.querySelectorAll("input,select"))el.oninput=()=>{
    query=one("#search").value;filter=one("#status").value;topic=one("#topic").value;limit=30;results();
  };
  results();
}
function results(){
  const matches=books.filter(([n,t,a,k])=>(!topic||topic===k)&&(filter==="Todos"||(filter==="Lidos")===!!state.done[n])&&fold(pad(n)+" "+t+" "+a).includes(fold(query.trim())));
  one("#results").innerHTML=`<div class="flex"><small>${matches.length} de ${books.length} · A ordem não muda com a busca.</small>${btn("Limpar","clear","","link")}</div>`+
  matches.slice(0,limit).map(line).join("")+(limit<matches.length?btn("Mostrar mais","more"):"");
}

function noteCard(x){
  const i=state.logs.indexOf(x);
  return `<article class="box stack"><div><small>${fmt(x.date)} · ${duration(x.m)}${x.p?" · p. "+x.p:""}</small>
    <h3>${pad(x.n)} · ${safe(byId(x.n)[1])}</h3></div>
    ${x.note?`<p class="note">${safe(x.note)}</p>`:""}
    ${x.next?`<small>Retomar em · ${safe(x.next)}</small>`:""}
    <div class="actions">${btn("Editar","edit",i)}${btn("Excluir","delete",i,"link")}</div></article>`;
}
function notes(){
  view.innerHTML=`<h1>Caderno</h1><div class="tools"><input id="notes" aria-label="Pesquisar sessões" type="search" placeholder="Procurar no caderno" value="${safe(noteQuery)}"></div><div id="journal"></div>`;
  const update=()=>{
    noteQuery=one("#notes").value;
    const list=state.logs.slice().reverse().filter(x=>fold([byId(x.n)[1],x.note,x.next,x.date].join(" ")).includes(fold(noteQuery)));
    one("#journal").innerHTML=list.map(noteCard).join("")||'<p class="box">Nenhuma sessão encontrada. Use “Registrar sessão” na tela Hoje.</p>';
  };one("#notes").oninput=update;update();
}
function detail(n){
  const [,t,a,k,q]=byId(n), done=state.done[n];
  const pos=books.find(b=>b[0]>n&&!state.done[b[0]]);
  openBox(pad(n)+" · "+t,`<small>${safe(a)} · ${safe(k)}</small><p class="question">${safe(q)}</p>
    ${pageMap(t)}<p class="small">${done?done==="anterior"?"Lido · sem data":"Concluído em "+fmt(done):n===current()?.[0]?"Leitura atual":"A ler"}</p>
    <div class="actions">${done?btn("Reabrir livro","undo",n):current()?.[0]===n?btn("Registrar sessão","session",n,"primary")+btn("Concluir livro","finish",n):""}${!done?btn("Já li antes","already",n):""}</div>
    ${pos?`<small>Na sequência · ${safe(pos[1])}</small>`:""}${historyOf(n).reverse().map(noteCard).join("")}`);
}
function session(n,i=-1){
  const last=historyOf(n).reverse().find(log=>!log.summary), x=i>=0?state.logs[i]:null;
  openBox(x?"Editar sessão":"Registrar sessão",`<b>${safe(byId(n)[1])}</b>
   <div class="grid"><label>Data<input name="date" type="date" required max="${today()}" value="${x?.date??today()}"></label>
   <label>Minutos<input type="number" name="m" inputmode="numeric" min="0" max="1440" value="${x?.m??""}" placeholder="Opcional"></label>
   <label>Última página lida<input type="number" name="p" min="0" max="99999" value="${x?.p||""}" placeholder="${last?.p||'Opcional'}"></label>
   <label>Total da edição<input type="number" name="total" min="0" max="99999" value="${(x??last)?.total||""}" placeholder="Opcional"></label></div>
   <label>Uma ideia em suas palavras<textarea name="note" maxlength="6000" placeholder="O que ficou desta sessão?">${safe(x?.note??"")}</textarea></label>
   <label>Onde retomar<input name="next" maxlength="250" value="${safe(x?.next??"")}" placeholder="Capítulo, trecho ou dúvida"></label>
   <small id="error" role="alert"></small>${submitBtn("Salvar sessão") }`,f=>{
    const entry={n,summary:!!x?.summary,date:f.get("date"),m:+f.get("m"),p:+f.get("p"),total:+f.get("total"),note:f.get("note").trim(),next:f.get("next").trim()};
    const err=modal.querySelector("#error");
    if(entry.total&&entry.p>entry.total){err.textContent="A página lida é maior que o total da edição.";return}
    if(!(entry.m||entry.p||entry.note||entry.next)){err.textContent="Registre tempo, página ou uma anotação.";return}
    if(!validDay(entry.date)){err.textContent="Confira a data da sessão.";return}
    if(x)state.logs[i]=entry;else state.logs.push(entry);
    state.logs.sort((a,b)=>a.date.localeCompare(b.date));
    save("Sessão salva.");
  });
}
function finish(n,prior=false){
  const [,t,,,q]=byId(n);
  openBox(prior?"Marcar como já lido?":"Concluir livro?",`<b>${safe(t)}</b>${prior?"<p>O livro sai da fila sem criar uma data ou revisões retroativas.</p>":`<p class="question">${safe(q)}</p><label>Resposta de memória (opcional)<textarea maxlength="5990" name="summary"></textarea></label><small>Revisões em 1, 7 e 30 dias. Registre os minutos da última sessão antes de concluir.</small>`}
    <small>Esta alteração é local. Ela não altera as caixas do GitHub.</small>${submitBtn("Confirmar conclusão")}`,f=>{
    const note=f.get("summary")?.trim();
    if(note)state.logs.push({n,summary:true,m:0,p:0,total:0,date:today(),note:"Síntese · "+note,next:""});
    state.done[n]=prior?"anterior":today();
    save("Leitura concluída.");
  });
}
function review(n){
  const list=reviewList().filter(x=>x[1]===n);
  openBox("Revisão · "+pad(n),`<p>${safe(byId(n)[1])}</p><p class="question">${safe(byId(n)[4])}</p>
    <p>Responda sem consultar o livro. Depois compare com o que registrou.</p>
    <details><summary>Conferir notas</summary>${historyOf(n).filter(x=>x.note).map(x=>`<p class="note">${safe(x.note)}</p>`).join("")||"<p>Sem anotações.</p>"}</details>
    <small>Esta revisão cobre os intervalos vencidos · ${list.map(x=>x[2]+" d").join(", ")}</small>${submitBtn("Revisado")}`,()=>{
      list.forEach(x=>state.reviews[n+"-"+x[2]]=true);save("Revisão registrada.");
    });
}
function data(){
  view.innerHTML=`<h1>Dados e preferências</h1><div class="grid">
  <section class="box stack"><h2>Meta de hoje</h2><p>Use como referência. A fila avança apenas quando um livro é concluído.</p>
  <form id="goal" class="stack"><label>Minutos por dia<input type="number" required name="minutes" min="1" max="720" value="${state.goal}"></label>${submitBtn("Salvar meta")}</form></section>
  <section class="box stack"><h2>Cópia privada</h2><p>Seu progresso e caderno ficam neste navegador. Exporte antes de limpar dados, trocar de dispositivo ou baixar outra versão.</p>
  <div class="actions">${btn("Exportar JSON","export","","primary")}${btn("Restaurar","restore")}</div><small>A cópia contém notas em texto aberto. Guarde-a fora do repositório público.</small></section></div>
  <section class="box stack"><h2>Controle no GitHub</h2>
  <p>As caixas na <a href="${issue}" rel="noreferrer" target="_blank">lista pública</a> podem ser marcadas no celular ou computador. Importe os livros já marcados para esta cópia, se desejar.</p>
  <p>O painel só consulta a lista ao tocar no botão. Não publica dados e não desfaz conclusões locais. Títulos importados entram sem data ou revisões.</p>
  <div class="actions">${btn("Importar marcações do GitHub","github")}</div></section>`;
  one("#goal").onsubmit=e=>{e.preventDefault();state.goal=+e.currentTarget.minutes.value;save("Meta atualizada.")};
}
function backup(){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([JSON.stringify({...state,titles:books.map(b=>b[1])})],{type:"application/json"}));
  a.download="estante-"+today()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
one("#file").onchange=async e=>{
  const file=e.target.files[0];if(!file)return;e.target.value="";
  try{
    if(file.size>25e6)throw Error();
    const d=JSON.parse(await file.text());
    if(!validate(d)||!Array.isArray(d.titles)||d.titles.length<1||!d.titles.every((t,i)=>books[i]?.[1]===t))throw Error();
    openBox("Restaurar cópia?",`<p>Substituir os dados locais por ${Object.keys(d.done).length} conclusões e ${d.logs.length} registros? Exporte a versão atual se quiser guardá-la.</p>${submitBtn("Substituir dados locais")}`,()=>{
      state={v:1,done:d.done,reviews:d.reviews,logs:d.logs,goal:d.goal};save("Cópia restaurada.");
    });
  }catch{toast("Cópia incompatível ou inválida. Seus dados foram mantidos.")}
};
async function github(button){
  button.disabled=true;
  try{
    const response=await fetch(issue.replace("github.com/","api.github.com/repos/"),{credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store",signal:typeof AbortSignal!=="undefined"&&typeof AbortSignal.timeout==="function" ? AbortSignal.timeout(12000) : undefined});
    if(!response.ok)throw Error();
    const body=(await response.json()).body;
    const lines=[...body.matchAll(/^- \[([ xX])\] (\d+) · (.+)$/gm)];
    const checked=lines.filter(m=>m[1]!==" "&&!state.done[+m[2]]);
    if(lines.length!==books.length||lines.some((m,i)=>+m[2]!==i+1||m[3].trim()!==books[i][1]+" — "+books[i][2]))throw Error();
    if(!checked.length)return toast("Nenhuma nova conclusão no GitHub.");
    openBox("Importar marcações?",`<p>Adicionar ${checked.length} livro(s) já concluído(s) no GitHub? Seu caderno será mantido.</p>${submitBtn("Importar")}`,()=>{
      for(const m of checked)if(!state.done[+m[2]])state.done[+m[2]]="anterior";save("Marcações importadas.");
    });
  }catch{toast("Não foi possível conferir a lista pública. Confira a conexão e a versão do painel.")}finally{button.disabled=false}
}
function render(){
  document.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-current",b.dataset.tab===tab?"page":"false"));
  ({hoje:home,fila:queue,caderno:notes,dados:data})[tab]();
}
function go(name){tab=name;closeBox();render();window.scrollTo(0,0)}
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.tab)return go(b.dataset.tab);
  const n=Number(b.dataset.n);
  switch(b.dataset.action){
    case "close":closeBox();break;
    case "clear":query=topic="";filter="Todos";limit=30;queue();break;
    case "more":limit+=50;results();break;
    case "queue":query=topic="";filter="Todos";go("fila");break;
    case "detail":detail(n);break;
    case "session":session(n);break;
    case "finish":finish(n);break;
    case "review":review(n);break;
    case "already":finish(n,true);break;
    case "undo":openBox("Reabrir livro?",`<p>As anotações serão mantidas e as revisões serão reiniciadas na próxima conclusão.</p>${submitBtn("Reabrir")}`,()=>{
      delete state.done[n];for(const g of [1,7,30])delete state.reviews[n+"-"+g];save("Livro reaberto.");
    });break;
    case "edit":session(state.logs[n].n,n);break;
    case "delete":openBox("Excluir registro?",`<p>O tempo e a nota desta entrada serão removidos.</p>${submitBtn("Excluir registro")}`,()=>{
      state.logs.splice(n,1);save("Registro removido.");
    });break;
    case "export":backup();break;
    case "restore":one("#file").click();break;
    case "github":github(b);break;
  }
});
render();
