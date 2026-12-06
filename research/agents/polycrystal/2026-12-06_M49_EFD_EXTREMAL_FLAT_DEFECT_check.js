'use strict';
function run(){
let count={circuits:0,boundary:0,permutations:0,momentChecks:0,decoded:0,other:0};
function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
function rank(rows){let b=[];for(let x of rows){while(x){let j=31-Math.clz32(x);if(b[j])x^=b[j];else{b[j]=x;break}}}return b.filter(Boolean).length}
function affineCount(fs,N){let b=[];for(let f of fs){let x=f^1;while(x>1){let j=31-Math.clz32(x);if(b[j])x^=b[j];else{b[j]=x;break}}if(x===1)return 0}return 2**(N-b.filter(Boolean).length)}
function evaluate(n,gates,outs,x){let w=(x<<1)|1;gates.forEach(([a,b],i)=>{if(parity(a&w)&parity(b&w))w|=1<<(n+i+1)});return outs.reduce((y,f,i)=>y|(parity(f&w)<<i),0)}
function modMoment(n,gates,fs,h){let g=gates.length,N=n+g,k=fs.length,slack=g+k-n+h-1,mod=2**h,total=0;
function visit(i,u,v,t,sign,forms){if(2*u+v>slack||t>=h)return;if(i===g){total=(total+sign*2**t*affineCount(forms,N))%mod;return}
let [a,b]=gates[i],z=1<<(n+i+1);visit(i+1,u,v,t,-sign,[...forms,a,b]);visit(i+1,u+1,v,t,sign,forms);visit(i+1,u,v+1,t,-sign,[...forms,z]);visit(i+1,u,v,t+1,sign,[...forms,z,a,b])}
visit(0,0,0,0,1,fs);return (total+mod)%mod}
function recover(n,gates,outs,truth){let g=gates.length,m=n-g;
let rows=gates.flat().map(f=>f&~1),r=rank(rows);
if(r!==2*g)return null;let inds=[];for(let i=0;i<n;i++){let row=outs[i]&~1;if(rank([...rows,row])>r){rows.push(row);r++;inds.push(i)}}
if(inds.length!==m)return null;
function delta(ids,vals,h){let mod=2**h;let fs=ids.map((i,j)=>outs[i]^(vals[j]?0:1));let p=modMoment(n,gates,fs,h);let expected=truth.reduce((s,y)=>s+(ids.every((i,j)=>((y>>i)&1)===vals[j])?1:0),0)%mod;if(p!==expected)throw Error("modular moment");count.momentChecks++;return ((2**(n-ids.length)-p)%mod+mod)%mod}
let points=[],signs=[];for(let j=-1;j<m;j++){let vals=inds.map((_,i)=>+(i===j)),y=0;for(let i=0;i<n;i++){let idx=inds.indexOf(i);let bit=idx>=0?vals[idx]:delta([...inds,i],[...vals,1],1);y|=bit<<i}
let z=delta(inds,vals,2);if(z!==1&&z!==3)throw Error("orientation");points.push(y);signs.push(z===1?1:-1)}
let origin=points[0],dirs=points.slice(1).map(y=>y^origin);let predicted=Array(2**n).fill(0);for(let u=0;u<2**m;u++){let y=origin,s=signs[0];for(let j=0;j<m;j++)if((u>>j)&1){y^=dirs[j];s*=signs[j+1]*signs[0]}predicted[y]=s}return predicted}
function check(n,gates,outs){let g=gates.length,truth=Array.from({length:2**n},(_,x)=>evaluate(n,gates,outs,x)),d=2**n-new Set(truth).size,actual=Array(2**n).fill(1);truth.forEach(y=>actual[y]--);count.circuits++;
if(d===0){count.permutations++;if(g>0){let rows=gates.flat().map(x=>x&~1);if(rank(rows)===2*g&&rank([...rows,...outs.map(x=>x&~1)])===n+g)throw Error("permutation accepted")}return}
if(d!==2**(n-g-1)){count.other++;return}count.boundary++;let pred=recover(n,gates,outs,truth);if(!pred||pred.some((v,i)=>v!==actual[i]))throw Error("boundary recovery");count.decoded++}
for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let f=0;f<16;f++)for(let h=0;h<16;h++)check(2,[[a,b]],[f,h]);
let seed=42;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
for(let n=2;n<=7;n++)for(let g=1;g<n;g++){for(let j=0;j<70;j++){let gates=[];for(let i=0;i<g;i++)gates.push([rand(2**(n+i+1)),rand(2**(n+i+1))]);let outs=Array.from({length:n},()=>rand(2**(n+g+1)));check(n,gates,outs)}
for(let j=0;j<10;j++){let gates=[];for(let i=0;i<g;i++)gates.push([i===0?2:1<<(n+i),1<<(i+2)]);let outs=Array.from({length:n},(_,i)=>1<<(i+1));outs[0]^=1<<(n+g);for(let t=0;t<3*n;t++){let a=rand(n),b=rand(n);if(a!==b)outs[a]^=outs[b];if(rand(2))outs[a]^=1}check(n,gates,outs)}}
check(3,[[2,4]],[16,16,0]);return count}
console.log(JSON.stringify(run(),null,2));
