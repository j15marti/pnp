
function finish(R,G){let res=[];for(let q of G.result){let c=R.find(x=>x.name===q.name).cases.find(c=>c.kind==="native"),F=c.residual.map(([s,m,o])=>({s,m:BigInt("0x"+m),o})),a=reindex(F),C=clauses(a.F),pins=p=>p.map(([x,b])=>[a.vars.indexOf(x)+1,b]),checked=0,leafProofs=[],learned=[];
 for(let l of q.leafs){let ff=restrict(F,l.p),init=ff.map((a,i)=>({id:i,s:a.s,c:Array.from({length:2**a.s.length},(_,w)=>1-bit(a.m,w))}));if(J(init)!==J(l.r.init)||l.r.lb<1)throw Error("bad guard input");checked+=verifyMB(l.r).evals;learned.push(pins(l.p).map(([v,b])=>b?-v:v))}
 let cut=q.order.map(x=>x[0]),cover=[];for(let w=0;w<16;w++){let a=new Map(cut.map((x,j)=>[x,w>>j&1]));let matches=[...q.leafs.map(l=>l.p),...q.open].filter(p=>p.every(([x,b])=>a.get(x)===b));if(matches.length!==1)throw Error("cover");cover.push(matches[0])}
 let D=solve([...C,...learned],[],1000000,10000),V=D.s==="UNSAT"?check([...C,...learned],D.t):null;
 for(let p of q.open){let D=solve(C,pins(p),300000,1000),V=D.s==="UNSAT"?check(C,D.t,pins(p)):null;leafProofs.push({p,status:D.s,work:D.W,proof:D.t,check:V})}
 res.push({name:q.name,original:q.original,chartHash:q.chartHash,rootBaseline:c.baseline.work,learned,checked,cover,leafProofs,hybrid:{status:D.s,work:D.W,proof:D.t,check:V},guardCost:{total:q.total,scans:q.scans,checks:q.checks}});
 }let controls=[];for(let x of G.controls){let f=x.source.map(([s,m,o])=>({s,m:BigInt("0x"+m),o}));let a=Array.from({length:x.n},(_,i)=>i%2),bad=f.filter(r=>!bit(r.m,r.s.reduce((w,v,j)=>w+(a[v]<<j),0))).length;if(bad!==x.lb)throw Error("witness");let bytes=J({model:"SIGNED-CYCLE-TABLE-v1",factors:x.source});controls.push({n:x.n,sat:x.sat,N:bytes.length*8,hash:sha(bytes),witness:a,cost:bad,source:x.source})}
 return {res,controls}}

// Load pinned check.js, runner.js, guard-controls.js; call finish(roots, guardControls).
