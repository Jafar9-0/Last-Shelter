'use strict';
/* ===== LAST SHELTER — منطق بازی ===== */
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const fa=n=>Math.round(n).toLocaleString('fa-IR'),rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const SAVE='lastShelter.save.v1',SET='lastShelter.settings.v1';

/* ---------- داده‌ها ---------- */
const RES={food:{n:'غذا',i:'🍞'},water:{n:'آب',i:'💧'},wood:{n:'چوب',i:'🪵'},iron:{n:'آهن',i:'⛓️'},fuel:{n:'سوخت',i:'⛽'},money:{n:'پول',i:'💰'}};
const SPEC={farmer:{n:'کشاورز',i:'🧑‍🌾'},engineer:{n:'مهندس',i:'🧑‍🔧'},doctor:{n:'پزشک',i:'🧑‍⚕️'},guard:{n:'نگهبان',i:'💂'},scout:{n:'جست‌وجوگر',i:'🧭'}};
const NAMES=['سارا','کاوه','نیلوفر','بهرام','مینا','آرش','هستی','پویا','لیلا','رضا','نرگس','سیامک','مهسا','کامران','آیدا','فرهاد'];
const BASE={food:4,water:3,wood:3,iron:6,fuel:9},GEAR={weapon:{n:'سلاح',i:'🔫',p:45},kit:{n:'کیت کمک‌های اولیه',i:'🩹',p:30}};
const B={
 dorm:{n:'خوابگاه',i:'🛏️',cost:{wood:25,iron:5},t:1,d:'هر سطح ۴ نفر ظرفیت اسکان اضافه می‌کند (پایه: ۴ نفر).',eff:l=>`ظرفیت کل ${fa(4+l*4)} نفر`},
 storage:{n:'انبار',i:'📦',cost:{wood:30,iron:8},t:1,d:'سقف ذخیره غذا، آب، چوب، آهن و سوخت را بالا می‌برد (پایه: ۸۰).',eff:l=>`سقف ${fa(80+l*120)}`},
 kitchen:{n:'آشپزخانه',i:'🍲',cost:{wood:20,iron:10,money:20},t:2,d:'مصرف غذا را هر سطح ۱۰٪ کم می‌کند.',eff:l=>`مصرف غذا ${fa(l*10)}٪ کمتر`},
 farm:{n:'مزرعه کوچک',i:'🌱',cost:{wood:20,iron:5,money:10},t:1,slots:1,spec:'farmer',prod:{food:5},d:'کارگران مزرعه غذا تولید می‌کنند. کشاورز بازده کامل دارد، بقیه کمتر.',eff:l=>`${fa(l*2)} کارگر · غذا`},
 purifier:{n:'تصفیه‌خانه آب',i:'🚰',cost:{wood:20,iron:15,money:25},t:2,slots:1,spec:'engineer',prod:{water:6},power:1,d:'آب پاک تولید می‌کند. روزانه کمی سوخت می‌خواهد. مهندس بازده کامل دارد.',eff:l=>`${fa(l*2)} کارگر · آب`},
 workshop:{n:'کارگاه',i:'🔨',cost:{wood:30,iron:15,money:20},t:2,slots:1,spec:'engineer',prod:{wood:3.5,iron:2.5},power:1,d:'چوب و آهن تولید می‌کند. سوخت مصرف می‌کند. مهندس بازده کامل دارد.',eff:l=>`${fa(l*2)} کارگر · چوب و آهن`},
 clinic:{n:'درمانگاه',i:'⚕️',cost:{wood:25,iron:10,money:40},t:2,slots:1,spec:'doctor',power:1,d:'سرعت بهبود سلامت همه را زیاد می‌کند. پزشک شاغل اثر را بیشتر می‌کند.',eff:l=>`بهبود روزانه +${fa(4+l*4)}`},
 command:{n:'اتاق فرماندهی',i:'📡',cost:{wood:40,iron:25,money:60},t:3,d:'اندازه گروه اکتشافی، قدرت اکتشاف، دفاع و روحیه را بالا می‌برد.',eff:l=>`گروه تا ${fa(2+l)} نفر`}
};
const Z={
 city:{n:'شهر متروکه',i:'🏙️',danger:3,d:'منابع متنوع، خطر متوسط.',loot:[['food',6,16,.8],['wood',5,14,.7],['iron',3,10,.6],['money',10,40,.6]]},
 hospital:{n:'بیمارستان قدیمی',i:'🏥',danger:4,d:'کیت پزشکی و آب؛ خطر زیاد.',loot:[['water',5,10,.8],['money',15,45,.6],['food',3,8,.5],['kit',1,1,.5]]},
 factory:{n:'کارخانه',i:'🏭',danger:4,d:'آهن و سوخت فراوان؛ خطرناک.',loot:[['iron',12,30,.9],['fuel',2,6,.5],['wood',4,10,.6]]},
 store:{n:'فروشگاه متروکه',i:'🏪',danger:2,d:'غذا و آب؛ خطر کم.',loot:[['food',10,22,.9],['water',8,18,.8],['money',8,25,.6]]},
 gas:{n:'ایستگاه سوخت',i:'⛽',danger:3,d:'سوخت زیاد، گاهی سلاح.',loot:[['fuel',6,16,.9],['iron',2,6,.5],['money',5,20,.5],['weapon',1,1,.15]]},
 resid:{n:'منطقه مسکونی',i:'🏘️',danger:1,d:'امن ولی کم‌بازده.',loot:[['food',4,10,.7],['water',4,10,.7],['wood',3,8,.6],['money',3,12,.5]]}
};
const Q=[
 {id:'dorm',t:'ساخت خوابگاه',d:'یک خوابگاه بساز.',ck:()=>[lvl('dorm'),1],r:{wood:20,money:15}},
 {id:'hire',t:'استخدام سه بازمانده',d:'سه نفر را استخدام کن.',ck:()=>[s.stats.hired,3],r:{food:20,water:15}},
 {id:'food',t:'تولید غذا',d:'در مجموع ۲۰ غذا تولید کن.',ck:()=>[s.stats.foodProduced,20],r:{money:25}},
 {id:'pur',t:'ساخت تصفیه‌خانه',d:'یک تصفیه‌خانه آب بساز.',ck:()=>[lvl('purifier'),1],r:{iron:15,money:20}},
 {id:'exp',t:'انجام اولین اکتشاف',d:'یک گروه را اعزام کن و برگردان.',ck:()=>[s.stats.explored,1],r:{fuel:5,money:15}},
 {id:'fuel',t:'ذخیره ۲۰ سوخت',d:'موجودی سوخت را به ۲۰ برسان.',ck:()=>[s.res.fuel,20],r:{money:40,iron:10}}
];

