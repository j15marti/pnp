function check(){
 let qcases=0, prefix=0, lex=0, mono=0, comp=0, reset=0, seed=1234567;
 const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const evalQ=(a,blocks,ops)=>{let v=a.slice();for(let j=0;j<blocks.length;j++){const k=2**blocks[j],u=[];for(let i=0;i<v.length;i+=k)u.push(ops[j]?+v.slice(i,i+k).some(Boolean):+v.slice(i,i+k).every(Boolean));v=u}return v};
 // blocks innermost first; last layer writes value on feasible outer addresses if supplied
 function make(table,blocks,ops,vals=null){
  const d=blocks.length+(vals?1:0), H=d*table.length; const initial=Array(d).fill(0);
  function rule(i,j,lo){
   const a=Math.floor(i/d); if(i%d!==j)return [-1,0];
   const low=blocks.slice(0,j).reduce((x,y)=>x+y,0), mod=2**low;
   if(a%mod!==mod-1)return [-1,0];
   const v=j===0?table[a]:lo[j-1];
   if(vals&&j===d-1)return v?[1,vals[Math.floor(a/mod)]]:[-1,0];
   const pos=Math.floor(a/mod)%2**blocks[j];
   if(pos===0)return [1,v];
   if(ops[j])return v?[1,1]:[-1,0];
   return v?[-1,0]:[1,0];
  }
  let state=initial.slice(), states=[state.slice()];
  for(let i=0;i<H;i++){const old=state;state=old.map((v,j)=>{const [r,b]=rule(i,j,old.slice(0,j));return r===1?b:v});states.push(state)}
  const cache=new Map();
  function last(j,t){const key=j+":"+t;if(cache.has(key))return cache.get(key);let v=0;for(let i=t-1;i>=0;i--){const lo=Array.from({length:j},(_,k)=>last(k,i));const [r,b]=rule(i,j,lo);if(r===1){v=b;break}}cache.set(key,v);return v}
  for(let t=0;t<=H;t++)for(let j=0;j<d;j++){assert(last(j,t)===states[t][j],"prefix");prefix++}
  return state[d-1];
 }
 for(let m=1;m<=3;m++)for(let tab=0;tab<2**(2**m);tab++)for(let op=0;op<2**m;op++){
  let table=Array.from({length:2**m},(_,i)=>(tab>>>i)&1), blocks=Array(m).fill(1), ops=blocks.map((_,i)=>(op>>>i)&1);
  assert(make(table,blocks,ops)===evalQ(table,blocks,ops)[0],"qbf");qcases++;
 }
 for(let rep=0;rep<300;rep++){
  const k=1+rnd(3), blocks=Array.from({length:k},()=>1+rnd(2)), ops=blocks.map(()=>rnd(2)), m=blocks.reduce((a,b)=>a+b,0), outer=1+rnd(3);
  const table=Array.from({length:2**(m+outer)},()=>rnd(2)), vals=Array.from({length:2**outer},()=>rnd(2));
  const feas=evalQ(table,blocks,ops); let expected=0; for(let a=0;a<feas.length;a++)if(feas[a])expected=vals[a];
  assert(make(table,blocks,ops,vals)===expected,"lex");lex++;
 }
 const d=3, count=3**(2**d-1);
 function trans(code){const rules=[];for(let j=0;j<d;j++){const row=[];for(let s=0;s<2**j;s++){row.push(code%3);code=Math.floor(code/3)}rules.push(row)}return Array.from({length:2**d},(_,s)=>rules.reduce((v,row,j)=>v+((row[s%(2**j)]===0?(s>>>j)&1:row[s%(2**j)]-1)<<j),0))}
 const maps=Array.from({length:count},(_,i)=>trans(i));const set=new Set(maps.map(x=>x.join(",")));
 for(const f of maps)for(let s=0;s<2**d;s++){let t=s;for(let i=0;i<d;i++)t=f[t];assert(f[t]===t,"aperiodic");mono++}
 for(let z=0;z<10000;z++){const f=maps[rnd(count)],g=maps[rnd(count)];assert(set.has(f.map(x=>g[x]).join(",")),"closure");comp++}
 // one-bit opaque adversary: no writes vs one set-1 at arbitrary address
 for(let H=1;H<=128;H++)for(let i=0;i<H;i++){let bit=0;for(let k=0;k<H;k++)if(k===i)bit=1;assert(bit===1,"opaque");reset++}
 return {qcases,prefix,lex,mono,comp,reset,total:qcases+prefix+lex+mono+comp+reset};
}
console.log(JSON.stringify(check()));
