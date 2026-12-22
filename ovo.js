// Ovo que choca, certidão e memorial
(()=>{
const cria=(tag,props={})=>Object.assign(document.createElement(tag),props);
const estilo=cria('style',{textContent:`
.tampa{position:fixed;inset:0;z-index:20;background:#bfe6e0;overflow:auto;text-align:center;padding:max(32px,env(safe-area-inset-top)) 16px 32px}
.tampa>div{max-width:420px;margin:auto}
.tampa input{width:100%;padding:14px;font-size:18px;border-radius:14px;border:2px solid #17302e;text-align:center}
.tampa button{margin-top:10px}
#especies{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#especies button[aria-pressed=true]{background:#17302e;color:#fff}
#casca{background:none;border:0;font-size:150px;line-height:1.2;padding:0}
#previa{width:100%;border-radius:16px;margin-top:8px}`});
document.head.append(estilo);

// ---------- ovo ----------
const ovo=cria('div',{className:'tampa',hidden:true});
ovo.innerHTML=`<div><h2>Um ovo apareceu!</h2><p>Quem será que vem aí?</p>
<div id="especies"></div><p><input id="nomeOvo" maxlength="16" placeholder="Nome do bichinho"></p>
<button id="casca" aria-label="Tocar no ovo">🥚</button><p id="dica">Toque no ovo 3 vezes para chocar.</p>
<button id="jaTenho">Já tenho um bichinho na nuvem</button></div>`;
document.body.append(ovo);
let tipo='dino', toques=0, chocando=false;
for(const [id,b] of Object.entries(BICHOS)){
  const bt=cria('button',{textContent:b.nome}); bt.dataset.especie=id;
  bt.onclick=()=>{tipo=id;marcar()}; $('especies').append(bt);
}
const marcar=()=>document.querySelectorAll('#especies button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.especie===tipo));
function mostrarOvo(){tipo=p.tipo;toques=0;chocando=false;$('casca').textContent='🥚';$('nomeOvo').value='';$('dica').textContent='Toque no ovo 3 vezes para chocar.';marcar();ovo.hidden=false;ovo.scrollTop=0}
$('casca').onclick=()=>{
  if(chocando) return;
  const nome=$('nomeOvo').value.trim();
  if(!nome){$('dica').textContent='Escreva o nome primeiro.';return}
  toques++;
  $('casca').animate(['rotate(0)','rotate(-15deg)','rotate(15deg)','rotate(0)'].map(transform=>({transform})),{duration:350});
  if(toques<3){$('dica').textContent=toques===1?'Alguma coisa se mexeu...':'Está rachando!';return}
  chocando=true; $('casca').textContent='🐣'; $('dica').textContent=nome+' nasceu!';
  setTimeout(()=>{
    Object.assign(p,{nome,tipo,ovo:false,nasceu:Date.now(),t:Date.now()});
    ovo.hidden=true; salvar(); falar('Oi! Eu nasci!');
  },1500);
};
$('jaTenho').onclick=()=>{
  ovo.hidden=true;
  const d=$('url').closest('details'); d.open=true; d.scrollIntoView();
  $('nuvem').textContent='Cole o seu FIREBASE_URL e toque em Conectar.';
};
$('novoOvo').addEventListener('click',()=>{p.ovo=true;salvar();mostrarOvo()});

// ---------- certidão e memorial ----------
const data=t=>new Date(t).toLocaleDateString('pt-BR');
const dadosAtuais=()=>({nome:p.nome,tipo:p.tipo,nasceu:p.nasceu,dias:p.morto?p.diasVividos:Math.floor(idade()),causa:p.morto,forma:p.forma,usando:p.usando,conta:p.conta});
const ACESSORIO={laco:['🎀',135,38,30],cartola:['🎩',100,30,44],oculos:['🕶️',100,91,46],coroa:['👑',100,30,44]};
function foto(d){
  const b=BICHOS[d.tipo]||BICHOS.dino, a=ACESSORIO[d.usando];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -10 200 215" width="600" height="645">${b.corpo(b.cor)}<g transform="translate(36 8) scale(.64)">${b.cabeca(b.cor)}<circle cx="74" cy="100" r="10" fill="#17302e"/><circle cx="126" cy="100" r="10" fill="#17302e"/><path d="M80 135 Q100 160 120 135" fill="none" stroke="#17302e" stroke-width="7" stroke-linecap="round"/></g>${a?`<text text-anchor="middle" x="${a[1]}" y="${a[2]}" font-size="${a[3]}">${a[0]}</text>`:''}</svg>`;
}
function historia(d){
  const c=d.conta||{}, frases=[`Nasceu em ${data(d.nasceu)}.`];
  if(d.causa) frases.push(`Viveu ${d.dias} dias e partiu por ${d.causa}.`); else frases.push(`Tem ${d.dias} dias de vida.`);
  if(d.forma==='especial') frases.push('Virou um adulto muito especial.');
  if(d.forma==='rabugento') frases.push('Virou um adulto rabugento, mas querido.');
  if(c.comer) frases.push(`Refeições: ${c.comer}.`);
  if(c.brincar) frases.push(`Brincadeiras: ${c.brincar}.`);
  if(c.banho) frases.push(`Banhos: ${c.banho}.`);
  frases.push(d.causa?'Deixa saudade. 🕊️':'E a história continua...');
  return frases;
}
async function cartao(d){
  const c=cria('canvas',{width:1080,height:1350}), x=c.getContext('2d');
  x.fillStyle=d.causa?'#dfe3f0':'#f4ffd9'; x.fillRect(0,0,1080,1350);
  x.strokeStyle='#17302e'; x.lineWidth=16; x.strokeRect(36,36,1008,1278);
  x.fillStyle='#17302e'; x.textAlign='center';
  x.font='bold 56px system-ui'; x.fillText(d.causa?'🕊️ Em memória':'📜 Certidão de Nascimento',540,150);
  const img=new Image(); img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(foto(d)); await img.decode();
  x.drawImage(img,240,190,600,645);
  x.font='bold 80px system-ui'; x.fillText(d.nome,540,930);
  x.font='40px system-ui'; x.fillText((BICHOS[d.tipo]||BICHOS.dino).nome,540,990);
  x.font='34px system-ui'; historia(d).forEach((f,i)=>x.fillText(f,540,1055+i*(historia(d).length>6?36:46)));
  return new Promise(r=>c.toBlob(r,'image/png'));
}
const visor=cria('div',{className:'tampa',hidden:true});
visor.innerHTML='<div><img id="previa" alt="Cartão do bichinho"><button id="compartilhar">📤 Compartilhar</button> <button id="fechar">Fechar</button><p>Se preferir, segure o dedo na imagem para salvar.</p></div>';
document.body.append(visor);
let arquivo;
async function abrir(d){
  try{
    const blob=await cartao(d);
    arquivo=new File([blob],'bichinho.png',{type:'image/png'});
    const leitor=new FileReader(); leitor.onload=()=>$('previa').src=leitor.result; leitor.readAsDataURL(blob);
    visor.hidden=false; visor.scrollTop=0;
  }catch{falar('Não consegui criar o cartão.')}
}
$('fechar').onclick=()=>visor.hidden=true;
$('compartilhar').onclick=async()=>{
  if(navigator.canShare?.({files:[arquivo]})) return navigator.share({files:[arquivo]}).catch(()=>{});
  const u=URL.createObjectURL(arquivo); cria('a',{href:u,download:'bichinho.png'}).click(); setTimeout(()=>URL.revokeObjectURL(u),1000);
};
const botao=cria('button',{id:'btCartao'}); botao.style.cssText='width:100%;margin-top:10px';
botao.onclick=()=>abrir(dadosAtuais()); $('escolha').before(botao);

// conta a história e completa o álbum
const cenaBase=cena; cena=t=>{(p.conta??={})[t]=(p.conta[t]||0)+1;cenaBase(t)};
const desenharBase=desenhar;
desenhar=()=>{
  desenharBase();
  botao.textContent=p.morto?'🕊️ Ver memorial':'📜 Ver certidão';
  const a=p.album.find(x=>x.nasceu===p.nasceu);
  if(a) Object.assign(a,{forma:p.forma,usando:p.usando,conta:p.conta});
  if(p.album.length) $('album').replaceChildren(...p.album.map(x=>{
    const li=cria('li',{textContent:`${x.nome}: ${x.dias} dias `}), b=cria('button',{textContent:'Memorial'});
    b.onclick=()=>abrir(x); li.append(b); return li;
  }));
};

if(window.SEM_BICHO&&!TESTE){p.ovo=true} 
if(p.ovo) mostrarOvo();
salvar();
})();