/* ---------- وضعیت ---------- */
let s=null,tab='manage',mq=[],mo=false,SETT={auto:true,motion:true},ex={zone:'store',party:[],days:1};
try{Object.assign(SETT,JSON.parse(localStorage.getItem(SET)||'{}'))}catch(e){}
const lvl=k=>s.bl[k]||0,inQ=k=>s.q.find(q=>q.k===k),byId=id=>s.surv.find(p=>p.id===id);
const housing=()=>4+lvl('dorm')*4,cap=()=>80+lvl('storage')*120,maxParty=()=>2+lvl('command');
const up=p=>p.skill<=2?1:p.skill<=4?2:3;
const costOf=(k,L)=>{const o={};for(const r in B[k].cost)o[r]=Math.round(B[k].cost[r]*(1+.8*(L-1)));return o};
const canPay=c=>Object.keys(c).every(r=>s.res[r]>=c[r]);
const pay=c=>{for(const r in c)s.res[r]-=c[r]};
const costTxt=c=>Object.keys(c).map(r=>`<span class="${s.res[r]>=c[r]?'':'lack'}">${RES[r].i}${fa(c[r])}</span>`).join(' ');
const rewTxt=c=>Object.keys(c).map(r=>`${RES[r].i}${fa(c[r])}`).join(' ');
const slotsOf=k=>lvl(k)*2,used=k=>s.surv.filter(p=>p.place===k).length;
function addRes(k,v){if(k==='money'){s.res.money+=v;return v}const a=Math.max(0,Math.min(v,cap()-s.res[k]));s.res[k]+=a;return a}
function mkS(name,spec,skill,place='idle'){return{id:s.nid++,name,spec,skill,xp:0,hp:100,place,away:false}}
function newState(){
 s={v:1,day:1,hour:6,act:0,nid:1,res:{food:40,water:40,wood:45,iron:15,fuel:8,money:80},bl:{},q:[],surv:[],exp:[],gear:{weapon:0,kit:0},morale:70,weather:{t:'clear',d:0},prices:{},cands:[],log:[],claimed:{},stats:{hired:0,explored:0,sent:0,foodProduced:0},tut:{on:true,step:0},over:false};
 s.surv.push(mkS('سارا','farmer',2),mkS('کاوه','scout',2));
 prices();cands();log('پناهگاه آماده است. دو بازمانده باقی مانده‌اند.');return s}
function prices(){for(const k in BASE)s.prices[k]=Math.max(1,Math.round(BASE[k]*(.75+Math.random()*.5)))}
function cands(){s.cands=[];for(let i=0;i<3;i++){const skill=rnd(1,3)+(Math.random()<.15?1:0);s.cands.push({name:pick(NAMES),spec:pick(Object.keys(SPEC)),skill,cost:15+skill*10})}}
function log(t){s.log.unshift({d:s.day,t});s.log.length=Math.min(s.log.length,60)}
const clock=()=>{const h=fa(s.hour);return(h.length<2?'۰':'')+h+':۰۰'};

/* ---------- ذخیره ---------- */
function save(force){if(!s)return false;if(SETT.auto||force){try{localStorage.setItem(SAVE,JSON.stringify(s));return true}catch(e){toast('ذخیره ممکن نشد','warn')}}return false}
function load(){try{const d=localStorage.getItem(SAVE);if(!d)return false;s=JSON.parse(d);return true}catch(e){return false}}
const hasSave=()=>{try{return!!localStorage.getItem(SAVE)}catch(e){return false}};

/* ---------- پیام‌ها ---------- */
function toast(t,c=''){const d=document.createElement('div');d.className=c;d.textContent=t;$('#toast').append(d);setTimeout(()=>d.remove(),2600)}
function modal(title,body,btns=[{t:'باشه',c:'pri'}],icon=''){mq.push({title,body,btns,icon});if(!mo)nextModal()}
function nextModal(){const m=mq.shift(),el=$('#modal');
 if(!m){el.classList.add('hidden');mo=false;if(s)render();return}
 mo=true;el.classList.remove('hidden');el._b=m.btns;
 el.innerHTML=`<div class="mbox"><h3>${m.icon} ${m.title}</h3><div class="mbody">${m.body}</div><div class="mbtns">${m.btns.map((b,i)=>`<button class="btn ${b.c||''}" data-m="${i}" ${b.dis?'disabled':''}>${b.t}</button>`).join('')}</div></div>`}
const confirmBox=(t,yes,no)=>modal('تأیید',t,[{t:'بله',c:'pri',fn:yes},{t:'خیر',fn:no}],'❓');
const ul=a=>'<ul>'+a.map(x=>`<li>${x}</li>`).join('')+'</ul>';

/* ---------- محاسبات روزانه ---------- */
function calc(){
 const W=s.weather.t,r={prod:{food:0,water:0,wood:0,iron:0},use:{food:0,water:0,fuel:0,money:0}};
 const pw=['workshop','purifier','clinic'].filter(k=>lvl(k)).length;
 r.use.fuel=Math.ceil(pw*.5)+(W==='cold'?2:0);r.fuelOk=s.res.fuel>=r.use.fuel;r.powered=pw;
 const home=s.surv.filter(p=>!p.away),acc={food:0,water:0,wood:0,iron:0};
 home.forEach(p=>{const b=B[p.place];if(!b||!b.prod)return;
  const f=(1+.25*(p.skill-1))*(p.spec===b.spec?1:.55)*(p.hp<40?.5:1)*(1+.2*(lvl(p.place)-1))*(W==='storm'?.6:1)*(b.power&&!r.fuelOk?.5:1)*(p.place==='farm'&&W==='heat'?.8:1);
  for(const k in b.prod)acc[k]+=b.prod[k]*f});
 for(const k in acc)r.prod[k]=Math.round(acc[k]);
 r.use.food=Math.ceil(home.length*2*(1-.1*lvl('kitchen')));
 r.use.water=Math.ceil(home.length*2*(W==='heat'?1.5:1));
 r.use.money=s.surv.reduce((a,p)=>a+up(p),0);return r}
const succP=(pw,z,d)=>clamp(.5+(pw/(z.danger*3+d-1)-1)*.45,.1,.95);
const memPower=m=>m.reduce((a,p)=>a+p.skill*(p.hp/100)*(p.spec==='scout'?1.5:p.spec==='guard'?1.3:1),0);
const guardPower=()=>s.surv.filter(p=>!p.away&&p.place==='guard').reduce((a,p)=>a+p.skill*(p.hp/100)*(p.spec==='guard'?1.5:1),0)+lvl('command')*1.5;

