// HFP-1 finite regression, Node.js, no dependencies.
const pc=x=>{let c=0;for(;x;x&=x-1)c++;return c};
const subsets=m=>{let a=[];for(let z=m;;z=(z-1)&m){a.push(z);if(!z)break}return a};
const golay=()=>{let g=(1<<11)|(1<<9)|(1<<7)|(1<<6)|(1<<5)|(1<<1)|1;
let gen=Array.from({length:12},(_,i)=>{let a=g<<i;return a|((pc(a)&1)<<23)});
for(let a of gen)for(let b of gen)if(pc(a&b)&1)throw Error('dual');
let C=[0];for(let a of gen)C=C.concat(C.map(b=>a^b));
if(new Set(C).size!==4096||Math.min(...C.slice(1).map(pc))!==8)throw Error('distance');return C};
let seed=17;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
let count={trees:0,codewords:0,resamplings:0,activation:0,weighted:0,strict:0};
function run(C,N,t,mode){
const leaves=[];function tree(A,v,depth,branch){
if(depth===t){let id=leaves.length;let s=mode===0?branch&1:rand(4);leaves.push({A,v,s,id});return {id}}
let q;if(mode===0){q=depth===0?0:((branch>>(depth-1))&1)?depth+t-1:depth}
else{do{q=rand(N)}while(A&(1<<q))}
let b=1<<q;return {b,l:tree(A|b,v,depth+1,branch*2),r:tree(A|b,v|b,depth+1,branch*2+1)}}
let T=tree(0,0,0,0);
function walk(x){let p=T;while(p.id===undefined)p=x&p.b?p.r:p.l;return p.id}
const groups=leaves.map(a=>leaves.filter(b=>a.id!==b.id&&a.s===b.s).map(b=>({D:(a.A&b.A)&(a.v^b.v),Q:b.A&~a.A,v:b.v,id:b.id})));
for(let g of groups)for(let b of g)if(!b.D)throw Error('empty conflict');
let seen=leaves.map(()=>0), activ=groups.map(g=>g.map(()=>0)), totals=leaves.map(()=>0), min=Infinity;
const packs=groups.map(g=>{let a=[],used=0;for(let b of g.slice().sort((x,y)=>pc(x.Q)-pc(y.Q)||pc(x.D)-pc(y.D)))if(!(b.D&used)){a.push(b);used|=b.D}return a});
for(let x of C){let i=walk(x),a=leaves[i],g=groups[i];seen[i]++;let active=g.filter((b,j)=>{let yes=((x^b.v)&b.Q)===0;if(yes)activ[i][j]++;return yes});
let direct=[];for(let f of subsets(a.A)){if(f&&leaves[walk(x^f)].s===a.s)direct.push(f);count.resamplings++}
let best=t+1,best2=t+1;for(let U of subsets(a.A)){if(active.every(b=>U&b.D))best=Math.min(best,pc(U));if(direct.every(f=>U&f))best2=Math.min(best2,pc(U))}
if(best!==best2)throw Error('hitting');let p=packs[i].filter(b=>!((x^b.v)&b.Q)).length;if(best<p)throw Error('packing');totals[i]+=best;min=Math.min(min,best);count.codewords++}
for(let i=0;i<leaves.length;i++){if(seen[i]*(1<<t)!==C.length)throw Error('prefix uniformity');let weighted=0;for(let j=0;j<groups[i].length;j++){if(activ[i][j]*(1<<pc(groups[i][j].Q))!==seen[i])throw Error('activation');count.activation++}
for(let b of packs[i])weighted+=(1<<t)/(1<<pc(b.Q));if(totals[i]*(1<<t)<seen[i]*weighted)throw Error('expected packing');count.weighted++}
if(mode===0){if(min<t-2)throw Error('control');if(min>=2)count.strict++}count.trees++;
}
let C=golay();run(C,24,4,0);for(let i=0;i<24;i++)run(C,24,4,1);console.log(JSON.stringify(count));
