import * as T from 'three';
import { smootherstep } from './lib/paper-motion.js';
const W=720,H=1280;
const canvas=document.getElementById('c'), overlay=canvas.getContext('2d',{alpha:false});
const render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
render.setSize(W,H,false);render.setPixelRatio(1);
render.outputColorSpace=T.SRGBColorSpace;
render.toneMapping=T.ACESFilmicToneMapping;
render.toneMappingExposure=1.22;
render.shadowMap.enabled=true;
render.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene();const camera=new T.PerspectiveCamera(38,W/H,.05,240);
const PI=Math.PI,TAU=2*PI,V=(x,y,z)=>new T.Vector3(x,y,z);
const sat=x=>Math.min(1,Math.max(0,x));const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,t)=>{const z=sat((t-a)/(b-a));return z*z*(3-2*z);};
const noise=i=>{const b=Math.sin(i*71.37+47.32)*43758.5453;return b-Math.floor(b);};
function box(w,h,d,m,x=0,y=0,z=0){return new T.Mesh(new T.BoxGeometry(w,h,d),m).translateX(x).translateY(y).translateZ(z);}
function mesh(geo,mat,x=0,y=0,z=0){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);return o;}
function shadow(o){o.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true;}});return o;}
function place(o,x,y,z,p=scene){o.position.set(x,y,z);p.add(o);return o;}
function polygon(list){const sh=new T.Shape();list.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();return sh;}
function part(list,mat,edge,depth=.06){return mesh(new T.ExtrudeGeometry(polygon(list),{depth,bevelEnabled:false,curveSegments:4}),[mat,edge]);}
function texture(paint,w=512,h=512){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx;}
function fibers(c,w,h,strength=.13){for(let i=0;i<3900;i++){const x=noise(i+91)*w,y=noise(i+8084)*h;c.fillStyle=i%3===0?`rgba(32,23,12,${strength*.65})`:`rgba(255,241,211,${strength})`;c.fillRect(x,y,noise(i+542)*5+.6,noise(i+19)*1.6+.6);}}
function matte(color,map=null){return new T.MeshStandardMaterial({color,map,roughness:.98,metalness:0});}
function ambient(sky,ground,level){scene.add(new T.HemisphereLight(sky,ground,level));}
function lamp(color,power,pos,scale=12){const l=new T.DirectionalLight(color,power);l.position.copy(pos);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.camera.left=-scale;l.shadow.camera.right=scale;l.shadow.camera.top=scale;l.shadow.camera.bottom=-scale;l.shadow.normalBias=.026;l.shadow.bias=-.0003;l.shadow.radius=3;scene.add(l);return l;}
function lens(t, rows, option={}){
  const entry=rows.find(([a,b])=>t>=a&&t<b);
  if(!entry)return;
  const [a,b,main,small]=entry;
  overlay.save();overlay.globalAlpha=smooth(a,a+.37,t)*(1-smooth(b-.4,b,t));
  const y=option.y||1032;
  if(option.veil){const f=overlay.createLinearGradient(0,y-86,0,y+88);f.addColorStop(0,'transparent');f.addColorStop(.42,'rgba(6,12,22,.72)');f.addColorStop(1,'transparent');overlay.fillStyle=f;overlay.fillRect(0,y-86,W,174);}
  overlay.textAlign='center';overlay.fillStyle=option.color||'#f7e7c9';overlay.font=`500 ${option.size||48}px News`;
  overlay.fillText(main,W/2,y);
  if(small){overlay.font='500 25px News';overlay.fillStyle=option.alt||'#99cfcd';overlay.fillText(small,W/2,y+41);}
  overlay.restore();
}
function stars(count,color,scale=35){const vertices=[];for(let i=0;i<count;i++){const a=noise(i+84)*TAU,e=mix(-.14,1,noise(i+300));const r=mix(scale,scale*2,noise(i+44));vertices.push(Math.cos(a)*r,r*e,Math.sin(a)*r)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));return new T.Points(geo,new T.PointsMaterial({size:.049,color,transparent:true,opacity:.8,sizeAttenuation:true,depthWrite:false}));}

