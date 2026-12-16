(()=>{const T0=window.TC0;if(!T0||!T0.scene)return;const scene=T0.scene,hemi=T0.hemi,S=T0.S,R=(a,b)=>a+Math.random()*(b-a);
const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8}),plane=(w,h,c,x,y,z,basic)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),basic?new THREE.MeshBasicMaterial({color:c}):M(c));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m)};
[-40,40].forEach(z=>plane(170,12,0x1a4d24,0,.01,z));
[-30,30].forEach(z=>{plane(170,6,0x16121c,0,.012,z);plane(170,.12,0xffc93d,0,.02,z,1)});
for(let i=0;i<50;i++){const t=new THREE.Group(),tr=new THREE.Mesh(new THREE.CylinderGeometry(.2,.3,1.6,6),M(0x4a3020)),c=new THREE.Mesh(new THREE.ConeGeometry(1.3,3.4,8),M(0x1f6b2e));tr.position.y=.8;c.position.y=3;t.add(tr,c);t.position.set(R(-80,80),0,(Math.random()<.5?-1:1)*R(35,45));if(Math.abs(t.position.z)>36&&[-48,-24,0,24,48].some(b=>Math.abs(t.position.x-b)<9))t.position.z=Math.sign(t.position.z)*R(51,54);t.scale.setScalar(R(.8,1.5));scene.add(t)}
const cars=[];for(let i=0;i<10;i++){const g=new THREE.Group(),dir=i%2?1:-1,b=new THREE.Mesh(new THREE.BoxGeometry(3.2,.8,1.5),M([0xff3d71,0x3da9ff,0xffc93d,0xb06bff,0xeeeeee][i%5])),top=new THREE.Mesh(new THREE.BoxGeometry(1.7,.6,1.3),M(0x222233)),hl=new THREE.Mesh(new THREE.BoxGeometry(.1,.2,1.1),new THREE.MeshBasicMaterial({color:0xfff2b0}));
 b.position.y=.6;top.position.set(-.2,1.2,0);hl.position.set(1.62,.7,0);g.add(b,top,hl);g.position.set(R(-80,80),0,(i<5?-30:30)+(dir>0?.9:-.9));g.rotation.y=dir>0?0:Math.PI;g.userData={dir,sp:R(5,9)};scene.add(g);cars.push(g)}
