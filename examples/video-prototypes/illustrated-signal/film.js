const canvas=document.querySelector('canvas');
const g=canvas.getContext('2d',{alpha:false});
const W=720,H=1280,TAU=2*Math.PI;
const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const rnd=i=>{const p=Math.sin(i*55.681+305.41)*43758.5453123;return p-Math.floor(p);};
const plates={};
const styleNames=['bordado','cobre','mosaico','fotograma'];
const labels=['Hilo y aguja','Cobre grabado','Piedra y vidrio','De vuelta al cráter'];
const anchors={bordado:[.500,.512],cobre:[.494,.500],mosaico:[.500,.539],fotograma:[.502,.535]};
window.ready=Promise.all([
  document.fonts.load('500 56px News'),document.fonts.load('italic 500 56px News'),
  ...styleNames.map(name=>{const img=new Image();img.src=`assets/${name}.png`;plates[name]=img;return img.decode();}),
]);

function ellipse(x,y,rx,ry,stroke,width=1,fill=null){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}}
function text(s,x,y,face,color,align='center'){g.font=face;g.textAlign=align;g.textBaseline='alphabetic';g.fillStyle=color;g.fillText(s,x,y);}
function full(color){g.fillStyle=color;g.fillRect(0,0,W,H);}
function gradient(y,a,b){const f=g.createLinearGradient(0,0,0,y);f.addColorStop(0,a);f.addColorStop(1,b);return f;}
function glow(x,y,r,a,b='transparent'){const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,a);f.addColorStop(1,b);g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2);}
function darken(){const v=g.createRadialGradient(W*.53,H*.48,310,W*.5,H*.52,770);v.addColorStop(0,'transparent');v.addColorStop(1,'rgba(3,3,13,.78)');full(v);}

function plate(name,zoom=1,x=360,y=628){
  const img=plates[name];
  const a=anchors[name];
  const scale=Math.max(W/img.width,H/img.height)*zoom;
  const w=img.width*scale,h=img.height*scale;
  const left=Math.min(0,Math.max(W-w,x-w*a[0]));
  const top=Math.min(0,Math.max(H-h,y-h*a[1]));
  g.drawImage(img,left,top,w,h);
}
function filmMotes(t,count){
  for(let i=0;i<count;i++){
    const speed=4+19*rnd(i+501);
    const x=(W+W*rnd(i*17+416)+speed*t)%W;
    const y=H-(H*rnd(i+1100)+speed*t*.34)%H;
    const size=.9+rnd(i+186)*2.1;
    g.fillStyle=`rgba(248,199,152,${(.07+rnd(i+859)*.28)*(.5+.5*Math.cos(t*1.77+i)**2)})`;
    g.fillRect(x,y,size,size*.73);
  }
}
function heading(t,a,b,main,sub=null){
  const p=ease(a,a+.38,t)*(1-ease(b-.28,b,t));if(!p)return;
  g.save();g.globalAlpha=p;
  const shade=g.createLinearGradient(0,70,0,360);shade.addColorStop(0,'rgba(3,8,16,.74)');shade.addColorStop(.46,'rgba(3,8,16,.69)');shade.addColorStop(1,'transparent');
  g.fillStyle=shade;g.fillRect(0,0,W,360);
  text(main,360,216+9*(1-p),'500 57px News','#f6ebd7');
  if(sub)text(sub,360,266,'italic 500 31px News','#c5dddc');
  g.restore();
}

function opening(t){
  const close=ease(3.57,5.02,t);
  const zoom=1.01+.073*ease(0,3.65,t)+close*.31;
  plate('fotograma',zoom,360,628);
  darken();filmMotes(t,125);
  const wake=ease(3.85,4.52,t);
  if(wake>0){
    g.save();g.globalCompositeOperation='screen';
    glow(360,628,144,`rgba(3,187,158,${wake*.31})`);
    ellipse(360,628,35+close*19,35+close*19,`rgba(157,255,212,${wake*.65})`,1.2);g.restore();
  }
  heading(t,.4,3.79,'El cráter dormido');
  heading(t,4.02,5.02,'El lente despierta');
}

