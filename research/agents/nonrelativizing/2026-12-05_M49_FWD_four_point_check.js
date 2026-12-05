// M49-FWD constructive four-point counterstrategy checks. Run with node.
function main(){
let st=0x5f2e2026;const rand=()=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return st};
const parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p};const mask=n=>(1n<<BigInt(n))-1n;
const bit=(x,i)=>Number((x>>BigInt(i))&1n);const assert=(x,m)=>{if(!x)throw Error(m)};
function rb(n){let x=0n;for(let j=0;j<n;j+=32)x|=BigInt(rand())<<BigInt(j);return x&mask(n)}
function rank(rows){let B=new Map();for(let x of rows){while(x){let i=x.toString(2).length-1;if(B.has(i))x^=B.get(i);else{B.set(i,x);break}}}return B.size}
function solve(rows,vals,n){let B=new Map();for(let i=0;i<rows.length;i++){let x=rows[i],v=vals[i];while(x){let p=x.toString(2).length-1;if(B.has(p)){let b=B.get(p);x^=b[0];v^=b[1]}else{B.set(p,[x,v]);break}}if(x===0n&&v) return null}
let x=0n;for(let p of [...B.keys()].sort((a,b)=>a-b)){let [r,v]=B.get(p);if((parity(r&x)^v)!==0)x|=1n<<BigInt(p)}return x}
function nullbasis(rows,n){let B=new Map();for(let x of rows)while(x){let p=x.toString(2).length-1;if(B.has(p))x^=B.get(p);else{B.set(p,x);break}}let ans=[];for(let j=0;j<n;j++)if(!B.has(j)){let x=1n<<BigInt(j);for(let p of [...B.keys()].sort((a,b)=>a-b))if(parity(B.get(p)&x))x|=1n<<BigInt(p);ans.push(x)}return ans}
function circuit(n,g,t){return{n,g,gates:Array.from({length:g},(_,j)=>[rb(n+j+1),rb(n+j+1)]),out:Array.from({length:t},()=>rb(n+g+1))}}
function val(B,x){for(let j=0;j<B.g;j++){let a=x|(1n<<BigInt(B.n+j));let [u,v]=B.gates[j];x|=BigInt(parity(a&u)&parity(a&v))<<BigInt(B.n+j)}let a=x|(1n<<BigInt(B.n+B.g));return B.out.map(u=>parity(u&a))}
function flat(B,forms,n,x0,fixOut){let basis=forms.slice(),eq=[],con=1n<<BigInt(n);function lin(u){let z=bit(u,basis.length)?con:0n;for(let j=0;j<basis.length;j++)if(bit(u,j))z^=basis[j];return z}
function at(u){return parity(u&(x0|con))}
for(let [u,v] of B.gates){let a=lin(u),b=lin(v),a0=at(a);eq.push(a&mask(n));basis.push(a0?b:0n)}
let outs=B.out.map(lin);for(let j of fixOut)eq.push(outs[j]&mask(n));return{eq,outs,dirs:nullbasis(eq,n)}}
function design(m,c){let e=2,b,t,h,L;for(;;e++){b=Math.ceil(m/e);t=c+Math.max(b,c);h=b+t;L=6*c+1;if(2**e-1>=Math.max(h,L*t))break}
let q=2**e;function mul0(a,b,p){let x=0;while(b){if(b&1)x^=a;b>>=1;a<<=1;if(a&q)a^=p}return x}
let mod,powers;for(let p=q+1;p<2*q;p+=2){let x=1,ps=[];do{ps.push(x);x=mul0(x,2,p)}while(x!==1&&x!==0&&ps.length<q);if(x===1&&ps.length===q-1&&new Set(ps).size===q-1){mod=p;powers=ps;break}}assert(mod,'field');
let mul=(a,b)=>mul0(a,b,mod),rows=[];
for(let i=0;i<L;i++){let p=[1];for(let j=0;j<t;j++){let a=powers[i*t+j],v=Array(p.length+1).fill(0);for(let k=0;k<p.length;k++){v[k]^=mul(p[k],a);v[k+1]^=p[k]}p=v}
let rr=[];for(let v=0;v<b;v++)for(let u=0;u<e;u++){let x=0n;for(let j=0;j<p.length;j++)x|=BigInt(mul(1<<u,p[j]))<<BigInt((j+v)*e);rr.push(x)}rows.push(rr.slice(0,m))}
return{H:e*h,rows,L}}
function f(r,R){return parity(r)^Number(r===mask(R))}
let quad=0,lift=0,direct=0,yes=0,zero=0,rankChecks=0,flatChecks=0;for(let D=1;D<=5;D++)for(let ell=1;ell<=3;ell++){
let m=ell,c=D+ell+1,d=design(m,c),H=d.H,R=D+1,n=H+R;
for(let trial=0;trial<90;trial++){
let g=rand()%D,B=circuit(n,g,ell+2),r0=mask(R),formR=Array(H).fill(0n).concat(Array.from({length:R},(_,i)=>1n<<BigInt(i)));
let af=flat(B,formR,R,r0,[]);assert(af.dirs.length>=R-g&&af.dirs.length>=2,'dim');
let [v1,v2]=af.dirs,rs=[r0,r0^v1,r0^v2,r0^v1^v2];let bad=[];
for(let r of rs){let o=val(B,r<<BigInt(H));assert(o[ell+1]===parity(af.outs[ell+1]&(r|(1n<<BigInt(R)))),'affine restriction');flatChecks++;if(o[ell+1]!==f(r,R))bad.push(r)}
assert(bad.length%2===1,'odd quadrilateral mismatch');quad++;
let r=bad[0],o=val(B,r<<BigInt(H));if(o[0]){assert(o[ell+1]!==f(r,R),'direct fallback');direct++;continue}
let formW=Array.from({length:H},(_,i)=>1n<<BigInt(i)).concat(Array.from({length:R},(_,i)=>bit(r,i)?1n<<BigInt(H):0n));
let wf=flat(B,formW,H,0n,Array.from({length:ell+1},(_,i)=>i));let rr=rank(wf.eq),i=-1;
for(let j=0;j<d.L;j++){rankChecks++;if(rank([...wf.eq,...d.rows[j]])===rr+m){i=j;break}}assert(i>=0,'good map');
let y=0;for(let j=0;j<ell;j++)y|=o[j+1]<<j;
// Original false case F(y,z)=[y=z], so any z!=y refutes.
let z=y^1,rows=wf.eq.concat(d.rows[i]),vals=Array(wf.eq.length).fill(0).concat(Array.from({length:m},(_,j)=>(z>>j)&1));let w=solve(rows,vals,H);assert(w!==null,'solve');
let resp=val(B,w|(r<<BigInt(H)));assert(resp[0]===0&&resp.slice(1,ell+1).every((b,j)=>b===o[j+1]),'fixed tag witness');assert(d.rows[i].every((v,j)=>parity(v&w)===((z>>j)&1)),'target attained');assert(z!==y,'false predicate');lift++;
}
// True case constant witness y=0, fallback ignored: the quadrilateral must lead to tag zero.
let B={n,g:0,gates:[],out:Array(ell+2).fill(0n)},r0=mask(R),ff=flat(B,Array(H).fill(0n).concat(Array.from({length:R},(_,i)=>1n<<BigInt(i))),R,r0,[]);
let [a,b]=ff.dirs;let rr=[r0,r0^a,r0^b,r0^a^b].find(x=>f(x,R)!==0);assert(rr!==undefined&&val(B,rr<<BigInt(H))[0]===0,'true witness recovery');yes++;
// At g=D, exact fallback is possible and all outputs agree; degree threshold is strict.
let gates=[];for(let j=0;j<D;j++)gates.push([1n<<BigInt(j===0?0:R+j-1),1n<<BigInt(j+1)]);let fallback={n:R,g:D,gates,out:[(1n<<BigInt(R+D-1))|mask(R)]};
for(let r=0n;r<=mask(R);r++){assert(val(fallback,r)[0]===f(r,R),'sharp cap fallback');zero++}
}
return{quad,flatChecks,lift,direct,rankChecks,yes,sharpCapCases:zero,failures:0}
}
console.log(JSON.stringify(main(),null,2));
