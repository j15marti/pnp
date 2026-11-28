
function k5Controls(){
 let seed=20261128,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>31},out=[];
 for(let i=0;i<96;i++){let types=Array.from({length:5},()=>i<48?"B":rand()?"B":"E"),ports=Array(5).fill(0),edges=[];for(let u=0;u<5;u++)for(let v=u+1;v<5;v++)edges.push([4*u+ports[u]++,4*v+ports[v]++,rand()]);let G={format:"STRICT-EB4-v1",types,edges},s=J(G),found=false,checks=0,witness=null;
 for(let w=0;w<1024;w++){let a=Array(20);edges.forEach(([u,v,b],j)=>{a[u]=(w>>j)&1;a[v]=a[u]^b});checks++;if(types.every((t,j)=>{let b=a.slice(j*4,j*4+4);return t==="B"?b.reduce((a,v)=>a+v,0)===2:b.every(v=>v===b[0])})){found=true;witness=a;break}}
 let a=run(G,"clique"),b=run(G,"cache"),status=x=>x.status==="YES"?true:/NO$/.test(x.status)?false:null;if(status(a)!==found||status(b)!==found)throw Error("control mismatch "+i+" "+a.status+" "+b.status);out.push({id:"EB-K5-CAPACITY-"+i,instance_id:"STRICT-EB4-v1:sha256:"+sha(s),N_bits:s.length*8,source:G,guard_id:"EMPTY",residual_id:"ROOT",parents:[],original_ids:{vertices:[0,4],ports:[0,19],edges:[0,9]},reference:found,referenceChecks:checks,referenceWitness:witness,clique:a,cache:b})
 }return out
}
function intake(src){
 let C=src.dimacs.trimEnd().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1)),n=src.nvars;
 let out=[];for(let mode of ["baseline","table","residue"]){let t=Date.now(),phase=Array(n+1).fill(0),W={visits:0,score:0,nodes:0},cap=5000000,flips=0,ties=0,history=[];
 function score(){let bad=0,zero=0,table=[];for(let c of C){let k=0,s=0;for(let l of c){W.score++;if(phase[Math.abs(l)]===Number(l>0)){k++;s+=l>0?1:-1}}let mod=k%3,sm=(s%3+3)%3;table.push([k,mod,sm]);if(k===0)bad++;else if(sm===0)zero++}return {bad,zero,table}}
 let before=null,after=null;if(mode!=="baseline"){let q=score();before=q.bad;while(q.bad&&flips<24&&W.score<cap){let best=q.bad,id=0,first=0,rr=Infinity;for(let v=1;v<=n;v++){phase[v]^=1;let p=score();phase[v]^=1;if(p.bad<best){best=p.bad;id=first=v;rr=p.zero}else if(p.bad===best&&best<q.bad&&mode==="residue"&&p.zero<rr){id=v;rr=p.zero}}if(!id)break;if(id!==first)ties++;phase[id]^=1;flips++;q=score();history.push([id,q.bad,q.zero])}after=q.bad}
 function go(pins){if(++W.nodes>50000||W.score+W.visits>cap)return {s:"UNKNOWN"};let q=up(C,pins,W,cap-W.score);if(q.status==="UNSAT")return {s:"UNSAT",t:0};if(q.status==="UNKNOWN")return {s:"UNKNOWN"};if(q.status==="SAT")return {s:"SAT",a:[...q.a]};let occ=new Map();for(let c of C)if(!c.some(l=>q.a.get(Math.abs(l))===Number(l>0)))for(let l of c)if(!q.a.has(Math.abs(l)))occ.set(Math.abs(l),(occ.get(Math.abs(l))||0)+1);let v=[...occ].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0]?.[0];if(!v)return {s:"UNKNOWN"};let b=phase[v],u=go([...q.a,[v,b]]);if(u.s!=="UNSAT")return u;let z=go([...q.a,[v,b^1]]);if(z.s!=="UNSAT")return z;return {s:"UNSAT",t:[v,...(b?[z.t,u.t]:[u.t,z.t])]}}
 let d=go([]),verified=d.s==="UNSAT"?check(C,d.t):null;if(d.s==="SAT"){let a=new Map(d.a);if(!C.every(c=>c.some(l=>a.get(Math.abs(l))===Number(l>0))))throw Error("SAT lift")}
 out.push({mode,before,after,flips,ties,history,status:d.s,work:W,check:verified,proof:d.t,ms:Date.now()-t,cap});
 }return out
}

// Evaluate after pinned base check.js and capacity.js.
