// Danil's workbench. Coordinates are in a 10 × 10 square, Y up.
function createWorkshop(T, renderer, finish) {
 const $=id=>document.getElementById(id), panel=$('dgame'), pad=$('workbench');
 const dark=0x362b21, rubber=0x41382f, steel=0x998e73, silver=0xe5d5b5, cream=0xffefc6,
 gold=0xffb534, red=0xff514a, mint=0x93e955, blue=0x53bde2, teal=0x46745a, ink=0x211c16;
 const pi=Math.PI, tau=2*pi, {sin,cos,hypot,atan2}=Math;
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)), range=n=>Array.from({length:n},(_,i)=>i);
 const mix=a=>a.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const near=(p,x,y,r=.9)=>hypot(p.x-x,p.y-y)<r;
 let scene,cam,base,controls,active,pointer,prev,time,frame,won,message,task,geometry,materials,textures;
 function group(x=0,y=0,z=0,parent=base){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 function shape(key,build,col,x,y,z,parent=base){
  if(!geometry.has(key))geometry.set(key,build());
  if(!materials.has(col))materials.set(col,new T.MeshPhongMaterial({color:col,shininess:30,specular:0x13181c}));
  const m=new T.Mesh(geometry.get(key),materials.get(col));
  parent.add(m);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m
 }
 function box(x,y,z,w,h,d,c,p){
  const m=shape('box',()=>new T.BoxGeometry(),c,x,y,z,p);m.scale.set(w,h,d);return m
 }
 function disk(x,y,z,r,d,c,p,n=40){
  const m=shape('c'+n,()=>new T.CylinderGeometry(1,1,1,n),c,x,y,z,p);
  m.rotation.x=pi/2;m.scale.set(r,d,r);return m
 }
 function ring(x,y,z,r,w,c,p){
  return shape('r'+r+'/'+w,()=>new T.TorusGeometry(r,w,10,56),c,x,y,z,p)
 }
 function rod(x,y,u,v,z,w,c,p){
  const m=box((x+u)/2,(y+v)/2,z,hypot(u-x,v-y),w,w,c,p);m.rotation.z=atan2(v-y,u-x);return m
 }
 function label(str,x,y,z,size=.45,c=cream,p=base){
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d');
  cv.width=128*Math.max(1,str.length);cv.height=160;ctx.font='900 120px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#'+c.toString(16).padStart(6,'0');ctx.fillText(str,cv.width/2,84);
  const texture=new T.CanvasTexture(cv);textures.push(texture);
  const mat=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});materials.set(texture,mat);
  const geo=new T.PlaneGeometry(size*cv.width/128,size*1.25);geometry.set(texture,geo);
  const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);p.add(mesh);return mesh
 }
 function bolt(x,y,z,r=.18,p){
  disk(x,y,z,r*1.35,.09,ink,p);disk(x,y,z+.09,r,.16,silver,p,6);box(x,y,z+.18,r*1.3,r*.28,.02,rubber,p).rotation.z=.6
 }
 function dial(x,y,r,z=.3,p){
  disk(x,y,z,r,.35,ink,p);ring(x,y,z+.2,r*.91,r*.07,steel,p);disk(x,y,z+.2,r*.84,.09,dark,p)
 }
 function cable(c,z=.6,w=.105){
  const points=range(22).map(()=>group());
  points.forEach(g=>{const m=disk(0,0,0,w,1,c,g,10);m.rotation.x=0});
  return (a,b,u,v)=>{
   const curve=new T.CubicBezierCurve(new T.Vector2(a,b),new T.Vector2(a+(u-a)*.52,b),new T.Vector2(u-(u-a)*.52,v),new T.Vector2(u,v));
   let prev=curve.getPoint(0);
   points.forEach((g,i)=>{const end=curve.getPoint((i+1)/points.length);
    g.visible=end.distanceTo(prev)>.001;g.position.set((end.x+prev.x)/2,(end.y+prev.y)/2,z);g.rotation.z=atan2(end.y-prev.y,end.x-prev.x)-pi/2;
    g.scale.y=end.distanceTo(prev)+.035;prev=end})
  }
 }
 function control(hit,down,move,up){controls.push({hit,down,move,up})}
 function tap(x,y,r,fn){control(p=>near(p,x,y,r),fn)}
 function pos(e){
  const r=pad.getBoundingClientRect();return {x:10*(e.clientX-r.left)/r.width-5,y:5-10*(e.clientY-r.top)/r.height}
 }
 function release(cancel=false){
  const a=active;active=null;pointer=null;
  if(a&&!won)a.up?.(prev,cancel)
 }
 pad.onpointerdown=e=>{
  if(paused||pointer!=null||!scene||e.button!==0)return;
  if(won){won=.001;return}
  const p=pos(e);active=controls.find(a=>a.hit(p));if(!active)return;
  pointer=e.pointerId;pad.setPointerCapture(pointer);prev=p;active.down?.(p)
 };
 pad.onpointermove=e=>{
  if(pointer!==e.pointerId||paused||won)return;
  const p=pos(e);active.move?.(p,prev);prev=p
 };
 pad.onpointerup=e=>{if(pointer===e.pointerId){pad.onpointermove(e);release(paused)}};
 pad.onpointercancel=pad.onlostpointercapture=e=>{if(pointer===e.pointerId)release(true)};
 $('pb').addEventListener('click',()=>release(true));
 function note(s,seconds=1.35){$('gd').textContent=s;message=seconds}
 function progress(n,total){
  if(won)return;
  $('repairCount').textContent=n+' / '+total;
  $('repairFill').style.width=100*n/total+'%';
  if(n>=total){
   const reply=task[4][1];
   won=clamp(reply.length/19,1.9,3.8);
   panel.classList.add('repaired');
   say('gd',reply)
  }
 }
 function drag(obj,hit,target,ok,miss='Примерь ещё раз'){
  const home=obj.position.clone();let fixed=false,dx,dy;
  control(p=>!fixed&&hit(p),p=>{dx=home.x-p.x;dy=home.y-p.y;obj.position.z+=.65},
   p=>obj.position.set(clamp(p.x+dx,-4.5,4.5),clamp(p.y+dy,-4.5,4.5),home.z+.65),
   (p,cancel)=>{if(!cancel&&target(obj.position,p)){fixed=true;ok()}else{obj.position.copy(home);if(!cancel)note(miss)}})
 }
 function dispose(){
  if(!scene)return;
  active=pointer=null;controls=[];frame=null;
  for(const list of [textures,geometry,materials])list.forEach(item=>item.dispose());
  scene.children.forEach(o=>o.shadow?.dispose());scene.clear();scene=null;base=null;panel.hidden=true;
  $('droute').hidden=false
 }
 // Planks behind the tools, with knots, nail holes and worn edges.
 function timber(){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=1024;
  const c=cv.getContext('2d');let seed=29;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<8;i++){
   const y=i*128,kx=rand()*1024;
   c.fillStyle=['#914422','#984f29','#854423','#a25830'][i%4];c.fillRect(0,y,1024,128);
   for(let j=0;j<68;j++){
    const m=rand()*115+5,x=rand()*1080-190;
    c.strokeStyle=j%3?'#3e190d29':'#ffce7e26';c.lineWidth=rand()*2.2;
    c.beginPath();for(let u=x;u<x+100+rand()*380;u+=10)c.lineTo(u,y+m+2*sin(u*.02+i)+(m-62)*.24*Math.exp(-((u-kx)**2)/5600));c.stroke()
   }
   for(let j=1;j<=4;j++){c.beginPath();c.ellipse(kx,y+63,j*10,j*3,0,0,tau);c.strokeStyle='#4b1b1066';c.stroke()}
   c.fillStyle='#542a19';c.fillRect(0,y,1024,4);c.fillStyle='#ffcb7559';c.fillRect(0,y+4,1024,2)
  }
  const shade=c.createRadialGradient(512,512,180,512,512,680);shade.addColorStop(0,'#0000');shade.addColorStop(1,'#2d12094a');c.fillStyle=shade;c.fillRect(0,0,1024,1024);
  return new T.CanvasTexture(cv)
 }
 const wood=timber();
 const tough=[6,7,18],medium=[1,3,4,9,10,14,15];
 function plan(counts){
  const hard=mix(tough),rest=mix(range(tasks.length).filter(i=>!tough.includes(i)));
  const easy=rest.findIndex(i=>!medium.includes(i));
  [rest[0],rest[easy]]=[rest[easy],rest[0]];
  return counts.flatMap((n,i)=>mix(i<3?rest.splice(0,n):[hard.pop(),...rest.splice(0,n-1)]))
 }
 function open(index,stage,num,total){
  dispose();geometry=new Map();materials=new Map();textures=[];
  scene=new T.Scene();scene.background=wood;
  cam=new T.OrthographicCamera(-5,5,5,-5,.1,80);cam.position.z=30;
  scene.add(new T.HemisphereLight(0xfffaff,0x829bae,.62));
  const l=new T.DirectionalLight(0xfff1d8,.62);l.position.set(-4,7,12);l.castShadow=true;
  Object.assign(l.shadow.camera,{left:-7,right:7,top:7,bottom:-7});l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.00045;scene.add(l);
  base=group(0,0,0,scene);
  // Oblique projection keeps the work surface aligned with touch coordinates.
  base.matrixAutoUpdate=false;base.matrix.set(1,0,-.085,0,0,1,.135,0,0,0,1,0,0,0,0,1);
  box(0,0,-.37,9.96,9.96,.5,cream);
  box(0,0,-.19,9.58,9.58,.35,[0x77753f,0x6a7645,0xb56837,0x877345][index%4]);
  for(const s of [-1,1]){
   box(0,s*4.68,.005,8.48,.065,.016,cream);
   for(let j=0;j<5;j++)box(s*(3.92-.24*j),s*4.46,.015,.15,.25,.02,gold).rotation.z=-.43
  }
  for(const x of [-4.56,4.56])for(const y of [-4.56,4.56])bolt(x,y,.04,.16);
  controls=[];time=won=message=0;frame=null;task=tasks[index];
  panel.hidden=false;panel.classList.remove('repaired');$('droute').hidden=true;
  $('repairStage').textContent='РЕМОНТ '+num+'/'+total+'  •  '+difficulty(index).toUpperCase();
  say('repairLine',task[4][0]);
  $('gt').textContent=task[0];$('gd').textContent=task[1];progress(0,task[2]);task[3]();
 }
 function render(dt){
  if(!scene)return;
  if(!paused){
   time+=dt;
   if(won){won-=dt;if(won<=0){dispose();finish();return}}
   else {if(message>0&&(message-=dt)<=0)$('gd').textContent=task[1];frame?.(dt)}
  }
  const r=pad.getBoundingClientRect(),s=10/r.width;
  cam.left=-5-r.left*s;cam.right=cam.left+innerWidth*s;cam.top=5+r.top*s;cam.bottom=cam.top-innerHeight*s;cam.updateProjectionMatrix();
  renderer.render(scene,cam)
 }
 // Keep each exchange with its repair, independent of the shuffled route.
 const banter={
  'Коса проводов':[
   'Саня: Вань, ты зачем все провода выдернул?',
   'Ванёк: Телефон на зарядку поставил. Было два процента. Теперь три.'],
  'Колесо болтается':[
   'Данил: Пацаны, слева сзади что-то стучит.',
   'Рома: Теперь справа. Ваня, сядь обратно.'],
  'Пиво на лобовом':[
   'Степан: Бля, я ж её даже не тряс!',
   'Данил: Стёп, ты её открывал на лежачем полицейском.'],
  'Пустые бачки':[
   'Саня: Кто на всех бачках написал «НЕ ПИТЬ»?',
   'Степан: Я. А то Андрей уже стаканчики достал.'],
  'Слетел ремень':[
   'Рома: Вань, выручай. Давай ремень.',
   'Ванёк: А теперь кто-нибудь выручите меня. Я штаны держу.'],
  'Потухли фары':[
   'Данил: Андрюх, посвети телефоном.',
   'Андрей: Бля, я всё это время себя снимал.'],
  'Искра пропала':[
   'Ванёк: А если искры так и не будет?',
   'Рома: Попробуй ей цветы, Вань. Мы тут с машиной пока разберёмся.'],
  'Кипит, родная':[
   'Данил: Мам, я из кастрюли воды возьму?',
   'Саня: Ты, блять, крышку-то открой. Там борщ.'],
  'Бензонасос':[
   'Рома: Сколько подходов?',
   'Данил: Ром, хорош! Ты уже шаху от земли отрываешь.'],
  'Радио шипит':[
   'Андрей: Ща такую хуйню включу, весь клуб под неё встаёт!',
   'Рома: Это гимн, Андрюх.'],
  'Закусило коробку':[
   'Данил: Вторая втыкается через третью.',
   'Саня: А первая через кого? Дай номер, я договорюсь.'],
  'Кто курил в фильтр?':[
   'Саня: Да они там с завода, отвечаю.',
   'Рома: Сань, один ещё дымится.'],
  'Косые фары':[
   'Андрей: Вон, у обочины две девчонки! Посвети!',
   'Саня: Это два столба, Андрюх. Ну хоть к этим подойди.'],
  'Да заведись, родная!':[
   'Данил: Тихо все. Она при людях стесняется.',
   'Рома: Андрюх, вы с ней, бля, родственники?'],
  'Масло на нуле':[
   'Степан: Сань, а на чём мы картошку жарить будем?',
   'Саня: Стёп, верни подсолнечное в пакет. Я тут на секунду отвернулся.'],
  'Скачут обороты':[
   'Андрей: Данил, газани! Они смотрят!',
   'Данил: Они сзади в пробке стоят, дебил. Мы первые.'],
  'Встал вентилятор':[
   'Данил: Всё, можно включать кондиционер.',
   'Рома: Мам, а можно я уже перестану махать ковриком?'],
  'А шашлык куда?':[
   'Степан: Всё, мясо влезло! Закрывай!',
   'Ванёк: А чё мой рюкзак на остановке остался?!'],
  'Гайка в масле':[
   'Саня: Вань, ты куда гайку уронил?',
   'Ванёк: Туда же, куда первую. Я ж тебе показывал.'],
  'Вмятины на капоте':[
   'Данил: Ром, ты ж сказал, что на корточки присядешь!',
   'Рома: Я присел. А потом Стёпа попросил подвинуться.']
 };
 function say(id,line){
  const node=$(id),speaker=document.createElement('b'),split=line.indexOf(':');
  speaker.textContent=line.slice(0,split);
  node.replaceChildren(speaker,line.slice(split+1))
 }
 const tasks=[];
 function job(name,tip,n,setup){tasks.push([name,tip,n,setup,banter[name]])}
 job('Коса проводов','Тяни штекеры слева к гнёздам того же цвета и номера.',4,()=>{
  const ys=[3,1,-1,-3],order=mix([1,2,3]).concat(0);let n=0;
  for(const x of [-3.75,3.75])box(x,0,.2,1.52,8.35,.35,rubber);
  [red,blue,gold,mint].forEach((c,i)=>{
   const y=ys[i],v=ys[order[i]],plug=group(-2.64,y,1);
   const lead=cable(c,.53+i*.11,.125);lead(-4.2,y,-2.64,y);
   box(-3.9,y,.73,.45,.82,.38,steel);box(0,0,0,1.05,1,.48,c,plug);box(.69,0,0,.38,.48,.22,silver,plug);
   label(''+(i+1),0,0,.27,.68,ink,plug);
   ring(3.65,v,.55,.6,.145,c);disk(3.65,v,.48,.49,.18,ink);label(''+(i+1),3.65,v,.62,.56,c);
   let locked=false;
   const move=p=>{plug.position.set(p.x,p.y,1);lead(-4.2,y,p.x,p.y)};
   control(p=>!locked&&near(p,-2.7,y,1),move,move,(p,cancel)=>{
    locked=!cancel&&near(p,3.65,v,1.1);move(locked?{x:3.46,y:v}:{x:-2.64,y});
    if(locked)progress(++n,4);else if(!cancel)note('Вань, цифры одинаковые нужны. Это не пин-код.')
   })
  })
 });
 job('Колесо болтается','Поверни ключ по часовой стрелке на полный оборот на каждой гайке.',4,()=>{
  disk(0,0,.23,4.35,.44,rubber);ring(0,0,.55,3.57,.78,ink);
  for(let i=0;i<36;i++){const a=i*tau/36;box(4*cos(a),4*sin(a),.89,.68,.38,.34,rubber).rotation.z=a+.22}
  disk(0,0,.58,2.95,.35,steel);ring(0,0,.82,2.74,.19,silver);
  for(let i=0;i<8;i++){const a=i*pi/4;disk(2.1*cos(a),2.1*sin(a),.78,.41,.13,ink)}
  disk(0,0,.87,1.5,.28,silver);disk(0,0,1,.58,.22,steel);
  const pts=[[0,1.13],[0,-1.13],[-1.13,0],[1.13,0]];
  pts.forEach(([x,y])=>bolt(x,y,1.08,.32));
  const key=group(0,1.13,1.43);disk(0,0,0,.52,.36,steel,key,6);box(1.38,0,0,2.25,.33,.23,silver,key);box(2.34,0,0,1.38,.58,.42,gold,key);
  let n=0,a=0;
  control(()=>true,null,(p,b)=>{
   const [x,y]=pts[n],d=atan2(b.y-y,b.x-x)-atan2(p.y-y,p.x-x);
   if(near(p,x,y,.43))return;
   a=Math.max(0,a+atan2(sin(d),cos(d)));key.rotation.z=-a;
   if(a>=tau-.21){ring(x,y,1.3,.44,.066,mint);progress(++n,4);a=0;key.rotation.z=0;
    if(n<4){key.position.set(...pts[n],1.43);active=null;pointer=null;note(["Ещё три. Шаху пока держим!","Рома, не на бицепс! Крути дальше.","Последняя. Данил, не трогайся!"][n-1],2)}else key.visible=false}
  })
 });
 job('Пиво на лобовом','Вытри пивную пену губкой. Данил уже тянется к дворникам.',12,()=>{
  box(0,0,.15,9.25,7.56,.26,ink);box(0,0,.32,8.84,7.09,.12,blue);
  disk(2.3,1.74,.42,.76,.08,cream);box(0,-1.86,.46,8.76,3.22,.08,0x71a755);
  for(const s of [-1,1])rod(s*.32,-.32,s*1.52,-3.3,.54,.27,silver);
  const dirt=range(12).map(i=>{
   const g=group((i%4-1.5)*2.02+.22*sin(i*3),2.26-2.27*Math.floor(i/4)+.24*cos(i*4),.79);
   g.scale.setScalar(.78+.18*sin(2*i));g.rotation.z=i;
   for(let j=0;j<7;j++)disk(.5*cos(j*2.7),.45*sin(j*2.7),j*.013,.27+j*.055,.1,j%2?0xf7a42a:0xffe6a3,g,9);
   return g
  });
  const sponge=group(-2.8,-3.87,1.16);box(0,0,0,1.8,1,.45,gold,sponge);box(0,0,.26,1.79,1,.12,0x369765,sponge);sponge.rotation.z=-.22;
  let n=0;
  const wipe=p=>{sponge.position.set(p.x,p.y,1.16);dirt.forEach(g=>{if(g.visible&&near(p,g.position.x,g.position.y,1.25)){g.visible=false;progress(++n,12)}})};
  control(()=>true,wipe,wipe)
 });
 job('Пустые бачки','Держи крышку каждого бачка. Отпусти, когда жидкость окажется между зелёными метками.',3,()=>{
  let n=0;
  [-2.9,0,2.9].forEach((x,i)=>{
   const h=[3.4,5.1,4.2][i],c=[gold,blue,red][i];
   box(x,0,.24,2.28,6.52,.38,silver);box(x,0,.47,1.95,6.18,.16,dark);
   const fluid=box(x,-3,.61,1.8,.01,.17,c);
   for(let k=0;k<12;k++)box(x-.72,-2.85+k*.5,.76,.36,.05,.06,cream);
   for(const y of [h-3,h-2.14])box(x,y,.76,2.38,.11,.08,mint);
   disk(x,3.48,.65,.76,.48,c);label(''+(i+1),x,3.48,.91,.72,ink);
   let v=0,ok=false;
   const show=()=>{fluid.position.y=v/2-3;fluid.scale.y=Math.max(.01,v)};
   control(p=>!ok&&Math.abs(p.x-x)<1.32,()=>frame=d=>{v=Math.min(6,v+d*[1.45,1.8,1.15][i]);show()},null,(p,cancel)=>{
    frame=null;if(!cancel&&v>=h&&v<=h+.86){ok=true;ring(x,3.48,.92,.78,.08,mint);progress(++n,3)}
    else if(v>h+.86){v=0;show();note('Стёп, тут без пенной шапки! Лей до меток.')}
   })
  })
 });
 job('Слетел ремень','Веди жёлтый конец ремня по шкивам 1 → 2 → 3 → 4 → 1. Потом натяни его крест-накрест.',8,()=>{
  const pts=[[-2.65,-2.45],[-2,2.2],[2.5,2.42],[2,-1.91],[-2.65,-2.45]];
  pts.slice(0,4).forEach(([x,y],i)=>{
   dial(x,y,1.56);ring(x,y,.6,1.16,.13,steel);label(''+(i+1),x,y,.69,.92,cream)
  });
  const handle=group(...pts[0],1);ring(0,0,0,.84,.13,gold,handle);
  pts.push(pts[2],pts[1],pts[3],pts[0]);
  let n=0,line=cable(gold,.84,.12);line(...pts[0],...pts[0]);
  const move=p=>{
   handle.position.set(p.x,p.y,1);line(...pts[n],p.x,p.y);
   if(near(p,...pts[n+1],1.19)){
    line(...pts[n],...pts[n+1]);progress(++n,8);handle.position.set(...pts[n],1);
    if(n===4)note("Рома: Вань, а шнурки есть? Второй ремень: 1 → 3 → 2 → 4 → 1.",300);
    if(n<8){line=cable(n<4?gold:red,n<4?.84:1.04,.12);line(...pts[n],...pts[n])}
   }
  };
  control(p=>near(p,...pts[n],1.5),null,move,()=>{handle.position.set(...pts[n],1);line(...pts[n],...pts[n])})
 });
 job('Потухли фары','Перетащи две запасные вставки снизу на предохранители с разрывом.',2,()=>{
  const bad=mix(range(9)).slice(0,2),targets=[];let n=0;
  function fuse(x,y,z,broken){
   const f=group(x,y,z);box(0,0,0,2.35,1.3,.32,broken?0x733738:teal,f);
   for(const s of [-1,1]){box(s*.88,0,.17,.48,1.02,.37,silver,f);box(s*.5,0,.31,broken?.44:1,.16,.12,broken?red:mint,f)}
   return f
  }
  for(const i of range(9)){const x=(i%3-1)*2.88,y=3.12-Math.floor(i/3)*1.9;
   const f=fuse(x,y,.38,bad.includes(i));if(bad.includes(i))targets.push(f)}
  box(0,-2.95,.14,7,2.34,.19,ink);
  for(const x of [-1.6,1.6]){
   const f=fuse(x,-2.95,.54,false);ring(x,-2.95,.31,1.23,.05,gold);
   let hit;drag(f,p=>near(p,x,-2.95,1.35),p=>hit=targets.find(t=>t.visible&&near(p,t.position.x,t.position.y,1.23)),()=>{
    hit.visible=false;f.position.copy(hit.position);progress(++n,2)
   },'Андрей, вспышку включи! Ищи разрыв в полоске.')
  }
 });
 job('Искра пропала','Смотри на свечи. После вспышек повтори порядок. Пять серий.',5,()=>{
  const lamps=[],dots=[],lengths=[4,5,5,6,6];
  let round=0,seq=[],n=0,show=0,errors=0;
  box(0,0,.12,8.85,4.7,.22,steel);
  for(let i=0;i<6;i++)dots.push(disk((i-2.5)*1.12,-3.47,.38,.32,.2,dark));
  function replay(){
   show=0;n=0;
   dots.forEach((m,i)=>{m.visible=i<seq.length;m.material=off});
   note('Серия '+(round+1)+' из 5. Запомни '+seq.length+' вспышек.',90)
  }
  function nextSeries(){
   errors=0;seq=mix(range(4));
   while(seq.length<lengths[round])seq.push((seq[seq.length-1]+1+Math.floor(Math.random()*3))%4);
   replay()
  }
  const off=dots[0].material;
  range(4).forEach(i=>{
   const x=(i-1.5)*2.13;
   disk(x,0,.32,1,.3,ink);box(x,0,.58,1,4.94,.76,cream);
   for(let k=0;k<6;k++)box(x,k*.29+.12,1,1.29,.15,.19,silver);
   box(x,-.56,.97,1.63,.69,.4,steel);box(x,2.53,.58,.63,.82,.48,steel);
   label(''+(i+1),x,-1.68,1,.73,dark);disk(x,3.52,.32,.66,.14,ink);ring(x,3.52,.37,.66,.11,steel);
   const lamp=disk(x,3.52,.45,.58,.19,gold);lamps.push(lamp);
   control(p=>Math.abs(p.x-x)<1.06&&Math.abs(p.y)<4.4,()=>{
    if(show<seq.length+1)return;
    if(seq[n]!==i){errors++;replay();note('Вань, забудь её. Смотри на свечи!',1.8);return}
    dots[n++].material=lamp.material;
    lamps.forEach((m,j)=>m.visible=i===j);
    if(n===seq.length){progress(++round,5);if(round<5)nextSeries()}
   })
  });
  nextSeries();
  frame=d=>{
   const end=seq.length+1;if(show>=end)return;
   show+=d;const t=show-.74;
   lamps.forEach((l,i)=>l.visible=t>=0&&t%1<.64&&seq[Math.floor(t)]===i);
   if(show>=end)note(errors>=2?'Подсказка: '+seq.map(i=>i+1).join(' → '):'Твоя очередь! Повтори по памяти.',180)
  }
 });
 job('Кипит, родная','Поворачивай трубы. Проведи воду по всем 16 плиткам от синего входа к выходу. Три контура.',3,()=>{
  const paths=[
   [0,1,2,3,7,6,5,4,8,12,13,9,10,14,15,11],
   [0,4,8,12,13,9,5,1,2,3,7,6,10,14,15,11],
   [0,4,8,12,13,14,15,11,10,9,5,1,2,6,7,3]
  ];
  // Independent paths share the same 4×4 block.
  const cells=[],xy=i=>[(i%4-1.5)*2.04,(1.5-Math.floor(i/4))*2.04];
  let round=0,flow=0,clock=0,stuck=0;
  const inlet=box(-4.37,3.06,.53,.74,.85,.39,blue);
  const outlet=box(4.37,0,.53,.74,.85,.39,gold);
  const wet=inlet.material;
  range(16).forEach(i=>{
   const [x,y]=xy(i),g=group(x,y,.37);
   box(0,0,0,1.96,1.96,.28,dark,g);
   const joint=disk(0,0,.34,.36,.42,silver,g),pipes=[joint];
   const bend=group(0,0,0,g);
   pipes.push(box(.51,0,.34,1.04,.55,.42,silver,g),box(.51,0,.34,1.04,.55,.42,silver,bend));
   const hint=ring(x,y,1,.68,.07,gold);
   const cell={g,bend,hint,pipes,turn:0,straight:false,locked:false};
   cells.push(cell);
   tap(x,y,1.01,()=>{
    if(cell.locked)return;
    cell.turn=(cell.turn+1)%(cell.straight?2:4);
    g.rotation.z+=pi/2;
   })
  });
  function circuit(){
   const path=paths[round];
   outlet.position.y=xy(path[15])[1];flow=clock=stuck=0;
   path.forEach((i,k)=>{
    const cell=cells[i],a=xy(i);
    const dir=p=>Math.round(atan2(p[1]-a[1],p[0]-a[0])/(pi/2));
    const u=k?dir(xy(path[k-1])):2,v=k===15?0:dir(xy(path[k+1]));
    cell.straight=(u-v+4)%4===2;cell.bend.rotation.z=(v-u)*pi/2;
    cell.turn=cell.straight?1:1+Math.floor(Math.random()*3);
    cell.g.rotation.z=(u+cell.turn)*pi/2;
    cell.hint.visible=cell.locked=false;
    cell.pipes.forEach(m=>m.material=materials.get(silver))
   });
   note(['Контур 1/3.','Контур 2/3. Уже пар идёт!','Контур 3/3. Стёп, убери кружку!'][round]+' Вращай трубы от синего входа через все 16 секций.',120)
  }
  circuit();
  frame=d=>{
   const c=cells[paths[round][flow]];
   if(c.turn){stuck+=d;c.hint.visible=stuck>3&&sin(time*6)>0;return}
   c.hint.visible=false;
   if((clock+=d)<.64)return;
   clock=stuck=0;c.locked=true;c.pipes.forEach(m=>m.material=wet);
   if(++flow===16){progress(++round,3);if(round<3)circuit()}
  }
 });
 job('Бензонасос','Возьми красную ручку. Качай до упора вниз и обратно вверх три раза.',3,()=>{
  const pump=group(0,3.55,.61);
  box(0,-2.16,0,.47,4.35,.37,silver,pump);
  box(0,0,0,4.56,.66,.48,red,pump);
  for(const s of [-1,1]){
   for(const [x,h,c] of [[2.03,1.4,ink],[2.34,1.1,rubber],[2.61,.42,steel]])
    cyl(h/2,h/2,.27,c,s*x,0,0,pump,12).rotation.z=pi/2;
  }
  label('20 КГ',0,0,.26,.4,cream,pump);
  for(const s of [-1,1])for(let i=0;i<5;i++)box(s*(1+i*.25),0,.27,.12,.58,.12,rubber,pump);
  box(0,-2.21,1,2.1,3.98,.44,teal);box(0,-.33,1.14,2.36,.42,.4,steel);
  box(0,-4,1.25,4,.46,.32,rubber);
  box(0,-2.21,1.23,.86,2.94,.09,ink);
  const fuel=box(0,-3.62,1.28,.68,.01,.09,gold);
  for(const x of [-3,3]){rod(x,-.34,x,3.6,.15,.13,steel);for(const y of [0,3.52])ring(x,y,.23,.26,.08,gold)}
  let low=false,n=0;
  control(p=>Math.abs(p.y-pump.position.y)<1.07,null,p=>{
   pump.position.y=clamp(p.y,0,3.55);
   if(p.y<.46)low=true;
   if(low&&p.y>3){low=false;fuel.scale.y=++n*.91;fuel.position.y=-3.62+fuel.scale.y/2;progress(n,3);if(n<3)note(n===1?'Саня: Один. Ром, один подход.':'Рома: Ещё разок чисто до отказа!',2.5)}
  })
 });
 job('Радио шипит','Найди три станции. Крути ручку и держи стрелку в зелёной зоне чуть больше секунды.',3,()=>{
  box(0,0,.2,9,6.52,.38,steel);box(0,0,.5,8.65,6.2,.36,rubber);
  box(0,1.52,.76,8,2.36,.19,ink);
  const stations=[2.5,-2.14,.66];let station=0;
  const band=box(stations[0],1.55,.9,.91,1.94,.09,0x218b6b);
  for(let i=0;i<=36;i++){
   const x=-3.6+i*.2;box(x,2.28,1,.04,i%9?.36:.67,.04,cream);
   if(i%9===0)label(''+(88+i/2),x,1.21,1,.43,cream)
  }
  for(let i=0;i<9;i++)box(-1.72,-.34-i*.27,.79,3.85,.13,.15,ink);
  const sticker=group(-1.76,-1.5,.98);sticker.rotation.z=.12;
  box(3.2,.78,.08,cream,0,0,0,sticker);
  label('КЛУБ  18+',0,0,.06,.47,0x972918,sticker);
  const needle=box(-3,1.5,1.13,.1,2.2,.08,red);
  dial(2.16,-1.25,1.62,1);const knob=group(2.16,-1.25,1.33);
  disk(0,0,0,1.21,.32,teal,knob);box(0,.8,.2,.17,.69,.1,gold,knob);
  let hold=0;knob.rotation.z=1.5;
  control(p=>near(p,2.16,-1.25,2.1),null,(p,b)=>{
   const d=atan2(p.y+1.25,p.x-2.16)-atan2(b.y+1.25,b.x-2.16);
   knob.rotation.z=clamp(knob.rotation.z+atan2(sin(d),cos(d)),-1.8,1.8);needle.position.x=-2*knob.rotation.z
  });
  frame=d=>{
   hold=Math.abs(needle.position.x-band.position.x)<.46?hold+d:0;
   if(hold>=1.25){
    progress(++station,3);hold=0;
    if(station<3){band.position.x=stations[station];note(station===1?'Саня: Это реклама шаурмы. Листай.':'Ванёк: О, погода! А дождя не будет?',2)}
   }
  }
 });
 job('Закусило коробку','Веди рычаг по прорези к подсвеченной передаче. Возвращайся через центр.',8,()=>{
  box(0,0,.16,8.7,8.64,.3,steel);box(0,0,.37,8.35,8.32,.19,rubber);
  box(0,0,.53,5.4,.75,.1,ink);
  const order=[0,1,2,3,4,5,1,0],lights=[];let n=0;
  for(const x of [-2.7,0,2.7])box(x,0,.54,.73,5.4,.13,ink);
  for(let i=0;i<6;i++){
   const x=(Math.floor(i/2)-1)*2.7,y=i%2?-2.6:2.6;
   ring(x,y,.58,.76,.1,steel);label(i===5?'R':''+(i+1),x,y,.69,.74,cream);
   const light=ring(x,y,.73,.92,.11,gold);lights.push(light);light.visible=i===0
  }
  const gear=group(0,0,1);disk(0,0,0,.92,.33,ink,gear);ring(0,0,.19,.81,.11,silver,gear);disk(0,0,.19,.68,.12,0x9b5632,gear);
  control(p=>near(p,gear.position.x,gear.position.y,1.32),null,p=>{
   const g=gear.position,x=clamp(p.x,-2.7,2.7),rail=Math.round(x/2.7)*2.7;
   if(Math.abs(p.y)<.7){g.x=x;g.y=0}
   else if(Math.abs(x-rail)<.86&&(g.y===0||rail===g.x)){g.x=rail;g.y=clamp(p.y,-2.6,2.6)}
   const l=lights[order[n]];
   if(near(g,l.position.x,l.position.y,.69)){
    l.visible=false;progress(++n,8);if(n<8)lights[order[n]].visible=true;
    if(n===5)note('Саня: R — это, я так понимаю, «ракета»?',2.4)
   }
  })
 });
 job('Кто курил в фильтр?','Смахни все окурки за край фильтра, пока Саня ищет пепельницу.',6,()=>{
  dial(0,0,4.22);ring(0,0,.51,3.56,.4,red);
  for(let i=0;i<64;i++){const a=i*tau/64;rod(1.36*cos(a),1.36*sin(a),3.29*cos(a),3.29*sin(a),.58,.13,cream)}
  ring(0,0,.66,1.38,.2,steel);bolt(0,0,.63,.54);
  let n=0;
  for(let i=0;i<6;i++){
   const a=tau*i/6,g=group(cos(a)*2.43,sin(a)*2.43,1.14);g.rotation.z=a+.61;
   box(0,0,0,1.76,.43,.36,cream,g);
   box(-.56,0,.02,.68,.44,.38,0xe38727,g);
   box(.85,0,0,.27,.46,.39,rubber,g);box(.69,0,0,.11,.44,.38,red,g);
   control(p=>g.visible&&near(p,g.position.x,g.position.y,1.12),null,(p,b)=>{
    g.position.x+=(p.x-b.x)*1.6;g.position.y+=(p.y-b.y)*1.6;
    if(g.visible&&hypot(g.position.x,g.position.y)>4){g.visible=false;progress(++n,6)}
   },()=>{if(g.visible)g.position.set(cos(a)*2.43,sin(a)*2.43,1.14)})
  }
 });
 job('Косые фары','Перемести оба световых пятна в пунктирные прицелы своего цвета.',2,()=>{
  box(0,0,.16,9,7.88,.25,ink);
  for(let i=-3;i<=3;i++)box(0,i,.31,8.8,.028,.03,teal);
  let n=0;
  for(const s of [-1,1]){
   const x=s*2.15,y=1.48,c=s<0?gold:blue;
   for(let j=0;j<16;j++){const a=j*pi/8;box(x+1.59*cos(a),y+1.59*sin(a),.51,.3,.085,.12,c).rotation.z=a+pi/2}
   const beam=group(s*2.79,-2,.68);
   for(let j=0;j<4;j++)disk(0,0,j*.06,1.36-j*.25,.07,new T.Color(c).lerp(new T.Color(cream),j/4).getHex(),beam);
   box(0,0,.27,.69,.06,.04,ink,beam);box(0,0,.27,.06,.69,.04,ink,beam);
   drag(beam,p=>near(p,s*2.79,-2,1.55),p=>near(p,x,y,.81),()=>{beam.position.set(x,y,.6);progress(++n,2)},'Светишь в поле! Целься в круг того же цвета.')
  }
 });
 job('Да заведись, родная!','Поверни ключ вправо до II и держи, пока не загорятся три лампочки.',3,()=>{
  dial(0,-.37,3.37);ring(0,-.37,.59,2.15,.42,steel);
  const key=group(0,-.37,1.15);disk(0,0,0,1.66,.47,silver,key);
  box(0,.7,.42,.49,2.34,.4,ink,key);box(0,1.45,.64,1.49,1.75,.41,gold,key);box(0,1.92,.86,.84,.27,.16,rubber,key);
  const lamps=[];
  for(const i of range(3)){
   const a=pi*.75-i*pi*.25;
   label(['0','Ⅰ','Ⅱ'][i],2.74*cos(a),2.74*sin(a)-.37,.94,.62,cream);
   ring((i-1)*1.4,3.78,.42,.41,.09,silver);lamps.push(disk((i-1)*1.4,3.78,.51,.34,.11,mint))
  }
  let angle=pi/4,hold=0,held=false;
  control(p=>near(p,0,-.37,3.55),()=>held=true,p=>{angle=clamp(atan2(-p.x,p.y+.37),-pi/4,pi/4)},()=>{held=false;angle=pi/4});
  frame=d=>{
   key.rotation.z=angle;
   hold=held&&angle<-.56?hold+d:0;
   const n=Math.floor(hold/.46);lamps.forEach((l,i)=>l.visible=i<n);progress(n,3)
  }
 });
 job('Масло на нуле','Подними дно канистры справа, и отпусти в зелёной зоне. Нужно две порции.',2,()=>{
  const can=group(-.45,1.42,.82);
  box(2,-.92,0,3.18,2.68,.78,red,can);box(.44,0,0,1,.51,.46,gold,can);
  box(2.38,.61,0,1.78,.55,.41,red,can);box(2.38,.59,.22,1.15,.24,.31,ink,can);
  box(2,-.87,.42,2.61,1.55,.1,cream,can);
  label('10W-40',2,-.57,.51,.47,dark,can);
  label('НЕ ДЛЯ ЖАРКИ',2,-1.19,.51,.273,0xb32c13,can);
  const stream=box(-.45,-.03,.62,.19,2.85,.18,gold);
  box(-.45,-2.8,.27,3.18,2.93,.36,steel);box(-.45,-2.8,.5,2.79,2.69,.13,dark);
  const oil=box(-.45,-4,.64,2.65,.01,.1,gold);
  for(const y of [-2.36,-1.68])box(-.45,y,.8,3.56,.09,.08,mint);
  let v=0,portions=0;
  control(p=>p.x>-.6&&p.y>-.98,null,p=>{can.rotation.z=clamp(atan2(p.y-1.42,p.x+.45)+.45,0,1.11)},(p,cancel)=>{
   can.rotation.z=0;
   if(cancel)return;
   if(v>=1.64&&v<=2.32){progress(++portions,2);if(portions===1){v=0;note("Данил: Ещё одну! Аккуратнее, теперь льётся быстрее.",5)}}else if(v>2.32){v=0;note('Стёп, ты чё, фритюрницу собираешь? Лей до зелёного!')}
  });
  frame=d=>{stream.visible=can.rotation.z>.57;if(stream.visible)v=Math.min(2.51,v+d*(portions ? .8 : .52));oil.scale.y=Math.max(v,.01);oil.position.y=-4+v/2}
 });
 job('Скачут обороты','Пять раз поймай зелёную зону педалью. С каждым разом стрелка быстрее.',5,()=>{
  const cy=.94;dial(0,cy,3.55);
  const a=v=>pi*1.14-v*pi*1.28;
  for(let i=0;i<=40;i++){
   const t=a(i/40),r=i%5?2.45:2.22;
   rod(r*cos(t),cy+r*sin(t),2.88*cos(t),cy+2.88*sin(t),.67,.11,i>=23&&i<=32?mint:i>32?red:cream);
   if(i%5===0)label(''+i/5,1.92*cos(t),cy+1.92*sin(t),.72,.41,silver)
  }
  const needle=group(0,cy,.91);box(1.3,0,0,2.77,.13,.11,gold,needle);bolt(0,cy,1,.28);
  const pedal=group(0,-3.42,.51);
  box(0,0,0,3.8,1.67,.35,steel,pedal);
  for(let i=-3;i<=3;i++)box(i*.49,0,.24,.31,1.38,.22,rubber,pedal);
  let u=0,v=0,n=0,press=0;
  control(p=>near(p,0,-3.42,2),()=>{
   press=.16;
   if(v>.55&&v<.825){progress(++n,5);u=0;v=0}else note(v<.55?'Рано! Они ещё не смотрят. Жди зелёного.':'Поздно! Уже ушли. Лови зелёную дугу.',2)
  });
  frame=d=>{u+=d*(1.31+.19*n);v=.5-.5*cos(u);needle.rotation.z=a(v);press-=d;pedal.position.z=press>0?.19:.51}
 });
 job('Встал вентилятор','Раскрути лопасти круговыми движениями в любую сторону. Нужно два оборота.',2,()=>{
  disk(0,0,.19,4.38,.34,ink);ring(0,0,.51,4.13,.19,steel);
  for(let i=-6;i<=6;i++){const y=i*.56;box(0,y,.42,2*Math.sqrt(15-y*y),.13,.15,teal)}
  const fan=group(0,0,.84);
  for(let i=0;i<6;i++){
   const blade=group(0,0,0,fan);blade.rotation.z=i*pi/3;
   const b=box(2.2,0,0,2.9,1.21,.17,i?blue:gold,blade);b.rotation.x=-.5;b.rotation.z=.24;
   box(3.42,.3,.11,.21,1,.17,cream,blade).rotation.z=.24
  }
  disk(0,0,.95,1.09,.42,steel);bolt(0,0,1.23,.61);
  let turns=0;
  control(()=>true,null,(p,b)=>{
   if(near(p,0,0,.85)||near(b,0,0,.85))return;
   const a=atan2(p.y,p.x)-atan2(b.y,b.x),d=atan2(sin(a),cos(a));fan.rotation.z+=d;turns+=Math.abs(d);
   progress(Math.floor(turns/tau),2)
  })
 });
 job('А шашлык куда?','Перетащи запаску, ящик и канистру в подходящие углубления сверху.',3,()=>{
  box(0,1.93,.16,9,4.48,.26,steel);box(0,1.93,.31,8.69,4.19,.12,rubber);
  // Стёпа уже занял последнюю щель между багажом.
  box(0,-.52,.23,7.86,.086,.1,silver);
  ring(-3.98,-.52,.23,.22,.06,silver);
  for(let i=0;i<7;i++){
   const x=(i-3)*.84;
   box(x,-.52,.35,.61,.58,.47,i%2?0xa64a24:0xcd683a).rotation.z=.15*cos(i*3);
   box(x-.37,-.52,.34,.1,.54,.39,cream);
   box(x,-.52,.6,.36,.065,.03,0x76361d).rotation.z=.36;
  }
  let n=0;
  const items=[[-2.77,1.97],[.08,1.97],[2.98,1.97]];
  items.forEach(([x,y],i)=>{
   const u=[2.76,-2.81,0][i],g=group(u,-2.36,.74);
   if(!i){
    disk(x,y,.44,1.42,.13,ink);ring(x,y,.51,1.39,.06,cream);
    ring(0,0,0,.99,.38,ink,g);disk(0,0,0,.76,.46,steel,g);bolt(0,0,.31,.34,g)
   }else if(i===1){
    box(x,y,.43,2.82,1.97,.1,cream);box(x,y,.53,2.63,1.8,.11,ink);
    box(0,0,0,2.61,1.78,.78,blue,g);box(0,0,.42,2.63,.18,.1,ink,g);
    for(const a of [-.69,.69])box(a,0,.53,.26,.56,.14,silver,g)
   }else{
    box(x,y,.46,2.04,3.05,.14,cream);box(x,y,.57,1.86,2.88,.12,ink);
    box(0,0,0,1.77,2.46,.69,red,g);box(-.48,1.35,0,.59,.32,.5,gold,g);
    for(const a of [-1,1])rod(-.56,a*.77,.56,-a*.77,.41,.13,0xb22a27,g)
   }
   drag(g,p=>near(p,u,-2.36,1.41),p=>near(p,x,y,1.24),()=>{g.position.set(x,y,.89);progress(++n,3)},'Стёп, силой не пихай. Смотри на форму!')
  })
 });
 job('Гайка в масле','Свайпни в сторону. Гайка скользит до упора и должна остановиться на зелёном кольце.',5,()=>{
  const boards=[[[2,11,13,16,20,21,24,25,27,28,29,32,33],8],[[1,10,12,21,28,32,33,35],20],[[5,7,12,22],33],[[2,7,21,33],17],[[3,8,9,16,17,23,24,34],12]];
  const xy=i=>[(i%6-2.5)*1.43,(2.5-Math.floor(i/6))*1.43];
  const walls=range(36).map(i=>{
   const [x,y]=xy(i);
   box(x,y,.12,1.38,1.38,.19,0x493621);
   const g=group(x,y,.4);box(0,0,0,1.36,1.36,.41,steel,g);bolt(0,0,.26,.29,g);return g
  });
  const goal=ring(0,0,.4,.54,.12,mint);
  const nut=group(0,0,.67);disk(0,0,0,.59,.36,gold,nut,6);disk(0,0,.24,.25,.15,ink,nut);
  const arrow=group(0,0,1.12);
  for(const s of [-1,1])rod(.62,0,.13,s*.39,0,.15,cream,arrow);
  let round=0,pos=0,from=0,travel=0,idle=0,origin,dir=0;
  function slide(i,d){
   while(!(d===1&&i%6===5||d===-1&&i%6===0)&&walls[i+d]&&!walls[i+d].visible)i+=d;
   return i
  }
  function advice(start){
   const queue=[[start,0]],seen=new Set([start]);
   for(const [i,first] of queue)for(const d of [1,-1,6,-6]){
    const j=slide(i,d);
    if(j===boards[round][1])return first||d;
    if(!seen.has(j)){seen.add(j);queue.push([j,first||d])}
   }
   return 0
  }
  function reset(){
   const [blocks,end]=boards[round];
   walls.forEach((g,i)=>g.visible=blocks.includes(i));
   goal.position.set(...xy(end),.4);nut.position.set(...xy(0),.67);
   pos=idle=travel=0;arrow.visible=false;dir=advice(0);
   note('Поддон '+(round+1)+'/5. Свайп до упора. Останови гайку точно в зелёном кольце. Если застрял, подожди стрелку.',120)
  }
  reset();
  control(()=>!travel,p=>origin=p,null,(p,cancel)=>{
   const x=p.x-origin.x,y=p.y-origin.y;
   if(cancel||hypot(x,y)<.36)return;
   const d=Math.abs(x)>Math.abs(y)?Math.sign(x):-6*Math.sign(y);
   const next=slide(pos,d);if(pos===next)return;
   from=pos;pos=next;travel=.75;arrow.visible=false;idle=0
  });
  frame=d=>{
   if(travel){
    travel=Math.max(0,travel-d);const a=xy(from),b=xy(pos),f=1-(travel/.75)**2;
    nut.position.set(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,.67);nut.rotation.z=f*pi*2;
    if(!travel){
     if(pos===boards[round][1]){progress(++round,5);if(round<5)reset()}
     else if(!(dir=advice(pos))){reset();note('Вань, доставай магнит. Снова со старта!',2.4)}
    }
   }else if((idle+=d)>4){
    arrow.visible=true;arrow.position.set(...xy(pos),1.12);arrow.rotation.z=dir===1?0:dir===-1?pi:dir===6?-pi/2:pi/2
   }
  }
 });
 job('Вмятины на капоте','Выстучи вмятины, по 2–3 удара на каждую. По капоту, Данил. По капоту.',6,()=>{
  box(0,0,.22,8.62,8.39,.31,0xc3a57a);
  for(const s of [-1,1])box(s*3.86,0,.47,.13,7.88,.25,cream);
  for(let i=-4;i<=4;i++)box(i*.61,3.57,.45,.37,.14,.12,rubber);
  const hammer=group(0,0,1.46);box(1,-.98,0,.37,2.96,.32,gold,hammer).rotation.z=pi/4;
  box(0,0,.06,1.74,.86,.61,steel,hammer).rotation.z=.73;hammer.visible=false;
  let n=0,hit=0;
  const slots=mix(range(9)).slice(0,6);
  slots.forEach((i,j)=>{
   const x=(i%3-1)*2.46,y=2.32-Math.floor(i/3)*2.48,g=group(x,y,.54);
   ring(0,0,0,.92,.106,cream,g);disk(0,0,0,.91,.12,0x927042,g,10);disk(.07,-.12,.1,.69,.14,0x694628,g,9);
   let count=2+j%2;
   tap(x,y,1.23,()=>{
    if(!count)return;
    hit=.23;hammer.position.set(x,y,1.46);g.scale.multiplyScalar(.72);
    if(!--count){g.visible=false;progress(++n,6)}
   })
  });
  frame=d=>{hit-=d;hammer.visible=hit>0;hammer.rotation.z=hit*1.6}
 });
 function difficulty(i){return tough.includes(i)?'Сложный':medium.includes(i)?'Средний':'Лёгкий'}
 return {open,render,dispose,plan,title:i=>tasks[i][0]}
}
