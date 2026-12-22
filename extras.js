// Férias, nuvem, sons, minijogos, loja e álbum
(()=>{
const cria=(tag,props={})=>Object.assign(document.createElement(tag),props);
p.moedas??=0; p.itens??=[]; p.usando??=''; p.album??=[];
const salvoAoAbrir=p.salvo||0;

// ---------- painel ----------
const painel=cria('div');
painel.innerHTML=`<div class="acoes"><button id="btFerias"></button><button id="btSom"></button></div>
<details><summary id="tLoja"></summary><div id="loja" class="acoes"></div></details>
<details><summary>📖 Álbum</summary><ul id="album"></ul></details>
<details><summary>☁️ Salvar na nuvem</summary>
<p>Cole o endereço do seu Realtime Database (ou o FIREBASE_URL salvo, para recuperar).</p>
<input id="url" inputmode="url" autocapitalize="off" placeholder="https://....firebaseio.com" style="width:100%;padding:10px;font-size:16px">
<button id="ligar">Conectar</button> <button id="copiar" hidden>Copiar FIREBASE_URL</button><p id="nuvem"></p></details>`;
$('escolha').after(painel);

// ---------- sons ----------
let audio, mudo=!!ler('mudo');
function bip(notas,tipo='square',dur=.09){
  if(mudo) return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)(); audio.resume();
    notas.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*dur*1.3;
      o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
      o.connect(g).connect(audio.destination);o.start(t);o.stop(t+dur)});
  }catch{}
}
const SONS={comer:[180,140,180,140,180,140],banho:[900,1200,800,1300,1000,1400],brincar:[523,659,784,1047],remedio:[400,300,200],estudar:[660,880,660]};
const cenaBase=cena; cena=tipo=>{bip(SONS[tipo]||[500]);cenaBase(tipo)};
$('btSom').onclick=()=>{mudo=!mudo;gravar('mudo',mudo);desenhar()};

// ---------- férias ----------
$('btFerias').onclick=()=>{
  passarTempo();
  if(p.ferias){p.nasceu+=Date.now()-p.ferias;p.ferias=0;p.t=Date.now()}
  else p.ferias=Date.now();
  salvar();
};

// ---------- loja ----------
const LOJA={bolo:['🍰 Bolo',10],salada:['🥗 Salada',8],laco:['🎀 Laço',20],cartola:['🎩 Cartola',30],oculos:['🕶️ Óculos',40],coroa:['👑 Coroa',80]};
const POS={laco:['🎀',135,38,30],cartola:['🎩',100,30,44],oculos:['🕶️',100,91,46],coroa:['👑',100,30,44]};
for(const [id,[nome,preco]] of Object.entries(LOJA)){
  const b=cria('button'); b.dataset.item=id;
  b.onclick=()=>{
    if(ocupado||p.morto||p.ferias) return;
    const comida=id==='bolo'||id==='salada', tem=p.itens.includes(id);
    if(!tem){ if(p.moedas<preco) return falar('Faltam moedas!'); passarTempo(); p.moedas-=preco }
    if(comida){
      p.fome=Regras.lim(p.fome+20); if(id==='bolo')p.humor=Regras.lim(p.humor+15); else p.saude=Regras.lim(p.saude+10);
      cena('comer'); return falar('Que delícia!');
    }
    if(!tem){p.itens.push(id);p.usando=id} else p.usando=p.usando===id?'':id;
    bip([784,1047]); salvar();
  };
  $('loja').append(b);
}
const acessorio=document.createElementNS('http://www.w3.org/2000/svg','text');
acessorio.setAttribute('text-anchor','middle'); $('figura').append(acessorio);

// ---------- álbum ----------
function registrar(){
  if(!p.morto||p.album.some(a=>a.nasceu===p.nasceu)) return;
  p.album.push({nasceu:p.nasceu,nome:p.nome,tipo:p.tipo,dias:p.diasVividos,causa:p.morto});
}
$('novoOvo').onclick=()=>{
  registrar(); const {moedas,itens,usando,album}=p;
  p={...nascer(p.tipo,p.nome),moedas,itens,usando,album}; salvar();
};

