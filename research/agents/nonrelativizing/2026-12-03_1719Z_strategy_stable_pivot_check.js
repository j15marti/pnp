function checker(){
let seed=0x7e34b192;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%n}
function rr(rows,r){let a=rows.slice(),p=0,piv={};for(let j=0;j<r;j++){let i=a.findIndex((v,k)=>k>=p&&((v>>j)&1));if(i<0)continue;[a[p],a[i]]=[a[i],a[p]];for(let k=0;k<a.length;k++)if(k!==p&&((a[k]>>j)&1))a[k]^=a[p];piv[j]=p++;}return{bad:a.includes(1<<r),rows:Object.fromEntries(Object.entries(piv).map(([j,k])=>[j,a[k]]))}}
function solve(rows){let b=new Map();for(let v of rows){while(v>>1n){let j=BigInt(v.toString(2).length-1);if(b.has(j))v^=b.get(j);else{b.set(j,v);break}}if(v===1n)return null}let x=1n;for(let j of [...b.keys()].sort((a,b)=>Number(a-b))){let t=(b.get(j)&~(1n<<j))&x,p=0n;while(t){p^=1n;t&=t-1n}if(p)x|=1n<<j}return x}
function parity(t){let p=0n;while(t){p^=1n;t&=t-1n}return p}
let total=0,eliminated=0,nonempty=0,feasible=0,common=0,witness=0,reconstructed=0,pointwiseBad=0;
function check(A,d,u,choice){const r=d.length,H=1<<u,R=A.map(a=>rr(a,r));if(R.some(a=>a.bad)){pointwiseBad++;return}
let P=Array.from({length:r},(_,j)=>j).filter(j=>R.every(a=>j in a.rows)&&(!choice||rnd(2))),F=Array.from({length:r},(_,j)=>j).filter(j=>!P.includes(j)),offset=[],n=1;
for(let j=0;j<r;j++){offset.push(n);n+=1<<d[j]}
function idx(j,h){return BigInt(offset[j]+(h&((1<<d[j])-1)))}
function expand(a,h){let v=BigInt((a>>r)&1);for(let j=0;j<r;j++)if((a>>j)&1)v^=1n<<idx(j,h);return v}
let orig=A.flatMap((a,h)=>a.map(v=>expand(v,h))),res=[];
for(let h=0;h<H;h++){for(let j of F)if(j in R[h].rows)res.push({v:expand(R[h].rows[j],h),h});for(let j of P){let h0=h&((1<<d[j])-1);res.push({v:expand(R[h].rows[j]^R[h0].rows[j],h),h})}}
let a=solve(orig),b=solve(res.map(z=>z.v));if((a===null)!==(b===null))throw Error("equivalence");
total++;eliminated+=P.length;if(P.length)nonempty++;
if(b!==null){feasible++;let x=b;for(let j of P)for(let h0=0;h0<(1<<d[j]);h0++){let row=R[h0].rows[j]^(1<<j);if(parity(expand(row,h0)&x))x|=1n<<idx(j,h0)}for(let v of orig){if(parity(v&x))throw Error("reconstruction");reconstructed++}}
if(F.every(j=>d[j]===d[F[0]])){common++;if(b===null){let d0=F.length?d[F[0]]:0,groups=Array.from({length:1<<d0},()=>[]);for(let z of res)groups[z.h&((1<<d0)-1)].push(z.v);let found=false;for(let g of groups){if(solve(g)!==null)continue;let kept=g.slice();for(let i=kept.length-1;i>=0;i--){let shorter=kept.filter((_,k)=>k!==i);if(solve(shorter)===null)kept=shorter}if(kept.length>F.length+1)throw Error("Helly");found=true;break}if(!found)throw Error(JSON.stringify({A,d,P,F,res:res.map(z=>[z.h,String(z.v)]),groups:groups.map(g=>g.map(String))}));witness++}}
}
for(let i=0;i<20000;i++){let u=1+rnd(3),r=1+rnd(5),H=1<<u,d=Array.from({length:r},()=>rnd(u+1)).sort((a,b)=>b-a),p=Array.from({length:r},(_,j)=>j).filter(()=>rnd(2)),A=[];if(i%3===0){for(let h=0;h<H;h++)A.push(Array.from({length:1+rnd(5)},()=>rnd(1<<(r+1))))}else{for(let h=0;h<H;h++){let rows=p.map(j=>{let v=(1<<j)|(rnd(2)<<r);for(let l=j+1;l<r;l++)if(!p.includes(l)&&rnd(2))v^=1<<l;return v});if(rows.length>1){let i=rnd(rows.length),j=rnd(rows.length);if(i!==j)rows[i]^=rows[j]}A.push(rows)}}check(A,d,u,i%2)}
check([[1],[1|2|4]],[0,0],1,0);return{attempts:20001,pointwiseBad,pointwiseConsistent:total,nonemptyContractions:nonempty,eliminatedCoordinates:eliminated,feasible,commonDependencyCases:common,verifiedSmallWitnesses:witness,reconstructedEquationChecks:reconstructed,discrepancies:0}
}
console.log(checker());
