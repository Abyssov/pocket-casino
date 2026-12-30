// Purrs & Meows: pravidla a šance. Celé kolo se spočítá předem, obrazovka ho jen přehraje.
// Všechny výhry jsou násobky celkové sázky. Buňka = řádek*5 + válec.
const ENGINE=(()=>{
const LOW=['9','10','J','Q','K','A'],HIGH=['bone','fish','gry','ora','whi'],REG=[...LOW,...HIGH];
const PAY={'9':[.15,.4,1],'10':[.2,.45,1.1],J:[.25,.5,1.3],Q:[.3,.6,1.5],K:[.35,.75,1.8],A:[.35,.8,2],bone:[.6,1.4,3.5],fish:[.7,1.7,4.5],gry:[1,2.5,7],ora:[1.4,3.5,10],whi:[2,5,16]};
const W={'9':33,'10':28,J:21,Q:16,K:13,A:11,bone:9,fish:7,gry:6,ora:5,whi:4};
const JACK={mini:10,minor:25,major:100,grand:500,super:1500,ultra:5000};
const CFG={stack:.45,wild:.07,yarn:.1355,mouse:.0975,gold:.12,diam:.03,six:.07,cap:10000,full:10,mulOn:['mini','minor','major'],mul:[[1,70],[2,22],[3,8]]};
const HOUSE={
 1:[[.25,50],[.5,30],[.75,10],[1,10]],
 2:[[1,55],[1.5,20],[2,13],[3,5],[5,3],['mini',2.5],['minor',.5]],
 3:[[5,62],[8,18],[10,9],[15,4.5],[25,1.5],[50,.4],[150,.03],['mini',2.5],['minor',1],['major',.12],['grand',.01],['wheel',.8]],
 4:[[15,62],[20,18],[25,9],[50,4],[100,.8],[150,.3],['minor',4],['major',.9],['grand',.08]]};
const MODES={
 free:{name:'Free Games',rows:3,max:3,p:.085},
 chase:{name:'Mouse Chase',rows:3,max:3,p:.05,mice:.05,init:'mice'},
 giant:{name:'Giant Yarn',rows:3,max:3,p:.105,init:'giant'},
 castles:{name:'Cat Castles',rows:3,fix:3,p:.05,init:'set'},
 schase:{name:'Super Mouse Chase',rows:6,max:3,p:.035,mice:.045,init:'mice'},
 sgiant:{name:'Super Giant Yarn',rows:6,max:3,p:.085,init:'giant'},
 scastles:{name:'Super Cat Castles',rows:6,fix:3,p:.045,init:'set'},
 uyarn:{name:'Ultra Yarn',rows:6,max:4,p:.06,multi:1,init:'boxes'},
 ucastle:{name:'Ultra Mega Castle',rows:6,max:4,p:.055,init:'giantcastle'},
 upalace:{name:'Ultra Palaces',rows:6,fix:4,p:.045,init:'set'}};
// váha výseče = skutečná šance v procentech
const WHEELS=[
 {name:'Wheel',s:[['chase',24],['mini',9],['giant',14],['minor',7],['castles',14],['up',8],['giant',14],['mini',8.7],['major',1.2],['grand',.1]]},
 {name:'Super Wheel',s:[['schase',28],['major',4],['sgiant',18],['up',11],['scastles',18],['super',.3],['sgiant',19.2],['grand',1.5]]},
 {name:'Ultra Wheel',s:[['uyarn',18],['major',3],['ucastle',17],['grand',1.8],['upalace',12],['super',.8],['schase',17],['scastles',14],['ultra',.2],['sgiant',16.2]]}];
const make=(rng=Math.random)=>{
 const pick=(a,w=x=>x[1])=>{let t=0;for(const x of a)t+=w(x);let u=rng()*t;for(const x of a)if((u-=w(x))<0)return x;return a[a.length-1]};
 const RW=REG.map(k=>[k,W[k]]),int=(a,b)=>a+Math.floor(rng()*(b-a+1));
 const cells=(rows)=>{const o=[];for(let i=0;i<rows*5;i++){const c=i%5,up=o[i-5];o.push(c>0&&c<4&&rng()<CFG.wild?'wild':up&&up!=='wild'&&rng()<CFG.stack?up:pick(RW)[0])}return o};
 const ways=(g,rows)=>{const out=[];const k6=rows===6?CFG.six:1;for(const s of REG){let w=1,n=0;const hit=[];for(let c=0;c<5;c++){let m=0;for(let r=0;r<rows;r++){const i=r*5+c;if(g[i]===s||g[i]==='wild'){m++;hit.push(i)}}if(!m)break;w*=m;n++}
   if(n>=3)out.push({s,n,w,x:PAY[s][n-3]*w*k6,hit:hit.filter(i=>i%5<n)})}return out};
 const sum=a=>a.reduce((t,x)=>t+x.x,0);
 const house=l=>{const[v]=pick(HOUSE[l]);return typeof v==='number'?{x:v}:v==='wheel'?{x:0,wheel:1}:l>=3&&CFG.mulOn.includes(v)?(m=>({x:JACK[v]*m,jack:v,mul:m}))(pick(CFG.mul)[0]):{x:JACK[v],jack:v}};
 const feature=(mode,trig)=>{const m=MODES[mode],N=m.rows*5,lv=Array(N).fill(0),f={type:'feature',mode,rows:m.rows,init:{},spins:[]};
  // Klubíčko na hotové stavbě se odrazí na nejbližší z nejvyšších nedokončených. Když je plno, platí 10× sázku.
  const top=m.fix||m.max;let pz=0;
  const dist=(a,b)=>{const c=a%5-b%5,r=(a-a%5-b+b%5)/5;return c*c+r*r};
  const touch=(i,n=1)=>{const ops=[],own=m.fix?(lv[i]<top?1:0):Math.min(n,top-lv[i]);if(own){lv[i]=m.fix||lv[i]+own;ops.push({i,l:lv[i]});n-=own}
   while(n-->0){let t=-1;for(let j=0;j<N;j++)if(lv[j]<top&&(t<0||lv[j]>lv[t]||lv[j]===lv[t]&&dist(i,j)<dist(i,t)))t=j;if(t<0){pz+=CFG.full;ops.push({i,full:1})}else{lv[t]=m.fix||lv[t]+1;ops.push({i,to:t,l:lv[t]})}}return ops};
  const some=(n,k=N)=>{const s=new Set();while(s.size<n)s.add(int(0,k-1));return[...s]};
  const run=ms=>ms.map(i=>{const o=[];for(let c=i%5;c<5;c++)o.push(touch(i-i%5+c));return o});
  if(mode==='free')trig.forEach(i=>touch(i));
  if(m.init==='set'||m.init==='boxes')some(int(3,5)).forEach(i=>{touch(i);(f.init.at??=[]).push(i)});
  if(m.init==='mice'){let a=some(int(3,5),15);if(m.rows===6)a=a.flatMap(i=>[i,i+15]);f.init.mice=a;f.init.run=run(a)}
  if(m.init==='giant'||m.init==='giantcastle'){const[w,h]=pick([[[2,2],50],[[3,3],36],[m.rows===6?[3,5]:[5,3],14]])[0],c0=int(0,5-w),r0=int(0,m.rows-h);f.init.giant={w,h,c:c0,r:r0,lv:mode==='ucastle'?3:1};for(let r=0;r<h;r++)for(let c=0;c<w;c++)lv[(r0+r)*5+c0+c]=f.init.giant.lv}
  f.start=[...lv];f.init.pz=pz;let left=6,done=0;
  while(left>0&&done<40){left--;done++;const g=cells(m.rows),sp={yarn:[],mice:[],extra:0};
   for(let i=0;i<N;i++)if(rng()<m.p){const n=m.multi?pick([[1,70],[2,22],[3,8]])[0]:1;g[i]=['yarn','yarn2','yarn3'][n-1];sp.yarn.push([i,n])}
   if(m.mice)for(let i=0;i<N;i++)if(rng()<m.mice/1.6&&!g[i].startsWith('yarn')){g[i]='mouse';sp.mice.push(i)}
   sp.g=g;sp.wins=ways(g,m.rows);sp.x=sum(sp.wins);pz=0;sp.ops=sp.yarn.map(([i,n])=>touch(i,n));sp.run=run(sp.mice);sp.pz=pz;
   if(sp.yarn.reduce((t,y)=>t+y[1],0)>=3){sp.extra=1;left++}sp.lv=[...lv];sp.left=left;f.spins.push(sp)}
  f.reveal=lv.map((l,i)=>l?{i,l,...house(l)}:null).filter(Boolean).sort((a,b)=>a.l-b.l||a.i%5-b.i%5||a.i-b.i);
  let wh=0;f.reveal.forEach(r=>{if(r.wheel&&wh++){r.wheel=0;r.x=5}});
  f.x=sum(f.spins)+sum(f.reveal)+f.init.pz+f.spins.reduce((t,x)=>t+x.pz,0);f.wheel=wh>0;return f};
 const wheel=t=>{const o={type:'wheel',stops:[],x:0};for(;;){const s=WHEELS[t].s,T=s.reduce((a,x)=>a+x[1],0);let u=rng()*T,i=0;while(u>=s[i][1]&&i<s.length-1)u-=s[i++][1];o.stops.push({t,i,f:.12+.76*Math.min(1,Math.max(0,u/s[i][1]))});const k=s[i][0];if(k==='up'){t++;continue}if(JACK[k]){o.jack=k;o.x=JACK[k]}else o.mode=k;return o}};
 const chain=q=>{const out=[];let guard=0;while(q.length&&guard++<12){const j=q.shift();if(j.pack)out.push(j.pack);else if(j.wheel!=null){const w=wheel(j.wheel);out.push(w);if(w.mode)q.unshift({mode:w.mode})}else{const f=feature(j.mode,j.trig);out.push(f);if(f.wheel)q.push({wheel:0})}}return out};
 const spin=()=>{const g=cells(3),yarn=[],mice=[];
  for(let i=0;i<15;i++)if(rng()<CFG.yarn)g[i]='yarn';
  for(let c=0;c<5;c++)if(rng()<CFG.mouse){const i=int(0,2)*5+c;g[i]='mouse';mice.push(i)}
  let tier=-1;const u=rng();if(mice.length>=3){tier=u<CFG.diam?2:u<CFG.diam+CFG.gold?1:0;if(tier)g[mice[mice.length-1]]=tier===2?'mouseD':'mouseG'}else if(mice.length&&u<.05)g[mice[mice.length-1]]=u<.012?'mouseD':'mouseG';
  for(let i=0;i<15;i++)if(g[i]==='yarn')yarn.push(i);
  const r={g,yarn,mice,wins:ways(g,3)};r.base=sum(r.wins);const q=[];if(yarn.length>=6)q.push({mode:'free',trig:yarn});if(tier>=0){const n=mice.length;
   // smečka: 4 myši zvednou kolo o stupeň a přidají Minor, 5 myší dá rovnou Ultra a Major. S diamantovou jsou dvě roztočení.
   if(n>3){const to=n===5?2:Math.min(2,tier+1),two=tier===2,jack=n===5?'major':'minor';q.push({pack:{type:'pack',n,from:tier,to,two,jack,x:JACK[jack]}},{wheel:to});if(two)q.push({wheel:to})}else q.push({wheel:tier})}r.bonus=chain(q);
  r.x=Math.min(CFG.cap,r.base+sum(r.bonus));return r};
 const spin0=()=>{const g=cells(3);for(let i=0;i<15;i++)if(rng()<CFG.yarn)g[i]='yarn';for(let c=0;c<5;c++)if(rng()<CFG.mouse)g[int(0,2)*5+c]='mouse';return sum(ways(g,3))};
 // jistý bonus: obyčejné točení vybrané jen z těch, která bonus opravdu dají, takže poměry zůstávají přirozené
 const sure=()=>{let r;do r=spin();while(!r.bonus.length);return r};
 const buy=t=>{const b=chain([{wheel:t}]);return{bonus:b,base:0,x:Math.min(CFG.cap,sum(b))}};
 return{spin,sure,spin0,buy,feature,wheel,chain,ways}};
return{make,PAY,JACK,CFG,HOUSE,MODES,WHEELS,REG,BUY:[39,91,133],SURE:35};
})();
if(typeof module!=='undefined')module.exports=ENGINE;
