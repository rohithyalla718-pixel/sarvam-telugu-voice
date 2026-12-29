import * as THREE from 'three';
/* ANVI — THE LITTLE LIGHT. Genuine procedural 3D lantern (no image/billboard).
   Components: lathe glass body, inner light, brass cap/base/handle, face,
   botanical vine, glowing leaf emblem, teal ribbon, ornament + tassel. */
const EXPR={
 idle:{eye:1,mouth:.45,tilt:0,glow:1,sway:1,arc:0},
 greeting:{eye:.25,mouth:1,tilt:.07,glow:1.3,sway:2,arc:1},
 listening:{eye:1.08,mouth:.3,tilt:-.09,glow:1.08,sway:.6,arc:0},
 thinking:{eye:.8,mouth:.15,tilt:.1,glow:.95,sway:.5,arc:0,pulse:1},
 thoughtful:{eye:.8,mouth:.2,tilt:.1,glow:.95,sway:.5,arc:0,pulse:1},
 speaking:{eye:1,mouth:.8,tilt:0,glow:1.15,sway:1,arc:0,talk:1},
 happy:{eye:.2,mouth:1,tilt:-.05,glow:1.35,sway:2,arc:1,bounce:1},
 joyful:{eye:.2,mouth:1,tilt:-.05,glow:1.35,sway:2,arc:1,bounce:1},
 curious:{eye:1.2,mouth:.55,tilt:.13,glow:1.15,sway:.8,arc:0},
 comforting:{eye:.45,mouth:.5,tilt:-.04,glow:1.05,sway:.5,arc:.6},
 working:{eye:.9,mouth:.2,tilt:.05,glow:1.1,sway:.4,arc:0,focus:1},
 error:{eye:.75,mouth:-.4,tilt:-.07,glow:.8,sway:.4,arc:0},
 sleepy:{eye:.15,mouth:.25,tilt:.06,glow:.7,sway:.4,arc:.5},
 goodbye:{eye:.3,mouth:.8,tilt:.09,glow:.9,sway:2,arc:1},
 welcome:{eye:.35,mouth:.9,tilt:.05,glow:1.25,sway:1.6,arc:1}};
let pointer={x:0,y:0},pointerAt=0;
addEventListener('pointermove',e=>{pointer.x=(e.clientX/innerWidth-.5)*2;pointer.y=(e.clientY/innerHeight-.5)*2;pointerAt=performance.now()},{passive:true});
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