/* ---------- پایان روز ---------- */
function endDay(){
 if(!s||s.over||mo)return;
 const rep=[],r=calc(),H=s.surv.filter(p=>!p.away);
 const pr=[];for(const k in r.prod){const a=addRes(k,r.prod[k]);if(k==='food')s.stats.foodProduced+=a;if(r.prod[k])pr.push(`${RES[k].i}${fa(a)}`)}
 rep.push('تولید: '+(pr.join(' ')||'هیچ'));
 let fuelShort=false;if(s.res.fuel>=r.use.fuel)s.res.fuel-=r.use.fuel;else{s.res.fuel=0;fuelShort=true}
 const fs=s.res.food<r.use.food,ws=s.res.water<r.use.water,unpaid=s.res.money<r.use.money;
 s.res.food=Math.max(0,s.res.food-r.use.food);s.res.water=Math.max(0,s.res.water-r.use.water);s.res.money=Math.max(0,s.res.money-r.use.money);
 rep.push(`مصرف: 🍞${fa(r.use.food)} 💧${fa(r.use.water)} ⛽${fa(r.use.fuel)} · نگهداری 💰${fa(r.use.money)}`);
 if(fs)rep.push('⚠️ غذا کافی نبود؛ سلامت همه افت کرد.');
 if(ws)rep.push('⚠️ آب کافی نبود؛ سلامت همه افت کرد.');
 if(unpaid)rep.push('⚠️ هزینه نگهداری پرداخت نشد؛ روحیه پایین آمد.');
 if(fuelShort&&r.powered)rep.push('⚠️ سوخت کم بود؛ ساختمان‌های برقی نصف کار کردند.');
 const heal=4+4*lvl('clinic')+H.filter(p=>p.place==='clinic'&&p.spec==='doctor').reduce((a,p)=>a+p.skill*2,0);
 H.forEach(p=>{if(fs)p.hp-=15;if(ws)p.hp-=15;if(!fs&&!ws)p.hp=Math.min(100,p.hp+heal)});
 s.surv.filter(p=>p.hp<=0).forEach(p=>{rep.push(`💀 ${p.name} جان باخت.`);log(`${p.name} جان باخت.`)});
 s.surv=s.surv.filter(p=>p.hp>0);
 let m=s.morale;if(fs)m-=12;if(ws)m-=12;if(unpaid)m-=6;if(fuelShort&&r.powered)m-=3;if(!fs&&!ws&&!unpaid)m+=2+lvl('command');
 s.morale=clamp(m,0,100);
 if(s.morale<25&&s.surv.length>1&&Math.random()<.3){const p=pick(s.surv.filter(x=>!x.away));if(p){s.surv=s.surv.filter(x=>x!==p);rep.push(`😞 ${p.name} از ناامیدی پناهگاه را ترک کرد.`)}}
 s.surv.forEach(p=>{if(p.away)return;const b=B[p.place];if((b&&b.spec===p.spec)||(p.place==='guard'&&p.spec==='guard'))p.xp++;
  if(p.xp>=p.skill*4&&p.skill<5){p.skill++;p.xp=0;rep.push(`⭐ ${p.name} به مهارت ${fa(p.skill)} رسید.`)}});
 s.q.forEach(q=>q.left--);s.q.filter(q=>q.left<=0).forEach(q=>{s.bl[q.k]=q.to;rep.push(`🏗️ ساخت «${B[q.k].n}» (سطح ${fa(q.to)}) تمام شد.`)});s.q=s.q.filter(q=>q.left>0);
 s.exp.forEach(e=>e.left--);s.exp.filter(e=>e.left<=0).forEach(e=>rep.push(...resolveExp(e)));s.exp=s.exp.filter(e=>e.left>0);
 prices();if((s.day+1)%3===0)cands();
 if(s.weather.d>0&&--s.weather.d<=0){s.weather={t:'clear',d:0};rep.push('🌤️ هوا آرام شد.')}
 s.day++;s.hour=6;s.act=0;rep.forEach(x=>log(x.replace(/<[^>]+>/g,'')));
 if(!s.surv.length){s.over=true;save(true);modal('پناهگاه سقوط کرد',ul(rep)+'<p>هیچ بازمانده‌ای باقی نمانده است.</p>',[{t:'شروع دوباره',c:'pri',fn:()=>{startNew()}},{t:'منوی اصلی',fn:toMenu}],'☠️');return}
 modal(`گزارش پایان روز ${fa(s.day-1)}`,ul(rep),[{t:'ادامه',c:'pri'}],'🌅');
 if(s.day>=3&&Math.random()<.55){const el=EV.filter(e=>s.day>=e.min&&e.ok());if(el.length)showEvent(pick(el))}
 save();render()}

/* ---------- اکتشاف ---------- */
function resolveExp(e){
 const z=Z[e.zone],mem=e.party.map(byId).filter(Boolean),out=[];
 const pw=memPower(mem)+e.weapons*1.5+lvl('command')*.6,p=succP(pw,z,e.days),roll=Math.random();
 const res=roll<p?0:roll<p+(1-p)*.5?1:2,mult=[1,.45,.15][res]*e.days*.9*(.9+Math.random()*.3);
 const got=[];
 z.loot.forEach(([k,a,b,ch])=>{if(Math.random()>ch)return;
  if(GEAR[k]){if(res===0){s.gear[k]+=1;got.push(GEAR[k].i+GEAR[k].n)}return}
  const v=Math.max(1,Math.round(rnd(a,b)*mult)),ad=addRes(k,v);got.push(`${RES[k].i}${fa(ad)}`)});
 let dead='';
 mem.forEach(m=>{let d=[rnd(0,z.danger*2),rnd(5,z.danger*5+5),rnd(10,z.danger*8+10)][res];if(e.kit)d=Math.round(d/2);m.hp=Math.max(5,m.hp-d);m.away=false;m.place='idle';if(res===0&&m.spec==='scout')m.xp+=2});
 if(res===2&&z.danger>=4&&Math.random()<.25){const v=pick(mem);s.surv=s.surv.filter(x=>x!==v);dead=` 💀 ${v.name} در راه جان باخت.`}
 let br=0;for(let i=0;i<e.weapons;i++)if(Math.random()<.25)br++;s.gear.weapon+=e.weapons-br;
 s.stats.explored++;
 out.push(`🗺️ گروه ${z.n} برگشت — ${['موفق','نیمه‌موفق','شکست‌خورده'][res]}. غنیمت: ${got.join(' ')||'هیچ'}.${br?` ${fa(br)} سلاح خراب شد.`:''}${dead}`);return out}