// ---------- nuvem ----------
let base=ler('nuvem')||'', pronta=false, espera;
const api=()=>base+'/estado.json';
function enviar(){
  if(!pronta||!base||TESTE) return;
  clearTimeout(espera);
  espera=setTimeout(async()=>{
    p.salvo=Date.now(); p.fuso=new Date().getTimezoneOffset(); gravar(CHAVE,p);
    try{const r=await fetch(api(),{method:'PUT',body:JSON.stringify(p),keepalive:true});if(!r.ok)throw 0;$('nuvem').textContent='Salvo na nuvem.'}
    catch{$('nuvem').textContent='Sem conexão com a nuvem; salvo só no celular.'}
  },800);
}
async function baixar(minimo){
  const r=await fetch(api(),{cache:'no-store'}); if(!r.ok) throw 0;
  const remoto=await r.json();
  if(remoto&&remoto.salvo>minimo){p={...nascer('dino','Pipo'),itens:[],album:[],usando:'',moedas:0,...remoto};gravar(CHAVE,p)}
}
async function sincronizar(minimo){
  if(!base||TESTE) return;
  try{await baixar(minimo);pronta=true;passarTempo();salvar()}
  catch{$('nuvem').textContent='Não consegui acessar a nuvem. Confira o endereço e as regras.'}
}
$('ligar').onclick=()=>{
  let u=$('url').value.trim().replace(/\/+$/,'').replace(/\.json$/,'');
  if(!/^https:\/\/[^ ]+\.(firebaseio\.com|firebasedatabase\.app)/.test(u)) return $('nuvem').textContent='Endereço inválido.';
  const recuperar=u.includes('/bichos/');
  if(!recuperar) u+='/bichos/'+[...crypto.getRandomValues(new Uint8Array(20))].map(b=>b.toString(16).padStart(2,'0')).join('');
  base=u; gravar('nuvem',base); pronta=false; $('copiar').hidden=false;
  sincronizar(recuperar?0:Infinity);
};
$('copiar').onclick=()=>navigator.clipboard.writeText(base).then(()=>$('copiar').textContent='Copiado!');
$('copiar').hidden=!base;

// ---------- desenho e salvamento ----------
const desenharBase=desenhar;
desenhar=()=>{
  registrar(); desenharBase();
  $('btFerias').textContent=p.ferias?'🏠 Voltei':'🏖️ Férias/plantão'; $('btFerias').disabled=!!p.morto;
  $('btSom').textContent=mudo?'🔇 Sem som':'🔊 Com som';
  $('tLoja').textContent=`🛒 Loja · 🪙 ${p.moedas}`;
  if(p.ferias&&!p.morto){document.querySelectorAll('[data-a]').forEach(b=>b.disabled=true);$('fala').textContent='Curtindo as férias. O tempo está parado.'}
  for(const b of $('loja').children){const id=b.dataset.item,[n,c]=LOJA[id];b.textContent=p.usando===id?n+' ✓':p.itens.includes(id)?n:`${n} · ${c}🪙`;b.disabled=!!(p.morto||p.ferias)}
  const a=!p.morto&&POS[p.usando];
  acessorio.textContent=a?a[0]:''; if(a){acessorio.setAttribute('x',a[1]);acessorio.setAttribute('y',a[2]);acessorio.setAttribute('font-size',a[3])}
  $('album').replaceChildren(...(p.album.length?p.album.map(x=>cria('li',{textContent:`${BICHOS[x.tipo]?.nome||''} ${x.nome}: ${x.dias} dias (${x.causa})`})):[cria('li',{textContent:'Ainda vazio.'})]));
};
const salvarBase=salvar; salvar=()=>{salvarBase();enviar()};

// ---------- moedas ----------
const falarBase=falar;
falar=t=>{const m=/(\d+) pontos/.exec(t);if(m){p.moedas+=+m[1];t+=` +${m[1]} 🪙`;bip([659,784,988])}falarBase(t)};