function canvasTex(draw,w=256,h=256){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const fabricTex=canvasTex((g,w,h)=>{g.fillStyle='#14554d';g.fillRect(0,0,w,h);
 for(let i=0;i<w;i+=4){g.fillStyle=i%8?'#ffffff14':'#00000022';g.fillRect(i,0,2,h)}
 for(let j=0;j<h;j+=4){g.fillStyle=j%8?'#ffffff10':'#0000001c';g.fillRect(0,j,w,2)}});
fabricTex.repeat.set(3,3);
const brassTex=canvasTex((g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);
 gr.addColorStop(0,'#6d4a22');gr.addColorStop(.35,'#c9974f');gr.addColorStop(.55,'#8a5f2c');gr.addColorStop(.8,'#e0b56d');gr.addColorStop(1,'#6d4a22');
 g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(40,22,8,${Math.random()*.16})`;g.fillRect(Math.random()*w,Math.random()*h,2,1)}});

function leafShape(s=1){const sh=new THREE.Shape();sh.moveTo(0,-.5*s);
 sh.bezierCurveTo(.42*s,-.25*s,.42*s,.28*s,0,.55*s);sh.bezierCurveTo(-.42*s,.28*s,-.42*s,-.25*s,0,-.5*s);return sh}
function leafMesh(mat,s=1){const m=new THREE.Mesh(new THREE.ShapeGeometry(leafShape(s),24),mat);
 const vein=new THREE.Mesh(new THREE.CylinderGeometry(.012*s,.012*s,.92*s,6),mat);vein.position.z=.004;m.add(vein);return m}

export function buildAnvi(){
 const root=new THREE.Group();root.name='AnviLittleLight';
 const brass=new THREE.MeshPhysicalMaterial({map:brassTex,color:0xe6bd7d,metalness:.88,roughness:.38,clearcoat:.25,clearcoatRoughness:.5});
 const brassDark=new THREE.MeshPhysicalMaterial({map:brassTex,color:0xb98a4e,metalness:.86,roughness:.46,clearcoat:.18,clearcoatRoughness:.6});
 // Frosted ivory-amber glass: high roughness + transmission + attenuation = soft diffusion, not hard plastic
 const glass=new THREE.MeshPhysicalMaterial({color:0xffd9a3,metalness:0,roughness:.62,transparent:true,opacity:.94,
   transmission:.22,thickness:1.35,ior:1.42,attenuationColor:new THREE.Color(0xffb35c),attenuationDistance:.85,
   emissive:0xff9a3d,emissiveIntensity:.62,sheen:.7,sheenColor:new THREE.Color(0xffd9a0),sheenRoughness:.8,
   clearcoat:.22,clearcoatRoughness:.75,specularIntensity:.55,side:THREE.DoubleSide,depthWrite:false});
 const coreMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  uniforms:{uColor:{value:new THREE.Color(0xff9a34)},uGlow:{value:1}},
  vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec3 vN;varying vec3 vV;uniform vec3 uColor;uniform float uGlow;void main(){float f=pow(abs(dot(normalize(vN),normalize(vV))),1.35);gl_FragColor=vec4(uColor,f*.88*uGlow);}'});
 const fabric=new THREE.MeshPhysicalMaterial({map:fabricTex,color:0x2a8574,roughness:.95,metalness:0,
   sheen:1,sheenColor:new THREE.Color(0x7fd4c0),sheenRoughness:.9,side:THREE.DoubleSide});
 const dark=new THREE.MeshStandardMaterial({color:0x3a1d0e,roughness:.25,metalness:.05});
 const eyeMat=new THREE.MeshPhysicalMaterial({color:0x4a2410,roughness:.08,clearcoat:1});
 const glowMat=new THREE.MeshBasicMaterial({color:0xffcf6e,transparent:true,opacity:.95,side:THREE.DoubleSide,toneMapped:false});

 // Glass body — lathe profile (rounded vintage lantern, not a sphere)
 const pts=[];const prof=[[.30,-.56],[.50,-.50],[.62,-.34],[.67,-.12],[.67,.10],[.62,.30],[.52,.46],[.36,.55],[.28,.58]];
 prof.forEach(p=>pts.push(new THREE.Vector2(p[0],p[1])));
 const bodyGeo=new THREE.LatheGeometry(pts,128);bodyGeo.computeVertexNormals();
 const body=new THREE.Mesh(bodyGeo,glass);body.name='GlassBody';root.add(body);
 // Soft fluffy diffusion shell — fresnel rim glow so edges melt like frosted glass / fur halo in reference
 const shell=new THREE.Mesh(bodyGeo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,
  blending:THREE.AdditiveBlending,uniforms:{uGlow:{value:1}},
  vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec3 vN;varying vec3 vV;uniform float uGlow;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.4);gl_FragColor=vec4(vec3(1.,.72,.38),f*.55*uGlow);}'}));
 shell.scale.setScalar(1.045);root.add(shell);
 // Big soft radial aura sprite (warm bloom without post-processing)
 const auraTex=canvasTex((g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,10,w/2,h/2,w/2);
  gr.addColorStop(0,'rgba(255,196,110,.85)');gr.addColorStop(.35,'rgba(255,166,77,.38)');
  gr.addColorStop(.7,'rgba(255,140,60,.12)');gr.addColorStop(1,'rgba(255,140,60,0)');
  g.fillStyle=gr;g.fillRect(0,0,w,h)},256,256);
 const aura=new THREE.Sprite(new THREE.SpriteMaterial({map:auraTex,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));
 aura.scale.set(2.6,2.6,1);aura.position.z=-.35;root.add(aura);
 // vertical glass ribs (subtle pumpkin-lantern fluting from reference)
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;
  const curve=new THREE.CatmullRomCurve3(prof.map(p=>new THREE.Vector3(Math.cos(a)*(p[0]+.004),p[1],Math.sin(a)*(p[0]+.004))));
  const rib=new THREE.Mesh(new THREE.TubeGeometry(curve,32,.005,6),new THREE.MeshBasicMaterial({color:0xfff2cf,transparent:true,opacity:.09}));
  root.add(rib)}
 // Inner light
 const core=new THREE.Mesh(new THREE.SphereGeometry(.26,48,32),coreMat);core.scale.set(1.15,1.3,1.15);core.name='InnerLight';root.add(core);
 const halo=new THREE.Mesh(new THREE.SphereGeometry(.50,48,32),new THREE.ShaderMaterial({transparent:true,depthWrite:false,
  blending:THREE.AdditiveBlending,uniforms:{uGlow:{value:1}},
  vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec3 vN;varying vec3 vV;uniform float uGlow;void main(){float f=pow(abs(dot(normalize(vN),normalize(vV))),1.6);gl_FragColor=vec4(vec3(1.,.62,.26),f*.30*uGlow);}'}));
 halo.scale.set(1,1.15,1);root.add(halo);
 const light=new THREE.PointLight(0xffb45e,14,6,1.6);root.add(light);

 // Brass cap (lathe dome + rim + finial) and base
 const capPts=[[.30,.56],[.40,.60],[.44,.66],[.40,.74],[.28,.82],[.15,.88],[.07,.90]].map(p=>new THREE.Vector2(p[0],p[1]));
 const cap=new THREE.Mesh(new THREE.LatheGeometry(capPts,64),brass);cap.name='TopCap';root.add(cap);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.415,.035,16,64),brassDark);rim.rotation.x=Math.PI/2;rim.position.y=.63;root.add(rim);
 const basePts=[[.07,-.72],[.20,-.70],[.34,-.66],[.42,-.60],[.40,-.54],[.30,-.52]].map(p=>new THREE.Vector2(p[0],p[1]));
 const base=new THREE.Mesh(new THREE.LatheGeometry(basePts,64),brass);base.name='BottomBase';root.add(base);
 const baseRim=new THREE.Mesh(new THREE.TorusGeometry(.40,.03,16,64),brassDark);baseRim.rotation.x=Math.PI/2;baseRim.position.y=-.575;root.add(baseRim);
 // engraved band dots on cap rim
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2;const d=new THREE.Mesh(new THREE.SphereGeometry(.014,8,8),brassDark);
  d.position.set(Math.cos(a)*.445,.63,Math.sin(a)*.445);root.add(d)}
 // Handle: circular ring + two side arms
 const handle=new THREE.Mesh(new THREE.TorusGeometry(.20,.022,14,64),brass);handle.position.y=1.08;handle.name='Handle';root.add(handle);
 [-1,1].forEach(s=>{const armCurve=new THREE.CatmullRomCurve3([
   new THREE.Vector3(s*.40,.62,0),new THREE.Vector3(s*.52,.82,0),new THREE.Vector3(s*.34,1.02,0),new THREE.Vector3(s*.13,1.13,0)]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve,32,.018,10),brass))});
 const finial=new THREE.Mesh(new THREE.SphereGeometry(.045,16,12),brass);finial.position.y=.92;root.add(finial);

 // Face on front glass (z+), balanced small features
 const face=new THREE.Group();face.position.set(0,0,.67);root.add(face);
 const eyes=[];
 const irisTex=canvasTex((g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,8,w/2,h/2,w/2);
  gr.addColorStop(0,'#2a1408');gr.addColorStop(.45,'#5a2c10');gr.addColorStop(.78,'#9a5a24');gr.addColorStop(1,'#3a1c0a');
  g.fillStyle=gr;g.fillRect(0,0,w,h)},128,128);
 [-1,1].forEach(s=>{const e=new THREE.Group();e.position.set(s*.225,.02,0);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.122,48,32),eyeMat);ball.scale.set(.92,1.16,.46);e.add(ball);
  const iris=new THREE.Mesh(new THREE.CircleGeometry(.098,36),new THREE.MeshBasicMaterial({map:irisTex,transparent:true}));iris.position.z=.052;iris.scale.y=1.16;e.add(iris);
  const glint=new THREE.Mesh(new THREE.SphereGeometry(.030,16,12),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.96}));
  glint.position.set(-.036,.052,.056);e.add(glint);
  const glint2=glint.clone();glint2.scale.setScalar(.42);glint2.material=glint.material.clone();glint2.material.opacity=.75;glint2.position.set(.040,-.040,.058);e.add(glint2);
  const pupil=iris; /* gradient iris includes pupil */
  // happy arc eye (shown in arc expressions)
  const arc=new THREE.Mesh(new THREE.TorusGeometry(.088,.020,10,32,Math.PI),dark);
  arc.rotation.z=0;arc.position.z=.01;arc.visible=false;e.add(arc);
  e.userData={ball,iris,pupil,glint,glint2,arc};face.add(e);eyes.push(e)});
 const mouth=new THREE.Mesh(new THREE.TorusGeometry(.062,.016,10,32,Math.PI),new THREE.MeshStandardMaterial({color:0x9a3d22,roughness:.4}));
 mouth.rotation.z=Math.PI;mouth.position.set(0,-.135,.015);face.add(mouth);
 const mouthOpen=new THREE.Mesh(new THREE.SphereGeometry(.038,18,14),new THREE.MeshStandardMaterial({color:0x8a3320,roughness:.35}));
 mouthOpen.scale.set(.9,1.15,.4);mouthOpen.position.set(0,-.155,.01);mouthOpen.visible=false;face.add(mouthOpen);
 const blushTex=canvasTex((g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,4,w/2,h/2,w/2);
  gr.addColorStop(0,'rgba(255,140,105,.75)');gr.addColorStop(.6,'rgba(255,150,115,.28)');gr.addColorStop(1,'rgba(255,150,115,0)');
  g.fillStyle=gr;g.fillRect(0,0,w,h)},128,128);
 [-1,1].forEach(s=>{const blush=new THREE.Mesh(new THREE.PlaneGeometry(.20,.13),
   new THREE.MeshBasicMaterial({map:blushTex,transparent:true,opacity:.85,depthWrite:false}));
  blush.position.set(s*.355,-.095,-.03);blush.rotation.y=s*.48;face.add(blush)});

 // Botanical vine engraved on front-left glass + leaves
 const vineMat=new THREE.MeshStandardMaterial({color:0x8a6a34,roughness:.6,transparent:true,opacity:.85});
 const vinePts=[];for(let i=0;i<=20;i++){const t=i/20;const a=-.95+t*.75;const y=-.42+t*.78;
  const r=.60-Math.abs(y)*.16;vinePts.push(new THREE.Vector3(Math.sin(a)*r,y,Math.cos(a)*r+.012))}
 root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vinePts),48,.008,6),vineMat));
 for(let i=1;i<7;i++){const p=vinePts[i*3];const lf=leafMesh(vineMat,.11);
  lf.position.copy(p).add(new THREE.Vector3(-.045,.02,.02));lf.rotation.set(-.2,-.7,i%2?.8:-.5);root.add(lf)}
 // Glowing leaf emblem front-lower
 const emblem=new THREE.Group();emblem.position.set(.12,-.32,.60);emblem.rotation.x=-.18;root.add(emblem);
 const el1=leafMesh(glowMat,.16);el1.rotation.z=-.35;emblem.add(el1);
 const el2=leafMesh(glowMat,.12);el2.position.set(.085,-.03,.005);el2.rotation.z=.55;emblem.add(el2);

 // Teal ribbon draped over left cap, hanging with fringe (custom strip geometry)
 function ribbonStrip(path,width){const pos=[],uv=[],idx=[];
  path.forEach((p,i)=>{const t=i/(path.length-1);
   pos.push(p.x-width/2,p.y,p.z, p.x+width/2,p.y,p.z+.02*Math.sin(t*9));uv.push(0,t*3,1,t*3);
   if(i){const a=(i-1)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  return new THREE.Mesh(g,fabric)}
 const ribbon=ribbonStrip([new THREE.Vector3(-.16,.86,.10),new THREE.Vector3(-.34,.74,.22),
  new THREE.Vector3(-.52,.52,.34),new THREE.Vector3(-.60,.24,.38),new THREE.Vector3(-.58,-.02,.35)],.20);
 ribbon.name='TealRibbon';root.add(ribbon);
 const ribbonLeaf=leafMesh(new THREE.MeshBasicMaterial({color:0xd9b96a,side:THREE.DoubleSide}),.13);
 ribbonLeaf.position.set(-.58,.16,.42);ribbonLeaf.rotation.z=.4;root.add(ribbonLeaf);
 for(let i=0;i<7;i++){const f=new THREE.Mesh(new THREE.CylinderGeometry(.006,.004,.09,6),fabric);
  f.position.set(-.665+i*.028,-.07,.36);f.rotation.z=(i-3)*.06;root.add(f)}
 // small brass bell where ribbon meets cap
 const bell=new THREE.Mesh(new THREE.SphereGeometry(.045,18,14),brass);bell.scale.y=1.15;bell.position.set(-.44,.60,.30);root.add(bell);

 // Hanging ornament + tassel
 const drop=new THREE.Group();drop.position.y=-.72;root.add(drop);
 const link=new THREE.Mesh(new THREE.TorusGeometry(.035,.01,10,24),brass);link.position.y=-.05;drop.add(link);
 const coin=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.022,36),brass);
 coin.rotation.x=Math.PI/2;coin.position.y=-.17;drop.add(coin);
 const coinLeaf=leafMesh(new THREE.MeshBasicMaterial({color:0x6d4a22,side:THREE.DoubleSide}),.10);
 coinLeaf.position.set(0,-.17,.016);drop.add(coinLeaf);
 const tasselHead=new THREE.Mesh(new THREE.CylinderGeometry(.035,.05,.07,20),brassDark);tasselHead.position.y=-.30;drop.add(tasselHead);
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2;
  const strand=new THREE.Mesh(new THREE.CylinderGeometry(.005,.002,.20,5),
   new THREE.MeshStandardMaterial({color:0xc9974f,roughness:.8}));
  strand.position.set(Math.cos(a)*.032,-.43,Math.sin(a)*.032);
  strand.rotation.set(Math.sin(a)*.16,0,-Math.cos(a)*.16);drop.add(strand)}

 root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});
 return {root,parts:{body,core,halo,shell,aura,light,glass,coreMat,eyes,mouth,mouthOpen,emblem,ribbon,drop,handle,face}};
}

export function mountAnvi(el,getState){
 let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})}
 catch(e){el.innerHTML='<div style="display:grid;place-items:center;height:100%;color:#8a6a34;font-size:13px">Anvi needs WebGL</div>';return}
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 el.appendChild(renderer.domElement);renderer.domElement.style.cssText='width:100%;height:100%;display:block';
 const scene=new THREE.Scene();
 const cam=new THREE.PerspectiveCamera(34,1,.1,50);cam.position.set(0,.12,4.6);cam.lookAt(0,.05,0);
 scene.add(new THREE.AmbientLight(0xfff1dd,.95));
 const key=new THREE.DirectionalLight(0xffe2b0,2.4);key.position.set(2.5,3,3.5);scene.add(key);
 const rim=new THREE.DirectionalLight(0xffc98a,1.5);rim.position.set(-3,1.5,-2.5);scene.add(rim);
 const fill=new THREE.DirectionalLight(0xbfe3ff,.45);fill.position.set(-2.5,.5,3);scene.add(fill);
 const {root,parts}=buildAnvi();scene.add(root);
 const view=new URLSearchParams(location.search).get('view');
 const viewRot={front:0,side:Math.PI/2,back:Math.PI,'3q':-.65}[view]??0;
 let cur={...EXPR.idle},blinkAt=performance.now()+(new URLSearchParams(location.search).has('freeze')?1e9:4200),blink=0,visible=true,raf=0,last=performance.now(),gaze={x:0,y:0},saccade={x:0,y:0},saccadeAt=0;
 const io=new IntersectionObserver(en=>{visible=en[0].isIntersecting;if(visible&&!raf)loop()});io.observe(el);
 function resize(){const w=el.clientWidth||120,h=el.clientHeight||130;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 new ResizeObserver(resize).observe(el);resize();
 function loop(){raf=requestAnimationFrame(loop);if(!visible||document.hidden){raf=0;return}
  const now=performance.now(),t=now/1000,dt=Math.min(.05,(now-last)/1000);last=now;
  const name=(getState&&getState())||'idle';const target=EXPR[name]||EXPR.idle;
  for(const k of['eye','mouth','tilt','glow','sway','arc'])cur[k]+=((target[k]??0)-cur[k])*Math.min(1,dt*7);
  cur.talk=target.talk;cur.pulse=target.pulse;cur.bounce=target.bounce;cur.focus=target.focus;
  if(now>blinkAt){blink=1;blinkAt=now+3200+Math.random()*3600}blink=Math.max(0,blink-dt*4.2);
  const blinkAmt=Math.sin(Math.min(1,blink)*Math.PI);
  const fresh=now-pointerAt<4000?1:.15;
  // realistic eyes: smooth pursuit lag + tiny natural saccades, never jitter
  if(now>saccadeAt){saccade={x:(Math.random()-.5)*.10,y:(Math.random()-.5)*.06};saccadeAt=now+1400+Math.random()*2200}
  const tx=reduced?0:pointer.x*fresh+saccade.x,ty=reduced?0:pointer.y*fresh+saccade.y;
  gaze.x+=(tx-gaze.x)*Math.min(1,dt*5.5);gaze.y+=(ty-gaze.y)*Math.min(1,dt*5.5);
  const gx=gaze.x,gy=gaze.y;
  const floatY=reduced?0:Math.sin(t*.7)*.010;
  root.position.y=floatY+(cur.bounce&&!reduced?Math.abs(Math.sin(t*4.5))*.018:0);
  root.rotation.z=cur.tilt+(reduced?0:Math.sin(t*.5)*.005*cur.sway);
  root.rotation.y=viewRot+(reduced?0:gx*.07+Math.sin(t*.4)*.012*cur.sway);
  root.rotation.x=reduced?0:gy*.025;
  const eyeOpen=Math.max(.06,cur.eye*(1-blinkAmt*.94));
  parts.eyes.forEach(e=>{const arcOn=cur.arc>.55;
   e.userData.ball.visible=!arcOn;e.userData.iris.visible=!arcOn;e.userData.pupil.visible=!arcOn;e.userData.glint.visible=!arcOn;e.userData.glint2.visible=!arcOn;
   e.userData.arc.visible=arcOn;
   e.scale.y=eyeOpen;e.userData.arc.scale.y=1/Math.max(.2,eyeOpen);e.position.x=(e.position.x<0?-1:1)*.225+gx*.026;e.position.y=.02-gy*.020});
  const talkOpen=cur.talk?(.35+.65*Math.abs(Math.sin(t*11)+Math.sin(t*17)*.4)/1.4):0;
  parts.mouthOpen.visible=talkOpen>.45||cur.mouth>.92;
  parts.mouthOpen.scale.set(.9,.5+talkOpen*.9,.4);
  parts.mouth.visible=!parts.mouthOpen.visible;
  parts.mouth.scale.set(1,Math.max(.25,cur.mouth),1);
  parts.mouth.rotation.z=cur.mouth<0?0:Math.PI;
  const pulse=cur.pulse?.88+.12*Math.sin(t*3.2):1;
  const flicker=reduced?1:.97+.03*Math.sin(t*7.3)*Math.sin(t*3.1);
  const glow=cur.glow*pulse*flicker;
  parts.light.intensity=11*glow;parts.glass.emissiveIntensity=.55*glow;
  parts.halo.material.uniforms.uGlow.value=glow;parts.shell.material.uniforms.uGlow.value=glow;parts.aura.material.opacity=.36*glow;parts.core.scale.set(1.15,1.12+.22*glow,1.15);
  parts.coreMat.uniforms.uGlow.value=glow;parts.coreMat.uniforms.uColor.value.setHSL(cur.focus?.58:.075,cur.focus?.55:.96,cur.focus?.78:.52);
  parts.drop.rotation.z=reduced?0:Math.sin(t*1.25-.7)*.07*cur.sway;
  parts.ribbon.rotation.z=reduced?0:Math.sin(t*1.1)*.012*cur.sway;
  renderer.render(scene,cam)}
 loop();
 return ()=>{cancelAnimationFrame(raf);io.disconnect();renderer.dispose();el.innerHTML=''};
}
