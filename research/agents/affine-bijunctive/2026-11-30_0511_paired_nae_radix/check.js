const run=function(){
const A=(x,m)=>{if(!x)throw Error(m)};
function incidence(v,E){let I=Array.from({length:v},()=>[]);E.forEach(([a,b],i)=>{A(a!==b,"loop");I[a].push(i);I[b].push(i)});A(I.every(x=>x.length===3),"cubic");return I}
function stretch(v,E,l){let H=[],u=v;for(let [a,b] of E){let last=a;for(let j=0;j<l;j++){let c=u++,d=u++;H.push([last,c],[c,d],[c,d]);last=d}H.push([last,b])}return [u,H]}
function formula(v,E){const I=incidence(v,E),C=I.flatMap(row=>[row.map(i=>i+1),row.map(i=>-i-1)]);A(new Set(C.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===C.length,"unique");let pos=Array(E.length).fill(0),neg=pos.slice();for(let c of C)for(let x of c)(x>0?pos:neg)[Math.abs(x)-1]++;A(pos.every((x,i)=>x===2&&neg[i]===2),"balance");return C}
let words=0,termVisits=0,subsets=0,guardChecks=0,transferChecks=0,fullChecks=0;
function brute(v,E,pins={}){let I=incidence(v,E),z=0n;for(let x=0;x<2**E.length;x++){words++;if(Object.entries(pins).some(([i,b])=>((x>>Number(i))&1)!==b))continue;if(I.every(row=>{let d=row.reduce((s,i)=>s+((x>>i)&1),0);return d===1||d===2}))z++}return z}
function coeff(v,E){let a=Array(v+1).fill(0n);for(let s=0;s<2**E.length;s++){subsets++;let d=Array(v).fill(0),k=0;E.forEach(([u,w],i)=>{if(s&(1<<i)){d[u]++;d[w]++;k++}});if(d.every(x=>x===0||x===2))a[k]++}return a}
function pm(v,E){let count=0n;function f(mask){if(!mask){count++;return}let i=0;while(!(mask&(1<<i)))i++;for(let [a,b] of E){let j=a===i?b:b===i?a:-1;if(j>=0&&(mask&(1<<j)))f(mask^(1<<i)^(1<<j))}}f((1<<v)-1);return count}
function fourier(v,E,l,a){let B=5n**BigInt(l),q=0n;for(let j=0;j<=v;j++)q+=a[j]*(-1n)**BigInt(j)*3n**BigInt(v-j)*B**BigInt(v-j);let num=q*B**BigInt(E.length-v),den=2n**BigInt(v/2);A(num%den===0n,"integer");return num/den}
function transfer(v,E,l){let I=incidence(v,E),B=5n**BigInt(l),eq=(B+1n)/2n,ne=(B-1n)/2n,bits=Array.from({length:v},()=>Array(3).fill(0)),z=0n;let pos=E.map(([a,b],i)=>[I[a].indexOf(i),I[b].indexOf(i)]);function f(j){if(j===v){let w=1n;for(let i=0;i<E.length;i++){let [a,b]=E[i];w*=bits[a][pos[i][0]]===bits[b][pos[i][1]]?eq:ne;termVisits++}z+=w;return}for(let c=1;c<=6;c++){bits[j]=[c&1,(c>>1)&1,(c>>2)&1];f(j+1)}}f(0);return z}
function extract(v,E,l,z){let B=5n**BigInt(l),D=B**BigInt(E.length-v),num=z*2n**BigInt(v/2);A(num%D===0n,"divisible");return (num/D)%B}
const graphs=[["triple",2,[[0,1],[0,1],[0,1]]],["K4",4,[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]],["K33",6,Array.from({length:9},(_,i)=>[Math.floor(i/3),3+i%3])],["prism",6,[[0,1],[1,2],[2,0],[3,4],[4,5],[5,3],[0,3],[1,4],[2,5]]]];
for(let g of [4,6,8])graphs.push(["ladder"+g,2*g,Array.from({length:g},(_,i)=>[[i,(i+1)%g],[g+i,g+(i+1)%g],[i,g+i]]).flat()]);
let rows=[];for(let [id,v,E] of graphs){let a=coeff(v,E),p=pm(v,E);A(a[v]===p,"coefficient");let base=fourier(v,E,0,a);if(E.length<=18){A(brute(v,E)===base,"base brute");fullChecks++;let I=incidence(v,E);A(brute(v,E,Object.fromEntries(I[0].map(i=>[i,0])))===0n,"guard NO");guardChecks++}
let l=E.length+1,[w,H]=stretch(v,E,l),C=formula(w,H),z=fourier(v,E,l,a);A(extract(v,E,l,z)===p,"radix");if(v<=6){A(transfer(v,E,l)===z,"independent transfer");transferChecks++}
if(v===2){let [ww,HH]=stretch(v,E,1);formula(ww,HH);A(brute(ww,HH)===fourier(v,E,1,a),"actual expanded brute");fullChecks++;A(brute(ww,HH,Object.fromEntries(incidence(ww,HH)[0].map(i=>[i,0])))===0n,"expanded guard NO");guardChecks++}
let N=8*("p cnf "+H.length+" "+C.length+"\n"+C.map(c=>c.join(" ")+" 0\n").join("")).length;rows.push({id,v,edges:E.length,l,n:H.length,m:C.length,N,sourcePM:String(p),targetCountDigits:String(z).length,base:String(base),extracted:String(extract(v,E,l,z))})}
return {rows,words,termVisits,subsets,guardChecks,transferChecks,fullChecks};
};
console.log(JSON.stringify(run(),null,2));
