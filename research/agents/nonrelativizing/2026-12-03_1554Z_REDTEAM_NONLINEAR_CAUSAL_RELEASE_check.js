function check(){
let state=423517; const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)};
const counts={models:0,safe:0,contexts:0,derivatives:0,dual:0,coefficients:0};
const assert=(a,msg)=>{if(!a)throw Error(msg)};
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
function test(types,cols,table,r){
 const n=types.length,ext=[],core=[],ys=[];let last=0;const release=[];
 for(let i=0;i<n;i++){let t=types[i];if(t===1)last=i+1;if(t<2)core.push(i);if(t===2)ys.push(i);else{ext.push(i);release.push(t===0?last:i+1)}}
 const spans=Array.from({length:n+1},(_,t)=>{let s=new Set([0]);for(const i of ys)if(i+1>t)for(const x of [...s])s.add(x^cols[i]);return s});
 let ok=spans[0].has(table[0]),dual=false;for(let l=0;l<1<<r;l++)if(parity(l&table[0])&&ys.every(i=>!parity(l&cols[i])))dual=true;
 for(let j=0;j<ext.length;j++)for(let a=0;a<table.length;a++)if(!(a>>j&1)){let v=table[a]^table[a^(1<<j)];counts.derivatives++;let good=spans[release[j]].has(v);ok=ok&&good;let bad=false;for(let l=0;l<1<<r;l++)if(parity(l&v)&&ys.every(i=>i+1<=release[j]||!parity(l&cols[i])))bad=true;assert(good===!bad,"dual");counts.dual++;dual=dual||bad;}
 assert(ok===!dual,"miter");
 const anf=table.slice();for(let j=0;j<ext.length;j++)for(let a=0;a<anf.length;a++)if(a>>j&1)anf[a]^=anf[a^(1<<j)];
 let coeff=true;for(let a=0;a<anf.length;a++){let t=0;for(let j=0;j<ext.length;j++)if(a>>j&1)t=Math.max(t,release[j]);coeff=coeff&&spans[t].has(anf[a]);counts.coefficients++}assert(ok===coeff,"ANF");
 function truth(prefix,leaf,i=0,bits=0){if(i===prefix.length)return leaf(bits);const j=prefix[i],a=truth(prefix,leaf,i+1,bits),b=truth(prefix,leaf,i+1,bits|(1<<j));return types[j]%2?a&&b:a||b}
 const idx=(bits,inds)=>inds.reduce((a,j,i)=>a|((bits>>j&1)<<i),0);
 let all=true;
 for(let H=0;H<2**(2**core.length);H++){const h=bits=>Boolean(H>>idx(bits,core)&1);const a=truth(core,h);const b=truth(Array.from({length:n},(_,i)=>i),bits=>h(bits)&&ys.reduce((v,j)=>v^((bits>>j&1)?cols[j]:0),0)===table[idx(bits,ext)]);counts.contexts++;if(a!==b)all=false;}
 assert(all===ok,"context");counts.models++;if(ok)counts.safe++;
}
for(let n=1;n<=3;n++)for(let mask=0;mask<4**n;mask++){let t=Array.from({length:n},(_,i)=>mask>>(2*i)&3);if(!t.includes(2))continue;let k=t.filter(x=>x!==2).length;for(let a=0;a<2**n;a++)for(let b=0;b<2**(2**k);b++)test(t,t.map((_,i)=>a>>i&1),Array.from({length:2**k},(_,i)=>b>>i&1),1)}
for(let z=0;z<700;z++){let n=4+rnd(2),t=Array.from({length:n},()=>rnd(4));if(!t.includes(2))t[0]=2;if(t.filter(x=>x<2).length>3)t[t.findIndex(x=>x<2)]=3;let r=1+rnd(3),k=t.filter(x=>x!==2).length;test(t,t.map(()=>rnd(1<<r)),Array.from({length:2**k},()=>rnd(1<<r)),r)}
// nonlinear controls: late response to product, early response to product, future core existential predictable
test([1,1,2],[0,0,1],[0,0,0,1],1);
test([2,1,1],[1,0,0],[0,0,0,1],1);
test([1,2,0],[0,1,0],[0,0,0,1],1);
return counts;
}
console.log(JSON.stringify(check(),null,2));