// ---------- um minijogo por bicho ----------
const jogoDino=brincar;
function partida(titulo,segundos,montar){
  jogando=true; let pontos=0,resta=segundos,fim=false;
  const campo=$('campo'), area=cria('div'), timers=[];
  area.style.cssText='position:absolute;inset:0'; campo.append(area); $('alvo').hidden=true; $('jogo').hidden=false;
  const placar=()=>$('placar').textContent=`${titulo} ${pontos} pontos · ${resta}s`;
  const acabar=()=>{
    if(fim)return; fim=true; timers.forEach(clearInterval); area.remove(); $('alvo').hidden=false; $('jogo').hidden=true; jogando=false;
    passarTempo();
    if(!p.morto){p.humor=Regras.lim(p.humor+Math.min(40,pontos*4));p.energia=Regras.lim(p.energia-12);p.fome=Regras.lim(p.fome-5);if(pontos)cena('brincar')}
    falar(pontos?`Eba! ${pontos} pontos!`:'Ah, nenhum ponto...');
  };
  const botao=(texto,css)=>{const b=cria('button',{textContent:texto});b.style.cssText=css;area.append(b);return b};
  montar({area,botao,a_cada:(ms,f)=>timers.push(setInterval(f,ms)),ponto:(n=1)=>{pontos=Math.max(0,pontos+n);placar();bip(n>0?[880]:[150])},acabar});
  placar(); timers.push(setInterval(()=>{resta--;placar();if(resta<=0)acabar()},1000));
}
const grade=(j,n,col)=>{j.area.style.cssText+=`;display:grid;grid-template-columns:repeat(${col},1fr);grid-auto-rows:90px;gap:8px;align-content:center`;return Array.from({length:n},()=>j.botao('','font-size:42px;padding:0'))};
const toca=(bom,ruim)=>j=>{
  const casas=grade(j,9,3);
  const sortear=()=>{casas.forEach(c=>c.textContent='');casas[Math.random()*9|0].textContent=ruim&&Math.random()<.3?ruim:bom};
  casas.forEach(c=>c.onpointerdown=()=>{if(!c.textContent)return;j.ponto(c.textContent===bom?1:-2);c.textContent=''});
  sortear(); j.a_cada(850,sortear);
};
const JOGOS={
  cao:['Pegue os ossos!',15,j=>j.a_cada(750,()=>{
    const o=j.botao('🦴',`position:absolute;top:0;left:${Math.random()*75}%;font-size:44px;border:0;background:none`);
    o.onpointerdown=()=>{j.ponto();o.remove()};
    o.animate([{top:'0%'},{top:'90%'}],{duration:2200,fill:'forwards'}).onfinish=()=>o.remove();
  })],
  gato:['Pegue os peixes!',15,toca('🐟')],
  coelho:['Cenouras sim, cactos não!',15,toca('🥕','🌵')],
  tartaruga:['Ache os pares!',40,j=>{
    const cartas=grade(j,12,3), faces=['🍓','🥬','🐚','🌸','🍄','🐞'].flatMap(x=>[x,x]).sort(()=>Math.random()-.5);
    let aberta=null,travado=false,achados=0;
    cartas.forEach((c,i)=>{c.textContent='❔';c.onclick=()=>{
      if(travado||c.textContent!=='❔')return; c.textContent=faces[i];
      if(!aberta){aberta=c;return}
      const outra=aberta; aberta=null;
      if(outra.textContent===c.textContent){j.ponto(2);if(++achados===6)setTimeout(j.acabar,600)}
      else{travado=true;setTimeout(()=>{c.textContent=outra.textContent='❔';travado=false},700)}
    }});
  }]
};
brincar=()=>{if(jogando)return;const j=JOGOS[p.tipo];if(j)partida(...j);else jogoDino()};

passarTempo(); salvar(); sincronizar(salvoAoAbrir);
})();
