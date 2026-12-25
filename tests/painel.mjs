// Testes de lógica isolados. Nenhum pacote, acesso real à rede ou dado pessoal.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const src=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
const nodes=new Map(), db=new Map();
let handler, response;
function el(id){
  if(!nodes.has(id)) nodes.set(id,{innerHTML:"",value:"",querySelector:el,querySelectorAll:()=>[],
      setAttribute(){}, close(){this.open=false}, showModal(){this.open=true}});
  return nodes.get(id);
}
const mocks={
  document:{querySelector:el,querySelectorAll:()=>[],addEventListener(_,fn){handler=fn}},
  window:{scrollTo(){}},setTimeout(){},clearTimeout(){},AbortSignal,
  localStorage:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)},
  FormData:class{get(k){return el("form").fields[k]??""}},
  fetch:async(url,options)=>{
    assert.equal(url,"https://api.github.com/repos/antoniomoraes85/Leitura-de-Livros/issues/1");
    assert.equal(options.credentials,"omit");return {ok:true,json:async()=>({body:response})}
  }
};
const boot=(legacy=false)=>{
  const ctx=vm.createContext({...mocks});
  if(legacy){
    vm.runInContext("Array.prototype.at=Array.prototype.findLast=String.prototype.replaceAll=undefined;AbortSignal=undefined",ctx);
  }
  vm.runInContext(src,ctx);
  return text=>vm.runInContext(text,ctx);
};
function submit(fields={}){
  const form=el("form");form.fields=fields;form.onsubmit({currentTarget:form,preventDefault(){}});
}
let run=boot();
const rows=run("books");
assert.ok(rows.length>=600);
assert.equal(run("current()[0]"),1);
assert.equal(run('validate(state)'),true);
assert.equal(run('validate({...state,logs:[{n:1}]})'),false);
assert.equal(run('validate({...state,goal:0})'),false);
assert.equal(run('fold("Ficção")'),"ficcao");
assert.match(el("#view").innerHTML,/Ivan Ilitch/);
run('session(1)');
submit({m:20,p:59,total:25,date:run("today()")});
assert.equal(run("state.logs.length"),0);
submit({m:27,p:16,total:102,note:"<a>ideia",next:"Cap. 2",date:run("today()")});
assert.match(el("#view").innerHTML,/Cap. 2/);
run=boot();
assert.equal(run("state.logs[0].p"),16);
run("notes()");
assert.match(el("#journal").innerHTML,/&lt;a&gt;ideia/);
run('finish(1)');submit({summary:"Prioridades"});
assert.equal(run("current()[0]"),2);
assert.equal(run("reviewList().length"),0);
run('state.done[1]="2000-01-01"');
assert.equal(run("reviewList().length"),3);
run('review(1)');submit();
assert.equal(run("reviewList().length"),0);
run("finish(3,true)");submit();
assert.equal(run("current()[0]"),2);
assert.equal(run("validate(state)"),true);
run('query="saramago";queue()');
assert.match(el("#results").innerHTML,/intermitências/);
response=rows.map(([n,t,a])=>"- ["+(n===2?"x":" ")+"] "+String(n).padStart(3,"0")+" · "+t+" — "+a).join("\r\n");
await run("github({})");submit();
assert.equal(run("current()[0]"),4);
assert.equal(run("state.logs.length"),2);
const backup=run("JSON.stringify({...state,titles:books.map(b=>b[1])})");
run("for(const [n] of books)state.done[n]='anterior';go('hoje')");
assert.match(el("#view").innerHTML,/Fila concluída/);
await el("#file").onchange({target:{files:[{size:backup.length,text:async()=>backup}]}});
submit();
assert.equal(run("current()[0]"),4);
handler({target:{closest:()=>({dataset:{action:"undo",n:"1"}})}});
submit();
assert.equal(run("current()[0]"),1);
assert.equal(run("validate(state)"),true);
assert.equal(run("state.logs.length"),2);
// Simular um navegador móvel sem dialog nativo e sem métodos recentes de Array.
const classes=new Set();
mocks.document.body={classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)}};
const modal=el("#modal");
modal.showModal=modal.close=undefined;
modal.setAttribute=k=>{if(k==="open")modal.open=true};
modal.removeAttribute=k=>{if(k==="open")modal.open=false};
run=boot(true);
assert.match(el("#view").innerHTML,/Ivan Ilitch/);
run('session(1)');
assert.equal(modal.open,true);
assert.ok(classes.has("modal-open"));
assert.doesNotMatch(modal.innerHTML,/name="m"[^>]*required/);
submit({date:run("today()")});
assert.equal(run("state.logs.length"),2);
submit({date:run("today()"),p:48});
assert.equal(modal.open,false);
assert.equal(classes.has("modal-open"),false);
run=boot(true);
assert.equal(run("state.logs[2].p"),48);
assert.equal(run("state.logs[2].m"),0);
assert.match(el("#view").innerHTML,/Última página lida · <b>48<\/b>/);
await run("github({})");
assert.equal(el("#notice").textContent,"Nenhuma nova conclusão no GitHub.");
console.log("OK · sessão com e sem minutos, persistência, compatibilidade móvel, conclusão, revisão, filtros, importação simulada, fim da fila, restauração e reabertura.");