/* ---------- رویدادها ---------- */
const hurt=(n,min=10,max=20)=>{const p=pick(s.surv.filter(x=>!x.away));if(!p)return'';const d=rnd(min,max);p.hp=Math.max(5,p.hp-d);return ` ${p.name} ${fa(d)} سلامت از دست داد.`};
const lose=(k,f)=>{const v=Math.round(s.res[k]*f);s.res[k]-=v;return v};
const EV=[
 {t:'بازمانده تازه',i:'🧍',min:2,ok:()=>1,make(){const sk=rnd(1,3),c={name:pick(NAMES),spec:pick(Object.keys(SPEC)),skill:sk};
  return{text:`${c.name} (${SPEC[c.spec].n}، مهارت ${fa(sk)}) پشت دروازه التماس می‌کند. اگر بپذیری روزانه غذا و آب مصرف می‌کند.`,ch:[
   {t:'بپذیر (۵ غذا)',dis:()=>s.res.food<5,fn(){if(s.surv.length>=housing())return'جای خواب نیست؛ او ناامید رفت.';s.res.food-=5;s.surv.push(mkS(c.name,c.spec,c.skill));return`${c.name} به پناهگاه پیوست.`}},
   {t:'رد کن',fn:()=>'او در تاریکی دور شد.'}]}}},
 {t:'کشف انبار رهاشده',i:'📦',min:3,ok:()=>1,make(){return{text:'پشت دیوار شرقی انباری قدیمی پیدا شد. تخلیه‌اش سر و صدا دارد.',ch:[
   {t:'تخلیه کن',fn(){const a=pick(['food','water','wood','iron']),b=pick(['wood','iron','fuel']),x=addRes(a,rnd(8,18)),y=addRes(b,rnd(3,8));return`${RES[a].i}${fa(x)} و ${RES[b].i}${fa(y)} به دست آمد.`+(Math.random()<.3?hurt(1,8,18):'')}},
   {t:'نادیده بگیر',fn:()=>'از کنارش گذشتید.'}]}}},
 {t:'خرابی ژنراتور',i:'🔧',min:3,ok:()=>calc().powered>0,make(){return{text:'ژنراتور پناهگاه از کار افتاد.',ch:[
   {t:'تعمیر (۸ آهن، ۲ چوب)',dis:()=>!canPay({iron:8,wood:2}),fn(){pay({iron:8,wood:2});return'ژنراتور تعمیر شد.'}},
   {t:'رها کن',fn(){const v=lose('fuel',.4);s.morale=clamp(s.morale-3,0,100);return`سوخت نشتی: ${fa(v)} سوخت از دست رفت.`}}]}}},
 {t:'فساد غذا',i:'🐀',min:3,ok:()=>s.res.food>10,make(){return{text:'موش‌ها به انبار غذا زده‌اند.',ch:[
   {t:'نمک‌سود (۶ پول)',dis:()=>s.res.money<6,fn(){s.res.money-=6;return`فقط ${fa(lose('food',.05))} غذا تلف شد.`}},
   {t:'تحمل کن',fn:()=>`${fa(lose('food',.15))} غذا تلف شد.`}]}}},
 {t:'تغییر آب‌وهوا',i:'🌩️',min:3,ok:()=>s.weather.t==='clear',make(){const t=pick(['storm','heat','cold']),n={storm:'طوفان: تولید ۴۰٪ کمتر',heat:'گرمای شدید: مصرف آب بیشتر',cold:'سرمای شدید: ۲ سوخت اضافه در روز'}[t];
  return{text:`در راه است — ${n} (۳ روز). با آماده‌سازی فقط ۱ روز طول می‌کشد.`,ch:[
   {t:'آماده‌سازی (۸ چوب)',dis:()=>s.res.wood<8,fn(){s.res.wood-=8;s.weather={t,d:1};return'آماده بودید؛ اثر کوتاه خواهد بود.'}},
   {t:'تحمل کن',fn(){s.weather={t,d:3};return'سه روز سخت در پیش است.'}}]}}},
 {t:'نشت لوله آب',i:'🚿',min:3,ok:()=>s.res.water>10,make(){return{text:'لوله اصلی آب ترکیده است.',ch:[
   {t:'تعمیر (۴ آهن)',dis:()=>s.res.iron<4,fn(){s.res.iron-=4;return'لوله بسته شد.'}},
   {t:'بی‌خیال',fn:()=>`${fa(lose('water',.25))} آب هدر رفت.`}]}}},
 {t:'حمله غارتگران',i:'🏴‍☠️',min:5,ok:()=>1,make(){const gp=guardPower();
  return{text:`غارتگران نزدیک می‌شوند. قدرت دفاعی شما: ${fa(gp)}. نگهبان‌های شاغل و اتاق فرماندهی دفاع را بالا می‌برند.`,ch:[
   {t:'مقابله',fn(){const need=6+Math.min(8,s.day*.3);if(guardPower()*(.7+Math.random()*.6)>=need){const m=rnd(15,35);s.res.money+=m;return`دفاع موفق بود و ${fa(m)} پول غنیمت گرفتید.`}return`شکست خوردید! ${fa(lose('food',.25))} غذا و ${fa(lose('wood',.2))} چوب غارت شد.`+hurt(1,10,25)}},
   {t:'باج (۲۰ پول)',dis:()=>s.res.money<20,fn(){s.res.money-=20;return'باج دادید و رفتند.'}},
   {t:'پنهان شو',fn:()=>`غارتگران ${fa(lose('food',.15))} غذا و ${fa(lose('water',.15))} آب بردند.`}]}}},
 {t:'بیماری',i:'🤒',min:3,ok:()=>s.surv.length>0,make(){return{text:'یکی از بازماندگان تب شدید کرده است.',ch:[
   {t:'درمان با کیت (۱ کیت)',dis:()=>s.gear.kit<1,fn(){s.gear.kit--;return'با کیت درمان شد و خطری نیست.'}},
   {t:'استراحت',fn(){return'او بدون دارو استراحت کرد.'+hurt(1,lvl('clinic')?5:20,lvl('clinic')?10:30)}}]}}},
 {t:'تاجر دوره‌گرد',i:'🧳',min:3,ok:()=>1,make(){return{text:'تاجری پیشنهاد می‌دهد: ۲۵ پول در ازای ۱۵ غذا، ۱۰ آب و ۳ سوخت.',ch:[
   {t:'معامله (۲۵ پول)',dis:()=>s.res.money<25,fn(){s.res.money-=25;addRes('food',15);addRes('water',10);addRes('fuel',3);return'معامله انجام شد.'}},
   {t:'رد کن',fn:()=>'تاجر رفت.'}]}}}
];
function showEvent(ev){const m=ev.make();log(`رویداد: ${ev.t}`);
 modal(ev.t,`<p>${m.text}</p>`,m.ch.map(c=>({t:c.t,c:'',dis:c.dis&&c.dis(),fn(){const r=c.fn();log(r);modal('نتیجه',`<p>${r}</p>`,[{t:'باشه',c:'pri'}],ev.i)}})),ev.i)}

/* ---------- نماها ---------- */
const V={};
const placeOpts=p=>[['idle','بیکار'],['guard','نگهبانی'],...['farm','purifier','workshop','clinic'].filter(k=>lvl(k)).map(k=>[k,B[k].n])]
 .map(([k,n])=>{const full=B[k]&&B[k].slots&&used(k)>=slotsOf(k)&&p.place!==k;return`<option value="${k}" ${p.place===k?'selected':''} ${full?'disabled':''}>${n}${full?' (پر)':''}</option>`}).join('');
V.manage=()=>{const r=calc(),ks=Object.keys(RES);
 const al=[];const dF=r.use.food-r.prod.food,dW=r.use.water-r.prod.water;
 if(dF>0&&s.res.food<dF*3)al.push(`غذا برای حدود ${fa(s.res.food/dF)} روز کافی است.`);
 if(dW>0&&s.res.water<dW*3)al.push(`آب برای حدود ${fa(s.res.water/dW)} روز کافی است.`);
 if(r.use.money>s.res.money)al.push('پول برای نگهداری فردا کافی نیست.');
 if(!r.fuelOk&&r.powered)al.push('سوخت برای ساختمان‌های برقی کافی نیست.');
 if(s.surv.some(p=>!p.away&&p.place==='idle'))al.push('بازمانده بیکار داری؛ برایش محل فعالیت تعیین کن.');
 const W={clear:'صاف ☀️',storm:'طوفان 🌩️',heat:'گرمای شدید 🔥',cold:'سرمای شدید ❄️'}[s.weather.t];
 return`<div class="card"><h3>وضعیت پناهگاه</h3>${al.map(a=>`<div class="alert">⚠️ ${a}</div>`).join('')}
 <div class="row"><span>روحیه: <b>${fa(s.morale)}٪</b></span><span>هوا: <b>${W}</b>${s.weather.d?` (${fa(s.weather.d)} روز)`:''}</span><span>اسکان: <b>${fa(s.surv.length)}/${fa(housing())}</b></span></div>
 <div class="bar ${s.morale<40?'o':''}" style="margin:8px 0"><i style="width:${s.morale}%"></i></div>
 <h3 style="margin-top:12px">پیش‌بینی پایان روز</h3>
 <table class="tbl"><tr><th>منبع</th><th>موجودی</th><th>تولید</th><th>مصرف</th><th>خالص</th></tr>${ks.map(k=>{const p=r.prod[k]||0,u=r.use[k]||0,n=p-u;return`<tr><td>${RES[k].i} ${RES[k].n}</td><td>${fa(s.res[k])}</td><td class="good">+${fa(p)}</td><td>−${fa(u)}</td><td class="${n<0?'lack':'good'}">${n>0?'+':n<0?'−':''}${fa(Math.abs(n))}</td></tr>`}).join('')}</table>
 <p><small>مصرف پول = هزینه نگهداری بازماندگان. اعضای گروه اکتشافی با آذوقه همراه خود تغذیه می‌شوند.</small></p>
 <div class="row" style="margin-top:10px"><button class="btn" data-a="save">💾 ذخیره دستی</button><button class="btn" data-a="loadgame">📂 بارگذاری</button><button class="btn warn" data-a="restart">🔄 شروع مجدد</button></div></div>
 ${s.q.length||s.exp.length?`<div class="card"><h3>در جریان</h3>${ul([...s.q.map(q=>`ساخت ${B[q.k].n} (سطح ${fa(q.to)}) — ${fa(q.left)} روز`),...s.exp.map(e=>`اکتشاف ${Z[e.zone].n} — ${fa(e.left)} روز تا بازگشت`)])}</div>`:''}`};
V.build=()=>`<div class="card"><h3>ساختمان‌ها</h3><div class="grid">${Object.keys(B).map(k=>{const b=B[k],L=lvl(k),q=inQ(k),nx=L+1,c=nx<=3?costOf(k,nx):null;
 return`<div class="item"><h4>${b.i} ${b.n} <small>سطح ${fa(L)}/۳</small></h4><small>${b.d}</small>
 ${L?`<div class="good">اکنون: ${b.eff(L)}</div>`:''}${c&&!q&&L?`<small>سطح بعد: ${b.eff(nx)}</small>`:''}
 ${q?`<div class="lack">در حال ساخت… ${fa(q.left)} روز</div>`:c?`<div>${costTxt(c)} · ⏱ ${fa(b.t)} روز</div><button class="btn ${L?'':'pri'}" data-a="build" data-k="${k}" ${canPay(c)?'':'disabled'}>${L?'ارتقا':'ساخت'}</button>`:'<div class="good">حداکثر سطح</div>'}</div>`}).join('')}</div></div>`;
