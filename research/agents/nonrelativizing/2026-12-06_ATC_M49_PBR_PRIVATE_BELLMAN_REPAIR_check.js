function check(){
let assertions=0, cases=0, accepted=0, policies=0;
function ok(b){assertions++;if(!b)throw new Error("failed assertion "+assertions)}
let rng=123456789;function bit(){rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng>>>31}
const Q=256, D=12, delta=1/Q; // D divisible by all possible nonzero seed counts.
for(let it=0;it<512;it++){
// four hidden seeds, observations and final opponent reward; a,b in {0,1}.
let obs0=Array.from({length:4},bit), obs1=Array.from({length:4},()=>[bit(),bit()]), reward=Array.from({length:4},()=>[[bit(),bit()],[bit(),bit()]]);
let S0=o=>[0,1,2,3].filter(z=>obs0[z]===o);
let S1=(o,a,v)=>S0(o).filter(z=>obs1[z][a]===v);
let avg=(S,fn)=>S.length?S.reduce((sum,z)=>sum+fn(z),0)/S.length:0;
let last=(o,a,v)=>Math.max(...[0,1].map(b=>avg(S1(o,a,v),z=>reward[z][a][b])));
let first=o=>Math.max(...[0,1].map(a=>avg(S0(o),z=>last(o,a,obs1[z][a]))));
let root=avg([0,1,2,3],z=>first(obs0[z]));
let brute=0;
for(let mask=0;mask<1024;mask++){let val=avg([0,1,2,3],z=>{let o=obs0[z],a=(mask>>o)&1,v=obs1[z][a],b=(mask>>(2+o*4+a*2+v))&1;return reward[z][a][b]});brute=Math.max(brute,val);policies++;}
ok(Math.round(root*D)===Math.round(brute*D));
let U0=Math.ceil(root*Q), U1=[0,1].map(o=>Math.ceil(first(o)*Q)),U2=Array.from({length:8},(_,k)=>Math.ceil(last(k>>2,(k>>1)&1,k&1)*Q));
function verify(P0,P1,P2,noise){ // noise in {-delta,0,+delta}, use exact sums with integer denominators
let local=(u,S,fn)=>{if(!S.length)return true;return S.reduce((s,z)=>s+fn(z),0)+noise*S.length<=(u+2)*S.length};
if(!local(P0,[0,1,2,3],z=>P1[obs0[z]]))return false;
for(let o=0;o<2;o++)for(let a=0;a<2;a++){
if(!local(P1[o],S0(o),z=>P2[o*4+a*2+obs1[z][a]]))return false;
for(let v=0;v<2;v++)for(let b=0;b<2;b++)if(!local(P2[o*4+a*2+v],S1(o,a,v),z=>Q*reward[z][a][b]))return false;
}return true;
}
for(let noise of [-1,0,1])ok(verify(U0,U1,U2,noise));
for(let sample=0;sample<32;sample++){
let perturb=u=>Math.min(Q,Math.max(0,u+(bit()?1:-1)*(bit()?2:0)));
let P0=perturb(U0),P1=U1.map(perturb),P2=U2.map(perturb);
for(let noise of [-1,0,1])if(verify(P0,P1,P2,noise)){ok(root<=P0/Q+9*delta+1e-12);accepted++;}
}
cases++;
}
// exhaustive abstaining service coverage identity for length 5.
let partial=0;
for(let f=0;f<32;f++)for(let code=0;code<243;code++){let k=code,c=0,e=0,a0=0,a1=0;for(let i=0;i<5;i++){let out=k%3;k=Math.floor(k/3);let truth=(f>>i)&1;if(out!==2){c++;e+=+(out!==truth)}a0+=+((out===2?0:out)===truth);a1+=+((out===2?1:out)===truth);}ok(a0+a1===5+c-2*e);partial++;}
ok(3/4*1/2<1/2);ok(3/4>2/3);ok(1/2<1);
return {assertions,cases,policies,accepted,partial};
}
console.log(JSON.stringify(check()));
