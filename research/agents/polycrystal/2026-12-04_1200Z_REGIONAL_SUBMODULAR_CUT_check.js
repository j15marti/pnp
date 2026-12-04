"use strict";
function check(){
const assert=(b)=>{if(!b)throw Error("assertion")}; let seed=123456789;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const cross=(S,[u,v])=>((S>>u)&1)&&!((S>>v)&1);
const cost=(S,es)=>+es.some(e=>cross(S,e));
const closure=(S,es)=>{let old;do{old=S;for(const [u,v] of es)if((S>>u)&1)S|=1<<v}while(old!==S);return S};
const pin=(es,I,O)=>!(closure(I,es)&O);
const mask=vs=>vs.reduce((a,v)=>a|(1<<v),0);
function admission(n,H,E){let s=0,t=n-1;for(const [u,v] of E)for(const [p,q] of E){if(pin(H,mask([s,u,p]),mask([t,v,q]))&&pin(H.concat(E),mask([s,p,q]),mask([t,u,v])))return false}return true}
function brute(n,H,E){let sets=[];for(let S=0;S<1<<n;S++)if((S&1)&&!(S&(1<<(n-1)))&&closure(S,H)===S)sets.push(S);return sets}
let stats={fixtures:0,admitted:0,pairComparisons:0,extensionComparisons:0,globalAdmissionFormulas:0,globalDerivativeChecks:0,scalingLabelTests:0};
function test(n,H,E){let sets=brute(n,H,E);if(!sets.length)return;let ok=true;for(const A of sets)for(const B of sets){stats.pairComparisons++;if(cost(A,E)+cost(B,E)<cost(A|B,E)+cost(A&B,E))ok=false}assert(admission(n,H,E)===ok);stats.fixtures++;if(!ok)return;stats.admitted++;const I=closure(1,H);let free=[];for(let v=0;v<n;v++)if(!(I&(1<<v))&&!(closure(1<<v,H)&(1<<(n-1))))free.push(v);let values=[];for(let a=0;a<1<<free.length;a++){let S=I;free.forEach((v,i)=>{if(a&(1<<i))S|=1<<v});let T=closure(S,H);let added=0;for(let d=T&~S;d;d&=d-1)added++;values.push(cost(T,E)+2*added)}for(let a=0;a<values.length;a++)for(let b=0;b<values.length;b++){stats.extensionComparisons++;assert(values[a]+values[b]>=values[a|b]+values[a&b])}assert(Math.min(...values)===Math.min(...sets.map(S=>cost(S,E))))}
let dag=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)dag.push([i,j]);for(let i=0;i<3**dag.length;i++){let H=[],E=[],a=i;for(const e of dag){let r=a%3;a=Math.floor(a/3);if(r===1)H.push(e);if(r===2)E.push(e)}test(4,H,E)}
for(let i=0;i<700;i++){let n=5+rnd(3),H=[],E=[];for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(a!==b){let r=rnd(11);if(r===0)H.push([a,b]);if(r<4&&r>0)E.push([a,b])}test(n,H,E)}
// A signed literal is [coordinate, required bit]; OR as labelled arcs to/from terminals.
for(let fm=0;fm<256;fm++){let clauses=[];for(let c=0;c<8;c++)if(fm&(1<<c))clauses.push([0,1,2].map(i=>[i+2,(c>>i)&1]));let terms=[[[0,1],[1,0]]];for(const C of clauses){const T=[[0,1],[1,1],...C];terms.push(T);for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++)if(!(i===0&&j===1))terms.push([[T[i][0],1],[T[j][0],1]])}
let labels=terms.map(T=>T.map(([v,b])=>b?[v,6]:[5,v]));
let vals=Array.from({length:32},(_,a)=>labels.reduce((z,E)=>z+cost(a|(1<<5),E),0));let sat=false,sub=true;for(let a=0;a<32;a+=4){let bad=clauses.filter(C=>!C.some(([v,b])=>((a>>v)&1)===b)).length;if(!bad)sat=true;assert(vals[a]+vals[a|3]-vals[a|1]-vals[a|2]===1-bad)}for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)for(let a=0;a<32;a++)if(!(a&((1<<i)|(1<<j)))){let delta=vals[a]+vals[a|(1<<i)|(1<<j)]-vals[a|(1<<i)]-vals[a|(1<<j)];if(delta>0)sub=false;if(i!==0||j!==1)assert(delta<=0);stats.globalDerivativeChecks++}assert(sub===!sat);stats.globalAdmissionFormulas++}
// Large coupled family: hard v_i->u_i and v_i->u_(i+1), unsafe g_i,
// a_i and b_i singleton, plus safe common-head labels from u_i to v_(i+1).
// Use graph closure with sets for >31 vertices. Admission witnesses impossible by hard v_i->u_i.
for(const m of [8,32,128]){const n=2*m+2,s=0,t=n-1;let H=[],groups=[],J=new Set();for(let i=0;i<m;i++){let u=1+2*i,v=u+1,U=1+2*((i+1)%m),V=U+1;H.push([v,u],[v,U]);groups.push([[s,u],[v,t]],[[u,t]],[[s,v]],[[u,V]]);J.add(4*i);J.add(4*i+2)}
function reach(es,initial){let seen=new Set(initial),changed;do{changed=false;for(const [u,v] of es)if(seen.has(u)&&!seen.has(v)){seen.add(v);changed=true}}while(changed);return seen}
function ok(es,I,O){let r=reach(es,I);return !O.some(x=>r.has(x))}
for(const E of groups){for(const [u,v] of E)for(const [p,q] of E)assert(!(ok(H,[s,u,p],[t,v,q])&&ok(H.concat(E),[s,p,q],[t,u,v])));stats.scalingLabelTests++}
let maskCut=H.concat(...groups.filter((_,i)=>!J.has(i)));assert(!reach(maskCut,[s]).has(t));assert(J.size===2*m);
// Every g_i individually target-unsafe: delete all labels except g_i.
for(let i=0;i<m;i++){let E=groups[4*i];assert(!reach(H.concat(E),[s]).has(t));assert(reach(H.concat(E,[[s,t]]),[s]).has(t))}
}
return stats;
}
console.log(JSON.stringify(check(), null, 2));