V.surv=()=>`<div class="card"><h3>بازماندگان <small>${fa(s.surv.length)}/${fa(housing())} جا</small></h3><div class="grid">${s.surv.map(p=>`<div class="sv"><div class="av" style="--h:${(p.id*67)%360}">${SPEC[p.spec].i}</div>
 <div><b>${p.name}</b> <small>${p.away?'در مأموریت':p.hp<40?'زخمی/بیمار':'سالم'}</small><div class="stars">${'★'.repeat(p.skill)}${'☆'.repeat(5-p.skill)}</div><div class="bar ${p.hp<40?'o':''}"><i style="width:${p.hp}%"></i></div><small>سلامت ${fa(p.hp)} · نگهداری ${fa(up(p))}💰/روز</small></div>
 <div class="sc"><label>تخصص<select data-c="job" data-id="${p.id}" ${p.away?'disabled':''}>${Object.keys(SPEC).map(k=>`<option value="${k}" ${k===p.spec?'selected':''}>${SPEC[k].n}</option>`).join('')}</select></label>
 <label>محل فعالیت<select data-c="place" data-id="${p.id}" ${p.away?'disabled':''}>${placeOpts(p)}</select></label></div></div>`).join('')}</div></div>
 <div class="card" id="cands"><h3>داوطلبان استخدام</h3><div class="grid">${s.cands.length?s.cands.map((c,i)=>`<div class="item"><h4>${SPEC[c.spec].i} ${c.name} <small>${SPEC[c.spec].n}</small></h4><div class="stars">${'★'.repeat(c.skill)}${'☆'.repeat(5-c.skill)}</div><small>نگهداری ${fa(up(c))}💰/روز</small><div>هزینه استخدام: <span class="${s.res.money>=c.cost?'':'lack'}">💰${fa(c.cost)}</span></div><button class="btn pri" data-a="hire" data-i="${i}" ${s.res.money>=c.cost&&s.surv.length<housing()?'':'disabled'}>استخدام</button></div>`).join(''):'<small>فعلاً داوطلبی نیست؛ هر ۳ روز لیست تازه می‌شود.</small>'}</div>
 ${s.surv.length>=housing()?'<div class="alert" style="margin-top:8px">ظرفیت اسکان پر است. خوابگاه بساز.</div>':''}</div>
 <p><small>تغییر تخصص یک سطح مهارت کم می‌کند. هر کس در شغل مرتبط با تخصصش بازده کامل و پیشرفت مهارت دارد.</small></p>`;
function expCalc(){const z=Z[ex.zone],mem=ex.party.map(byId).filter(p=>p&&!p.away),w=Math.min(mem.length,s.gear.weapon),kit=s.gear.kit>0?1:0;
 const pw=memPower(mem)+w*1.5+lvl('command')*.6,n=mem.length*ex.days*2;return{z,mem,w,kit,pw,p:succP(pw,z,ex.days),cost:{fuel:1,food:n,water:n}}}
V.explore=()=>{ex.party=ex.party.filter(id=>{const p=byId(id);return p&&!p.away});const c=expCalc(),can=c.mem.length&&c.mem.length<=maxParty()&&canPay(c.cost);
 return`<div class="card"><h3>نقشه اکتشاف</h3><div class="zones">${Object.keys(Z).map(k=>`<button class="zone ${ex.zone===k?'on':''}" data-a="zone" data-k="${k}"><b>${Z[k].i} ${Z[k].n}</b><br><small>خطر: ${'🔸'.repeat(Z[k].danger)}<br>${Z[k].d}</small></button>`).join('')}</div></div>
 <div class="card"><h3>تشکیل گروه <small>حداکثر ${fa(maxParty())} نفر</small></h3><div class="row">${s.surv.map(p=>`<span class="pill ${ex.party.includes(p.id)?'on':''} ${p.away||p.hp<30?'dis':''}" data-a="party" data-id="${p.id}">${SPEC[p.spec].i} ${p.name} ${'★'.repeat(p.skill)} ❤️${fa(p.hp)}${p.away?' (دور)':''}</span>`).join('')}</div>
 <div class="row" style="margin-top:10px">مدت: ${[1,2,3].map(d=>`<span class="pill ${ex.days===d?'on':''}" data-a="days" data-d="${d}">${fa(d)} روز</span>`).join('')}</div>
 <table class="tbl" style="margin-top:10px"><tr><td>قدرت گروه</td><td>${fa(c.pw)}</td></tr><tr><td>تجهیزات همراه</td><td>🔫 ${fa(c.w)} سلاح · 🩹 ${c.kit?'۱ کیت':'بدون کیت'} <small>(در انبار: ${fa(s.gear.weapon)} / ${fa(s.gear.kit)})</small></td></tr>
 <tr><td>احتمال موفقیت</td><td><b class="${c.p<.5?'lack':'good'}">${fa(c.p*100)}٪</b></td></tr><tr><td>هزینه اعزام</td><td>${costTxt(c.cost)} <small>(آذوقه و سوخت)</small></td></tr></table>
 <button class="btn pri" style="margin-top:10px" data-a="launch" ${can?'':'disabled'}>اعزام گروه</button></div>
 ${s.exp.length?`<div class="card"><h3>گروه‌های در مأموریت</h3>${ul(s.exp.map(e=>`${Z[e.zone].i} ${Z[e.zone].n}: ${e.party.map(i=>(byId(i)||{}).name).join('، ')} — ${fa(e.left)} روز تا بازگشت`))}</div>`:''}`};
V.market=()=>`<div class="card"><h3>بازار <small>قیمت‌ها هر روز تغییر می‌کند. فروش ۵۵٪ قیمت خرید.</small></h3><table class="tbl"><tr><th>کالا</th><th>قیمت</th><th>خرید</th><th>فروش</th></tr>${Object.keys(BASE).map(k=>{const pr=s.prices[k];
 return`<tr><td>${RES[k].i} ${RES[k].n} <small>(${fa(s.res[k])})</small></td><td>💰${fa(pr)}</td><td>${[1,5,10].map(n=>`<button class="btn sm" data-a="buy" data-k="${k}" data-n="${n}">${fa(n)}+</button>`).join(' ')}</td><td>${[1,5,10].map(n=>`<button class="btn sm" data-a="sell" data-k="${k}" data-n="${n}" ${s.res[k]<n?'disabled':''}>${fa(n)}−</button>`).join(' ')}</td></tr>`}).join('')}</table></div>
 <div class="card"><h3>تجهیزات اکتشاف</h3><div class="grid">${Object.keys(GEAR).map(k=>`<div class="item"><h4>${GEAR[k].i} ${GEAR[k].n} <small>(داری: ${fa(s.gear[k])})</small></h4><small>${k==='weapon'?'قدرت گروه را بالا می‌برد؛ هر سلاح ممکن است در سفر خراب شود.':'آسیب گروه را نصف می‌کند و یک‌بار مصرف است.'}</small><button class="btn" data-a="buyg" data-k="${k}" ${s.res.money>=GEAR[k].p?'':'disabled'}>خرید 💰${fa(GEAR[k].p)}</button></div>`).join('')}</div></div>`;
