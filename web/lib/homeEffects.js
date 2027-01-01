// Everything on the home page that moves as you scroll or as time passes.
// The markup is drawn by React once and never re-rendered, so this code may change it directly.
// Returns a function that stops it all.
export function startHome() {
const ended=new AbortController(), {signal}=ended;
const on=(type,fn,options)=>type==='load'&&document.readyState==='complete'?fn():window.addEventListener(type,fn,{...options,signal});
const watch=(fn,options)=>{const o=new IntersectionObserver(fn,options);signal.addEventListener('abort',()=>o.disconnect());return o};
document.documentElement.classList.add('js');
const $=id=>document.getElementById(id), still=matchMedia('(prefers-reduced-motion:reduce)').matches;

// A burst of paint dabs whenever the boat reaches a stop
const cv=$('petals'), cx=cv.getContext('2d'), colors=['#ee6a16','#c4126f','#fbbd1b','#7a1296','#22a3b5'];
let bits=[], asleep=true, last=0;
const fit=()=>{const k=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*k;cv.height=innerHeight*k;cx.setTransform(k,0,0,k,0,0)};
fit();on('resize',fit);
function burst(x,y,n=40){
  if(still)return;
  for(let i=0;i<n;i++){const a=Math.random()*6.3,v=120+Math.random()*330;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,life:1.4+Math.random(),a:Math.random()*6.3,s:5+Math.random()*7,c:colors[i%5]})}
  if(asleep){asleep=false;last=performance.now();requestAnimationFrame(frame)}
}
function frame(t){
  const dt=Math.min(.05,(t-last)/1e3);last=t;
  cx.clearRect(0,0,innerWidth,innerHeight);
  bits=bits.filter(b=>(b.life-=dt)>0);
  for(const b of bits){
    b.vx*=1-dt*1.6;b.vy+=(130-b.vy)*dt*1.5;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=dt*3;
    cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);cx.globalAlpha=Math.min(1,b.life);cx.fillStyle=b.c;cx.beginPath();cx.ellipse(0,0,b.s,b.s*.45,0,0,6.3);cx.fill();cx.restore();
  }
  if(bits.length)requestAnimationFrame(frame);else asleep=true;
}

// Countdown to 10 AM on 15 February 2027, India time
const start=Date.parse('2027-02-15T10:00:00+05:30'), end=Date.parse('2027-02-15T13:00:00+05:30');
// Each digit slides up when it changes
function roll(e,t){
  while(e.children.length!==t.length||!e.querySelector('u'))e.innerHTML=[...t].map(()=>'<span><u></u></span>').join('');
  [...t].forEach((n,i)=>{
    const slot=e.children[i], old=slot.lastElementChild;
    if(old.textContent===n)return;
    if(!old.textContent||still){old.textContent=n;return}
    slot.replaceChildren(old);old.className='out';old.setAttribute('aria-hidden','true');
    const u=document.createElement('u');u.className='in';u.textContent=n;slot.append(u);
  });
}
// The boat rows across in one minute, turns, and rows back in the next, so it never jumps
const tide=$('tide');
function row(t){
  const m=tide.querySelector('.rower').offsetWidth/2/(tide.offsetWidth||1), p=m+(t<60?t:120-t)/60*(1-2*m); // stay inside the line
  tide.style.setProperty('--p',p);tide.style.setProperty('--y',10-7*Math.sin(p*6*Math.PI));
  tide.classList.toggle('home',t>=60);
}
function tick(){
  const left=start-Date.now();
  if(left<=0){$('count').style.display=$('clock').style.display='none';$('tag').textContent=Date.now()<end?'We are live!':'Thank you, Keralam!';return}
  const secs=Math.ceil(left/1e3), mins=Math.floor(secs/60), put=(id,v)=>roll($(id),String(v).padStart(2,'0'));
  row((120-secs%120)%120);
  put('d',Math.floor(mins/1440));put('h',Math.floor(mins%1440/60));put('m',mins%60);put('s',secs%60);
}
tick();const clock=setInterval(tick,1000);signal.addEventListener('abort',()=>clearInterval(clock));


// Second screen: each message that pops in drains the battery from 100% to 12%, and scrolling back charges it again
const low=$('low');
const chats=[...$('chat').children];
let charge=100, goal=100, draining=false;$('pct').textContent=charge;
function drain(){
  charge+=Math.sign(goal-charge)*Math.min(1,Math.abs(goal-charge));$('pct').textContent=charge;
  if(charge!==goal)setTimeout(drain,38);else draining=false;
}
function worry(){
  let n=0;
  for(const li of chats){const on=still||li.getBoundingClientRect().top<innerHeight*.8;li.classList.toggle('on',on);n+=on}
  goal=Math.round(100-88*n/chats.length);
  low.style.setProperty('--left',goal/100);low.classList.toggle('half',goal<60);low.classList.toggle('empty',n===chats.length);
  if(still)$('pct').textContent=goal;else if(goal!==charge&&!draining){draining=true;drain()}
}
on('scroll',worry,{passive:true});on('resize',worry);worry();

