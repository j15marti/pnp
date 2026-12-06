// M49-DAS finite consistency checks; run with node. No complexity benchmarking.
console.log(JSON.stringify((function checker(){
let checks={localInfluence:0,weightedDensity:0,validApproxReplies:0,monotoneCover:0,groupTightness:0,sparseReplay:0,gameRoots:0};
const assert=(x,k)=>{if(!x)throw Error(k);checks[k]++};
let seed=123456789;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const bit=(y,i)=>(y>>i)&1;
const node=(d,m)=>d===0||rand(5)===0?{v:rand(2)}:{i:rand(m),a:node(d-1,m),b:node(d-1,m)};
const evaluate=(t,y)=>{let p=[];while(t.v===undefined){p.push(t.i);t=bit(y,t.i)?t.b:t.a}return [t.v,new Set(p).size]};
for(let m=2;m<=6;m++)for(let trial=0;trial<60;trial++){
let d=1+rand(4),terms=Array.from({length:1+rand(12)},()=>[1+rand(7),node(d,m)]);
let c=y=>terms.reduce((s,[w,t])=>s+w*evaluate(t,y)[0],0);
for(let y=0;y<2**m;y++){
let base=c(y),W=terms.reduce((s,[w])=>s+w,0),sum=0,cert=terms.reduce((s,[w,t])=>s+w*evaluate(t,y)[1],0);
for(let [w,t] of terms){let [v,k]=evaluate(t,y),changes=0;for(let i=0;i<m;i++)changes+=v!==evaluate(t,y^(1<<i))[0]?1:0;assert(changes<=k,"localInfluence")}
for(let i=0;i<m;i++)sum+=Math.abs(c(y^(1<<i))-base);
assert(sum<=cert&&cert<=d*W,"weightedDensity");
for(let den of [2,3,5,9]){
// baseline reply (1-1/(2 den))*base, represented with denominator 2 den
let L=(2*den-1)*base,heavy=[];
for(let i=0;i<m;i++){let ci=c(y^(1<<i)),valid=(2*den-2)*ci<=L&&L<=2*den*ci;if(!valid)heavy.push(i);
let r=valid?L:2*den*ci;assert((2*den-2)*ci<=r&&r<=2*den*ci,"validApproxReplies")}
assert(base===0||heavy.length*base<=2*den*cert,"weightedDensity");
}
}
}
for(let m=2;m<=10;m++)for(let trial=0;trial<100;trial++){
let d=1+rand(m),terms=Array.from({length:1+rand(15)},()=>[1+rand(7),Array.from({length:d},()=>rand(m))]);
let base=terms.reduce((s,[w])=>s+w,0),sizes=terms.reduce((s,[w,a])=>s+w*new Set(a).size,0);
let loss=Array.from({length:m},(_,i)=>terms.reduce((s,[w,a])=>s+(a.includes(i)?w:0),0));
for(let den of [2,3,5,9]){let heavy=loss.filter(x=>x*den>base).length;assert(heavy*base<=den*sizes,"monotoneCover")}
}
for(let d=1;d<=8;d++)for(let den=2;den<=12;den++){
let r=den-1,m=d*r;let c=y=>{let total=0;for(let j=0;j<r;j++){let ok=true;for(let i=0;i<d;i++)if(y===j*d+i)ok=false;total+=ok?1:0}return total};
for(let i=0;i<m;i++)assert(c(-1)===r&&c(i)===r-1&&(den-1)*r>den*(r-1),"groupTightness")
}
for(let B=1;B<=3;B++)for(let n=1;n<=3;n++){
let M=2**n,L=B*n*B*M,seen=new Set();
for(let code=0;code<M**B;code++){
let labels=Array.from({length:B},(_,i)=>Math.floor(code/M**i)%M),known=new Map(),pos=0,hits=[],pred=[];
for(let i=0;i<B;i++)for(let b=0;b<n;b++){
// Counterfactual decoder asks exact positive singleton approximate counts until hole found.
let found=-1;for(let u=0;u<M;u++){let hole;if(known.has(i))hole=known.get(i)===u;else{pos++;hole=labels[i]===u;if(hole){hits.push(pos);known.set(i,u)}}if(hole){found=u;break}}
pred.push(bit(found,b));assert(found===labels[i],"sparseReplay")
}
assert(pos<=L&&hits.length<=B&&pred.every((v,j)=>v===bit(labels[Math.floor(j/n)],j%n)),"sparseReplay");
let key=hits.join(",");assert(!seen.has(key),"sparseReplay");seen.add(key);
for(let i0=0;i0<B;i0++)for(let b0=0;b0<n;b0++){
let root=false;for(let u=0;u<M;u++)for(let i=0;i<B;i++){let win=true;for(let v=0;v<M;v++)win=win&&((u===labels[i0]&&bit(u,b0)===1)||v!==labels[i]);root=root||win}
assert(root===(bit(labels[i0],b0)===1),"gameRoots")
}
}
}
return {checks,total:Object.values(checks).reduce((a,b)=>a+b,0),failures:0};
})(),null,2));