V.quests=()=>`<div class="card"><h3>مأموریت‌ها</h3><div class="grid">${Q.map(q=>{const[a,b]=q.ck(),done=a>=b,cl=s.claimed[q.id];return`<div class="item"><h4>${cl?'✅':'🎯'} ${q.t}</h4><small>${q.d}</small><div class="bar"><i style="width:${clamp(a/b*100,0,100)}%"></i></div><small>${fa(Math.min(a,b))}/${fa(b)} · پاداش: ${rewTxt(q.r)}</small>${cl?'':`<button class="btn pri" data-a="claim" data-id="${q.id}" ${done?'':'disabled'}>دریافت پاداش</button>`}</div>`}).join('')}</div></div>`;
V.events=()=>`<div class="card"><h3>رویدادها و گزارش‌ها</h3><p><small>رویدادهای تصادفی از روز ۳ به بعد پایان هر روز ممکن است رخ بدهند؛ بعضی نیاز به تصمیم دارند.</small></p><ul class="log">${s.log.map(l=>`<li><small>روز ${fa(l.d)}</small> — ${l.t}</li>`).join('')}</ul></div>`;
const helpHTML=()=>`<div class="help">
<h4>هدف</h4><p>تا می‌توانی بازماندگان را زنده نگه دار و پناهگاه را رشد بده. اگر همه بمیرند یا بروند، بازی تمام می‌شود.</p>
<h4>منابع</h4><ul><li>🍞 غذا و 💧 آب: هر بازمانده در پناهگاه روزانه ۲ واحد از هرکدام مصرف می‌کند. تمام شدن آن‌ها ۱۵ سلامت از همه کم می‌کند.</li><li>🪵 چوب و ⛓️ آهن: برای ساخت و ارتقا.</li><li>⛽ سوخت: ساختمان‌های برقی (تصفیه‌خانه، کارگاه، درمانگاه) و هر اعزام. نبودنش تولید را نصف می‌کند.</li><li>💰 پول: استخدام، خرید و هزینه نگهداری روزانه بازماندگان (۱ تا ۳ بسته به مهارت).</li><li>منابع از تولید ساختمان‌ها، اکتشاف، مأموریت‌ها و خرید می‌آیند. سقف ذخیره ۸۰ است و با انبار بالا می‌رود.</li></ul>
<h4>ساختمان‌ها</h4><ul>${Object.keys(B).map(k=>`<li>${B[k].i} <b>${B[k].n}</b>: ${B[k].d}</li>`).join('')}</ul><p>هر ساختمان تا سطح ۳ ارتقا می‌یابد. ساخت و ارتقا منابع مصرف می‌کند و چند روز زمان می‌برد. ساختمان‌های تولیدی ۲ کارگر در هر سطح دارند.</p>
<h4>بازماندگان و تخصص‌ها</h4><ul>${Object.keys(SPEC).map(k=>`<li>${SPEC[k].i} <b>${SPEC[k].n}</b>: ${{farmer:'در مزرعه بازده کامل.',engineer:'در تصفیه‌خانه و کارگاه بازده کامل.',doctor:'در درمانگاه بهبود همه را بیشتر می‌کند.',guard:'در نگهبانی دفاع را بالا می‌برد؛ در اکتشاف هم قوی است.',scout:'در اکتشاف قدرت بیشتری دارد.'}[k]}</li>`).join('')}</ul><p>کار بیرون از تخصص فقط ۵۵٪ بازده دارد. مهارت (۱ تا ۵) با کار در شغل مرتبط رشد می‌کند. تغییر تخصص یک سطح مهارت کم می‌کند. سلامت زیر ۴۰ بازده را نصف می‌کند.</p>
<h4>اکتشاف</h4><p>منطقه، اعضای گروه و مدت (۱ تا ۳ روز) را انتخاب کن. هزینه: ۱ سوخت و آذوقه (۲ غذا و ۲ آب برای هر نفر در هر روز). موفقیت به مهارت و سلامت گروه، سلاح‌ها، اتاق فرماندهی و خطر منطقه بستگی دارد. شکست یعنی غنیمت کم، زخمی شدن و گاهی مرگ در مناطق خطرناک. کیت پزشکی آسیب را نصف می‌کند.</p>
<h4>پایان روز</h4><p>با «پایان روز»: تولید و مصرف غذا/آب/سوخت، پرداخت نگهداری، پیشرفت ساخت و اکتشاف و بعد احتمال رویداد تصادفی.</p>
<h4>روحیه</h4><p>کمبود غذا، آب یا پول روحیه را پایین می‌آورد. زیر ۲۵ ممکن است کسی پناهگاه را ترک کند.</p>
<h4>ذخیره</h4><p>بازی خودکار ذخیره می‌شود و با رفرش پاک نمی‌شود. ذخیره و بارگذاری دستی در «مدیریت» است.</p></div>`;
V.help=()=>`<div class="card">${helpHTML()}<button class="btn pri" data-a="tutrestart" style="margin-top:10px">شروع مجدد آموزش تعاملی</button></div>`;
const setHTML=()=>`<div class="row"><label style="display:flex;gap:8px;align-items:center;font-size:15px;color:inherit"><input type="checkbox" data-c="auto" ${SETT.auto?'checked':''}> ذخیره خودکار</label></div>
<div class="row" style="margin-top:8px"><label style="display:flex;gap:8px;align-items:center;font-size:15px;color:inherit"><input type="checkbox" data-c="motion" ${SETT.motion?'checked':''}> انیمیشن‌ها</label></div>
<div class="row" style="margin-top:12px"><button class="btn warn" data-a="delsave">حذف ذخیره</button></div>`;
V.settings=()=>`<div class="card"><h3>تنظیمات</h3>${setHTML()}<div class="row" style="margin-top:12px"><button class="btn" data-a="menu">منوی اصلی</button></div></div>`;

