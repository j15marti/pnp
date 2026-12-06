"use strict";
function run(){
let seed=0x5c1234, checks={spectra:0,rank:0,bent:0,temporal:0,sharp:0};
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
function ok(x,k){if(!x)throw Error(k);checks[k]++}
function evalC(C,x){let v=x;for(let i=0;i<C.gates.length;i++){const [a,b,c,d]=C.gates[i];v|=((parity(a&v)^c)&(parity(b&v)^d))<<(C.m+i)}return parity(C.out&v)^C.c}
function randomC(m,G){let gates=[];for(let i=0;i<G;i++)gates.push([rand(1<<(m+i)),rand(1<<(m+i)),rand(2),rand(2)]);return {m,gates,out:rand(1<<(m+G)),c:rand(2)}}
function basis(rows,m){let B=[];for(let x of rows){for(const y of B)x=Math.min(x,x^y);if(x){B.push(x);B.sort((a,b)=>b-a)}}return B}
function spectrum(C){let {m,gates,out}=C,M=1<<m,mask=M-1,raw=out&mask;let B=basis(gates.flatMap(([a,b])=>[a&mask,b&mask]),m);
let k=B.length,K=1<<k,tab=Array(K).fill(null);
for(let x=0;x<M;x++){let z=0;for(let j=0;j<k;j++)z|=parity(B[j]&x)<<j;let val=1-2*(evalC(C,x)^parity(raw&x));if(tab[z]!==null)ok(tab[z]===val,"rank");tab[z]=val}
for(let h=1;h<K;h*=2)for(let i=0;i<K;i+=2*h)for(let j=i;j<i+h;j++){let a=tab[j],b=tab[j+h];tab[j]=a+b;tab[j+h]=a-b}
let spec=new Map();for(let z=0;z<K;z++){let y=raw;for(let j=0;j<k;j++)if(z>>j&1)y^=B[j];spec.set(y,tab[z]*(M/K))}
return {spec,k}}
function brute(C,y){let s=0;for(let x=0;x<(1<<C.m);x++)s+=1-2*(evalC(C,x)^parity(x&y));return s}
for(let m=1;m<=8;m++)for(let i=0;i<160;i++){let G=rand(5),C=randomC(m,G),{spec,k}=spectrum(C);ok(k<=2*G,"rank");let sum=0;for(let y=0;y<(1<<m);y++){let z=brute(C,y);ok(z===(spec.get(y)||0),"spectra");sum+=z*z}ok(sum===(1<<(2*m)),"spectra")}
for(let G=0;G<=4;G++){let m=Math.max(1,2*G),C={m,gates:Array.from({length:G},(_,i)=>[1<<(2*i),1<<(2*i+1),0,0]),out:((1<<G)-1)<<m,c:0};let {spec}=spectrum(C);ok(spec.size===(1<<(2*G)),"bent");for(let z of spec.values())ok(Math.abs(z)===(1<<(m-G)),"bent")}
for(let m=2;m<=7;m++)for(let k=0;k<100;k++){
let M=1<<m,g=rand(3),r=rand(Math.min(m,3)+1),t=rand(4),G=rand(3),cut=Array.from({length:M},()=>rand(1<<g));
let policies=Array.from({length:1<<g},()=>Array.from({length:1<<r},()=>({queries:Array.from({length:t},()=>rand(M)),C:randomC(m,G)})));
let success=0;for(let y=0;y<M;y++){let tag=cut[y],path=0,rows=[];for(let j=0;j<r;j++){let a=1<<j;for(let l=0;l<j;l++)if((tag+path+l)&1)a^=1<<l;rows.push(a);path|=parity(y&a)<<j}let p=policies[tag][path];if(p.queries.includes(y)||Math.abs(brute(p.C,y))*2>=M)success++}
ok(success<=Math.min(M,2**(g+r)*(t+Math.min(2**(2*G),4))),"temporal")
}
for(let m=2;m<=9;m++)for(let G=0;2*G<=m;G++)for(let g=0;g+2*G<=m;g++)for(let r=0;g+r+2*G<=m;r++){
let M=1<<m,K=1<<(m-g-r),L=1<<(2*G),t=Math.min(3,K-L),count=0;
for(let y=0;y<M;y++){let residual=y&(K-1);if(residual<L||residual>=L&&residual<L+t)count++}
ok(count===2**(g+r)*(L+t),"sharp")
}
return checks}
console.log(JSON.stringify(run()));