// Scrolling moves the boat, and each stop pops in as it arrives
const trail=$('trail'), box=$('days'), river=trail.querySelector('.river'), bed=river.querySelector('.bed'), done=river.querySelector('.done'), boat=trail.querySelector('.boat');
const stops=[...trail.querySelectorAll('.stop')];
let pts=[], lens=[], total=0, at=null, gliding=false, seen=0;
function lay(){
  pts=stops.map(e=>{const d=e.querySelector('.dot');return [e.offsetLeft+d.offsetLeft+d.offsetWidth/2,e.offsetTop+d.offsetTop+d.offsetHeight/2]});
  // From under the yellow tape, once round in a loop, then on to the first stop
  const t=trail.getBoundingClientRect(), y=document.querySelector('.five .tape').getBoundingClientRect(), wide=innerWidth>800;
  const sx=y.left+y.width/2-t.left, sy=y.bottom-t.top-(wide?8:4), [px,py]=pts[0], R=wide?Math.min(48,innerWidth*.03):22;
  const cx=wide?sx-R*2:innerWidth*.5, cy=wide?sy+(py-sy)*.42:py-124, q=(a,b)=>`A${R} ${R} 0 0 0 ${cx+a*R} ${cy+b*R}`;
  const parts=[`M${sx} ${sy}C${sx} ${sy+(cy-sy)*.55} ${cx-R*1.7} ${cy-R*1.6} ${cx-R*1.6} ${cy}C${cx-R*1.5} ${cy+R*.8} ${cx-R*.7} ${cy+R} ${cx} ${cy+R}${q(1,0)}${q(0,-1)}${q(-1,0)}${q(0,1)}C${wide?cx+(px-cx)*.6:cx+R*1.5} ${cy+R} ${px-(wide?(px-cx)*.12:0)} ${wide?cy+R*1.6:py-104} ${px} ${py}`,
    ...pts.slice(1).map(([x,y],i)=>{const [a,b]=pts[i],h=y-b;return wide?`C${a+(x-a)*.12} ${b+h*.62} ${x} ${b+h*.3} ${x} ${y}`:`C${a+(i%2?-26:26)} ${b+h*.45} ${x-(i%2?-26:26)} ${y-h*.45} ${x} ${y}`})];
  // The line goes on behind the last circle, and the boat docks right under it
  const [ex,ey]=pts.at(-1), end=ey+stops[0].querySelector('.dot').offsetHeight/2+boat.offsetWidth*.3+(wide?14:9);
  pts.push([ex,end]);parts.push(`L${ex} ${end}`);
  pts.unshift([sx,sy]);lens=[0];let d='';
  for(const p of parts){d+=p;bed.setAttribute('d',d);lens.push(bed.getTotalLength())}
  done.setAttribute('d',d);total=lens.at(-1);
  at=null;glide();
}
// How far along the line for this height on the page? Even speed between stops, so loops and bends are fine
// The last two are reached early, so the boat has docked by the time the last circle is in the middle of the screen
const along=y=>{const n=pts.length, due=i=>i===n-1?pts[n-2][1]:i===n-2?pts[i][1]*.5+pts[i-1][1]*.5:pts[i][1];
  for(let i=1;i<n;i++)if(y<due(i))return lens[i-1]+(lens[i]-lens[i-1])*Math.max(0,(y-due(i-1))/(due(i)-due(i-1)));return total};
const DASH=15;
function place(l){
  const half=stops[0].querySelector('.dot').offsetHeight/2;l=Math.max(boat.offsetWidth*.45,Math.min(l,total)); // starts below the tape
  const p=bed.getPointAtLength(l), q=bed.getPointAtLength(Math.min(total,l+4)), w=boat.offsetWidth;
  boat.style.transform=`translate(${p.x-w/2}px,${p.y-w*.3}px) scaleX(${q.x<p.x-.2?-1:1})`;
  const k=Math.floor(l/DASH/2), rest=Math.min(DASH,l-k*DASH*2); // darken only the dashes already passed
  done.setAttribute('stroke-dasharray',`${DASH} `.repeat(k*2)+`${rest} ${total*2}`);
  let here=0;
  stops.forEach((e,i)=>{if(l>=lens[i+1]-half-30||still){
    here=i;
    if(!e.classList.contains('on')&&(still||trail.getBoundingClientRect().top+pts[1][1]<innerHeight*.8)){e.classList.add('on');const b=e.querySelector('.dot').getBoundingClientRect();if(b.bottom>0&&b.top<innerHeight)burst(b.left+b.width/2,b.top+b.height/2)}
  }});
  box.dataset.at=still?0:here;
}
function glide(){
  const want=along(innerHeight*.62-trail.getBoundingClientRect().top);
  const t=performance.now(), dt=Math.min(.25,(t-seen)/1e3);seen=t;
  at=at===null||still?want:at+(want-at)*(1-Math.exp(-dt*7));
  if(Math.abs(want-at)<.5)at=want;
  place(at);
  if(at!==want)requestAnimationFrame(glide);else gliding=false;
}
on('scroll',()=>{if(!gliding){gliding=true;seen=performance.now()-16;requestAnimationFrame(glide)}},{passive:true});
on('resize',lay);on('load',lay);document.fonts.ready.then(lay);lay();

