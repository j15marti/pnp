'use strict';
function main(){
const eq=(a,b,msg)=>{if(a!==b)throw Error(msg+': '+a+' != '+b)};
const add=(a,b)=>Array.from({length:Math.max(a.length,b.length)},(_,i)=>(a[i]||0n)+(b[i]||0n));
const mul=(a,b)=>{let c=Array(a.length+b.length-1).fill(0n);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)c[i+j]+=a[i]*b[j];return c};
const pow=(a,b)=>{let p=[1n];while(b--)p=mul(p,a);return p};
const hist=(F,n)=>{let h=Array(F.length+1).fill(0n),visits=0;for(let x=0;x<2**n;x++){let e=0;for(const C of F){visits++;if(C.every(l=>Boolean((x>>>(Math.abs(l)-1))&1)!==(l>0)))e++}h[e]++}return {h,visits,words:2**n}};
const formula=(b,twist)=>{let F=[];for(let i=0;i<b;i++){let a=3*i+1,d=a+1,c=a+2,prev=3*((i+b-1)%b)+3;for(let L of [[a,d,prev],[a,d,(twist&&i===0)?-c:c]])F.push(L,L.map(x=>-x));}return F};
const validate=(F,n)=>{let p=Array(n).fill(0),q=p.slice(),S=new Set;for(let C of F){eq(new Set(C.map(Math.abs)).size,3,'distinct');let k=C.slice().sort((a,b)=>a-b).join(',');if(S.has(k))throw Error('duplicate');S.add(k);for(let l of C)(l>0?p:q)[Math.abs(l)-1]++}for(let i=0;i<n;i++){eq(p[i],2,'p');eq(q[i],2,'q')}eq(3*F.length,4*n,'balance')};
const dimacs=(F,n)=>`p cnf ${n} ${F.length}\n`+F.map(C=>C.join(' ')+' 0\n').join('');
const dp=(b,twist)=>{let sum=[];for(let first=0;first<2;first++){let D=[[],[]];D[first]=[1n];for(let i=0;i<b;i++){let R=[[],[]];for(let a=0;a<2;a++)for(let c=0;c<2;c++){if(!D[a].length)continue;let H=[0n,0n,0n];for(let u=0;u<2;u++)for(let v=0;v<2;v++){let q=c^Number(twist&&i===0);let e=Number(a===u&&u===v)+Number(q===u&&u===v);H[e]++}R[c]=add(R[c],mul(D[a],H))}D=R}sum=add(sum,D[first])}return sum};
const bks=()=>{let F=[],n=3;for(let s of [1,-1]){let y=s===1?2:3;for(let l of [y,-y]){let a=++n,b=++n,c=++n;F.push([s,-a,b],[l,-b,c],[l,a,-c],[a,b,c],[-a,-b,-c])}}validate(F,n);return F};
const seed=hist(bks(),15);eq(seed.h[0],0n,'BKS unsat');eq(seed.h[1]>0n,true,'BKS min1');
let rows=[],words=seed.words,clauseVisits=seed.visits,coeffChecks=0,momentChecks=0,dpBlocks=0;
for(let b of [3,4,5,6,8,16,32,64,128,256]){
let H=pow([5n,2n,1n],b),Q=pow([-1n,1n],2*b),P=[];
for(let s of [1,-1]){
let F=formula(b,s===-1);validate(F,3*b);let expected=add(H,Q.map(x=>BigInt(s)*x));let got=dp(b,s===-1);dpBlocks+=2*b;
for(let j=0;j<=2*b;j++){eq(got[j]||0n,expected[j],'DP coefficient');coeffChecks++}
if(b<=6){let h=hist(F,3*b);words+=h.words;clauseVisits+=h.visits;for(let j=0;j<h.h.length;j++){eq(h.h[j],expected[j]||0n,'brute coeff');coeffChecks++}}
eq(expected[0],5n**BigInt(b)+BigInt(s),'SAT');eq(expected[2*b],1n+BigInt(s),'top');eq(expected.reduce((a,v)=>a+v,0n),8n**BigInt(b),'total');
P.push(expected);let f2=F.concat(bks().map(C=>C.map(l=>Math.sign(l)*(Math.abs(l)+3*b))));validate(f2,3*b+15);let U=mul(expected,seed.h);eq(U[0],0n,'product UNSAT');
let seedTop=seed.h.findLastIndex(x=>x>0n);eq(U[seedTop+2*b]||0n,BigInt(1+s)*seed.h[seedTop],'product top');
rows.push({b,sign:s,n:3*b,N:8*dimacs(F,3*b).length,sat:expected[0].toString(),top:expected[2*b].toString(),unsatN:8*dimacs(f2,3*b+15).length,unsatMin:U.findIndex(x=>x>0n),unsatTopAt:seedTop+2*b,unsatTopCount:(U[seedTop+2*b]||0n).toString()});
}
let diff=P[0].map((v,i)=>v-P[1][i]); // finite derivative via binomial coefficient sum
for(let k=0;k<=2*b;k++){let choose=1n,sum=0n;for(let i=k;i<=2*b;i++){sum+=diff[i]*choose;choose=choose*BigInt(i+1)/BigInt(i+1-k)}eq(sum,k===2*b?2n:0n,'moment');momentChecks++}
}
return {rows,words,clauseVisits,coeffChecks,momentChecks,dpBlocks,seedHistogram:seed.h.map(String)};
}
console.log(JSON.stringify(main(),null,2));
