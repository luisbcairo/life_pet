// Regras de vida, usadas pelo app e pelo aviso do GitHub
(()=>{
const VIDA=25, lim=v=>Math.max(0,Math.min(100,v));
const FASES=[
 {ate:3,nome:'👶 Infância',escala:.72,fome:9,humor:5,limpeza:5,cansaco:6,extra:4,rotulo:'Carinho',botao:'🤗 Carinho',feito:'Que colinho bom!'},
 {ate:8,nome:'🧢 Adolescência',escala:.86,fome:8,humor:7,limpeza:4,cansaco:4,extra:4,rotulo:'Estudo',botao:'📚 Estudar',feito:'Tá, estudei...'},
 {ate:18,nome:'💼 Adulto',escala:1,fome:6,humor:4,limpeza:3,cansaco:4,extra:4,rotulo:'Forma',botao:'🏃 Exercitar',feito:'Que treino!'},
 {ate:VIDA,nome:'👓 Velhice',escala:.95,fome:4,humor:3,limpeza:3,cansaco:7,extra:3,rotulo:'Companhia',botao:'💬 Conversar',feito:'Adoro um papo.'}
];
const media=p=>(p.fome+p.humor+p.limpeza+p.saude+p.extra)/5;
// ao virar adulto, a forma depende do cuidado médio até ali
function evoluir(p,d){
  if(p.forma||d<8) return;
  const m=p.horas?p.soma/p.horas:media(p);
  p.forma=m>=65?'especial':m<40?'rabugento':'comum';
}
const fase=d=>FASES.find(f=>d<f.ate)||FASES[3];
function passar(p,agora=Date.now()){
  if(p.ferias||p.ovo){p.t=agora;return}
  let resto=Math.max(0,(agora-p.t)/36e5), t=p.t; p.t=agora;
  while(resto>0&&!p.morto){
    const h=Math.min(.5,resto); resto-=h; t+=h*36e5;
    const d=(t-p.nasceu)/864e5, f=fase(d), z=p.dormindo?.35:1;
    for(const k of ['fome','humor','limpeza','extra']) p[k]=lim(p[k]-h*f[k]*z);
    p.energia=lim(p.energia+h*(p.dormindo?20:-f.cansaco));
    if(p.dormindo&&p.energia>=100) p.dormindo=false;
    // cocô a cada 5 horas acordado; acumulado, suja mais rápido
    p.cocos??=0; p.relogio??=0;
    if(!p.dormindo&&(p.relogio+=h)>=5){p.relogio=0;p.cocos=Math.min(4,p.cocos+1)}
    p.limpeza=lim(p.limpeza-h*p.cocos*1.5);
    if(!p.forma){p.soma=(p.soma||0)+media(p)*h;p.horas=(p.horas||0)+h;evoluir(p,d)}
    const faltas=[p.fome,p.limpeza,p.humor,p.extra].filter(v=>v<=0).length;
    const perda=faltas*.6+(d>=18?.8:0);
    p.saude=lim(p.saude-h*perda+(perda?0:h));
    if(p.saude<=0) p.morto=faltas?'falta de cuidado':'velhice';
    else if(d>=VIDA) p.morto='velhice';
    if(p.morto) p.diasVividos=Math.floor(d);
  }
  if(!p.morto) evoluir(p,(agora-p.nasceu)/864e5);
  if(!p.morto&&(agora-p.nasceu)/864e5>=VIDA){p.morto='velhice';p.diasVividos=VIDA}
}
globalThis.Regras={VIDA,FASES,fase,passar,lim};
})();
