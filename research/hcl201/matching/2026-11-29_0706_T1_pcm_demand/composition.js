function solve(fs,guard,cap=20000000){
 const vars=[...new Set(fs.flatMap(f=>f.high))].sort((a,b)=>a-b),c={nodes:0,rowVisits:0,bitTests:0,forced:0},freq=new Map(vars.map(v=>[v,fs.filter(f=>f.high.includes(v)).length]));
 function rec(a){c.nodes++;let more=true;
 while(more){more=false;for(let i=0;i<fs.length;i++){let f=fs[i],ones=0,zeros=0,good=0;for(let w of f.allowed){if(++c.rowVisits>cap)return {unknown:true};let ok=true;for(let k=0;k<f.high.length;k++){c.bitTests++;if(a.has(f.high[k])&&a.get(f.high[k])!==((w>>k)&1)){ok=false;break}}if(ok){good++;ones|=w;zeros|=(~w)&((1<<f.high.length)-1)}}if(!good)return {bad:i};for(let k=0;k<f.high.length;k++){let v=f.high[k];if(a.has(v))continue;let z=(zeros>>k)&1,o=(ones>>k)&1;if(z!==o){a.set(v,o);c.forced++;more=true}}}}
 let left=vars.filter(v=>!a.has(v)).sort((a,b)=>freq.get(b)-freq.get(a)||a-b);if(!left.length)return {sat:[...a]};let v=left[0],ch=[];for(let b=0;b<2;b++){let t=rec(new Map([...a,[v,b]]));if(t.unknown||t.sat)return t;ch.push(t)}return {v,ch}
 }
 let tree=rec(new Map(guard));return {tree,c}
}

function check(fs,guard,tree){let c={nodes:0,tupleVisits:0,bitTests:0};function rec(a,t){c.nodes++;let change=true;while(change){change=false;for(let i=0;i<fs.length;i++){let f=fs[i];let good=[];for(const w of f.allowed){c.tupleVisits++;let ok=true;for(const [k,v] of f.high.entries()){c.bitTests++;if(a.has(v)&&a.get(v)!==((w>>k)&1)){ok=false;break}}if(ok)good.push(w)}if(!good.length)return t.bad!==undefined;for(const [k,v] of f.high.entries()){if(!a.has(v)&&good.every(w=>((w>>k)&1)===((good[0]>>k)&1))){a.set(v,(good[0]>>k)&1);change=true}}}}
 if(t.bad!==undefined||!t.ch||a.has(t.v)||t.ch.length!==2)return false;return t.ch.every((z,b)=>rec(new Map([...a,[t.v,b]]),z))}
 return {verified:rec(new Map(guard),tree),c}
}

function cnfSolve(dimacs){let f=dimacs.trim().split("\n").slice(1).map(s=>s.split(" ").map(Number).slice(0,-1));let c={nodes:0,lits:0};function rec(a){c.nodes++;let change=true;while(change){change=false;for(const cl of f){let u=[],ok=false;for(const l of cl){c.lits++;let v=Math.abs(l);if(a.has(v)){if(a.get(v)===(l>0)){ok=true;break}}else u.push(l)}if(ok)continue;if(!u.length)return {bad:true};if(u.length===1){a.set(Math.abs(u[0]),u[0]>0);change=true}}}let sc=new Map();for(const cl of f){if(cl.some(l=>a.has(Math.abs(l))&&a.get(Math.abs(l))===(l>0)))continue;for(const l of cl)if(!a.has(Math.abs(l)))sc.set(Math.abs(l),(sc.get(Math.abs(l))||0)+1)}if(!sc.size)return {sat:[...a]};let v=[...sc].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0],ch=[];for(const b of [false,true]){let t=rec(new Map([...a,[v,b]]));if(t.sat)return t;ch.push(t)}return {v,ch}}return {tree:rec(new Map()),c}}

function cnfCheck(dimacs,t){const f=dimacs.trim().split("\n").slice(1).map(s=>s.split(" ").map(Number).slice(0,-1));let visits=0,nodes=0;function rec(a,t){nodes++;let changed=true;while(changed){changed=false;for(const cl of f){let states=cl.map(l=>{visits++;return a.has(Math.abs(l))?Number(a.get(Math.abs(l))===(l>0)):-1});if(states.includes(1))continue;let missing=states.filter(x=>x===-1).length;if(!missing)return !!t.bad;if(missing===1){let l=cl[states.indexOf(-1)];a.set(Math.abs(l),l>0);changed=true}}}return !t.bad&&t.ch?.length===2&&!a.has(t.v)&&t.ch.every((z,i)=>rec(new Map([...a,[t.v,!!i]]),z))}return {verified:rec(new Map(),t),visits,nodes}}

function analyze(z){
 const fs=z.cert,vars=[...new Set(fs.flatMap(f=>f.high))],freq=vars.map(v=>[v,fs.filter(f=>f.high.includes(v)).length]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
 let complement=fs.every(f=>f.allowed.every(w=>f.allowed.includes(w^((1<<f.high.length)-1))));
 let arm=solve(fs,[]),status=arm.tree.sat?"SAT-RELAXATION":arm.tree.unknown?"UNKNOWN":"UNSAT";
 let verified=status==="UNSAT"?check(fs,[],arm.tree):null;
 let gauge=fs.length&&complement?freq[0][0]:null,split=freq[1]?.[0];
 let guarded=[];if(gauge!==null&&split!==undefined)for(let bit=0;bit<2;bit++){let g=[[gauge,0],[split,bit]],res=solve(fs,g);guarded.push({g,...res,check:!res.tree.sat&&!res.tree.unknown?check(fs,g,res.tree):null})}
 let period={rankHist:{},costRankHist:{},rowMembershipTests:0};
 for(const f of fs){let n=f.high.length,set=new Set(f.allowed),p=0,q=0;for(let d=0;d<1<<n;d++){let ok=true,cok=true;for(let x=0;x<1<<n;x++){period.rowMembershipTests++;if(set.has(x)!==set.has(x^d))ok=false;if(f.lbs[x]!==f.lbs[x^d])cok=false}p+=Number(ok);q+=Number(cok)}let r=n-Math.log2(p),s=n-Math.log2(q);period.rankHist[r]=(period.rankHist[r]||0)+1;period.costRankHist[s]=(period.costRankHist[s]||0)+1}
 return {id:z.id,h:z.h,N:z.N,certificateHash:z.certificateHash,complete:z.skipped===0,complement,freq:freq.slice(0,5),status,arm,verified,guarded,period}
}
module.exports={solve,check,cnfSolve,cnfCheck,analyze};