function platesSequence(t){
  const beats=[5.03,6.39,7.75,9.04,10.38];
  const idx=beats.findIndex((at,i)=>at<=t&&t<beats[i+1]);
  if(idx<0)return;
  const a=beats[idx],b=beats[idx+1],local=t-a;
  const zoom=[1.12,1.25,1.13,1.16][idx]+ease(0,1.4,local)*.055;
  plate(styleNames[idx],zoom);darken();
  const scan=1-ease(0,.28,local);
  if(scan>.02){
    g.save();g.globalAlpha=scan*.55;
    const rr=48+local*1050;
    ellipse(360,628,rr,rr,'#f8d4a0',2.1);
    glow(360,628,rr+10,'rgba(255,211,129,.19)');g.restore();
  }
  filmMotes(t,61);
  heading(t,a+.06,b-.04,labels[idx]);
}

const curves=[
  {c:'#ffac7b', p:[[360,942],[245,820],[218,661],[96,561]], end:14.38},
  {c:'#9bbaff',p:[[360,942],[523,844],[539,644],[593,420]], end:16.70},
  {c:'#aaf4cf',p:[[360,942],[308,774],[449,557],[361,328],[367,215]], end:19.42},
];

function pathPoints(list){
  const out=[];
  for(let i=0;i<list.length-1;i++){
    const a=list[Math.max(0,i-1)],b=list[i],c=list[i+1],d=list[Math.min(list.length-1,i+2)];
    for(let j=0;j<28;j++){
      const u=j/28, u2=u*u,u3=u2*u;
      out.push(a.map((_,k)=>.5*((2*b[k])+(-a[k]+c[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u2+(-a[k]+3*b[k]-3*c[k]+d[k])*u3)));
    }
  }
  out.push(list.at(-1));return out;
}
const routes=curves.map(e=>({...e,line:pathPoints(e.p)}));
function routeLine(route,p,alpha,dash=false){
  const n=Math.max(1,Math.ceil(route.line.length*clamp(p))),cut=route.line.slice(0,n);
  g.save();g.globalAlpha=alpha;g.beginPath();
  for(const [i,[x,y]] of cut.entries())i?g.lineTo(x,y):g.moveTo(x,y);
  g.strokeStyle=route.c;g.lineWidth=dash?2:4;
  if(dash)g.setLineDash([7,9]);else{g.shadowColor=route.c;g.shadowBlur=16;}
  g.stroke();g.restore();
  if(!dash&&p>.02){const [x,y]=cut.at(-1);glow(x,y,49,route.c);ellipse(x,y,4.4,4.4,null,0,'#fff5cb');}
}

function paths(t){
  const u=ease(10.38,19.95,t);
  plate('fotograma',1.23+.15*u,360,970-70*u);
  full(gradient(H,'rgba(2,11,26,.77)','rgba(4,14,28,.83)'));
  const back=gradient(950,'rgba(3,10,28,.35)','transparent');full(back);
  for(let i=0;i<135;i++){
    const x=rnd(i+623)*W,y=205+rnd(i+989)*825;
    g.fillStyle=`rgba(139,210,227,${.08+.18*rnd(i+794)})`;g.fillRect(x,y,1.7,1.7);
  }
  g.save();g.globalAlpha=ease(10.4,11.46,t)*.18;
  for(let i=0;i<8;i++)ellipse(360,790,54+i*61,28+i*39,'#adecde',1);
  g.restore();
  for(let i=0;i<3;i++){
    const r=routes[i];const a=[11.18,14.24,16.73][i];
    if(t<a)continue;
    const fade=ease(a,a+.34,t);
    routeLine(r,ease(a,a+2.12,t),fade*(1-.72*ease(r.end,r.end+.61,t)),t>r.end);
    if(t>=r.end&&i<2){
      const [x,y]=r.p.at(-1),impact=ease(r.end,r.end+.5,t);
      ellipse(x,y,6+29*impact,6+29*impact,`rgba(255,224,195,${1-impact})`,1.6);
      g.save();g.globalAlpha=.9*ease(r.end,r.end+.22,t);text('×',x,y+8,'500 39px News',r.c);g.restore();
    }
  }
  const swing=1+Math.sin(t*TAU*.92)*.14;
  ellipse(360,942,27*swing,27*swing,'rgba(184,250,225,.45)',2);
  ellipse(360,942,5,5,null,0,'#e7f6c3');
  heading(t,10.84,13.82,'Tres rutas','Una sola señal');
  heading(t,14.09,16.62,'Sin respuesta');
  heading(t,16.82,19.55,'Cielo abierto');
  const flare=ease(19.34,19.72,t)*(1-ease(19.77,20.16,t));
  if(flare>0){glow(366,225,680,`rgba(251,232,184,${flare})`);full(`rgba(248,231,188,${flare*.59})`);}
}

const paper=document.createElement('canvas');paper.width=W;paper.height=H;
const pg=paper.getContext('2d');
const grain=pg.createLinearGradient(0,0,720,1280);grain.addColorStop(0,'#b59164');grain.addColorStop(.21,'#e9d6a9');grain.addColorStop(.56,'#f0dfb9');grain.addColorStop(1,'#ba965f');pg.fillStyle=grain;pg.fillRect(0,0,W,H);
for(let i=0;i<62000;i++){
  const x=rnd(i*3+77)*W,y=rnd(i*5+132)*H;
  const a=(.025+rnd(i*13+460)*.10);
  pg.fillStyle=i%3===1?`rgba(255,249,222,${a})`:`rgba(98,62,26,${a*.75})`;
  pg.fillRect(x,y,rnd(i+815)*2.8+.32,rnd(i*7+50)*1.7+.35);
}
for(let i=0;i<19;i++){
  const x=rnd(i+634)*W,y=rnd(i+323)*H,r=83+rnd(i+164)*179;
  const stain=pg.createRadialGradient(x,y,0,x,y,r);stain.addColorStop(0,i%3===0?'rgba(249,235,189,.23)':'rgba(111,68,40,.12)');stain.addColorStop(1,'transparent');pg.fillStyle=stain;pg.fillRect(x-r,y-r,r*2,r*2);
}

const contours=[
 ['M 219 521 C 209 415 257 353 322 340 Q 393 324 472 367 C 514 404 529 494 487 560 L 475 591 Q 355 650 239 591 Z',0,.95],
 ['M 236 581 L 205 654 L 268 659 L 307 609 M 424 608 L 467 662 L 526 659 L 490 579',.64,1.42],
 ['M 427 359 L 465 281 L 473 287 M 464 279 Q 473 252 490 273 Q 502 289 482 300 Q 467 301 465 279',1.02,1.75],
 ['M 227 462 L 193 450 L 179 535 L 217 548 M 500 453 L 540 442 L 549 531 L 507 556',1.17,1.97],
 ['M 262 537 C 219 488 235 419 288 382 C 347 348 429 367 464 422 C 506 494 466 556 408 580 C 349 603 291 578 262 537 Z',.15,1.15],
 ['M 290 527 C 254 488 260 436 299 407 C 350 372 416 388 446 433 C 469 479 449 528 401 552 C 361 572 311 558 290 527 Z',.34,1.37],
 ['M 318 512 C 291 479 300 443 328 425 C 359 407 398 416 416 446 C 429 477 412 513 386 527 C 363 538 335 530 318 512 Z',.47,1.57],
 ['M 355 459 L 374 454 L 384 469 L 384 485 L 370 497 L 350 490 L 346 475 Z',.71,1.70],
 ['M 174 664 C 229 649 286 666 336 660 C 428 650 466 665 553 657 M 185 675 C 258 675 283 669 309 676 M 403 674 L 526 669',1.40,2.33],
 ['M 359 466 C 435 306 544 322 573 238 M 575 237 L 557 254 M 575 237 L 575 261',1.98,2.87],
 ['M 358 467 C 298 412 235 366 166 383 M 161 374 L 177 391 M 178 371 L 161 391',2.38,3.21],
];
for(let i=0;i<28;i++){
  const a=.13+i*.19;const x=365+Math.cos(a)*126,y=476+Math.sin(a)*105;
  contours.push([`M ${x} ${y} l 11 -8`,1.6+i*.019,1.87+i*.019]);
}
const Ns='http://www.w3.org/2000/svg';
const raw=contours.map(([d,a,b])=>{const svg=document.createElementNS(Ns,'path');svg.setAttribute('d',d);return {p:new Path2D(d),l:svg.getTotalLength(),a,b};});
function ink(time){
  for(const s of raw){const k=ease(s.a,s.b,time);if(k<=0)continue;
    g.setLineDash([Math.max(1,k*s.l),s.l+5]);g.strokeStyle='rgba(63,40,29,.89)';g.lineWidth=s.l>90?2.25:1.65;g.stroke(s.p);
  }
  g.setLineDash([]);
}
function wipeText(content,x,y,color,t,a,b,font='italic 500 44px News'){
  const u=clamp((t-a)/(b-a));if(u<=0)return;
  g.save();g.font=font;const w=g.measureText(content).width;
  g.beginPath();g.rect(x-4,y-90,w*ease(0,1,u)+8,110);g.clip();
  text(content,x,y,font,color,'left');g.restore();
}
function ledger(t){
  const into=ease(19.9,20.39,t);
  g.drawImage(paper,0,0);
  const pan=ease(23.5,27.4,t);
  g.save();g.translate(0, -148*pan);
  g.strokeStyle='rgba(112,69,45,.31)';g.lineWidth=1.1;
  g.beginPath();g.moveTo(104,176);g.lineTo(617,176);g.moveTo(101,702);g.lineTo(612,702);g.stroke();
  wipeText('Cuaderno de campo',108,239,'#513620',t,20.2,21.42,'italic 500 50px News');
  ink(t-20.09);
  const notes=[['Ruta 01 · Detenida en la cresta',23.15],['Ruta 02 · Sin respuesta',24.17],['Ruta 03 · Cruzó el cráter',25.15]];
  for(let i=0;i<3;i++){
    const [label,a]=notes[i];const y=807+i*90;
    const f=ease(a,a+.2,t);g.save();g.globalAlpha=f;
    g.lineWidth=1.3;g.strokeStyle='#68513a';g.strokeRect(109,y-26,21,21);
    g.setLineDash([54*ease(a+.12,a+.53,t),65]);g.beginPath();g.moveTo(108,y-17);g.lineTo(i===2?118:130,y-5);if(i===2)g.lineTo(136,y-32);g.stroke();g.setLineDash([]);
    g.restore();
    wipeText(label,151,y,'#49382c',t,a+.12,a+.95,'italic 500 35px News');
  }
  wipeText('Recibida.',152,1155,'#823d32',t,26.57,27.89,'italic 600 83px News');
  g.save();g.setLineDash([(.1+260*ease(27.9,28.6,t)),300]);g.strokeStyle=t>27.92?'rgba(114,53,46,.85)':'transparent';g.lineWidth=2.7;g.beginPath();g.moveTo(155,1175);g.quadraticCurveTo(287,1189,418,1167);g.stroke();g.restore();
  g.restore();
  const halo=.48*(1-into);if(halo>0)full(`rgba(255,241,206,${halo})`);
}

window.renderFrame=t=>{
  g.setTransform(1,0,0,1,0,0);full('#050a14');
  if(t<5.03)opening(t);
  else if(t<10.38)platesSequence(t);
  else if(t<19.96)paths(t);
  else ledger(t);
  const fading=1-ease(0,.44,t);if(fading>0)full(`rgba(0,0,0,${fading})`);
};