// Opening or refreshing always starts at the top
history.scrollRestoration='manual';
const toTop=()=>scrollTo({top:0,behavior:'instant'});
// ...but coming back from the form (its Back buttons or the browser's) returns to the same spot
const memo={get(k){try{return sessionStorage.getItem(k)}catch{return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch{}},drop(k){try{sessionStorage.removeItem(k)}catch{}}};
const sheets=[...document.querySelectorAll('.hero,main>section')];
on('pagehide',()=>{ // remember the section and how far into it, which holds even if sizes change a little
  const i=Math.max(0,sheets.findLastIndex(e=>e.getBoundingClientRect().top<=1)), b=sheets[i].getBoundingClientRect();
  memo.set('vibes-place',i+' '+(-b.top/b.height));
});
const returned=memo.get('vibes-back')||performance.getEntriesByType('navigation')[0]?.type==='back_forward', resume=returned&&memo.get('vibes-place');
setTimeout(()=>memo.drop('vibes-back')); // later, as React runs this twice in development
if(resume){
  const [i,f]=resume.split(' ').map(Number), e=sheets[i]||sheets[0];let moved=false;
  for(const t of ['wheel','touchstart','keydown','mousedown'])on(t,()=>moved=true,{once:true,passive:true});
  const go=()=>{if(!moved)scrollTo({top:e.getBoundingClientRect().top+scrollY+f*e.offsetHeight,behavior:'instant'})};
  go();on('load',go);document.fonts.ready.then(go);
}else if(!location.hash){toTop();on('load',()=>{if(scrollY<innerHeight)toTop()})}

// Reveal on scroll
const io=watch(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.rise').forEach(e=>io.observe(e));

// Gurudev's numbers count up the first time they are seen
if(!still)document.querySelectorAll('.guru dt[data-to]').forEach(e=>{
  const to=+e.dataset.to, show=n=>e.textContent=n+(e.dataset.unit||'');
  e.style.minWidth=e.offsetWidth+'px';
  const eye=watch(([x])=>{if(!x.isIntersecting)return;eye.disconnect();
    const t0=performance.now();(function tick(t){const k=Math.min(1,Math.max(0,(t-t0)/1500));show(Math.round(to*(1-(1-k)**3)));if(k<1)requestAnimationFrame(tick)})(t0)},{threshold:1});
  eye.observe(e);
});

// They pulled up: scrolling draws the route and pops in each city
const maps=[...$('maps').children];
function travel(){
  for(const m of maps){
    const b=m.getBoundingClientRect();if(!b.height)continue;
    const go=still?1:Math.max(0,Math.min(1,(innerHeight*.86-b.top)/b.height*1.12-.08));
    m.style.setProperty('--go',go);
    const pins=m.querySelectorAll('.pin'), spots=m.querySelectorAll('.city'), at=i=>go>(i<5?m.stops[i]:.9);
    if(!m.stops){ // how far along the line each city sits, so its dot pops in as the line arrives
      const p=m.querySelector('.dots'), len=p.getTotalLength(), pts=Array.from({length:201},(_,k)=>p.getPointAtLength(len*k/200));
      m.stops=[...pins].map(g=>{const c=g.firstChild,x=c.cx.baseVal.value,y=c.cy.baseVal.value,d=pts.map(q=>Math.hypot(q.x-x,q.y-y));return Math.max(.01,d.indexOf(Math.min(...d))/200)});
    }
    spots.forEach((c,i)=>{c.classList.toggle('on',at(i));if(pins[i])pins[i].classList.toggle('on',at(i))});
  }
}
on('scroll',travel,{passive:true});on('resize',travel);travel();

// The calendar and the rides start when they come into view
const play=watch(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('go');play.unobserve(e.target)}}),{threshold:.6});
document.querySelectorAll('[data-play]').forEach(e=>play.observe(e));

return ()=>ended.abort();
}
