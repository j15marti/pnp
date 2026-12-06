// M49-RPF finite semantic checker. Run with node. No external dependencies.
function runRPF(){
const assert=(p,m)=>{if(!p)throw Error(m)};
let seed=0x5a41b92d;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function bit(x){let p=0;while(x){p^=1;x&=x-1}return p}
function evalp(P,a){let v=0;for(const m of P)if((a&m)===m)v^=1;return v}
function flip(S,m){if(S.has(m))S.delete(m);else S.add(m)}
function plus(A,B){let C=new Set(A);for(let m of B)flip(C,m);return C}
function mul(A,B){let C=new Set;for(let a of A)for(let b of B)flip(C,a|b);return C}
function walsh(P,mask){
 let pair=[...P].find(m=>m&&(m&(m-1))!==0);
 if(pair===undefined){if([...P].some(m=>m!==0))return 0n;let d=0;for(let t=mask;t;t&=t-1)d++;return (P.has(0)?-1n:1n)*(1n<<BigInt(d))}
 let u=pair&-pair,v=pair^u;assert(v>0&&(v&(v-1))===0,"not quadratic");
 let L=new Set,M=new Set,R=new Set;
 for(let m of P){if((m&u)&&(m&v)){assert(m===pair,"cubic")}else if(m&u)flip(L,m^u);else if(m&v)flip(M,m^v);else flip(R,m)}
 return 2n*walsh(plus(R,mul(L,M)),mask^u^v)
}
function rank(rows,n){rows=rows.slice();let k=0;for(let j=0;j<n;j++){let p=rows.findIndex((r,i)=>i>=k&&(r&(1<<j)));if(p<0)continue;[rows[k],rows[p]]=[rows[p],rows[k]];for(let i=0;i<rows.length;i++)if(i!==k&&(rows[i]&(1<<j)))rows[i]^=rows[k];k++}return k}
function permutations(n){if(n===0)return [[]];return permutations(n-1).flatMap(p=>Array.from({length:n},(_,i)=>[...p.slice(0,i),n-1,...p.slice(i)]))}
function tensorCheck(T,n,randomLower){
 const Ps=Array.from({length:n},(_,j)=>new Set(T.filter(e=>e[2]===j).map(([u,v])=>(1<<u)|(1<<(n+v)))));
 const lower=Ps.map(P=>{let Q=new Set(P);if(randomLower){for(let k=0;k<2*n;k++)if(rand(3)===0)flip(Q,1<<k);if(rand(2))flip(Q,0)}return Q});
 let parity=0,plain=0;
 for(let z=0;z<(1<<(2*n));z++){if(lower.every(P=>evalp(P,z)===0))parity^=1;if(Ps.every(P=>evalp(P,z)===0))plain^=1}
 const perms=permutations(n);let match=0;
 for(let p of perms)for(let q of perms)if(p.every((v,u)=>T.some(e=>e[0]===u&&e[1]===v&&e[2]===q[u])))match^=1;
 let det=0,detCoeff=new Set;
 for(let x=0;x<(1<<n);x++){
 let rows=Array(n).fill(0);for(let [u,v,j] of T)if(x&(1<<u))rows[j]^=1<<v;
 if(rank(rows,n)===n)det^=1;
 }
 for(let p of perms){let P=new Set([0]);for(let j=0;j<n;j++){let R=new Set(T.filter(e=>e[2]===j&&e[1]===p[j]).map(e=>1<<e[0]));P=mul(P,R)}detCoeff=plus(detCoeff,P)}
 assert(match===parity&&plain===parity&&det===parity&&Number(detCoeff.has((1<<n)-1))===parity,"tensor boundary");
 return 5;
}
let quad=0,wal=0,bideg=0,ten=0,graph=0,temporal=0;
for(let trial=0;trial<600;trial++){
 let n=1+rand(8),r=rand(6),mask=(1<<n)-1,Ps=[];
 for(let j=0;j<r;j++){let P=new Set;for(let m=0;m<=mask;m++)if((m===0||((m&(m-1))===0)||(((m&(m-1))&((m&(m-1))-1))===0))&&rand(5)===0)P.add(m);Ps.push(P)}
 let actual=0;for(let a=0;a<=mask;a++)if(Ps.every(P=>!evalp(P,a)))actual++;
 let sum=0n;for(let s=0;s<(1<<r);s++){let Q=new Set;for(let j=0;j<r;j++)if(s&(1<<j))Q=plus(Q,Ps[j]);let w=walsh(Q,mask),direct=0n;for(let a=0;a<=mask;a++)direct+=evalp(Q,a)?-1n:1n;assert(w===direct,"Walsh");sum+=w;wal++}
 assert(sum===BigInt(actual)*(1n<<BigInt(r)),"character sum");if(n>2*r)assert(actual%2===0,"dimension threshold");quad++;
}
for(let m=1;m<=4;m++)for(let n=1;n<=4;n++)for(let r=0;r<Math.max(m,n);r++)for(let t=0;t<20;t++){
 let P=Array.from({length:r},()=>{let Q=new Set;for(let a=0;a<m;a++)for(let b=0;b<n;b++)if(rand(3)===0)Q.add((1<<a)|(1<<(m+b)));for(let a=0;a<m+n;a++)if(rand(3)===0)Q.add(1<<a);if(rand(2))Q.add(0);return Q});
 let p=0;for(let x=0;x<(1<<(m+n));x++)if(P.every(Q=>evalp(Q,x)===0))p^=1;assert(p===0,"bidegree");bideg++;
}
for(let s=0;s<256;s++){let T=[];for(let k=0;k<8;k++)if(s&(1<<k))T.push([k&1,(k>>1)&1,(k>>2)&1]);ten+=tensorCheck(T,2,true)}
for(let z=0;z<240;z++){let T=[];for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)if(rand(4)===0)T.push([a,b,c]);ten+=tensorCheck(T,3,true)}
// Dynamic source: graph of gate residuals; each trace index i is copied to x,
// and residuals use i_u*x_v in place of the product of trace bits.
function prefixCircuit(D,w,U){
 let d=Math.log2(D),e=Math.log2(w),ins=2*d+e,G=[];
 function gate(op,a=0,b=0,c=0){G.push({op,a,b,c});return ins+G.length-1}
 const XOR=(a,b)=>gate("xor",a,b),AND=(a,b)=>gate("and",a,b),NOT=a=>gate("not",a);
 let leaves=Array.from({length:D*w},(_,k)=>gate("const",0,0,(U[Math.floor(k/w)]>>(k%w))&1));
 function mux(a,b,s){return XOR(a,AND(s,XOR(a,b)))}
 for(let k=0;k<d+e;k++){
 let s=k<e?2*d+k:k-e;
 leaves=Array.from({length:leaves.length/2},(_,i)=>mux(leaves[2*i],leaves[2*i+1],s));
 }
 let lookup=leaves[0],le=gate("const",0,0,1);
 for(let k=0;k<d;k++){let a=k,b=d+k;le=XOR(AND(XOR(NOT(a),b),le),AND(NOT(a),b))}
 let out=AND(lookup,le);
 function trace(t,j,l){let v=Array.from({length:ins},(_,k)=>k<d?(t>>k)&1:k<2*d?(j>>(k-d))&1:(l>>(k-2*d))&1);
 for(let g of G)v.push(g.op==="const"?g.c:g.op==="xor"?v[g.a]^v[g.b]:g.op==="not"?1^v[g.a]:v[g.a]&v[g.b]);return v}
 function res(i,x){assert(i.length===x.length,"copy");let r=G.map((g,k)=>x[ins+k]^(g.op==="const"?g.c:g.op==="xor"?x[g.a]^x[g.b]:g.op==="not"?1^x[g.a]:i[g.a]&x[g.b]));r.push(x[out]^1);return r}
 return {trace,res,ins,G,out}
}
for(let trial=0;trial<96;trial++){
 let D=trial%2?4:2,w=trial%3?2:1,U=Array.from({length:D},()=>rand(1<<w));
 for(let step=0;step<4;step++){
 let C=prefixCircuit(D,w,U);
 for(let j=0;j<D;j++)for(let l=0;l<w;l++){
 let par=0;
 for(let t=0;t<D;t++){
 let v=C.trace(t,j,l),good=C.res(v,v).every(z=>!z);
 assert(good===(t<=j&&Boolean((U[t]>>l)&1)),"graph prefix");par^=Number(good);graph++;
 for(let g=C.ins;g<v.length;g++){let bad=v.slice();bad[g]^=1;assert(C.res(bad,bad).slice(0,-1).some(Boolean),"unique gate");graph++}
 }
 assert(par===((U.slice(0,j+1).reduce((a,b)=>a^b,0)>>l)&1),"prefix parity");graph++;
 }
 U[rand(D)]^=rand(1<<w);
 }
}
// Exact uniform prefix-output map is bijective, and integer CM budget formula.
for(let D=1;D<=5;D++)for(let w=1;w<=2;w++){
 let seen=new Set,mask=(1<<w)-1;
 for(let x=0;x<(1<<(D*w));x++){let prev=0,y=0;for(let j=0;j<D;j++){prev^=(x>>(j*w))&mask;y|=prev<<(j*w)}seen.add(y)}
 assert(seen.size===1<<(D*w),"prefix bijective");temporal+=seen.size;
 for(let B=0;B<=D*w;B++){let sum=0;for(let j=1;j<=D;j++)sum+=Math.max(0,w*j-B);assert(sum+1e-9>=Math.max(0,D*w-B)**2/(2*w),"CM bound");temporal++}
}
return {quadratic_systems:quad,walsh_comparisons:wal,bidegree_checks:bideg,tensor_identities:ten,graph_residual_controls:graph,temporal_controls:temporal,failures:0};
}
console.log(JSON.stringify(runRPF(),null,2));