const F=[0,1,2].map(()=>({r:R(15,45),a:R(0,6.28),s:R(.1,.25),y:R(11,18)}));
const birds=[];for(let i=0;i<14;i++){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:0x222233}),a=new THREE.Mesh(new THREE.BoxGeometry(.7,.03,.2),m),b=a.clone();a.position.x=-.35;b.position.x=.35;g.add(a,b);g.userData={r:F[i%3].r+R(-2,2),a:F[i%3].a+R(-.06,.06),s:F[i%3].s,y:F[i%3].y+R(-1,1),w1:a,w2:b};scene.add(g);birds.push(g)}
const tag=T0.label('YOU','#ffc93d',.4);tag.position.y=2.2;T0.player.av.add(tag);
plane(170,2,0x3a3544,0,.016,-35);plane(170,2,0x3a3544,0,.016,35);
const lampM=new THREE.MeshBasicMaterial({color:0xfff0b0});
for(let x=-80;x<=80;x+=16)[-34,34].forEach(z=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,3.4,6),M(0x2a2a33)),b=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),lampM);p.position.set(x,1.7,z);b.position.set(x,3.5,z);scene.add(p,b)});
const peds=[];for(let i=0;i<16;i++){const p=T0.rndPerson(),dir=Math.random()<.5?1:-1;p.position.set(R(-80,80),0,(i%2?35:-35)+R(-.6,.6));p.rotation.y=dir>0?Math.PI/2:-Math.PI/2;p.userData.sp=R(1,1.6);p.userData.dir=dir;scene.add(p);peds.push(p)}
const sun=new THREE.Mesh(new THREE.SphereGeometry(8,16,12),new THREE.MeshBasicMaterial({color:0xffe9a0,fog:false})),moon=new THREE.Mesh(new THREE.SphereGeometry(5,16,12),new THREE.MeshBasicMaterial({color:0xdfe6ff,fog:false}));scene.add(sun,moon);
const clouds=[];for(let i=0;i<14;i++){const g=new THREE.Group(),cm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,fog:false});for(let j=0;j<5;j++){const s=new THREE.Mesh(new THREE.SphereGeometry(R(3,6),10,8),cm);s.position.set(j*4-8,R(-1,1),R(-2,2));s.scale.y=.55;g.add(s)}g.position.set(R(-110,110),R(32,44),R(-90,40));g.userData={sp:R(.8,2),cm};scene.add(g);clouds.push(g)}
const sp=[];for(let i=0;i<350;i++)sp.push(R(-1,1)*190,R(.15,1)*190,R(-1,1)*190);
const stars=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(sp,3)),new THREE.PointsMaterial({color:0xffffff,size:1.4,transparent:true,fog:false}));scene.add(stars);
const rp=[];for(let i=0;i<900;i++)rp.push(R(-70,70),R(0,30),R(-45,45));
const rain=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(rp,3)),new THREE.PointsMaterial({color:0x9ec5ff,size:.12,transparent:true,opacity:0,fog:false}));scene.add(rain);
const houses=[];[-74,74].forEach(x=>{for(let j=0;j<7;j++){const z=-9+j*3,h=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(2.2,1.8,2.2),M([0xc9b79c,0xb8c4d6,0xd6b8b8,0xb8d6c0][j%4])),r=new THREE.Mesh(new THREE.ConeGeometry(1.8,1,4),M(0x7a2a2a)),w=new THREE.Mesh(new THREE.PlaneGeometry(.6,.6),new THREE.MeshBasicMaterial({color:0xffd27a}));b.position.y=.9;r.position.y=2.3;r.rotation.y=Math.PI/4;w.position.set(x<0?1.11:-1.11,1,0);w.rotation.y=x<0?Math.PI/2:-Math.PI/2;h.add(b,r,w);h.position.set(x,0,z);scene.add(h);houses.push({x:x+(x<0?2.2:-2.2),z})}});
const AG=T0.agents,walkers=new Map();T0.walkers=walkers;
function stepTo(p,tx,tz,sp,dt){const dx=tx-p.position.x,dz=tz-p.position.z,d=Math.hypot(dx,dz);if(d<.2)return true;p.position.x+=dx/d*sp*dt;p.position.z+=dz/d*sp*dt;p.rotation.y=Math.atan2(dx,dz);return false}
const day=new THREE.Color(0x6a8fd8),night=new THREE.Color(0x07040d),storm=new THREE.Color(0x2a2f3a);let t=0,last=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
 cars.forEach(c=>{c.position.x+=c.userData.dir*c.userData.sp*dt;if(c.position.x>85)c.position.x=-85;if(c.position.x<-85)c.position.x=85});
 birds.forEach(b=>{const u=b.userData;u.a+=u.s*dt;b.position.set(Math.cos(u.a)*u.r*1.3,u.y,Math.sin(u.a)*u.r*.8);b.rotation.y=-u.a;u.w1.rotation.z=Math.sin(t*8+u.r)*.5;u.w2.rotation.z=-u.w1.rotation.z});
 const k=(Math.sin(t*2*Math.PI/240)+1)/2,m=Math.max(-1,Math.min(1,S.pnl/(S.lcap||50))),c=night.clone().lerp(day,k*(.6+.4*(m+1)/2)).lerp(storm,m<0?-m*.5:0);
 AG.forEach((a,i)=>{const h=houses[i%houses.length];let w=walkers.get(a);
 if(a.state==='off'&&!w&&a.p.visible){const p=T0.rndPerson();p.position.set(a.p.position.x,0,a.p.position.z);scene.add(p);w={p,ph:0,sx:a.p.position.x,sz:a.p.position.z,door:Math.sign(a.p.position.z)*12.5};a.p.visible=false;walkers.set(a,w)}
 if(!w)return;if(a.state!=='off'&&w.ph<2){w.ph=2;w.p.visible=true}const p=w.p;
 if(w.ph===0){if(stepTo(p,w.sx,w.door,1.6,dt))w.ph=1}
 else if(w.ph===1){if(stepTo(p,h.x,h.z,1.6,dt)){w.ph=1.5;p.visible=false}}
 else if(w.ph===2){if(stepTo(p,w.sx,w.door,1.6,dt))w.ph=3}
 else if(w.ph===3&&stepTo(p,w.sx,w.sz,1.6,dt)){a.p.visible=true;scene.remove(p);walkers.delete(a);return}
 if(w.ph!==1.5)T0.anim(p,dt,true)});
 peds.forEach(p=>{p.position.x+=p.userData.dir*p.userData.sp*dt;if(p.position.x>85)p.position.x=-85;if(p.position.x<-85)p.position.x=85;T0.anim(p,dt,true)});
 const a=t*2*Math.PI/240;sun.position.set(Math.cos(a)*130,Math.sin(a)*90,-60);moon.position.set(-Math.cos(a)*130,-Math.sin(a)*90,-60);
 clouds.forEach(g=>{g.position.x+=g.userData.sp*dt;if(g.position.x>120)g.position.x=-120;g.userData.cm.opacity=.12+.75*k*(1-Math.max(0,-m)*.4)});
 stars.material.opacity=Math.max(0,1-k*1.6);
 const ra=rain.geometry.attributes.position;for(let i=0;i<ra.count;i++){let y=ra.getY(i)-26*dt;if(y<0)y=30;ra.setY(i,y)}ra.needsUpdate=true;rain.material.opacity=m<-.35?Math.min(.8,(-m-.35)*2):0;
 T0.mood={k,m};scene.background.copy(c);scene.fog.color.copy(c).multiplyScalar(.6);scene.fog.density=.017+(m<0?-m*.012:0);hemi.intensity=.35+k*.9}
requestAnimationFrame(loop)})();
