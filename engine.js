(()=>{
const T=window.TC={on:false,live:false,cfg:{}},H=()=>window.TC0,pend=[],open={},da={},reqs={},MAXD=5;let rid=0;
const mg=[60,300,900,3600,14400,86400].map(tf=>({tf,losses:0,pos:null,pnl:0}));
const q2d=q=>+q.toFixed(2).slice(-1),P=n=>H().S.ticks.slice(-n),base=()=>Math.max(.35,+(H().S.stake/5).toFixed(2));
const lab=t=>t<3600?t/60+'m':t<86400?t/3600+'h':'D';
const ema=(a,n)=>{const k=2/(n+1);let e=a[0];for(let i=1;i<a.length;i++)e=a[i]*k+e*(1-k);return e};
const cross=loose=>{const p=P(40);if(p.length<40)return;const n=ema(p,5)-ema(p,20),o=ema(p.slice(0,-1),5)-ema(p.slice(0,-1),20);
 if(loose)return n>0?{type:'CALL'}:{type:'PUT'};return o<=0&&n>0?{type:'CALL'}:o>=0&&n<0?{type:'PUT'}:null};
const SIG={
'Digit-Flow Differs Scalper':()=>{const d=P(100).map(q2d);if(d.length<60)return;const c=Array(10).fill(0);d.forEach(x=>c[x]++);const m=Math.min(...c);return m/d.length<.07?{type:'DIGITDIFF',barrier:c.indexOf(m)}:null},
'Parity Reversal Engine':()=>{const d=P(5).map(q2d);if(d.length<5)return;return d.every(x=>x%2===0)?{type:'DIGITODD'}:d.every(x=>x%2===1)?{type:'DIGITEVEN'}:null},
'Over/Under Boundary Breaker':()=>{const d=P(30).map(q2d);if(d.length<30)return;const lo=d.filter(x=>x<=4).length/30;return lo>.7?{type:'DIGITOVER',barrier:4}:lo<.3?{type:'DIGITUNDER',barrier:5}:null},
'EMA 5/20 Golden/Dead Cross':()=>cross(),
'RSI Extremes Divergence':()=>{const p=P(15);if(p.length<15)return;let g=0,l=0;for(let i=1;i<15;i++){const d=p[i]-p[i-1];d>0?g+=d:l-=d}const r=100-100/(1+g/(l||1e-9));return r<25?{type:'CALL'}:r>75?{type:'PUT'}:null},
'No Touch Neutral Zone':()=>{const p=P(30);if(p.length<30)return;const r=Math.max(...p)-Math.min(...p);return r<2.5?{type:'RANGE',band:r*1.2+.5}:null},
"Dynamic D'Alembert Recovery":()=>cross(1),
'Multi-Index Velocity Scanner':()=>{const p=P(11);if(p.length<11)return;let u=0;for(let i=1;i<11;i++)if(p[i]>p[i-1])u++;return u>=8?{type:'CALL'}:u<=2?{type:'PUT'}:null}};
function ok(a){const {S,log}=H();if(S.killed||S.paused)return false;if(S.pnl<=-S.lcap){S.paused=true;log('Risk Bureau: daily loss cap reached, trading paused','l');T.alert('Daily loss cap reached, trading paused');return false}return pend.length<8&&!open[a.name]&&pend.reduce((s,p)=>s+p.st,0)<S.stake*3}
const stakeFor=a=>Math.min(H().S.stake,base()*(a.strat.startsWith('Dynamic')?da[a.name]||1:1));
function ask(prompt){const c=T.cfg;return fetch('/api/ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({provider:c.gemini?'gemini':'openrouter',key:c.gemini||c.or,prompt})}).then(r=>r.json()).then(j=>j.text||'')}
const STOCK=['Atlas','Ivy','Orion'];
function onDuty(a){if(T.cfg.shifts===false)return true;const d=new Date(),h=d.getHours(),k=(a.name.charCodeAt(0)+a.name.length)%3;if(d.getDay()===0&&STOCK.includes(a.name))return false;return !(h>=k*8&&h<k*8+4)}
T.trade=(a,u)=>{const {log}=H(),now=Date.now();
 if(!onDuty(a)){if(a.state!=='off')u.setState(a,'off',0);return}if(a.state==='off')u.setState(a,'work',0);
 if(a.sickUntil){if(now<a.sickUntil)return;a.sickUntil=0;a.peak=a.pnl;a.lessons=(a.lessons||0)+1;u.setState(a,'work',0);log(`School: ${a.name} finished lesson #${a.lessons} and is back at work`,'i')}
 a.peak=Math.max(a.peak||0,a.pnl);if(a.pnl<a.peak-H().S.stake*2){a.sickUntil=now+25000;u.setState(a,'sick',25);log(`Hospital: Dr. Heal is treating ${a.name} after a losing streak`,'l');return}
 if(Math.random()<.15&&u.tr){const o=u.tr[Math.floor(Math.random()*u.tr.length)];if(o!==a&&o.state!=='off'){u.setState(a,'consult',3);u.setState(o,'consult',3);log(`${a.name} asks ${o.name} for a second opinion`,'i')}return}
 if(!ok(a))return;
 if(a.strat==='AI Ensemble Swarm'){let c=0,p=0;Object.values(SIG).forEach(f=>{const s=f();if(s&&s.type==='CALL')c++;if(s&&s.type==='PUT')p++});if(c===p)return;const dir=c>p?'CALL':'PUT';
  if(!T.cfg.gemini&&!T.cfg.or)return place(a,{type:dir},u);
  open[a.name]=1;ask('You are a trading risk filter. Reply with exactly one word: CALL, PUT or NONE. The swarm votes '+dir+'. Last 30 prices: '+P(30).join(', ')).then(r=>{delete open[a.name];if(/NONE/i.test(r))log('AI Swarm: AI vetoed the vote','i');else place(a,{type:dir},u)}).catch(()=>{delete open[a.name];place(a,{type:dir},u)});return}
 const f=a.strat==='Strategy Creator'?T.forgeSig:SIG[a.strat],s=f&&f();if(s)place(a,s,u)};
function place(a,s,u){const {S,log}=H(),sym=(S.live&&H().$('sym').dataset.s)||'R_100',st=stakeFor(a);if(!ok(a))return;
 if(T.live&&H().ws&&s.type!=='RANGE'){const ref=++rid;reqs[ref]={a,u};open[a.name]=1;const b={proposal:1,amount:st,basis:'stake',contract_type:s.type,currency:'USD',duration:5,duration_unit:'t',symbol:sym,passthrough:{ref}};if(s.barrier!=null)b.barrier=String(s.barrier);H().ws.send(JSON.stringify(b));log(`${a.name} [${a.strat}] LIVE order requested ${s.type} $${st.toFixed(2)}`,'i');T.alert(`LIVE order: ${a.name} ${s.type} $${st.toFixed(2)}`);return}
 open[a.name]=1;pend.push({a,s,st,u,entry:S.ticks[S.ticks.length-1],left:5,min:1e9,max:-1e9});
 log(`${a.name} [${a.strat}] ${s.type}${s.barrier!=null?' '+s.barrier:''} ${sym} $${st.toFixed(2)} (PAPER)`,'i')}
function settle(a,pl,u){const {S,log}=H();delete open[a.name];if(!T.hi||pl>T.hi.pl)T.hi={a:a.name,pl};if(!T.lo||pl<T.lo.pl)T.lo={a:a.name,pl};a.pnl+=pl;S.pnl+=pl;S.balance+=pl;if(a.strat.startsWith('Dynamic'))da[a.name]=Math.max(1,(da[a.name]||1)+(pl>0?-1:1));
 if(pl>0&&u&&u.setState)u.setState(a,'celebrate',3);log(`${a.name} ${pl>0?'WIN +':'LOSS '}$${Math.abs(pl).toFixed(2)}`,pl>0?'w':'l')}
T.tick=q=>{pend.forEach(p=>{p.min=Math.min(p.min,q);p.max=Math.max(p.max,q);if(--p.left>0)return;p.done=1;const t=p.s.type,d=q2d(q),e=p.entry;let w;
 if(t==='CALL')w=q>e;else if(t==='PUT')w=q<e;else if(t==='DIGITDIFF')w=d!==p.s.barrier;else if(t==='DIGITEVEN')w=d%2===0;else if(t==='DIGITODD')w=d%2===1;else if(t==='DIGITOVER')w=d>p.s.barrier;else if(t==='DIGITUNDER')w=d<p.s.barrier;else w=Math.max(p.max-e,e-p.min)<p.s.band;
 settle(p.a,w?p.st*(t==='DIGITDIFF'?.09:t==='RANGE'?.6:.85):-p.st,p.u)});
 for(let i=pend.length-1;i>=0;i--)if(pend[i].done)pend.splice(i,1);mgTick(q)};
T.msg=m=>{const {log}=H(),r=m.passthrough&&reqs[m.passthrough.ref];if(!r)return;
 if(m.error){if(r.a)delete open[r.a.name];if(r.mg)r.mg.pos=null;return}
 if(m.proposal)H().ws.send(JSON.stringify({buy:m.proposal.id,price:m.proposal.ask_price,passthrough:m.passthrough}));
 else if(m.buy){log(`${r.a?r.a.name:'Martingale '+lab(r.mg.tf)} LIVE contract ${m.buy.contract_id} bought`,'w');H().ws.send(JSON.stringify({proposal_open_contract:1,contract_id:m.buy.contract_id,subscribe:1,passthrough:m.passthrough}))}
 else if(m.proposal_open_contract&&m.proposal_open_contract.is_sold&&!r.done){r.done=1;const pl=+m.proposal_open_contract.profit;if(r.mg){mgDone(r.mg,pl,'LIVE');r.mg.pos=null}else settle(r.a,pl,r.u)}};
T.auth=a=>{const {log}=H();if(T.cfg.exec!=='deriv'){log('Execution is paper: no orders will be sent','i');return}
 if(a.is_virtual||T.cfg.confirm==='I ACCEPT REAL MONEY RISK'){T.live=true;log(a.is_virtual?'Live orders ON (Deriv demo account)':'Live orders ON (REAL money). Stake and loss caps apply.','l')}
 else log('Real account not confirmed. Staying in paper mode.','l')};
function mgDone(m,pl,tag){const {S,log}=H();m.pnl+=pl;S.pnl+=pl;S.balance+=pl;m.losses=pl>0?0:Math.min(m.losses+1,MAXD);log(`Martingale ${lab(m.tf)} ${pl>0?'WIN':'LOSS'} ${pl.toFixed(2)} (${tag})`,pl>0?'w':'l')}
function mgTick(q){const {S,log}=H(),now=Date.now()/1000;mg.forEach(m=>{const b=Math.floor(now/m.tf);if(m.b===undefined){m.b=b;m.o=q;return}if(b===m.b)return;
 if(m.pos&&!m.pos.live){const w=m.pos.dir==='CALL'?q>m.pos.entry:q<m.pos.entry;mgDone(m,w?m.pos.st*.85:-m.pos.st,'PAPER');m.pos=null}
 const dir=q>=m.o?'CALL':'PUT';m.b=b;m.o=q;if(m.pos)return;
 if(!S.killed&&!S.paused&&S.pnl>-S.lcap){const st=Math.min(S.stake,base()*2**m.losses);
  if(T.live&&H().ws){const ref=++rid,sym=H().$('sym').dataset.s||'R_100';reqs[ref]={mg:m};m.pos={dir,entry:q,st,live:1};H().ws.send(JSON.stringify({proposal:1,amount:st,basis:'stake',contract_type:dir,currency:'USD',duration:m.tf<86400?m.tf/60:1,duration_unit:m.tf<86400?'m':'d',symbol:sym,passthrough:{ref}}));log(`Martingale ${lab(m.tf)} LIVE ${dir} $${st.toFixed(2)} step ${m.losses}/${MAXD}`,'i');T.alert(`Martingale ${lab(m.tf)} LIVE ${dir} $${st.toFixed(2)}`)}
  else{m.pos={dir,entry:q,st};log(`Martingale ${lab(m.tf)} ${dir} $${st.toFixed(2)} step ${m.losses}/${MAXD} (PAPER)`,'i')}}});
 const e=document.getElementById('mg');if(e)e.innerHTML='<b>Martingale accounts</b><br>'+mg.map(m=>`${lab(m.tf).padEnd(3)} step ${m.losses}/${MAXD}  P&L ${m.pnl.toFixed(2)}${m.pos&&m.pos.live?' LIVE':''}`).join('<br>')}
async function alp(path,opt){const c=T.cfg,r=await fetch('/api/alpaca'+path,Object.assign({headers:{'Content-Type':'application/json','x-key':c.ak,'x-secret':c.as,'x-live':c.alpLive?'1':'0'}},opt));return r.json()}
function alpStart(){const {S,log}=H(),px=[];let up;alp('/trading/v2/account').then(j=>log(j.equity?'Alpaca connected, equity $'+j.equity:'Alpaca: '+(j.message||'check keys'),'i')).catch(e=>log('Alpaca: '+e.message,'l'));
 setInterval(async()=>{try{const t=await alp('/data/v2/stocks/SPY/trades/latest'),p=t.trade&&t.trade.p;if(!p)return;px.push(p);if(px.length>60)px.shift();if(px.length<25)return;const u=ema(px,5)>ema(px,20);
 if(up!==undefined&&u!==up&&!S.killed&&!S.paused){const o=await alp('/trading/v2/orders',{method:'POST',body:JSON.stringify({symbol:'SPY',qty:1,side:u?'buy':'sell',type:'market',time_in_force:'day'})});log(`Alpaca SPY ${u?'BUY':'SELL'} 1 share ${o.id?'sent':'failed: '+(o.message||'')}`,o.id?'w':'l')}up=u}catch(e){log('Alpaca: '+e.message,'l')}},60000)}
T.alert=m=>{const c=T.cfg;if(c.tgT&&c.tgC)fetch('/api/notify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:c.tgT,chat:c.tgC,text:'Trading City: '+m})}).catch(()=>{})};
T.config=c=>{T.cfg=c;T.on=true;H().S.cfgShifts=c.shifts;fetch('/api/license').then(r=>r.json()).then(j=>{H().S.lic=j}).catch(()=>{});const d=document.createElement('div');d.id='mg';d.textContent='Martingale accounts (paper)';document.body.appendChild(d);if(c.ak&&c.as)alpStart();if(c.mt5)mtStart()};
async function mt(p,o){const r=await fetch('/api/mt5'+p,o);return r.json()}
function mtStart(){const {S,log}=H(),px=[];let up;mt('/account').then(j=>log(j.balance!==undefined?'MT5 connected, balance '+j.balance+(j.demo?' (demo)':' (REAL)'):'MT5: '+(j.error||'bridge not reachable'),'i')).catch(()=>log('MT5 bridge not reachable','l'));
 setInterval(async()=>{try{const j=await mt('/price?symbol=EURUSD');if(!j.bid)return;px.push(j.bid);if(px.length>60)px.shift();if(px.length<25)return;const u=ema(px,5)>ema(px,20);
 if(up!==undefined&&u!==up&&!S.killed&&!S.paused){const o=await mt('/order',{method:'POST',body:JSON.stringify({symbol:'EURUSD',side:u?'buy':'sell',lot:.01})});log(`MT5 EURUSD ${u?'BUY':'SELL'} 0.01 lot ${o.ok?'sent':'failed: '+(o.error||'')}`,o.ok?'w':'l')}up=u}catch(e){log('MT5: '+e.message,'l')}},60000)}
function bt(f,s){const t=H().S.ticks.slice(-300);if(t.length<120)return null;let w=0,n=0;for(let i=s+1;i<t.length-5;i+=3){const a=t.slice(i-s-1,i),e=ema(a,f)-ema(a,s),o=ema(a.slice(0,-1),f)-ema(a.slice(0,-1),s);if((o<=0&&e>0)||(o>=0&&e<0)){n++;if((e>0)===(t[i+4]>t[i-1]))w++}}return n>=8?{wr:w/n,n}:null}
setInterval(()=>{if(!T.on||H().S.ticks.length<120)return;const {log}=H();let b=null;for(let k=0;k<25;k++){const f=2+Math.floor(Math.random()*7),s=f+5+Math.floor(Math.random()*20),r=bt(f,s);if(r&&(!b||r.wr>b.r.wr))b={f,s,r}}
 if(b&&b.r.wr>.55&&(!T.best||b.r.wr>T.best.r.wr)){T.best=b;T.forgeSig=()=>{const p=P(b.s+1);if(p.length<b.s+1)return;const e=ema(p,b.f)-ema(p,b.s),o=ema(p.slice(0,-1),b.f)-ema(p.slice(0,-1),b.s);return o<=0&&e>0?{type:'CALL'}:o>=0&&e<0?{type:'PUT'}:null};log(`Forge: new EMA ${b.f}/${b.s} strategy, ${(b.r.wr*100).toFixed(0)}% on ${b.r.n} past signals (in-sample, not proof)`,'w')}},45000);
})();
