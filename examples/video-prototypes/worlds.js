const g = document.querySelector('canvas').getContext('2d',{alpha:false});
const W=1080, H=1920, PI=Math.PI, TAU=2*PI;
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const mix=(a,b,t)=>a+(b-a)*t;
const rand=i=>{const n=Math.sin(i*73.718+32.143)*41667.7;return n-Math.floor(n);};

function paint(a,b) {
  const gradient=g.createLinearGradient(0,0,165,H);
  gradient.addColorStop(0,a); gradient.addColorStop(1,b);
  g.fillStyle=gradient; g.fillRect(0,0,W,H);
}
function glow(x,y,r,a,b='transparent') {
  const gradient=g.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,a); gradient.addColorStop(1,b);
  g.fillStyle=gradient; g.fillRect(x-r,y-r,r*2,r*2);
}
function oval(x,y,rx,ry,angle,stroke,width=1,fill=null) {
  g.beginPath();g.ellipse(x,y,rx,ry,angle,0,TAU);
  if(fill){g.fillStyle=fill;g.fill();} if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke();}
}
function type(s,x,y,font,color,align='center') {
  g.font=font;g.fillStyle=color;g.textAlign=align;g.textBaseline='alphabetic';g.fillText(s,x,y);
}
function caption(t, lines, color, y=1550, subcolor=color) {
  const row=lines.find(([a,b])=>t>=a && t<b);
  if(!row)return;
  const [a,b,main,sub] = row;
  g.save();g.globalAlpha=ease(a,a+.28,t)*(1-ease(b-.28,b,t));
  const offset=18*(1-ease(a,a+.44,t));
  type(main,540,y+offset,'500 72px News',color);
  if(sub)type(sub,540,y+84+offset,'italic 450 65px News',subcolor);
  g.restore();
}

const lexicon=['luz','silencio','órbita','distancia','caída','polvo','tiempo','vacío','materia','borde','sombra','gravedad','espacio'];
const field=Array.from({length:275},(_,i)=>({phase:rand(i+5),ring:rand(i+700),token:lexicon[i%lexicon.length],glint:rand(i+1100)}));
function gravedad(t) {
  paint('#050511','#130a19');
  const cx=540,cy=mix(975,905,ease(3,12,t));
  const crush=ease(10.35,12.7,t), warp=ease(1.25,8,t);
  const hole=mix(55,220,ease(.05,10.7,t))*(1-.34*crush);
  const radius=mix(370,590,ease(0,10,t));
  glow(cx,cy,820,`rgba(135,38,98,${.22+.2*warp})`);
  glow(cx-125,cy+70,620,'rgba(32,70,187,.18)');
  for(let i=0;i<380;i++) {
    const x=(rand(i+2001)*1310-115+(t*(3+6*rand(i+3030))))%1310;
    const y=rand(i+3312)*H;
    const visible=(.12+.31*rand(i+812))*(.76+.24*Math.sin(i+2.1*t));
    g.fillStyle=`rgba(243,203,207,${visible})`;
    g.fillRect(x,y,i%19===0?3:1.4,i%19===0?3:1.4);
  }
  g.save();g.translate(cx,cy);g.rotate(-.34+.08*Math.sin(t*.4));
  for(let i=0;i<13;i++) {
    const r=hole+42+i*42;
    oval(0,0,r,r*(.54+warp*.18),0,`rgba(232,117,132,${(.19-i*.009)*(1-crush*.7)})`,i===0?2:1);
  }
  for(const item of field) {
    const drift=t*(.035+.07*(1-item.ring));
    const phase=item.phase*TAU+drift*TAU+warp*(.88-item.ring)*5;
    const wide=hole+28+radius*item.ring**1.6;
    const pull=1-crush*(.32+.56*(1-item.ring));
    const r=wide*pull;
    const flatten=.55+.22*warp;
    const x=Math.cos(phase)*r,y=Math.sin(phase)*r*flatten;
    const angle=Math.atan2(flatten*Math.cos(phase),-Math.sin(phase));
    const front=(1+Math.sin(phase))/2;
    const alpha=(.17+.68*front)*(.45+.55*item.glint)*(1-crush*.63)*(r<hole*1.08?.19:1);
    g.save();g.translate(x,y);g.rotate(angle+(Math.cos(phase)<0?PI:0));
    type(item.token,0,0,`${item.glint>.6?'italic ':''}500 ${Math.round((20+38*item.ring)*(.76+.39*front))}px ${item.glint<.27?'JBM':'News'}`,`rgba(${item.glint>.31?'255,169,115':'147,173,255'},${alpha})`);
    g.restore();
  }
  g.restore();
  const corona=g.createRadialGradient(cx,cy,hole*.75,cx,cy,hole*1.43);
  corona.addColorStop(0,'transparent');corona.addColorStop(.3,'rgba(254,112,69,.34)');
  corona.addColorStop(.42,'rgba(255,198,129,.84)');corona.addColorStop(.55,'rgba(209,77,95,.24)');corona.addColorStop(1,'transparent');
  g.fillStyle=corona;g.fillRect(cx-hole*1.5,cy-hole*1.5,hole*3,hole*3);
  oval(cx,cy,hole,hole,0,null,0,'#030309');
  g.save();g.translate(cx,cy);g.rotate(-.34+.08*Math.sin(t*.4));
  for(let i=0;i<4;i++){
    const r=hole+35+i*13+9*Math.sin(t*1.3+i);
    g.beginPath();g.ellipse(0,6,r*1.12,r*.56,0,.09,PI-.1);g.lineWidth=4-i*.65;
    g.strokeStyle=['#ffe1a7','#f99b79','#e16685','#8e427c'][i];g.stroke();
  }
  g.restore();
  g.save();g.globalAlpha=ease(12.55,13.38,t);
  type('LUZ',cx,cy+24,'italic 500 86px News','#fbd98d');g.restore();
  const veil=g.createLinearGradient(0,1285,0,1700);
  veil.addColorStop(0,'rgba(12,7,18,0)');
  veil.addColorStop(.62,'rgba(12,7,18,.87)');
  veil.addColorStop(1,'#120a18');
  g.fillStyle=veil;g.fillRect(0,1285,W,415);
  caption(t,[[0,3.68,'Si las palabras', 'tuvieran gravedad'],[4.02,7.9,'Las letras pierden', 'su lugar'],[8,11.9,'El espacio se curva'],[12,16.2,'Hasta la luz cae','en la frase.']],'#f6e5db',1510,'#fdba8b');
}

