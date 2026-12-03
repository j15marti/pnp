// ABI-HSD-1 semantic finite checker. Run: node <file>. No SAT oracle.
function check(){
let seed=0x526f6c65;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
function parity(x){let a=0;while(x){a^=1;x&=x-1}return a}
function reduce(rows,t){const a=rows.map(r=>r.slice());let rank=0;for(let i=0;i<t;i++){let j=a.findIndex((v,k)=>k>=rank&&(v[0]>>i&1));if(j<0)continue;[a[j],a[rank]]=[a[rank],a[j]];for(let k=0;k<a.length;k++)if(k!==rank&&(a[k][0]>>i&1))for(let p=0;p<3;p++)a[k][p]^=a[rank][p];rank++}return [a.slice(0,rank),a.slice(rank)]}
function setup(holes,t){let rows=[],blocks=[];for(const h of holes){let [r,z]=reduce(h,t);blocks.push({start:rows.length,r,z});rows.push(...r)}let piv=Array(t).fill(null),dep=[];rows.forEach((v,i)=>{let a=v[0],b=1<<i;for(let j=0;j<t;j++)if(a>>j&1){if(piv[j]){a^=piv[j][0];b^=piv[j][1]}else{piv[j]=[a,b];return}}dep.push(b)});return {blocks,dep,rows}}
function syn(w,dep){return dep.reduce((a,v,j)=>a|(parity(w&v)<<j),0)}
function evals(x,y,holes){return !holes.some(h=>h.every(([b,a,c])=>(parity(b&y)^parity(a&x))===c))}
let games=0,contexts=0,rankOne=0,universal=0,maxE=0,cover=0;
function test(holes,f,t){const {blocks,dep,rows}=setup(holes,t);maxE=Math.max(maxE,dep.length);games++;
for(let x=0;x<1<<f;x++){let direct=false,all=true;for(let y=0;y<1<<t;y++){let v=evals(x,y,holes);direct||=v;all&&=v}let w=0,active=blocks.map(({r,z,start})=>{r.forEach(([b,a,c],i)=>w|=(parity(a&x)^c)<<(start+i));return z.every(([b,a,c])=>parity(a&x)===c)});let reach=new Set([0]);for(let j=0;j<blocks.length;j++){const {start,r}=blocks[j];const image=new Set();for(let v=0;v<1<<r.length;v++)if(v||!active[j])image.add(syn(v<<start,dep));const next=new Set();for(const a of reach)for(const b of image)next.add(a^b);reach=next}if(reach.has(syn(w,dep))!==direct)throw Error("syndrome mismatch");contexts++;
if(!active.some(Boolean)!==all)throw Error("universal mismatch");universal++;
if(blocks.every(b=>b.r.length<=1)){let losing=blocks.some((b,j)=>!b.r.length&&active[j]);for(let i=1;i<1<<dep.length;i++){let mask=0;dep.forEach((v,j)=>{if(i>>j&1)mask^=v});if(blocks.every((b,j)=>!b.r.length||!(mask>>b.start&1)||active[j])&&parity(mask&(w^((1<<rows.length)-1))))losing=true}if(losing===direct)throw Error("rank-one mismatch");rankOne++}
}}
for(let i=0;i<1800;i++){let f=1+rnd(4),t=1+rnd(4),m=1+rnd(5),hs=[];for(let j=0;j<m;j++){let h=[],len=1+rnd(i<900?1:3);for(let l=0;l<len;l++)h.push([rnd(1<<t),rnd(1<<f),rnd(2)]);hs.push(h)}test(hs,f,t)}
for(let m=2;m<=6;m++){let hs=[];for(let j=0;j<m;j++){let a=j<m-1?1<<j:(1<<(m-1))-1;let rhs=j===m-1?1:0;for(let l=0;l<2;l++)hs.push([[0,1<<(2*j+l),1],[a,0,rhs^1]])}test(hs,2*m,m-1);for(let x=0;x<1<<(2*m);x++){let expect=true;for(let j=0;j<m;j++)expect&&=Boolean(x>>(2*j)&3);let losing=true;for(let y=0;y<1<<(m-1);y++)if(evals(x,y,hs))losing=false;if(losing!==expect)throw Error("cover mismatch");cover++}}
return {games,contexts,rankOne,universal,maxE,cover,discrepancies:0}
}
console.log(JSON.stringify(check(), null, 2));
