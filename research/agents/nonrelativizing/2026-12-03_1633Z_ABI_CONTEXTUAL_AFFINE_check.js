// Run with node. Exhaustive context tests use at most 3 public variables.
function regression(){
let seed=0xdec31203; function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
const bit=(x,i)=>(x>>>i)&1;
function span(cols){let s=new Set([0]);for(const c of cols)for(const a of [...s])s.add(a^c);return s}
function check(types,cols,table){
 const n=types.length,U=[],E=[],P=[],Y=[],W=[];
 for(let i=0;i<n;i++){if("UZ".includes(types[i]))U.push(i);if(types[i]==="E")E.push(i);if("UE".includes(types[i]))P.push(i);if(types[i]==="Y")Y.push(i);else W.push(i)}
 const mask=(ids,a)=>ids.reduce((v,i,j)=>v|(bit(a,j)<<i),0);
 const f=x=>table[W.reduce((v,i,j)=>v|(bit(x,i)<<j),0)];
 const all=span(Y.map(i=>cols[i]));const after=U.map(i=>span(Y.filter(j=>j>i).map(j=>cols[j])));
 let safe=true;
 for(let a=0;a<1<<W.length;a++){
  const x=mask(W,a);if(!all.has(f(x))){safe=false;break}
  for(let b=0;b<a;b++){
   const y=mask(W,b);let compatible=true;
   for(const i of E)if(U.filter(j=>j<i&&types[j]==="U").every(j=>bit(x,j)===bit(y,j))&&bit(x,i)!==bit(y,i)){compatible=false;break}
   if(!compatible)continue;
   const k=U.findIndex(i=>bit(x,i)!==bit(y,i));
   if(k>=0&&!after[k].has(f(x)^f(y))){safe=false;break}
  }if(!safe)break
 }
 function evalGame(tt,leaf){function rec(i,x){if(i===tt.length)return leaf(x);const a=rec(i+1,x),b=rec(i+1,x|(1<<i));return "UZ".includes(tt[i])?a&&b:a||b}return rec(0,0)}
 let truth=true,contexts=0;
 for(let h=0;h<2**(2**P.length);h++){
  if(!evalGame(P.map(i=>types[i]).join(""),x=>bit(h,x)))continue;
  contexts++;
  if(!evalGame(types,x=>bit(h,P.reduce((v,i,j)=>v|(bit(x,i)<<j),0))&&Y.reduce((v,i)=>v^(bit(x,i)?cols[i]:0),0)===f(x))){truth=false;break}
 }
 if(safe!==truth)throw Error(JSON.stringify({types,cols,table,safe,truth}));
 return {safe,contexts};
}
let systems=0,contexts=0,safe=0;
function run(t,c,f){let r=check(t,c,f);systems++;contexts+=r.contexts;safe+=+r.safe}
for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++){
 const t="UEZY"[a]+"UEZY"[b]+"UEZY"[c];let W=[...t].filter(v=>v!=="Y").length;
 for(let f=0;f<2**(2**W);f++)run(t,[1,1,1],Array.from({length:2**W},(_,i)=>bit(f,i)));
}
for(let q=0;q<1800;q++){
 let n=3+(rand(7)>>>0),t="";
 for(let i=0;i<n;i++)t+="UEZY"[(rand(65536)>>>9)%4];
 if([...t].filter(v=>"UE".includes(v)).length>3){q--;continue}
 let m=1+rand(3);let cols=Array.from({length:n},()=> (rand(65536)>>>5)%(1<<m));
 let w=[...t].filter(v=>v!=="Y").length;
 run(t,cols,Array.from({length:1<<w},()=> (rand(65536)>>>4)%(1<<m)));
}
return {systems,contexts,safe,unsafe:systems-safe,discrepancies:0};
}
console.log(JSON.stringify(regression()));
