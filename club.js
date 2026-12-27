function setupClub(make,pack){
 const script=[
 ['Повтори за мной, тогда скажу, как меня зовут.','Кристина. Или нет. Не помню.','Андрей: Ладно. Пока запишу «Возможная Кристина».'],
 ['Танцуй, а то не дам номер!','Вот номер. Это доставка пиццы.','Андрей: Алло, а у вас Кристина работает?'],
 ['Осилишь — потанцую с тобой.','Уже потанцевала. Ты моргнул.','Андрей: Бля, я линзы поправлял!'],
 ['Повтори, и поцелую в щёчку.','Серёг, у меня помада свежая. Чмокни его за меня.','Охранник: Ты только бородой не три, я после бритья.'],
 ['Сделай красиво, и пойду с тобой на свидание.','В 2040-м. В четверг.','Андрей: А пораньше? Мне к десяти домой.'],
 ['Ещё один танец — и пойдём в приватную комнату. Только ты и я.','Вот ключ. Закройся изнутри. Я постучу, когда мне швабра понадобится.','Андрей: А нахера в привате восемь вёдер?'],
 ['Удивишь — разрешу положить голову мне на грудь.','Держи. Это мой картонный стенд у входа. Только не помни, он в аренде.','Андрей: Можно я хоть с ней фотку маме скину?'],
 ['Давай погорячее. Хочу увидеть тебя утром в своей постели.','Я её на «Авито» выставила. Самовывоз с семи.','Андрей: Данил, у тебя на шахе багажник на крыше есть?'],
 ['Вывезешь этот трек — познакомлю с родителями. Папа уже здесь.','Серёг, иди сюда! Он тебя уже в щёчку целовал, помнишь?','Охранник: Сынок, ну сколько можно давать тебе намёки?'],
 ['Ладно. Последний танец. Если вывезешь — уйдём отсюда вместе.','Ладно, ты победил. У меня смена кончилась. Я через служебный, ты через главный.','Рома: АХАХА! Андрюх, мы с пиццы тут сидим!  •  Андрей: Вы ж клялись, что сюда ни ногой!  •  Саня: Мы и не танцевали. Мы за столиком.']
 ];
 // Measured kick grid in andrey.mp3. Each excerpt begins just before a beat.
 const beat=9/17, offsets=[0,44,88,132,180,224,268,312,356,408];
 const dirs=['←','↑','●','↓','→'],audio=new Audio();
 audio.preload='none';audio.src='andrey.mp3';
 let level=0,scene,phase='off',notes=[],combo,miss,energy,fire,best,elapsed=0,start,anim=0,last=0,ouch=-1,hit=-1,token=0,waiting=0,quiet=false,gesture,frameId;
 try{level=Math.min(9,Math.max(0,Number(localStorage.andrey)|0))}catch{}
 // Separate club model, independent of the runner's skins and the road-trip cast.
 function clubRuslan(parent){
  const g=group(0,0,parent),body=group(0,0,g),head=group(0,0,body);
  g.name='Руслан';body.position.y=.9;head.position.y=.83;
  const skin='#e1a17f',tee='#fffaf0',jeans='#35516b',ink='#24212a';
  for(const d of [-1,1]){
   const x=d*.153;
   cyl(.145,.116,.84,jeans,x,.493,0,g,9).scale.z=1.14;
   cyl(.12,.124,.05,'#49647b',x,.13,0,g,9);
   box(.218,.118,.324,ink,x,.086,.036,g);
   box(.222,.039,.334,tee,x,.028,.036,g);
   const arm=group(d*.337,0,body);arm.position.y=.676;
   arm.rotation.z=d*.12;arm.rotation.x=-.19;
   cyl(.093,.069,.51,skin,0,-.394,0,arm,9);
   ball(.084,skin,0,-.666,0,arm).scale.y=1.24;
   cyl(.12,.113,.237,tee,0,-.076,0,arm,9);
   ball(.119,tee,0,.026,0,arm);pack(arm);
  }
  cyl(.294,.299,.178,jeans,0,.866,0,g).scale.z=.65;
  cyl(.302,.29,.05,ink,0,.927,0,g).scale.z=.68;
  cyl(.36,.306,.65,tee,0,.393,0,body).scale.z=.65;
  cyl(.164,.362,.09,tee,0,.758,0,body).scale.z=.65;
  cyl(.115,.118,.154,skin,0,.85,0,body);
  // Printed chest panel, kept separate from the vertex-colour batch.
  const c=document.createElement('canvas');c.width=384;c.height=272;
  const ctx=c.getContext('2d');ctx.fillStyle=ink;ctx.textAlign='center';
  ctx.fill(new Path2D('M64 37L92 9L129 16L152 36L238 34L274 60L309 67L330 45L328 73L301 81L257 70L278 104L234 104L213 71L174 75L150 104L115 104L140 62L108 54L92 96L51 96L84 77L92 47L61 56Z'));
  ctx.font='900 83px Georgia,serif';ctx.fillText('LONSDALE',192,187,372);
  ctx.fillRect(10,196,364,8);ctx.font='bold 38px Arial';ctx.fillText('LONDON',192,246);
  const print=new T.Mesh(new T.PlaneGeometry(.486,.338),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true}));
  print.position.set(0,.475,.226);print.rotation.x=-.061;body.add(print);
  mesh(new T.SphereGeometry(.272,12,10),skin,0,.295,0,head).scale.set(1,1.08,.95);
  cyl(.25,.189,.205,skin,0,.174,0,head,10).scale.z=.96;
  const buzz=mesh(new T.SphereGeometry(.274,12,5,0,Math.PI*2,0,1.16),'#be976c',0,.297,-.013,head);
  buzz.scale.set(1,1.093,.96);buzz.rotation.x=-.15;
  for(const d of [-1,1]){
   ball(.063,skin,d*.26,.268,0,head).scale.set(.72,1.36,.71);
   ball(.032,'#34302c',d*.097,.31,.234,head).scale.set(.9,1.1,.65);
   box(.096,.018,.022,'#876042',d*.097,.373,.23,head).rotation.z=d*.06;
   box(.044,.018,.022,'#863e36',d*.061,.187,.219,head).rotation.z=d*.48
  }
  ball(.034,'#d58c67',0,.251,.254,head);
  const mouth=box(.106,.021,.022,'#803630',0,.176,.235,head);
  pack(head,[mouth]);pack(body);pack(g);
  Object.assign(g.userData,{n:g.name,body,head,mouth});
  return g
 }
 function stage(){
  const s=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.1,60);
  s.background=new T.Color('#200825');s.fog=new T.Fog('#34102f',9,20);
  s.add(new T.HemisphereLight('#ffe3f9','#cf6374',.86));
  const sun=new T.DirectionalLight('#fff0bc',.91);sun.position.set(3,5,4);s.add(sun);
  const props=group(0,0,s),lights=[],crowd=[],friends=[],bits=[];
  const solid=(w,h,d,col,x,y,z,parent=props)=>box(w,h,d,col,x,y,z,parent);
  function neon(col,w,h,x,y,z){
   const m=solid(w,h,.06,col,x,y,z,s);m.material=new T.MeshBasicMaterial({color:col});return m
  }
  solid(40,.2,28,'#220d29',0,-.13,0);
  for(let i=-6;i<=6;i++)for(let j=-4;j<=3;j++)solid(.94,.05,.94,['#58204c','#342044','#86214c','#352144'][Math.abs(3*i+j+12)%4],i,0,j);
  for(let i=0;i<5;i++){
   const col=i%2?'#ff3e86':'#ffb23f';
   for(let d of [-1,1])lights.push(neon(col,.068,8,d*(2+i*.64),1,-4-i*.64));
   lights.push(neon(col,4+i*1.28,.07,0,4.96,-4-i*.64))
  }
  const dj=make(7);s.add(dj);dj.position.set(0,.35,-3.6);
  solid(3,1.3,1,'#29132e',0,.66,-2.98);
  for(let i=-6;i<=6;i++)lights.push(neon(i%2?'#ffcc42':'#fb2864',.13,.77,i*.21,.65,-2.45));
  for(let d of [-1,1]){
   solid(1.02,2.52,.8,'#180f22',d*2.15,1.3,-2.7);
   for(let y of [.72,1.89]){
    cyl(.46,.46,.12,'#963853',d*2.15,y,-2.26,props,16).rotation.x=Math.PI/2;
    cyl(.36,.36,.15,'#201328',d*2.15,y,-2.22,props,16).rotation.x=Math.PI/2;
    ball(.16,'#ffb34e',d*2.15,y,-2.13,props)
   }
  }
  const mirror=mesh(new T.IcosahedronGeometry(.51,1),'#fff',0,3.54,-2.5,s);
  mirror.material=new T.MeshNormalMaterial({flatShading:true});
  const beams=[];
  for(let d of [-1,1]){
   const g=group(d*2,-1.7,s);g.position.y=4.8;
   const cone=cyl(.04,1,6,'#fff',0,-3,0,g,16);
   cone.material=new T.MeshBasicMaterial({color:d<0?'#f82291':'#ffcc5e',transparent:true,opacity:.17,depthWrite:false,blending:T.AdditiveBlending});beams.push(g)
  }
  const guy=make(5),girl=make(6),guard=make(7);
  s.add(guy,girl,guard);guard.scale.setScalar(1.13);
  // Club-only stage costume. Keep the original head rig and rebuild the silhouette.
  const {head,body,arms,legs,mouth}=girl.userData;
  const skin='#db916f',satin='#201020',ruby='#d60b53',gold='#ffd76a';
  function strip(g){
   for(const m of [...g.children])if(m!==head){
    m.traverse(o=>o.geometry?.dispose());g.remove(m)
   }
  }
  arms.forEach(a=>body.remove(a));strip(body);body.add(...arms);
  body.position.y=1.13;head.position.y=.79;head.scale.setScalar(.87);
  mouth.material=M('#b61639');mouth.scale.set(1.13,1.8,1);
  function band(g,c,x,y,z,r,R,h,depth=1){
   const m=cyl(r,R,h,c,x,y,z,g,12);m.scale.z=depth;return m
  }
  band(body,skin,0,.135,0,.156,.259,.31,.71);
  band(body,skin,0,.439,0,.245,.156,.31,.71);
  band(body,skin,0,.649,0,.254,.245,.12,.67);
  band(body,skin,0,.741,0,.091,.255,.09,.66);
  band(body,skin,0,.817,0,.087,.09,.155);
  band(body,satin,0,.805,0,.095,.096,.041);
  band(body,ruby,0,.094,0,.221,.267,.13,.735);
  band(body,satin,0,.173,0,.207,.222,.047,.75);
  band(body,satin,0,.456,0,.221,.212,.064,.78);
  ball(.031,gold,0,.791,.099,body);
  ball(.033,gold,0,.467,.186,body);
  ball(.023,gold,0,.18,.17,body);
  solid(.46,.79,.27,'#4c1822',0,.142,-.2,head);
  for(let d of [-1,1]){
   const j=d>0?1:0,L=legs[j],A=arms[j];
   strip(L);strip(A);L.position.set(d*.133,1.12,0);A.position.set(.248*d,.685,0);
   band(L,skin,0,-.238,0,.121,.078,.515);
   band(L,satin,0,-.612,0,.104,.074,.473);
   band(L,satin,0,-.916,0,.077,.058,.182);
   band(L,ruby,0,-.38,0,.11,.11,.058);
   band(L,satin,0,-.246,0,.114,.113,.035);
   solid(.029,.215,.025,satin,d*.066,-.139,.081,L).rotation.z=-d*.19;
   solid(.149,.111,.251,satin,0,-1,.052,L).rotation.x=.32;
   solid(.14,.059,.13,ruby,0,-1.088,.123,L);
   solid(.043,.142,.054,gold,0,-1.047,-.045,L);
   band(A,skin,0,-.134,0,.076,.056,.335);
   ball(.078,skin,0,0,0,A);
   band(A,satin,0,-.449,0,.067,.042,.41);
   band(A,gold,0,-.255,0,.071,.071,.023);
   ball(.063,satin,0,-.676,0,A).scale.y=1.51;
   ball(.139,ruby,d*.119,.565,.119,body).scale.set(.98,.85,.85);
   solid(.033,.2,.028,satin,d*.172,.677,.13,body).rotation.z=-d*.31;
   for(let k=0;k<4;k++)ball(.014,gold,d*(.04+k*.044),.608+.019*k,.213-.01*k,body);
   ball(.126,'#6d2336',.216*d,.27,-.05,head).scale.y=2.2;
   ball(.117,'#50182a',d*.245,.08,-.09,head).scale.set(.86,3.8,1.36);
   ball(.047,gold,.247*d,.117,.088,head).scale.y=1.5;
   solid(.087,.016,.018,'#3b0f18',d*.114,.334,.247,head).rotation.z=d*.18;
   pack(L);pack(A)
  }
  pack(body);
  // Raised side stages, brass poles and pleated velvet curtains.
  const dancers=[];
  for(const d of [-1,1]){
   for(let i=0;i<10;i++)band(props,i%2?'#7b113a':'#550926',d*(1.9+i*.28),2.65,-4,.23,.26,6);
   const pole=d*1.52;
   band(props,gold,pole,2.38,-1.48,.034,.034,4.76);
   band(props,satin,pole,.17,-1.48,.59,.65,.3);
   band(props,gold,pole,.33,-1.48,.6,.6,.045);
   const extra=group(pole,-1.55,s);
   extra.position.y=.36;extra.scale.setScalar(.91);
   // Clone the meshes without duplicating the rig references in userData.
   for(const src of [body,...legs])extra.add(src.clone());
   dancers.push(extra)
  }
  const shirt=group(0,0,guy.userData.arms[1]);shirt.position.y=-.72;
  solid(.37,.49,.07,'#ffecdb',0,-.21,0,shirt);solid(.65,.15,.07,'#fff6dc',0,-.07,0,shirt);
  const table=group(1.56,1,s);
  cyl(.52,.52,.1,'#9b552d',0,.82,0,table);cyl(.06,.12,.8,'#ed9966',0,.4,0,table);
  for(let j=-1;j<2;j++)cyl(.085,.065,.24,'#feac29',j*.23,.99,0,table);
  for(let i=1;i<5;i++){const f=make(i);s.add(f);friends.push(f)}
  friends.push(clubRuslan(s));
  for(let i=0;i<20;i++){
   const d=i%2?1:-1,g=group(d*(1.55+(i%6)*.36),-1.6+Math.floor(i/6)*.69,s);
   const color=['#f2326e','#ab68fe','#f6992e','#5fcbbf'][i%4];
   cyl(.26,.22,.85,color,0,1.18,0,g);ball(.224,'#bd7356',0,1.84,0,g);ball(.222,'#412238',0,1.93,-.05,g);
   for(let k of [-1,1]){cyl(.08,.07,.87,'#462348',k*.13,.43,0,g);cyl(.07,.06,.8,'#ce8665',k*.36,1.65,0,g).rotation.z=-k*.48}
   pack(g);crowd.push(g)
  }
  pack(props);
  for(let i=0;i<75;i++)bits.push(solid(.06,.13,.02,['#ff2366','#ffdb40','#6cffff'][i%3],0,0,0,s));
  return function render(t){
   const end=phase==='win'&&level===9, kiss=phase==='win'&&level===3;
   const wide=innerWidth>innerHeight&&innerHeight<=550;
   cam.aspect=innerWidth/innerHeight;cam.position.set(0,2.14,Math.max(7.95,4.35/cam.aspect)*(end?1.32:1));
   cam.lookAt(0,1.19,0);cam.setViewOffset(innerWidth,innerHeight,wide?innerWidth*.265:0,wide?0:innerHeight*.16,innerWidth,innerHeight);
   const a=t*Math.PI/beat,b=Math.sin(a),pump=Math.abs(b),active=phase==='play';
   mirror.rotation.y=t;beams.forEach((g,i)=>g.rotation.z=Math.sin(t*1.7+i*3)*.51);
   lights.forEach((m,i)=>{m.visible=i<3+level*1.4||i>=15;if(i>=15)m.scale.y=.25+.87*Math.abs(Math.sin(a+i))});
   crowd.forEach((g,i)=>{g.visible=i<level*2&&!end&&Math.abs(g.position.x)>1.9;g.position.y=Math.abs(Math.sin(a+i))*.19;g.rotation.z=.1*Math.sin(a+i)});
   bits.forEach((m,i)=>{m.visible=end||phase==='win'||active&&i<level*5;m.position.set(2.6*Math.sin(i*12+t),4.5-((i*1.12+t*1.68)%5),Math.cos(i)*1.3);m.rotation.set(i+t,t*3,i+t*2)});
   const crash=Math.max(0,1-(anim-ouch)/.68),fall=Math.sin(crash*Math.PI),type=miss%3;
   const spin=active&&level>=7&&elapsed/beat%8>5&&!crash?Math.min(1,(elapsed/beat%8-5)*3,(8-elapsed/beat%8)*3):0;
   const move=active ? .4+level*.09 : .17,boost=Math.max(0,1-(anim-hit)*3);
   guy.position.set(end?-.74:-.57+b*.1, .05+pump*move*.26+spin*2.15-(type===1?.83*fall:0)+(type===0?fall:0),end?1.35:type===0?-3*fall:0);
   guy.rotation.set(type===0?fall*2:0,.35+b*move*.58+spin*((elapsed/beat)%8-5)*4.19,spin*Math.PI+b*.13+(type===2?-fall*1.24:0));
   guy.userData.legs.forEach((l,i)=>{l.rotation.x=b*(i?1:-1)*move;l.rotation.z=(i?1:-1)*(.13+spin*.7+(type===1?fall*1.38:0))});
   shirt.visible=active&&level>=3&&!spin;
   guy.userData.arms.forEach((l,i)=>{l.rotation.z=(i?1:-1)*(.38+move*(1+(i?b:-b))+boost*.48+(i&&shirt.visible?1.2:0));l.rotation.x=-move*.7});
   shirt.rotation.z=Math.sin(a*2);
   dancers.forEach((g,i)=>{g.visible=level>=2+i*2&&!end;g.rotation.y=t*1.5+i*3;g.position.x=(i?1:-1)*1.52+.26*Math.cos(g.rotation.y);g.position.z=-1.48-.26*Math.sin(g.rotation.y);g.children[0].rotation.z=.21*b});
   legs.forEach((l,i)=>l.rotation.x=(i?1:-1)*.25*b);
   body.position.x=.066*b;
   girl.position.set(.66+(end?Math.min(6,(anim-ending)*2):0),.05+.1*pump,-.34);girl.rotation.y=end?1.6:-.42;girl.userData.body.rotation.z=-.16*b;
   girl.userData.arms.forEach((l,i)=>l.rotation.z=(i?1:-1)*(1.38+Math.sin(a*.5+i*2)*1.19));
   guard.visible=kiss;guard.position.set(-1.04,.04,.05);guard.rotation.z=-.28;guard.rotation.y=1.3;
   table.position.set(end ? .85 : 1.34,.04,end?-.44:.38);table.rotation.z=type===2?-fall*1.5:0;
   friends.forEach((f,i)=>{f.visible=end;f.position.set((i-2)*.74,.06+.09*pump,-.62);f.userData.body.rotation.x=.22*pump;f.userData.mouth.scale.y=3});
   R.render(s,cam)
  }
 }
 let ending=0;
 function chart(){
  const list=[];
  const interval=[0,0,0,12,8,6,5,4,3,2][level];
  function note(t){
   let key=Math.floor(Math.random()*5);
   const prev=list[list.length-1];
   if(prev&&t-prev.time/beat<.6&&prev.el.textContent===dirs[key])key=(key+1)%5;
   const fake=level>=6&&key!==2&&(list.length%5===1||Math.random()<.14);
   const el=document.createElement('i');el.textContent=dirs[key];el.style.left=(10+20*key)+'%';
   el.className=fake?'fake':key===2?'tap':'';
   list.push({time:t*beat,el,key:fake?4-key:key,done:false})
  }
  for(let t=4;t<63;t++){
   const k=t-4;
   if(level<3&&k%2&&k%8>=level*2)continue;
   if(level===3&&k%8===7)continue;
   note(t);
   if(interval&&(k+1)%interval===0)note(t+.5)
  }
  return list
 }
 const setMusic=()=>{$('dj').textContent=quiet?'⚠️':audio.muted?'🔇':'🔊';$('dj').setAttribute('aria-label',quiet?'Повторить загрузку':audio.muted?'Включить музыку':'Выключить музыку')};
 function stop(){token++;audio.pause();gesture=null}
 function startAtPosition(){
  quiet=false;
  if(audio.error)audio.load();
  audio.currentTime=start+elapsed;
  play();
  setMusic()
 }
 function play(){
  const id=++token;waiting=0;
  audio.play().catch(()=>{if(id===token){stop();quiet=true;setMusic()}})
 }
 $('dj').onclick=()=>{
  if(quiet&&phase==='play')return startAtPosition();
  audio.muted=!audio.muted;
  setMusic()
 };
 function hud(){
  $('level').textContent='ТУР '+(level+1)+' / 10';
  $('streak').textContent='×'+combo+' КОМБО';
  $('guts').firstChild.style.width=energy+'%';
  $('courage').textContent=miss?'МИМО '+miss+'/5':'КУРАЖ '+energy;
 }
 function card(mode){
  phase=mode;stop();quiet=false;setMusic();ending=anim;ouch=hit=-2;
  const intro=mode==='intro',lost=mode==='lose',final=mode==='win'&&level===9;
  $('lane').hidden=true;$('ticket').hidden=false;$('judge').textContent='';
  $('stamp').textContent='ЗАЖИГАЛОЧКА   ★   '+String(level+1).padStart(2,'0')+' / 10';
  $('guest').textContent=intro?(level?'На слабо':'Андрей, слабо?'):lost?'Кураж вышел':final?'Пацаны?!':'Огонь!';
  $('quote').textContent=lost?(miss>=5?'Пять мимо подряд. Андрей, ты под соседний клуб танцуешь?':'Кураж на нуле. Охранник уже лучше двигается.'):script[level][intro?0:1];
  $('rules').textContent=intro?'На линии свайпай по стрелке, на ● тапай. Можно в любом месте.'+(level>=3?' Пары — два быстрых жеста.':'')+(level>=6?' Красная — свайп наоборот!':''):lost?'Огонь: '+fire+'   •   Лучшее комбо: ×'+best:script[level][2];
  $('dance').textContent=intro?'На танцпол  ▶':lost?'Ещё раз':final?'С начала':'Следующий тур  →';
  $('ticket').scrollTop=0;
  if(mode==='win')try{localStorage.andrey=final?0:level+1}catch{}
 }
 function enter(){
  energy=75;combo=miss=fire=best=0;hud();card('intro')
 }
 function begin(){
  combo=miss=fire=best=elapsed=0;energy=75;hud();
  $('ticket').hidden=true;$('lane').hidden=false;$('notes').replaceChildren();$('clockbar').value=0;
  $('tip').textContent=level>=6?'КРАСНАЯ — НАОБОРОТ':'СВАЙП ПО СТРЕЛКЕ   •   КРУГ — ТАП';
  notes=chart();phase='play';start=offsets[level]*beat+.123;
  startAtPosition()
 }
 $('dance').onclick=()=>{if(phase==='win'){level=(level+1)%10;enter()}else begin()};
 $('g2').onclick=()=>{
  scene??=stage();state='club';paused=false;$('menu').hidden=true;$('club').hidden=$('pb').hidden=false;
  last=performance.now();enter();frameId=requestAnimationFrame(frame)
 };
 function leave(){
  if(phase==='win')level=(level+1)%10;
  cancelAnimationFrame(frameId);
  phase='off';stop();$('club').hidden=true;menu()
 }
 $('leave').onclick=leave;
 $('home').addEventListener('click',()=>{if(phase!=='off')leave()});
 $('pb').addEventListener('click',stop);
 $('resume').addEventListener('click',()=>{
  if(phase==='off')return;
  last=performance.now();
  if(phase==='play'&&!quiet)play()
 });
 function judge(note,grade){
  if(note){note.el.remove();note.done=true}
  if(!grade){combo=0;miss++;energy=Math.max(0,energy-18);ouch=anim}
  else {hit=anim;miss=0;best=Math.max(best,++combo);if(grade===2)fire++;energy=Math.min(100,energy+(grade===2?5:3))}
  hud();
  $('judge').textContent=['Мимо!','Норм','Огонь!'][grade];$('judge').style.color=['#ff6982','#fff','#ffda52'][grade];
  if(!energy||miss>=5)card('lose')
 }
 const live=()=>state==='club'&&phase==='play'&&!paused&&!document.hidden;
 const clock=()=>audio.seeking||audio.readyState<2?elapsed:Math.max(elapsed,audio.currentTime-start);
 function expire(time){
  for(const n of notes){if(n.time>=time-.21||!live())break;if(!n.done)judge(n,0)}
 }
 function input(k){
  if(!live())return;
  const time=quiet?elapsed:clock();expire(time);if(!live())return;
  let n=notes.find(x=>!x.done);
  if(!n)return;
  if(time>n.time){
   const next=notes[notes.indexOf(n)+1];
   // Allow recovery on the second beat of a pair without penalizing a correct late first gesture.
   if(next&&next.key===k&&next.time-time<time-n.time){judge(n,0);if(!live())return;n=next}
  }
  if(time<n.time-.21){if(time>=notes[0].time-.21)judge(null,0);return}
  judge(n,n.key!==k?0:Math.abs(time-n.time)<.098?2:1)
 }
 const floor=$('floor');
 floor.onpointerdown=e=>{
  if(!live()||gesture||e.button!==0)return;
  if(e.pointerType!=='touch')floor.setPointerCapture(e.pointerId);
  gesture={x:e.clientX,y:e.clientY,id:e.pointerId}
 };
 floor.onpointermove=e=>{
  if(gesture?.id!==e.pointerId)return;
  const x=e.clientX-gesture.x,y=e.clientY-gesture.y;
  if(Math.max(Math.abs(x),Math.abs(y))<21)return;
  gesture=null;input(Math.abs(x)>Math.abs(y)?x<0?0:4:y<0?1:3)
 };
 floor.onpointerup=e=>{floor.onpointermove(e);if(gesture?.id===e.pointerId){gesture=null;input(2)}};
 floor.onlostpointercapture=floor.onpointercancel=e=>{if(gesture?.id===e.pointerId)gesture=null};
 addEventListener('orientationchange',()=>{gesture=null});
 addEventListener('keydown',e=>{
  if(!live()||e.repeat)return;
  const k=['ArrowLeft','ArrowUp',' ','ArrowDown','ArrowRight'].indexOf(e.key);
  if(k>=0){e.preventDefault();input(k)}
 });
 function frame(now){
  if(state!=='club')return;
  frameId=requestAnimationFrame(frame);
  const dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;
  if(paused)return;
  anim+=dt;
  if(live()){
   if(quiet)elapsed+=dt;
   else if(clock()>elapsed){elapsed=clock();waiting=0}
   else if((waiting+=dt)>4){stop();quiet=true;setMusic()}
   expire(elapsed);
   if(live()){
    const travel=1.98-.103*level;
    for(const n of notes){
     if(n.done)continue;
     const diff=n.time-elapsed;
     if(diff>travel)break;
     if(!n.el.parentNode)$('notes').append(n.el);
     n.el.style.top=(76-72*diff/travel)+'%'
    }
    $('clockbar').value=elapsed/beat;
    if(elapsed>=64*beat)card('win')
   }
  }
  if(anim-Math.max(hit,ouch)>.52)$('judge').textContent='';
  scene(phase==='play'?elapsed:anim)
 }
}