function paperWorld(){
  scene.background=new T.Color('#42554d');
  ambient('#fbefdd','#7796a4',2.15);
  const key=lamp('#ffd3a1',3.3,V(-8,9,5));
  const edge=matte('#9b6d45'), cream=matte('#e8c993'), brown=matte('#513926');
  const pale=matte('#f3dbab'), teal=matte('#327f7c'), darkTeal=matte('#124e55');
  const coral=matte('#b75241'), slate=matte('#335365'), yellow=matte('#e0ab59');
  const mist=matte('#a5c3ae'), reed=matte('#777748');
  const water=texture((c,w,h)=>{
    const k=c.createLinearGradient(0,0,w,h);k.addColorStop(0,'#245d65');k.addColorStop(.62,'#568d87');k.addColorStop(1,'#8eaf96');c.fillStyle=k;c.fillRect(0,0,w,h);
    for(let i=0;i<93;i++){const x=noise(i+84)*w,y=noise(i+3000)*h,l=18+43*noise(i+31);c.strokeStyle=i%8===0?'#b7ccaa':'rgba(173,219,192,.3)';c.lineWidth=1.15;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.46,y-4,x+l,y);c.stroke();}
    for(let i=0;i<7;i++){c.strokeStyle=`rgba(203,230,179,${.43-i*.04})`;c.beginPath();c.ellipse(w*.48,h*.46,60+i*15,88+i*16,-.28,.15,5.13);c.stroke();}fibers(c,w,h,.29);
  },640,800);
  const wood=texture((c,w,h)=>{c.fillStyle='#584735';c.fillRect(0,0,w,h);for(let i=0;i<70;i++){const y=noise(i+91)*h,x=noise(i+12)*w;c.lineWidth=1+i%4;c.strokeStyle=i%3?'rgba(25,19,15,.33)':'rgba(224,179,125,.18)';c.beginPath();c.moveTo(-20,y);c.bezierCurveTo(x,y+18,x+40,y-22,w+20,y+3);c.stroke();}fibers(c,w,h);},640,640);
  const coverTx=texture((c,w,h)=>{
    c.fillStyle='#2a625e';c.fillRect(0,0,w,h);fibers(c,w,h,.2);c.strokeStyle='#dfb876';c.lineWidth=4;c.strokeRect(38,46,w-76,h-92);c.lineWidth=1.5;c.strokeRect(52,61,w-104,h-122);
    for(let i=0;i<7;i++){c.beginPath();c.ellipse(w/2,h*.44,156-i*9,151-i*9,0,0,TAU);c.strokeStyle=`rgba(237,197,121,${.86-i*.09})`;c.stroke();}
    c.fillStyle='#f2d6a0';c.textAlign='center';c.font='44px Georgia';c.fillText('El faro',w/2,h*.74);c.font='23px Georgia';c.fillText('de papel',w/2,h*.79);
    c.fillStyle='#e7b568';c.beginPath();c.moveTo(w/2-23,h*.52);c.lineTo(w/2-11,h*.38);c.lineTo(w/2+11,h*.38);c.lineTo(w/2+23,h*.52);c.fill();c.fillStyle='#da8163';c.beginPath();c.moveTo(w/2-30,h*.38);c.lineTo(w/2,h*.35);c.lineTo(w/2+30,h*.38);c.fill();
    c.fillStyle='#c4d7b0';c.fillRect(w/2-81,h*.537,161,4);
  },512,680);
  const page=box(13.5,.36,16.7,cream,0,-.26,0), plane=mesh(new T.PlaneGeometry(13.22,16.38),matte('#ffffff',water),0,-.052,0);
  plane.rotation.x=-PI/2;plane.castShadow=false;plane.receiveShadow=true;scene.add(plane,shadow(page));
  for(let i=0;i<9;i++)scene.add(shadow(box(13.64,.024,16.8,i%3===0?edge:pale,0,-.082-i*.036,0)));
  const table=mesh(new T.PlaneGeometry(130,130),matte('#c1af9b',wood),0,-.58,0);table.rotation.x=-PI/2;table.receiveShadow=true;scene.add(table);
  const cover=new T.Group();place(cover,-6.81,-.008,0);
  const topCover=box(13.7,.14,16.9,[darkTeal,darkTeal,matte('#ffffff',coverTx),teal,darkTeal,darkTeal],6.85,.017,0);cover.add(shadow(topCover));
  const folded=[];
  function stand(x,z,outline,front,at,len, yaw=0, depth=.055){
    const root=new T.Group();root.rotation.y=yaw;place(root,x,.015,z);
    const h=new T.Group();root.add(h);h.add(shadow(part(outline,front,edge,depth)));folded.push({h,at,len});return h;
  }
  const coastColors=[matte('#365e56'),matte('#55795f'),matte('#799473'),matte('#aeb481'),matte('#b9b787')];
  for(let layer=0;layer<5;layer++){
    const factor=1-layer*.101;
    const shape=[[-4.3,0],[-4.02,.36],[-3.2,.63],[-2.22,1.19],[-1.04,1.47],[.07,1.7],[1.14,1.58],[2.18,1.21],[2.83,1.05],[3.74,.52],[4.1,0]].map(([x,y])=>[x*factor,y*(1+layer*.15)]);
    const h=stand(-.25+layer*.23,-2.95-layer*.50,shape,coastColors[layer],3.05+layer*.38,1.15,-.13+layer*.032,.09);
    for(let j=0;j<10;j++){
      const x=-2.9+noise(j*13+layer*400)*5.9,y=.1+noise(j*72+layer*800)*.24;
      const mark=box(.27+noise(j)*.27,.023,.017,j%3===0?pale:teal,x,y,.106);mark.rotation.z=.12*(noise(j+6)-.5);h.add(mark);
    }
  }
  for(let i=0;i<15;i++){
    const x=-3.9+noise(i+562)*7.62,z=-2.61+noise(i+101)*2.8;
    const w=.22+noise(i+272)*.41, h=.11+noise(i+1020)*.29;
    const dune=stand(x,z,[[-w,0],[-w*.65,h*.55],[-w*.24,h],[w*.40,h*.89],[w*.71,h*.57],[w,0]],i%2===0?cream:coastColors[3],4.15+noise(i+112)*1.7,.85,-.13+noise(i+875)*.25);
    dune.add(box(w*.64,.023,.016,i%2===0?pale:teal,0,h*.55,.065));
  }
  for(let i=0;i<38;i++){
    const x=mix(-6.35,6.35,noise(i+311)),z=mix(-6.5,7.2,noise(i+416));
    if(Math.abs(x)<4.2&&z>-3.3&&z<2.6)continue;
    const w=.52+1.05*noise(i+62),h=.13+.22*noise(i+827);
    stand(x,z,[[-w,0],[-w*.66,h*.31],[-w*.32,h*.7],[0,h],[w*.31,h*.97],[w*.64,h*.44],[w,0]],i%3===0?mist:i%2===0?teal:darkTeal,2.58+noise(i+432)*1.4,.87,-.19+noise(i+73)*.4,.029);
  }
  for(let i=0;i<16;i++){
    const side=i%2?-1:1,x=side*(2+noise(i+604)*2.3),z=-2.65+noise(i+65)*4.8;
    const tall=.26+noise(i+55)*.62,w=.17+noise(i+89)*.19;
    stand(x,z,[[-w,0],[-w*.8,tall*.54],[-w*.2,tall],[w*.27,tall*.76],[w*.63,tall*.49],[w,0]],i%4===0?coral:i%3===0?yellow:reed,5.33+noise(i+77)*1.65,.97);
  }
  const homeColors=[coral,cream,slate,yellow];
  for(let i=0;i<7;i++){
    const x=-2.8+(i%4)*1.36,z=-1.07-Math.floor(i/4)*1.11;
    if(i===3)continue;
    const h=stand(x,z,[[-.39,0],[-.39,.56],[0,.87],[.39,.56],[.39,0]],homeColors[i%4],5.74+i*.23,1.08,(-1)**i*.2,.07);
    h.add(part([[-.46,.54],[0,.92],[.46,.54],[.39,.48],[0,.8],[-.39,.48]],i%2?darkTeal:slate,edge,.02).translateZ(.08));
    h.add(box(.17,.22,.035,pale,-.13,.32,.112),box(.17,.22,.035,pale,.14,.32,.112),box(.14,.21,.035,brown,.03,.108,.112));
  }
  const tower=stand(.78,-2.0,[[-.58,0],[-.40,3.25],[.40,3.25],[.58,0]],pale,7.32,1.84,-.14,.16);
  const sideWall=part([[-.36,0],[-.25,3.25],[.25,3.25],[.36,0]],cream,edge,.08);sideWall.rotation.y=PI/2;place(sideWall,0,0,.075,tower);
  for(let i=0;i<3;i++){
    const y=.52+i*.9, wi=.55-y*.04;
    const strip=part([[-wi,y],[wi,y],[wi-.026,y+.39],[-wi+.026,y+.39]],coral,edge,.018);place(strip,0,0,.168,tower);
  }
  tower.add(box(.17,.34,.054,brown,.02,.25,.19),box(.13,.16,.052,brown,-.03,1.42,.19),box(.16,.15,.052,brown,.043,2.43,.19));
  tower.add(shadow(part([[-.67,3.22],[.67,3.22],[.67,3.34],[-.67,3.34]],brown,edge,.26)));
  const bulbMat=new T.MeshStandardMaterial({color:'#f4cf90',emissive:'#ffa854',emissiveIntensity:.11,roughness:1});
  tower.add(box(.74,.53,.32,bulbMat,0,3.63,.09));
  for(let x of [-.38,-.2,.2,.38])tower.add(box(.038,.61,.035,slate,x,3.62,.28));
  const roof=part([[-.56,3.9],[0,4.32],[.56,3.9]],coral,edge,.40);place(roof,0,0,-.09,tower);
  const fixture=new T.Group();place(fixture,0,3.60,.22,tower);
  const beamGeo=new T.ConeGeometry(1.25,6.4,32,1,true);beamGeo.rotateX(-PI/2);beamGeo.translate(0,0,3.2);
  const beam=mesh(beamGeo,new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{power:{value:0}},vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 v; uniform float power; void main(){float f=clamp(v.z/6.4,0.,1.);gl_FragColor=vec4(1.,.82,.49,power*pow(1.-f,1.25)*.25);}' }));fixture.add(beam);
  const boat=new T.Group();place(boat,3.2,.19,6.1);
  const hull=part([[-.86,0],[-.66,-.28],[.56,-.28],[.91,0]],coral,edge,.17);boat.add(hull);
  const sail=part([[.02,.11],[.02,1.43],[.78,.12]],pale,edge,.041);boat.add(sail);
  boat.add(box(.045,1.58,.068,brown,-.02,.72,0),part([[-.07,.16],[-.1,1.16],[-.55,.16]],yellow,edge,.026));
  const wake=new T.Group();scene.add(wake);for(let i=0;i<5;i++){const mark=mesh(new T.RingGeometry(.26+i*.13,.28+i*.13,28,1,PI*.06,PI*.88),new T.MeshBasicMaterial({color:'#a9dbbf',transparent:true,opacity:.75-i*.11,side:T.DoubleSide,depthWrite:false}));mark.rotation.x=-PI/2;mark.position.y=-.042;wake.add(mark);}
  const glow=new T.PointLight('#ffc26e',0,5,2);fixture.add(glow);
  return function(t){
    const flip=smootherstep(.49,3.16,t);cover.rotation.z=flip*2.92;cover.visible=flip<.997;
    for(const {h,at,len} of folded){const u=sat((t-at)/len),b=smootherstep(0,1,u),spring= Math.sin(u*PI*2.5)*.095*Math.sin(u*PI);h.rotation.x=-PI/2*(1-b)+spring;h.visible=t>at-.03;}
    const wakeTime=smooth(11.5,19.6,t);
    boat.visible=t>9.8;wake.visible=t>10.4;
    boat.position.x=3.53-4.5*wakeTime;boat.position.z=5.95-1.71*wakeTime;boat.position.y=.22+.024*Math.sin(t*4.2);
    boat.rotation.z=.056*Math.sin(t*3.3);boat.rotation.y=-.1-.38*wakeTime;wake.position.set(boat.position.x+.74,-.003,boat.position.z+.16);wake.rotation.y=-1.1;
    const firstLight=smooth(10.2,11.6,t), steer=smooth(15.05,17.8,t);
    const heading=Math.atan2(boat.position.x-.78,boat.position.z+2)+.14;
    fixture.rotation.y=mix(-.92+1.74*smooth(11.1,16.9,t),heading,steer);fixture.rotation.x=.32;beam.material.uniforms.power.value=firstLight;
    bulbMat.emissiveIntensity=.11+firstLight*3.1;glow.intensity=firstLight*6;key.intensity=2.9-1.7*smooth(11.4,19,t);
    const shots=t<3.16 ? [V(1.2+flip,19-4*flip,7+4*flip),V(-.65,0,-.34)] : t<7.62 ? [V(5.1+1.2*smooth(3.16,7.62,t),14-3*smooth(3.16,7.62,t),12-1.2*smooth(3.16,7.62,t)),V(.05,.08,-.65)] : t<11.65 ? [V(4.1-.8*smooth(7.62,11.65,t),8.7-.8*smooth(7.62,11.65,t),9.4-.6*smooth(7.62,11.65,t)),V(.55,1.65,-1.03)] : t<15.9 ? [V(boat.position.x+2.20,4.5,boat.position.z+4.1),V(boat.position.x-.24,.61,boat.position.z-.72)] : [V(5.9-1.65*smooth(15.9,20,t),12.4+.75*smooth(15.9,20,t),13.5+1.8*smooth(15.9,20,t)),V(.12,.51,-.54)];
    camera.position.copy(shots[0]);camera.lookAt(shots[1]);
    return () => lens(t,[[16.28,20.1,'El faro de papel']],{veil:true,y:1107,size:56});
  };
}