const mantaPaths=[
  'M 540 724 C 511 673 473 654 435 680 C 339 746 258 849 114 860 C 146 923 244 1017 393 999 C 454 990 505 1023 540 1086',
  'M 540 724 C 569 673 607 654 645 680 C 741 746 822 849 966 860 C 934 923 836 1017 687 999 C 626 990 575 1023 540 1086',
  'M 540 1086 C 534 1125 580 1161 562 1200 C 552 1224 518 1230 531 1292',
  'M 520 754 C 453 759 386 809 316 871 C 285 900 237 915 186 908',
  'M 560 754 C 627 759 694 809 764 871 C 795 900 843 915 894 908',
  'M 539 779 C 536 867 526 929 540 1054',
  'M 510 723 C 497 698 497 682 508 671 M 570 723 C 583 698 583 682 572 671',
];
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
const rays=mantaPaths.map(d=>{const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',d);svg.appendChild(p);return {p,ink:new Path2D(d),length:p.getTotalLength()};});
const rayBody=new Path2D(`${mantaPaths[0]} C 575 1023 626 990 687 999 C 836 1017 934 923 966 860 C 822 849 741 746 645 680 C 607 654 569 673 540 724 Z`);
function trace(ray, q, color, width) {
  if(q<=0)return;
  g.setLineDash([Math.max(.01,ray.length*q),ray.length]);g.lineWidth=width;
  g.strokeStyle=color;g.stroke(ray.ink);g.setLineDash([]);
}
function manta(t) {
  paint('#eee4ce','#cdb798');
  for(let i=0;i<4700;i++){
    g.fillStyle=i%4===0?'rgba(255,255,255,.22)':'rgba(120,88,61,.10)';
    g.fillRect(rand(i+6)*W,rand(i+7012)*H,1+rand(i+13)*4,1+rand(i+910)*3);
  }
  const spread=ease(6.1,8.0,t), wake=ease(10.45,14,t);
  g.save();g.lineWidth=1.2;g.strokeStyle='#8d7462';g.strokeRect(74,107,932,1706);
  for(let i=0;i<9;i++) {const y=560+i*86;g.globalAlpha=.24;g.beginPath();g.moveTo(104,y);g.lineTo(976,y);g.stroke();}
  g.globalAlpha=1;
  const source=['<svg viewBox="0 0 1080 1920">','  <path d="M 540 724 C 511 673…"/>','  <path d="M 540 724 C 569 673…"/>','  <path d="M 540 1086 C 534 1125…"/>','</svg>'];
  g.save();g.globalAlpha=1-spread;
  for(let i=0;i<source.length;i++){
    const step=[.12,.85,2.45,4.0,5.98][i];
    const count=Math.min(source[i].length,Math.floor(Math.max(0,t-step)*38));
    if(count>0)type(source[i].slice(0,count)+(count<source[i].length?'▍':''),126,282+i*48,'500 28px JBM',i===4?'#9c3e42':'#483d32','left');
  }
  g.restore();g.restore();
  for(let i=0;i<rays.length;i++){
    const [start,end]=[[.10,2.34],[2.33,4.38],[3.96,4.98],[4.16,5.16],[4.69,5.68],[5.0,5.66],[5.42,6.04]][i];
    const q=ease(start,end,t), ray=rays[i];
    trace(ray,q,'#41322a',i<3?4.3:2.7);
    if(q>0&&q<.999){const p=ray.p.getPointAtLength(q*ray.length);oval(p.x,p.y,5.5,5.5,0,null,0,'#a34942');}
  }
  if(spread>0){
    g.save();g.beginPath();
    for(let i=0;i<=100;i++){
      const a=i/100*TAU,r=spread*1650*(1+.05*Math.sin(a*9)+.035*Math.cos(a*17));
      const x=540+Math.cos(a)*r,y=766+Math.sin(a)*r;
      if(i===0)g.moveTo(x,y);else g.lineTo(x,y);
    }
    g.closePath();g.clip();paint('#154657','#01212a');glow(490,770,860,'rgba(106,224,208,.37)');
    g.save();g.globalAlpha=.24;
    for(let i=0;i<23;i++){
      const x=rand(i+346)*1700-330;
      const y=238+rand(i+600)*1250;
      g.beginPath();g.moveTo(x-320,y);g.bezierCurveTo(x-40,y-210,x+45,y+235,x+390,y-35);
      g.strokeStyle=i%4===0?'#f7c489':'#8fe0dd';g.lineWidth=1.5+rand(i+151)*2;g.stroke();
    }
    g.restore();
    for(let i=0;i<200;i++){
      const y=((rand(i+901)*H+H-t*(9+24*rand(i+44)))%H);
      const x=rand(i+207)*W+18*Math.sin(t*.9+i);
      g.fillStyle=i%8===0?'rgba(241,207,131,.65)':'rgba(175,248,230,.28)';g.fillRect(x,y,i%8===0?4:2,i%8===0?4:2);
    }
    const facet=ease(8.1,8.55,t)*(1-ease(10.35,11,t));
    const flap=(.02+.23*wake)*Math.sin((t-10.45)*4.55);
    g.save();g.translate(540,866-64*wake+Math.sin(t*2.1)*18*wake);g.rotate(-.15*wake+.09*wake*Math.sin(t*1.7));
    g.scale(1+.18*wake,1+flap);g.translate(-540,-866);
    glow(535,875,560,'rgba(62,229,210,.16)');
    const skin=g.createLinearGradient(385,666,675,1110);
    skin.addColorStop(0,'#fff3c7');skin.addColorStop(.42,'#77c0b1');skin.addColorStop(1,'#184b59');
    g.strokeStyle='#bcf1d1';g.fillStyle=skin;g.lineWidth=3;g.fill(rayBody);g.stroke(rayBody);
    g.save();g.clip(rayBody);g.globalAlpha=facet*.95;
    for(let y=630;y<1120;y+=57)for(let x=75;x<1020;x+=62){
      const n=Math.floor(x*6+y*8),dx=rand(n)*45;g.beginPath();g.moveTo(x-15,y+57);g.lineTo(x+dx,y-8);g.lineTo(x+66,y+58);g.closePath();
      g.fillStyle=['#c6e6c4','#2c8e93','#72c0ac','#305a75','#ecd693','#4f9ea0'][Math.floor(rand(n+643)*6)];g.fill();
    }
    g.restore();
    trace(rays[2],1,'#bce1c7',5);
    for(const i of [3,4,5,6])trace(rays[i],1,i===5?'#b8edcb':'#2d6572',i===5?3:3.5);
    for(const x of [503,577]){oval(x,729,7,5,0,null,0,'#143842');oval(x-2,728,1.9,1.9,0,null,0,'#f8e6a9');}
    g.restore();g.restore();
  }
  caption(t,[[0,3.28,'Una línea.'],[3.5,6.36,'Su reflejo.'],[6.8,10.9,'La tinta se hace mar.'],[11.72,16.2,'Y el dibujo', 'empieza a nadar.']], spread>.66?'#f8ebca':'#413129',1510,spread>.66?'#a7ebdc':'#713e3f');
}
