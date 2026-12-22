// Evolução, cocô, personalidade, cenários, missões e carinho
(()=>{
const SVG='http://www.w3.org/2000/svg';
const cria=(tag,props={})=>Object.assign(document.createElement(tag),props);
const PERSONA={
 dino:{favorita:['🍖','Costelão'],mania:['rotate(0)','rotate(-8deg)','rotate(8deg)','rotate(0)'],falas:['Rawr!','Hoje eu pisei forte.','Meteoro? Que meteoro?']},
 cao:{favorita:['🍗','Franguinho'],mania:['rotate(0)','rotate(360deg)'],falas:['Au au! Passear?','Você demorou!','Enterrei um osso.']},
 gato:{favorita:['🐟','Sardinha'],mania:['scale(1)','scale(1.12,.85)','scale(1)'],falas:['Miau. Pode me adorar.','Derrubei um copo.','Caixa é melhor que cama.']},
 tartaruga:{favorita:['🍓','Morango'],mania:['scale(1)','scale(.88,.8)','scale(.88,.8)','scale(1)'],falas:['Sem pressa...','Levo a casa comigo.','Já chego lá.']},
 coelho:{favorita:['🥕','Cenoura'],mania:['translateY(0)','translateY(-35px)','translateY(0)','translateY(-20px)','translateY(0)'],falas:['Boing!','Mexi o focinho.','Cenoura é vida.']}
};
const CENARIOS={
 padrao:['⬜ Simples',0,''],
 quarto:['🛋️ Quarto',15,'<rect y="-10" width="200" height="215" rx="18" fill="#f8dfc4"/><rect y="165" width="200" height="40" fill="#b88455"/><rect x="12" y="15" width="48" height="42" fill="#bfe3f7" stroke="#17302e" stroke-width="4"/><path d="M36 15v42M12 36h48" stroke="#17302e" stroke-width="3"/><text x="170" y="180" font-size="34" text-anchor="middle">🧸</text>'],
 jardim:['🌳 Jardim',25,'<rect y="-10" width="200" height="215" rx="18" fill="#cdeefd"/><rect y="155" width="200" height="50" fill="#7cc36a"/><text x="28" y="165" font-size="48" text-anchor="middle">🌳</text><text x="172" y="190" font-size="26" text-anchor="middle">🌷</text><text x="170" y="30" font-size="30" text-anchor="middle">☀️</text>'],
 praia:['🏖️ Praia',35,'<rect y="-10" width="200" height="215" rx="18" fill="#bdeafc"/><rect y="115" width="200" height="45" fill="#3ba7c9"/><rect y="155" width="200" height="50" fill="#f3d999"/><text x="172" y="165" font-size="46" text-anchor="middle">🌴</text><text x="30" y="192" font-size="22" text-anchor="middle">🐚</text><text x="35" y="30" font-size="30" text-anchor="middle">☀️</text>']
};
const MISSOES={comer:['Alimente 3 vezes',3,8],banho:['Dê 1 banho',1,4],brincar:['Jogue 2 vezes',2,10],carinho:['Faça carinho 3 vezes',3,6],limpar:['Limpe o cocô',1,4]};
const hoje=()=>new Date().toLocaleDateString('sv');
function garantir(){
  p.cenarios??=['padrao']; p.cenario??='padrao'; p.cocos??=0;
  if(p.missoes?.dia!==hoje()) p.missoes={dia:hoje(),n:{}};
}
function cumprir(tipo){
  const m=MISSOES[tipo]; if(!m||p.morto) return;
  garantir(); const n=p.missoes.n; n[tipo]=(n[tipo]||0)+1;
  if(n[tipo]===m[1]){p.moedas+=m[2];setTimeout(()=>falar(`Missão cumprida! +${m[2]} 🪙`),2600)}
}

// ---------- elementos ----------
const fundo=document.createElementNS(SVG,'g'); $('pet').prepend(fundo);
const sujeira=document.createElementNS(SVG,'g'); sujeira.setAttribute('font-size','28'); sujeira.setAttribute('text-anchor','middle'); $('pet').insertBefore(sujeira,$('cena'));
const aura=document.createElementNS(SVG,'g'); aura.setAttribute('text-anchor','middle'); $('figura').append(aura);
const limpar=cria('button',{id:'btLimpar',textContent:'🧹 Limpar cocô'}), favorito=cria('button',{id:'btFavorito'});
document.querySelector('.acoes').append(limpar,favorito);
const painel=cria('div');
painel.innerHTML='<details><summary id="tMissoes"></summary><ul id="missoes"></ul></details><details><summary>🖼️ Cenários</summary><div id="cenarios" class="acoes"></div></details>';
$('escolha').after(painel);
$('pet').style.touchAction='none';
$('tela').style.cssText+=';user-select:none;-webkit-user-select:none;-webkit-touch-callout:none';

limpar.onclick=()=>{
  if(ocupado) return; passarTempo(); if(p.morto||!p.cocos) return salvar();
  p.cocos=0; p.limpeza=Regras.lim(p.limpeza+15); cumprir('limpar');
  const v=document.createElementNS(SVG,'text'); v.textContent='🧹'; $('cena').append(v);
  v.animate([{transform:'translate(10px,190px)'},{transform:'translate(190px,190px)'},{transform:'translate(20px,190px)'}],{duration:1200,fill:'both'}).onfinish=()=>v.remove();
  falar('Limpinho!');
};
favorito.onclick=()=>{
  if(ocupado) return; passarTempo(); if(p.morto) return salvar();
  if(p.dormindo) return falar('Shhh, estou dormindo.');
  if(p.moedas<6) return falar('Faltam moedas!');
  p.moedas-=6; p.fome=Regras.lim(p.fome+30); p.humor=Regras.lim(p.humor+20); cena('comer'); falar('Meu favorito!!!');
};
for(const [id,[nome,preco]] of Object.entries(CENARIOS)){
  const b=cria('button'); b.dataset.cenario=id;
  b.onclick=()=>{
    garantir();
    if(!p.cenarios.includes(id)){ if(p.moedas<preco) return falar('Faltam moedas!'); p.moedas-=preco; p.cenarios.push(id) }
    p.cenario=id; salvar();
  };
  $('cenarios').append(b);
}

// ---------- carinho com o dedo ----------
let ultimo=null, caminho=0, pausa=0;
$('pet').addEventListener('pointerdown',e=>{ultimo=[e.clientX,e.clientY];caminho=0});
addEventListener('pointerup',()=>ultimo=null); addEventListener('pointercancel',()=>ultimo=null);
$('pet').addEventListener('pointermove',e=>{
  if(!ultimo||p.morto||p.ferias||ocupado) return;
  caminho+=Math.hypot(e.clientX-ultimo[0],e.clientY-ultimo[1]); ultimo=[e.clientX,e.clientY];
  if(caminho<180||Date.now()<pausa) return;
  caminho=0; pausa=Date.now()+1500;
  const r=$('pet').getBoundingClientRect(), x=(e.clientX-r.left)/r.width*200, y=(e.clientY-r.top)/r.height*215-10;
  const c=document.createElementNS(SVG,'text'); c.textContent='💗'; c.setAttribute('font-size','30'); $('pet').append(c);
  c.animate([{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${x}px,${y-50}px)`,opacity:0}],{duration:900,fill:'both'}).onfinish=()=>c.remove();
  if(p.dormindo) return;
  passarTempo(); p.humor=Regras.lim(p.humor+3); cumprir('carinho');
  falar(p.forma==='rabugento'?'Hmpf... tá, continua.':'Que carinho bom!');
});

// ---------- missões contam quando a ação acontece ----------
const cenaBase=cena; cena=tipo=>{cumprir(tipo);cenaBase(tipo)};

// ---------- desenho ----------
const desenharBase=desenhar;
desenhar=()=>{
  garantir(); desenharBase();
  const per=PERSONA[p.tipo]||PERSONA.dino, vivo=!p.morto, parado=!vivo||!!p.ferias;
  fundo.innerHTML=CENARIOS[p.cenario]?.[2]||'';
  sujeira.innerHTML=vivo?Array.from({length:p.cocos},(_,i)=>`<text x="${[25,175,50,152][i]}" y="${[196,196,203,203][i]}">💩</text>`).join(''):'';
  aura.innerHTML=!vivo?'':p.forma==='especial'?'<text x="35" y="50" font-size="24">✨</text><text x="168" y="80" font-size="24">⭐</text><text x="30" y="140" font-size="20">✨</text>'
    :p.forma==='rabugento'?'<text x="160" y="45" font-size="34">💢</text><path d="M80 60 l15 8 M120 60 l-15 8" stroke="#17302e" stroke-width="4" stroke-linecap="round"/>':'';
  if(p.forma&&vivo) $('fase').textContent+=p.forma==='especial'?' · ⭐ Especial':p.forma==='rabugento'?' · 😤 Rabugento':'';
  if($('fala').textContent==='Estou feliz!'){
    const falas=p.forma==='rabugento'?['Hmpf.','Lembrou de mim?','Não tô de bom humor.']:p.forma==='especial'?[...per.falas,'Sou incrível, né? ⭐']:per.falas;
    $('fala').textContent=falas[Math.floor(Date.now()/20000)%falas.length];
  }
  limpar.hidden=!p.cocos||!vivo; limpar.disabled=parado;
  favorito.textContent=`${per.favorita[0]} ${per.favorita[1]} · 6🪙`; favorito.disabled=parado;
  for(const b of $('cenarios').children){const id=b.dataset.cenario,[n,c]=CENARIOS[id];b.textContent=p.cenario===id?n+' ✓':p.cenarios.includes(id)?n:`${n} · ${c}🪙`}
  const n=p.missoes.n;
  $('tMissoes').textContent=`🎯 Missões de hoje (${Object.entries(MISSOES).filter(([k,m])=>(n[k]||0)>=m[1]).length}/5)`;
  $('missoes').replaceChildren(...Object.entries(MISSOES).map(([k,[txt,alvo,premio]])=>cria('li',{textContent:`${(n[k]||0)>=alvo?'✅':'⬜'} ${txt} (${Math.min(n[k]||0,alvo)}/${alvo}) · ${premio}🪙`})));
};

// ovo novo mantém cenários e missões
$('novoOvo').addEventListener('click',()=>{const g=guardado;if(g){Object.assign(p,g);salvar()}});
$('novoOvo').addEventListener('pointerdown',()=>{guardado={cenarios:p.cenarios,cenario:p.cenario,missoes:p.missoes}});
let guardado=null;

// manias de cada bicho
setInterval(()=>{if(!p.morto&&!p.dormindo&&!p.ferias&&!ocupado&&!document.hidden)mexer((PERSONA[p.tipo]||PERSONA.dino).mania,1200,1)},15000);
salvar();
})();