/* ---------- رندر ---------- */
const NAV=[['manage','🏠','مدیریت'],['build','🏗️','ساختمان‌ها'],['surv','👥','بازماندگان'],['explore','🗺️','اکتشاف'],['market','🛒','بازار'],['quests','🎯','مأموریت‌ها'],['events','📜','رویدادها'],['help','📖','راهنما'],['settings','⚙️','تنظیمات']];
const POS={dorm:[84,50],kitchen:[62,50],command:[38,50],storage:[14,50],farm:[84,77],purifier:[62,77],workshop:[38,77],clinic:[14,77]};
function skyline(W,H,layers){let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;let o='';
 layers.forEach(([col,mn,mx,wn,op])=>{let x=-10,g='',w2='';
  while(x<W){const w=34+R()*64,h=mn+R()*(mx-mn),y=H-h;
   g+=R()<.4?`<polygon points="${x},${y} ${x+w*.5},${y-8-R()*14} ${x+w},${y+10+R()*16} ${x+w},${H} ${x},${H}"/>`:`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
   if(wn&&R()<.55)for(let i=0,n=1+Math.floor(R()*3);i<n;i++)w2+=`<rect class="wn ${R()<.5?'b':''}" x="${x+6+R()*(w-16)}" y="${y+14+R()*(h-30)}" width="5" height="7"/>`;
   x+=w+R()*10}
  o+=`<g fill="${col}" opacity="${op}">${g}</g><g fill="#f08a2b">${w2}</g>`});return o}
const SKY=skyline(1000,300,[['#0f1730',120,230,1,1],['#080c17',60,150,1,1]]);
let sceneKey='';
function mapHTML(){
 const home=s.surv.filter(p=>!p.away).slice(0,9);
 const bd=Object.keys(B).map(k=>{const[x,y]=POS[k],L=lvl(k),q=inQ(k);
  return`<div class="bd ${L?'':'empty'} ${q?'busy':''}" style="right:${x}%;top:${y}%" data-a="tab" data-t="build" title="${B[k].n}"><div class="tile">${q?'🚧':B[k].i}${L?`<span class="pips">${'◆'.repeat(L)}</span>`:''}${q?`<span class="pg"><i style="width:${(1-q.left/B[k].t)*100}%"></i></span>`:''}</div><span class="lb">${B[k].n}${q?` · ${fa(q.left)} روز`:L?` · سطح ${fa(L)}`:' · +'}</span></div>`}).join('');
 const ppl=home.map((p,i)=>`<span class="ppl ${i%2?'b':''}" style="right:${8+(p.id*37)%80}%;animation-delay:-${(p.id*13)%9}s;animation-duration:${8+p.id%5}s" title="${p.name}">${SPEC[p.spec].i}</span>`).join('');
 const exs=s.exp.length?`<div class="exps">${s.exp.map(e=>`<span>🚶 ${Z[e.zone].n} · ${fa(e.left)} روز</span>`).join('')}</div>`:'';
 const wx={clear:'',storm:'🌩️ طوفان',heat:'🔥 گرمای شدید',cold:'❄️ سرمای شدید'}[s.weather.t];
 return`<svg class="sk" viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SKY}</svg><div class="ground"></div><div class="road"></div><div class="fence"></div>${wx?`<div class="wxl">${wx}</div>`:''}${exs}<div class="camp">🔥</div>${bd}${ppl}`}
function render(){if(!s)return;
 if(s.tut.on){let g=0;while(s.tut.on&&TUT[s.tut.step]&&TUT[s.tut.step].w&&TUT[s.tut.step].w()&&g++<8)s.tut.step++;if(s.tut.step>=TUT.length)s.tut.on=false}
 document.body.classList.toggle('nomotion',!SETT.motion);document.body.classList.toggle('tuton',!!s.tut.on);
 const r=calc();
 $('#top').innerHTML=`<span class="brand">LAST <b>SHELTER</b></span><div class="tl"><span class="tag2">📅 روز <b>${fa(s.day)}</b></span><span class="tag2">🕒 ${clock()}</span><span class="tag2" title="بازماندگان">👥 <b>${fa(s.surv.length)}</b>/${fa(housing())}</span><span class="tag2 mor" title="روحیه">${s.morale<40?'😟':'🙂'}<div class="bar ${s.morale<40?'o':''}"><i style="width:${s.morale}%"></i></div></span></div><button class="btn sm" style="margin-right:auto" data-a="save">💾 ذخیره</button>`;
 $('#res').innerHTML=Object.keys(RES).map(k=>{const n=(r.prod[k]||0)-(r.use[k]||0),c=cap(),low=(k!=='money'&&s.res[k]<10)||(n<0&&s.res[k]<-n*3);
  return`<div class="rc ${low?'low':''}" title="${RES[k].n}"><div class="h"><div class="ic">${RES[k].i}</div><div><div class="nm">${RES[k].n}</div><div class="v">${fa(s.res[k])}</div></div></div>${k!=='money'?`<div class="bar ${low?'o':''}"><i style="width:${clamp(s.res[k]/c*100,0,100)}%"></i></div>`:''}<div class="d ${n<0?'m':'p'}">${n<0?'−':'+'}${fa(Math.abs(n))} در روز${k!=='money'?` · سقف ${fa(c)}`:''}</div></div>`}).join('');
 const hr=s.hour,w=s.weather.t,sc=$('#scene');sc.className=(hr<8?'dawn':hr>=18?'night':'')+' '+(w!=='clear'?w:'');
 const mk=mapHTML();if(mk!==sceneKey){sceneKey=mk;sc.innerHTML=mk}
 $('#dash').innerHTML=V.manage();
 $('#nav').innerHTML=NAV.map(([k,i,n])=>`<button data-a="tab" data-t="${k}" data-tab="${k}" class="${tab===k?'on':''}"><span class="ni">${i}</span>${n}${k==='quests'&&Q.some(q=>!s.claimed[q.id]&&q.ck()[0]>=q.ck()[1])?'<span class="dot">●</span>':''}</button>`).join('');
 const win=$('#win');if(tab==='manage'||!V[tab])win.classList.add('hidden');else{win.classList.remove('hidden');const n=NAV.find(x=>x[0]===tab);$('#wtitle').textContent=n[1]+' '+n[2];$('#winbody').innerHTML=V[tab]()}
 tutUI()}

/* ---------- آموزش ---------- */
const TUT=[
 {s:'#top',t:'نوار بالا: روز، ساعت و تعداد بازماندگان. هر عمل مهم یک ساعت از روز را می‌گیرد.'},
 {s:'#res',t:'منابع: غذا، آب، چوب، آهن، سوخت و پول. مصرف روزانه به تعداد بازماندگان بستگی دارد و اگر غذا یا آب تمام شود سلامت همه افت می‌کند. منابع از تولید ساختمان‌ها، اکتشاف و بازار می‌آیند.'},
 {s:'[data-tab=build]',t:'منوی کناری: بخش‌های بازی. حالا وارد «ساختمان‌ها» شو.',w:()=>tab==='build'},
 {s:'#winbody',t:'یک ساختمان بساز؛ پیشنهاد: «مزرعه کوچک». ساخت منابع مصرف می‌کند و چند روز طول می‌کشد.',w:()=>s.q.length>0||Object.keys(s.bl).length>0},
 {s:'[data-tab=surv]',t:'حالا به «بازماندگان» برو.',w:()=>tab==='surv'},
 {s:'#cands',t:'یک بازمانده از داوطلبان استخدام کن. هر نفر هزینه استخدام و نگهداری روزانه دارد.',w:()=>s.stats.hired>=1},
 {s:'#endday',t:'«پایان روز» را بزن تا مصرف، تولید، ساخت‌وساز و رویدادها محاسبه شوند. گزارش را بخوان.',w:()=>s.day>=2},
 {s:'#winbody',t:'در کارت هر بازمانده، «محل فعالیت» را روی نگهبانی یا ساختمان ساخته‌شده بگذار. تخصص را هم از همان کارت می‌توان تغییر داد (با افت یک سطح مهارت).',w:()=>s.surv.some(p=>p.place!=='idle')},
 {s:'[data-tab=explore]',t:'حالا به «اکتشاف» برو.',w:()=>tab==='explore'},
 {s:'#winbody',t:'منطقه، اعضای گروه و مدت را انتخاب و «اعزام گروه» را بزن. غنیمت به مهارت، تجهیزات و خطر بستگی دارد.',w:()=>s.stats.sent>=1},
 {s:'#endday',t:'با «پایان روز» گروه در آخر مدت برمی‌گردد. مأموریت‌ها و راهنمای کامل در منو هستند. موفق باشی!'}
];
function tutUI(){$$('.hl').forEach(e=>e.classList.remove('hl'));const t=$('#tut');
 if(!s.tut.on){t.classList.add('hidden');return}
 const st=TUT[s.tut.step],el=$(st.s);if(el)el.classList.add('hl');t.classList.remove('hidden');
 const wait=st.w&&!st.w();
 t.innerHTML=`<small>آموزش ${fa(s.tut.step+1)} از ${fa(TUT.length)}</small><p>${st.t}</p><div class="row"><button class="btn sm" data-a="tprev" ${s.tut.step?'':'disabled'}>قبلی</button><button class="btn sm pri" data-a="tnext" ${wait?'disabled':''}>${s.tut.step===TUT.length-1?'پایان':'بعدی'}</button><button class="btn sm" data-a="tskip">رد کردن آموزش</button>${wait?'<small>عمل خواسته‌شده را انجام بده…</small>':''}</div>`}

/* ---------- عملیات بازیکن ---------- */
function act(){s.act++;s.hour=Math.min(22,6+s.act);save();render()}
function toMenu(){s=null;$('#game').classList.remove('on');$('#start').classList.add('on');$('#btnContinue').disabled=!hasSave();$('#tut').classList.add('hidden')}
function showGame(){$('#start').classList.remove('on');$('#game').classList.add('on')}
function startNew(){newState();tab='manage';ex={zone:'store',party:[],days:1};showGame();save(true);render();modal('روز اول','<p>جهان فرو ریخته؛ تو و دو بازمانده در آخرین پناهگاه مانده‌اید. منابع محدود است. هوشمندانه تصمیم بگیر.</p>',[{t:'شروع',c:'pri'}],'🏚️')}
const H={
 tab:d=>{tab=d.t;render()},
 closewin:()=>{tab='manage';render()},
 newgame:()=>hasSave()?confirmBox('با شروع بازی جدید، ذخیره قبلی پاک می‌شود. مطمئنی؟',()=>{startNew();return true}):startNew(),
 continue:()=>{if(load()){showGame();tab='manage';render()}else toast('ذخیره‌ای پیدا نشد','warn')},
 helpModal:()=>modal('راهنما',helpHTML(),[{t:'بستن',c:'pri'}],'📖'),
 settingsModal:()=>modal('تنظیمات',setHTML(),[{t:'بستن',c:'pri'}],'⚙️'),
 menu:()=>{save();toMenu()},
 end:()=>endDay(),
 save:()=>toast(save(true)?'بازی ذخیره شد':'ذخیره ناموفق بود'),
 loadgame:()=>confirmBox('بازی از آخرین ذخیره بارگذاری شود؟ پیشرفت ذخیره‌نشده از بین می‌رود.',()=>{if(load()){render();toast('بارگذاری شد')}else toast('ذخیره‌ای نیست','warn')}),
 restart:()=>confirmBox('بازی از اول شروع شود؟ همه پیشرفت فعلی پاک می‌شود.',()=>{startNew()}),
 delsave:()=>confirmBox('ذخیره بازی حذف شود؟',()=>{localStorage.removeItem(SAVE);$('#btnContinue').disabled=true;toast('حذف شد')}),
 build:d=>{const k=d.k,L=lvl(k)+1;if(L>3||inQ(k))return;const c=costOf(k,L);if(!canPay(c))return toast('منابع کافی نیست','warn');
  pay(c);s.q.push({k,to:L,left:B[k].t});log(`شروع ساخت ${B[k].n} (سطح ${L})`);toast(`ساخت ${B[k].n} آغاز شد`);act()},
 hire:d=>{const c=s.cands[+d.i];if(!c)return;if(s.surv.length>=housing())return toast('ظرفیت اسکان پر است','warn');if(s.res.money<c.cost)return toast('پول کافی نیست','warn');
  s.res.money-=c.cost;s.surv.push(mkS(c.name,c.spec,c.skill));s.cands.splice(+d.i,1);s.stats.hired++;log(`${c.name} استخدام شد.`);toast(`${c.name} استخدام شد`);act()},
 job:(d,t)=>{const p=byId(+d.id),ns=t.value;if(!p||ns===p.spec)return;
  confirmBox(`${p.name} از «${SPEC[p.spec].n}» به «${SPEC[ns].n}» تغییر شغل بدهد؟ یک سطح مهارت از دست می‌دهد و بیکار می‌شود.`,()=>{p.spec=ns;p.skill=Math.max(1,p.skill-1);p.xp=0;p.place='idle';act()},()=>render())},
 place:(d,t)=>{const p=byId(+d.id);if(!p)return;p.place=t.value;act()},
 zone:d=>{ex.zone=d.k;render()},
 days:d=>{ex.days=+d.d;render()},
 party:d=>{const p=byId(+d.id);if(!p||p.away||p.hp<30)return toast('این نفر نمی‌تواند برود','warn');const i=ex.party.indexOf(p.id);
  if(i>=0)ex.party.splice(i,1);else if(ex.party.length<maxParty())ex.party.push(p.id);else toast('گروه پر است؛ اتاق فرماندهی را ارتقا بده','warn');render()},
 launch:()=>{const c=expCalc();if(!c.mem.length)return;if(!canPay(c.cost))return toast('آذوقه یا سوخت کافی نیست','warn');
  pay(c.cost);s.gear.weapon-=c.w;s.gear.kit-=c.kit;c.mem.forEach(p=>{p.away=true;p.place='idle'});
  s.exp.push({zone:ex.zone,party:c.mem.map(p=>p.id),days:ex.days,left:ex.days,weapons:c.w,kit:c.kit});s.stats.sent++;
  log(`گروهی به ${c.z.n} اعزام شد.`);toast('گروه اعزام شد');ex.party=[];act()},
 buy:d=>{const n=+d.n,k=d.k,c=s.prices[k]*n;if(s.res.money<c)return toast('پول کافی نیست','warn');if(s.res[k]+n>cap())return toast('انبار جا ندارد','warn');s.res.money-=c;s.res[k]+=n;act()},
 sell:d=>{const n=+d.n,k=d.k;if(s.res[k]<n)return;s.res[k]-=n;s.res.money+=Math.floor(s.prices[k]*.55)*n;act()},
 buyg:d=>{const g=GEAR[d.k];if(s.res.money<g.p)return toast('پول کافی نیست','warn');s.res.money-=g.p;s.gear[d.k]++;act()},
 claim:d=>{const q=Q.find(x=>x.id===d.id);if(!q||s.claimed[q.id])return;const[a,b]=q.ck();if(a<b)return;s.claimed[q.id]=1;for(const k in q.r)addRes(k,q.r[k]);log(`پاداش مأموریت «${q.t}» دریافت شد.`);toast('پاداش دریافت شد');act()},
 tprev:()=>{s.tut.step=Math.max(0,s.tut.step-1);render()},
 tnext:()=>{s.tut.step++;if(s.tut.step>=TUT.length)s.tut.on=false;save();render()},
 tskip:()=>{s.tut.on=false;save();render()},
 tutrestart:()=>{s.tut={on:true,step:0};tab='manage';render()},
 auto:(d,t)=>{SETT.auto=t.checked;localStorage.setItem(SET,JSON.stringify(SETT))},
 motion:(d,t)=>{SETT.motion=t.checked;localStorage.setItem(SET,JSON.stringify(SETT));document.body.classList.toggle('nomotion',!SETT.motion)}
};
document.addEventListener('click',e=>{
 const m=e.target.closest('[data-m]');
 if(m){const b=$('#modal')._b[+m.dataset.m];const k=b.fn&&b.fn();if(k!==false)nextModal();return}
 const t=e.target.closest('[data-a]');if(!t||(mo&&!t.closest('#modal')))return;
 const f=H[t.dataset.a];if(f)f(t.dataset,t)});
document.addEventListener('change',e=>{const t=e.target.closest('[data-c]');if(t&&H[t.dataset.c])H[t.dataset.c](t.dataset,t)});
window.addEventListener('beforeunload',()=>save());
document.body.classList.toggle('nomotion',!SETT.motion);
$('#btnContinue').disabled=!hasSave();

document.addEventListener('keydown',e=>{if(e.key==='Escape'&&s&&!mo&&tab!=='manage'){tab='manage';render()}});
/* پس‌زمینه صفحه شروع */
$('#skyStart').setAttribute('viewBox','0 0 1200 400');$('#skyStart').innerHTML=skyline(1200,400,[['#0e1527',150,300,1,1],['#070a14',70,190,1,1]]);
/* اگر style.css پیدا نشد، هشدار نمایش بده */
if(!getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()){const d=document.createElement('div');d.id='cssfail';d.style.cssText='position:fixed;top:0;left:0;right:0;background:#b33;color:#fff;padding:10px;text-align:center;z-index:999';d.textContent='فایل style.css بارگذاری نشد. نام فایل‌ها باید دقیقاً index.html و style.css و script.js باشد و هر سه در یک پوشه کنار هم باشند.';document.body.prepend(d)}