function signalWorld(){
  render.toneMappingExposure=1.07;
  scene.background=new T.Color('#080e22');
  scene.fog=new T.FogExp2('#17253f',.024);
  ambient('#a6c7ff','#6b332e',1.24);
  const cold=lamp('#96bdff',2.65,V(3,9,-7),13);
  const warm=new T.DirectionalLight('#ffbd83',2.38);warm.position.set(-7,4,7);scene.add(warm);
  const rim=new T.DirectionalLight('#77f1ed',1.5);rim.position.set(6,2,3);scene.add(rim,stars(930,'#dee9ff',32));
  const sky=new T.Mesh(new T.SphereGeometry(109,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    uniforms:{},vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 dir; void main(){vec3 p=normalize(dir);float h=max(p.y,0.);vec3 base=mix(vec3(.11,.145,.22),vec3(.012,.021,.055),1.-exp(-h*6.));float cloud=exp(-abs(p.y-.11)*16.)*(.58+.42*sin(p.x*9.+1.));gl_FragColor=vec4(base+cloud*vec3(.068,.024,.012),1.);}' }));scene.add(sky);
  const planet=mesh(new T.SphereGeometry(11,48,32),new T.MeshStandardMaterial({color:'#a66d73',roughness:1}),-17,13,-62);scene.add(planet);
  const planetRing=mesh(new T.RingGeometry(12.4,18.1,100,2),new T.MeshBasicMaterial({color:'#be9b98',transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false}),-17,13,-62);planetRing.rotation.set(1.15,.21,.29);scene.add(planetRing);
  function terrain(x,z){
    const d=Math.hypot(x*.87,z+2.7);
    const apron=.29*Math.sin(x*.82+z*.66)+.17*Math.sin(z*2.2-x*1.2)+.13*Math.sin(x*3.5+z*2.7);
    const corridor=smooth(1.8,7.4,Math.abs(x))*(.35+.65*smooth(4,8,z))+(1-smooth(-3.5,.6,z))*.86;
    const ridge=Math.exp(-((d-9.3)**2)/6.7)*(1.85+.78*Math.sin(x*1.37)+.54*Math.sin(z*2.1))*Math.min(1,corridor);
    const afar=smooth(14,31,d)*(1.32+2.9*Math.abs(Math.sin(x*.112+z*.14)));
    return apron+ridge+afar-.28;
  }
  const base=new T.PlaneGeometry(140,140,122,122);base.rotateX(-PI/2);
  const pos=base.getAttribute('position');const colors=[];
  const ash=new T.Color('#233345'), mineral=new T.Color('#57404a'), paleRock=new T.Color('#70554f');
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i), y=terrain(x,z);
    pos.setY(i,y);const color=ash.clone().lerp(mineral,sat(.43+.29*Math.sin(x*.42+z*.21)+.25*noise(i))).lerp(paleRock,sat(y*.095));colors.push(color.r,color.g,color.b);
  }
  base.setAttribute('color',new T.Float32BufferAttribute(colors,3));base.computeVertexNormals();
  const land=mesh(base,new T.MeshStandardMaterial({vertexColors:true,roughness:.98,flatShading:true}));land.receiveShadow=true;scene.add(land);
  const rocks=[matte('#453e4b'),matte('#605054'),matte('#545461'),matte('#715450')];
  for(let i=0;i<170;i++){
    const x=mix(-32,32,noise(i*3+111)),z=mix(-48,29,noise(i*5+691));if(Math.hypot(x,z)<2.75||(z>0&&z<12&&Math.abs(x)<4.65))continue;
    const r=.13+noise(i+991)**3*.98;
    const rock=mesh(new T.IcosahedronGeometry(r,i%3===0?1:0),rocks[i%4],x,terrain(x,z)+r*.24,z);rock.scale.set(1.3,.45+noise(i+488)*.6,1);rock.rotation.set(i*.35,i*1.3,i*1.54);if(Math.hypot(x,z)<10)shadow(rock);scene.add(rock);
  }
  const probe=new T.Group();place(probe,0,0,0);
  const shell=new T.MeshStandardMaterial({color:'#d1aa78',roughness:.38,metalness:.29});
  const trim=new T.MeshStandardMaterial({color:'#363f50',roughness:.31,metalness:.48});
  const alloy=new T.MeshStandardMaterial({color:'#9d735a',roughness:.33,metalness:.42});
  const accent=new T.MeshStandardMaterial({color:'#60ffe8',emissive:'#19ffd9',emissiveIntensity:.9,roughness:.26});
  const glass=new T.MeshPhysicalMaterial({color:'#103d58',metalness:.10,roughness:.115,clearcoat:1,clearcoatRoughness:.1,emissive:'#08cba8',emissiveIntensity:.2});
  const black=new T.MeshStandardMaterial({color:'#0b1723',roughness:.53,metalness:.13});
  const suit=new T.MeshStandardMaterial({color:'#a98357',roughness:.48,metalness:.32});
  const shellBody=mesh(new T.IcosahedronGeometry(1.44,2),shell,0,1.85,0);shellBody.scale.set(1,.96,.84);probe.add(shadow(shellBody));
  const prefix=new T.Group();place(prefix,0,1.88,1.06,probe);
  let ring=mesh(new T.CylinderGeometry(1.04,1.16,.27,12),trim,0,0,0);ring.rotation.x=PI/2;prefix.add(shadow(ring));
  const tor=(r,w,mat,z,segments=60)=>mesh(new T.TorusGeometry(r,w,11,segments),mat,0,0,z);
  prefix.add(tor(.95,.07,alloy,.15,12),tor(.80,.044,trim,.196),tor(.70,.048,accent,.227),tor(.63,.082,black,.231));
  const eyeball=mesh(new T.SphereGeometry(.63,48,30),glass,0,0,.215);eyeball.scale.z=.31;prefix.add(eyeball);
  const aperture=new T.Group();place(aperture,0,0,.408,prefix);
  for(let i=0;i<9;i++){
    const blade=part([[.02,0],[.29,-.12],[.52,-.10],[.57,.21],[.43,.36],[.18,.23]],trim,black,.018);blade.rotation.z=i*TAU/9;aperture.add(blade);
  }
  const iris=tor(.232,.024,accent,.414,60);prefix.add(iris);
  const diagram=new T.Group();place(diagram,0,0,0,probe);
  const lineInk=new T.LineBasicMaterial({color:'#b2f7ff',transparent:true,opacity:.75});
  const lensPlane=new T.MeshBasicMaterial({color:'#0c3976',transparent:true,opacity:.82});
  diagram.add(mesh(new T.CircleGeometry(.679,48),lensPlane,0,1.88,1.49));
  for(let i=0;i<8;i++){
    const geometry=new T.BufferGeometry();const vertices=[];
    const r=.066+i*.079;
    for(let j=0;j<=72;j++){const a=j/72*TAU;vertices.push(Math.cos(a)*r,1.88+Math.sin(a)*r,1.497);}
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));diagram.add(new T.Line(geometry,lineInk));
  }
  for(let i=0;i<12;i++){
    const a=i*TAU/12;
    const geometry=new T.BufferGeometry().setFromPoints([V(Math.cos(a)*.08,1.88+Math.sin(a)*.08,1.499),V(Math.cos(a)*.644,1.88+Math.sin(a)*.644,1.499)]);
    diagram.add(new T.Line(geometry,lineInk));
  }
  const diamond=mesh(new T.IcosahedronGeometry(.42,1),new T.MeshPhysicalMaterial({color:'#abd7ff',roughness:.12,metalness:.22,clearcoat:1,flatShading:true,emissive:'#5f74e6',emissiveIntensity:.34}),0,1.88,1.48);diamond.scale.z=.58;probe.add(diamond);
  for(let i=0;i<12;i++){
    const a=i*TAU/12;prefix.add(mesh(new T.CylinderGeometry(.037,.037,.04,8),suit,Math.cos(a)*.91,Math.sin(a)*.91,.20).rotateX(PI/2));
  }
  for(const side of [-1,1]){
    const pod=box(.34,1.37,.83,trim,side*1.29,1.92,.04);pod.rotation.z=side*.14;probe.add(shadow(pod));
    for(let i=0;i<4;i++)probe.add(box(.055,.15,.038,accent,side*(1.22+.037*i),1.84+i*.19,.483));
    const leg=box(.22,.82,.28,alloy,side*.97,.53,.15);leg.rotation.z=side*.32;probe.add(shadow(leg));
    probe.add(shadow(box(.61,.24,.95,trim,side*1.14,.09,.31)));
    const support=box(.20,.74,.22,trim,side*.72,.56,-.6);support.rotation.x=-.28;probe.add(shadow(support));
    probe.add(shadow(box(.49,.19,.61,alloy,side*.74,.08,-.69)));
  }
  const mast=mesh(new T.CylinderGeometry(.031,.056,.73,10),alloy,.37,3.17,-.22);mast.rotation.z=-.23;probe.add(shadow(mast));
  const receiver=mesh(new T.IcosahedronGeometry(.13,1),accent,.452,3.525,-.22);probe.add(receiver);
  const optic=new T.PointLight('#45ffe6',0,8,2);place(optic,0,1.88,1.37,probe);
  const antennaGlow=new T.PointLight('#a8ddff',0,5,2);place(antennaGlow,.45,3.65,-.21,probe);
  const signal=new T.Group();scene.add(signal);
  const rippleGeo=new T.TorusGeometry(1,.015,6,96);
  for(let i=0;i<6;i++){
    const ring=mesh(rippleGeo,new T.MeshBasicMaterial({color:i%2?'#bd8ff6':'#83fff0',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));ring.rotation.x=PI/2;signal.add(ring);
  }
  const ray=mesh(new T.CylinderGeometry(.045,.13,40,24,1,true),new T.MeshBasicMaterial({color:'#6cf9ea',transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),.452,23.525,-.22);signal.add(ray);
  const driftGeo=new T.BufferGeometry();const points=new Float32Array(82*3);driftGeo.setAttribute('position',new T.BufferAttribute(points,3));
  const motes=new T.Points(driftGeo,new T.PointsMaterial({color:'#ffc18f',size:.045,opacity:.5,transparent:true,depthWrite:false}));scene.add(motes);
  const modes=[['#dc9b65','#533644','#f18641','#ffd5a4',.3,.57],['#e6d9ca','#455269','#826eab','#96bafd',.31,.12],['#24567b','#112438','#63b9bf','#8cffee',.5,.65],['#86669c','#32335d','#a25d98','#d9adff',.24,.55],['#d1aa78','#363f50','#9d735a','#63ffe3',.38,.29]];
  const surfaces=modes.map((_,mode)=>texture((ctx,w,h)=>{
    ctx.fillStyle=['#bb8267','#fff1d2','#a8c7d7','#e8dcf9','#ead5ae'][mode];ctx.fillRect(0,0,w,h);
    for(let i=0;i<500;i++){
      const x=noise(i+31)*w,y=noise(i+226)*h,r=2+noise(i*12+412)*7;
      ctx.beginPath();
      if(mode===0){ctx.fillStyle=i%3?'#8b9568':'#8d5c4d';ctx.globalAlpha=.35;ctx.ellipse(x,y,r*1.65,r,.31,0,TAU);ctx.fill();}
      else if(mode===1&&i%4===0){ctx.strokeStyle='#8d7470';ctx.globalAlpha=.39;ctx.lineWidth=.9;ctx.moveTo(x-r,y);ctx.lineTo(x+r*.6,y-r);ctx.lineTo(x+r*2.1,y+r*.83);ctx.stroke();}
      else if(mode===2&&i<31){ctx.strokeStyle='#f5fbf3';ctx.globalAlpha=i%5===0?.62:.26;ctx.lineWidth=1.6;ctx.moveTo(i*w/30,0);ctx.lineTo(i*w/30,h);ctx.moveTo(0,i*h/30);ctx.lineTo(w,i*h/30);ctx.stroke();}
      else if(mode===3&&i<64){ctx.fillStyle=i%3?'#f7e8fe':'#5d4a88';ctx.globalAlpha=.39;ctx.moveTo(x,y);ctx.lineTo(x+r*7,y-r*3);ctx.lineTo(x+r*3,y+r*6);ctx.fill();}
      else if(mode===4){ctx.fillStyle=i%2?'#fbefd7':'#806f68';ctx.globalAlpha=.19;ctx.fillRect(x,y,r*.88,1);}
    }
  }));
  shell.map=surfaces[4];
  let previousMode=4;
  return function(t){
    const wake=smooth(4.58,7.9,t),end=smooth(13.05,19.8,t);
    const mode=t<8.55?4:t<9.57?0:t<10.58?1:t<11.61?2:t<12.69?3:4;
    const [skin,edge,metal,light,rough,metalness]=modes[mode];
    if(mode!==previousMode){shell.map=surfaces[mode];previousMode=mode;}
    diagram.visible=mode===2;diamond.visible=mode===3;diamond.rotation.set(t*.34,t*.74,t*.64);
    shell.color.set(skin);shell.roughness=rough;shell.metalness=metalness;trim.color.set(edge);alloy.color.set(metal);accent.color.set(light);accent.emissive.set(light);optic.color.set(light);
    accent.emissiveIntensity=.07+wake*(1.3+.24*Math.sin(t*4));glass.emissiveIntensity=.04+wake*.65;optic.intensity=8*wake;antennaGlow.intensity=end*9;
    for(let i=0;i<aperture.children.length;i++){const a=i*TAU/9;const blade=aperture.children[i];blade.position.set(Math.cos(a+.33)*.13*wake,Math.sin(a+.33)*.13*wake,0);blade.rotation.z=a+wake*.60;blade.scale.setScalar(1-.15*wake);}
    iris.visible=wake>.16;iris.scale.setScalar(.56+.44*wake+.035*Math.sin(t*3.2));
    const progress=smooth(15.62,18.34,t);
    ray.material.opacity=.26*progress*(.81+.19*Math.sin(t*7.1));ray.scale.set(1,.014+.986*progress,1);ray.position.y=3.525+20*ray.scale.y;
    signal.children.slice(0,6).forEach((r,i)=>{const age=(t-15.62-i*.34)/1.82;const u=sat(age);r.visible=age>0&&age<1;r.scale.setScalar(.18+u*5.9);r.position.set(.452,3.52+u*4.9,-.22);r.material.opacity=.78*(1-u)**1.65;});
    for(let i=0;i<82;i++){
      const a=noise(i+360)*TAU;const r=noise(i+41)*13;points[i*3]=Math.sin(a)*r+Math.sin(t*.66+i)*.14;
      points[i*3+1]=.15+((noise(i+580)*5+t*(.12+.13*noise(i+11)))%5);points[i*3+2]=Math.cos(a)*r+Math.sin(t*.32+i)*.22;
    }
    driftGeo.attributes.position.needsUpdate=true;
    cold.intensity=mode===2?3.1:2.2+end*.51;
    let eye,target;
    if(t<4.18){const u=smooth(0,4.18,t);eye=V(mix(8.8,4.15,u),mix(8.2,4.02,u),mix(18.9,11.84,u));target=V(-.4,mix(3.15,2.4,u),-1.35);}
    else if(t<8.55){const u=smooth(4.18,8.55,t);eye=V(mix(2.72,.38,u),mix(2.64,2.02,u),mix(8.15,6.13,u));target=V(0,1.89,.78);}
    else if(t<12.69){const u=smooth(8.55,12.69,t);eye=V(.28-.53*u,2.02-.21*u,5.99-.33*u);target=V(0,1.89,1.07);}
    else if(t<16.2){const u=smooth(12.69,16.2,t);eye=V(-4.3+1.37*u,3.75+.50*u,7.3+1.2*u);target=V(0,1.9+.47*u,.05);}
    else{const u=smooth(16.2,20,t);eye=V(-5.28-3.75*u,6.4+3.5*u,14+7.1*u);target=V(.1,3.3+1.32*u,-.55);}
    camera.position.copy(eye);camera.lookAt(target);
    return ()=>lens(t,[[.48,3.85,'El cráter dormido'],[8.53,9.57,'Cobre'],[9.57,10.58,'Cerámica'],[10.58,11.61,'Cianotipo'],[11.61,12.69,'Cristal'],[16.3,20.1,'La primera señal']],{veil:true,y:1032,size:54});
  };
}

const chosen=new URLSearchParams(location.search).get('scene');
const update=chosen==='faro'?paperWorld():signalWorld();
window.ready=document.fonts.load('500 54px News');
window.renderFrame=t=>{
  const draw=update(t);
  render.render(scene,camera);
  overlay.drawImage(render.domElement,0,0,W,H);
  const vignette=overlay.createRadialGradient(W/2,H*.46,355,W/2,H*.49,735);
  vignette.addColorStop(0,'transparent');vignette.addColorStop(1,chosen==='faro'?'rgba(33,21,13,.24)':'rgba(1,5,17,.45)');
  overlay.fillStyle=vignette;overlay.fillRect(0,0,W,H);draw();
};
window.graphics=()=>{
  const context=render.getContext();const ext=context.getExtension('WEBGL_debug_renderer_info');
  return ext?context.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL';
};
