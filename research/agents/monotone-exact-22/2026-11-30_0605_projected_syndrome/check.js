console.log(JSON.stringify((function checker(){
const assert=(b)=>{if(!b)throw Error("assertion")};
const rows=[[2,4],[0,3],[1,3],[0,2],[1,2,4],[1,3,4],[0,2,4],[0,1,3]];
const signs={10:[192,160,80,132,65],12:[192,160,80,130,65],9:[192,48,80,6,80],0:[192,48,72,6,65],3:[192,160,72,132,80],5:[192,160,72,130,80],6:[192,160,24,160,33],15:[192,160,80,160,96]};
const parts={12:[15,240,3840,2307,712,1076,418,3084,593],24:[15,240,3840,61440,983040,15728640,12582930,2629640,1179681,98820,5504,280640,12354,1130624,2392080,4196388,132616,8913153]};
const pc=x=>{x=x-((x>>>1)&0x55555555);x=(x&0x33333333)+((x>>>2)&0x33333333);return (((x+(x>>>4))&0x0f0f0f0f)*0x01010101)>>>24};
let local=0,cuts=0;for(const [s,S] of Object.entries(signs)){for(let j=0;j<5;j++){let mask=0;for(let i=0;i<8;i++)if(rows[i].includes(j))mask|=1<<i;assert(pc(mask)===4&&pc(S[j])===2&&(mask&S[j])===S[j])}for(let i=0;i<8;i++){let z=i<4?(+s>>i)&1:0;for(const j of rows[i])z^=(S[j]>>i)&1;assert(z===1)}for(let e=0;e<16;e++){let min=9,opts=[];for(let p=0;p<32;p++){let cost=0;for(let i=0;i<8;i++){let z=i<4?(e>>i)&1:0;for(const j of rows[i])z^=(p>>j)&1;cost+=z}local++;if(cost<min){min=cost;opts=[p]}else if(cost===min)opts.push(p)}assert(min===Math.min(pc(e),4-pc(e)));if(e===0||e===15)assert(opts.length===1&&opts[0]===(e===0?0:19))}}
for(const [key,P] of Object.entries(parts)){const q=+key;for(let i=0;i<3;i++){let z=0;for(const b of P.slice(i*q/4,(i+1)*q/4)){assert(pc(b)===4&&!(z&b));z|=b}assert(z===(1<<q)-1)}for(let x=1;x<(1<<(q-1));x++){let d=pc(x),cost=0;d=Math.min(d,q-d);for(const b of P){let w=pc(x&b);cost+=Math.min(w,4-w)}assert(cost>=d+2);cuts++}}
function ring(n){let F=[];for(let i=0;i<n;i++)F.push([-(i+1),(i+1)%n+1,(i+2)%n+1]);for(let i=1;i<=n;i+=3)F.push([-i,-i-1,-i-2]);return F}
function bks(){let F=[],next=2;function S(a,b,c){let u=next++,v=next++,w=next++;F.push([a,-u,v],[b,-v,w],[c,u,-w],[u,v,w],[-u,-v,-w])}let y=next++;S(1,y,y);S(1,-y,-y);y=next++;S(-1,y,y);S(-1,-y,-y);return F}
const energy=(F,x)=>F.reduce((s,c)=>s+Number(c.every(l=>!(x[Math.abs(l)-1]^Number(l<0)))),0);
function build(F,n){
let groups=Array.from({length:n+F.length},()=>[]),G=[],types=[],next=1;
function soft(ls,type){let c=ls.map(l=>{let i=Math.abs(l)-1,p=next++;groups[i].push([p,l<0]);return l<0?-p:p});G.push(c);types.push(type)}
for(let i=0;i<F.length;i++){let [a,b,c]=F[i],r=n+i+1;soft([a,b,r],0);soft([a,c,r],0);soft([b,c,r],0);soft([a,b,c],0);for(let ls of [[-r,-r,-r],[-r,-r,-r],[-r,r,r],[r,-r,r],[r,r,-r]])soft(ls,1);soft([r,r,r],0);soft([-r,-r,-r],0)}
let wires=[],positions=[];
for(let gi=0;gi<groups.length;gi++){let group=groups[gi],q=group.length,P=parts[q],pos=Array(q),a=group.filter(z=>!z[1]),b=group.filter(z=>z[1]);for(const mask of P.slice(q/2)){let ids=Array.from({length:q},(_,j)=>j).filter(j=>(mask>>j)&1);for(let i=0;i<4;i++)pos[ids[i]]=i<2?a.pop():b.pop()}assert(!a.length&&!b.length);positions.push(pos);
for(let bi=0;bi<P.length;bi++){let ext=pos.filter((_,j)=>(P[bi]>>j)&1),extSigns=ext.map(z=>bi<q/4?false:bi<q/2?true:!z[1]),sm=extSigns.reduce((m,b,i)=>m|(Number(b)<<i),0),S=signs[sm],priv=Array.from({length:5},()=>next++);assert(S);wires.push({gi,priv});for(let i=0;i<8;i++){let c=rows[i].map(j=>(S[j]>>i)&1?-priv[j]:priv[j]);if(i<4)c.push(extSigns[i]?-ext[i][0]:ext[i][0]);G.push(c);types.push(1)}}}
let nn=next-1;assert(nn===209*n&&G.length===836*n/3);
let occ=Array.from({length:nn},()=>[0,0]),seen=new Set;for(const c of G){assert(new Set(c.map(Math.abs)).size===3);let s=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(s));seen.add(s);for(const l of c)occ[Math.abs(l)-1][Number(l<0)]++}assert(occ.every(a=>a[0]===2&&a[1]===2));
function lift(x){let y=new Uint8Array(nn);for(let gi=0;gi<n;gi++)for(const [p] of groups[gi])y[p-1]=x[gi];for(const w of wires)if(w.gi<n&&x[w.gi])for(let i=0;i<5;i++)y[w.priv[i]-1]=(19>>i)&1;return y}
function round(y){return groups.slice(0,n).map(g=>Number(g.reduce((s,[p])=>s+y[p-1],0)>g.length/2))}
function score(y){let t=0,H=0;for(let i=0;i<G.length;i++){let v=1;for(const l of G[i])v^=y[Math.abs(l)-1]^Number(l<0);t+=v;H+=v*types[i]}return [t,H]}
return {G,nn,lift,round,score,wires};
}
let seed=123456789;function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
let results=[],sourceWords=0,canonical=0,perturb=0,privateFlip=0,clauseVisits=0;
const no=bks(),yes=no.map(c=>c.slice());yes[0][0]*=-1;yes[10][0]*=-1;
for(const [name,F,n] of [["BKS-no",no,15],["BKS-switch",yes,15],...([6,9,15,30,60,120].map(n=>["ring-"+n,ring(n),n]))]){
let A=build(F,n),B=10*n/3,hist={};if(n<=15)for(let mask=0;mask<2**n;mask++){let x=Array.from({length:n},(_,j)=>(mask>>j)&1),e=energy(F,x);hist[e]=(hist[e]??0)+1;sourceWords++}
for(let j=0;j<32;j++){let x=Array.from({length:n},()=>rand(2)),y=A.lift(x),e=energy(F,x),[t,H]=A.score(y);clauseVisits+=A.G.length;assert(t===B+4*e&&H===0);assert(A.round(y).every((v,i)=>v===x[i]));canonical++;
let w=A.wires[rand(A.wires.length)],p=w.priv[rand(5)];y[p-1]^=1;let [tt,hh]=A.score(y);clauseVisits+=A.G.length;assert(tt===t+4&&hh===4);privateFlip++;
for(let k=0;k<1+rand(20);k++)y[rand(A.nn)]^=1;let z=A.round(y),[u,v]=A.score(y);clauseVisits+=A.G.length;assert(u>=B+4*energy(F,z));if(v===0)assert(y.every((bit,i)=>bit===A.lift(z)[i]));assert(u+(4*F.length+1)*v>B+4*F.length||v===0);perturb++}
results.push({name,n,targetN:A.nn,clauses:A.G.length,B,sourceHistogram:hist});
}
return {local,cuts,sourceWords,canonical,perturb,privateFlip,clauseVisits,results};
})(),null,2));
