function check(){
const stats={formulas:0,reconstructions:0,arcSupports:0,clauseEvaluations:0,localExtensions:0,circuitTests:0,maxOccurrences:0};
const assert=(b,m)=>{if(!b)throw Error(m)};
const U=(a,b,c)=>[1,a,b,c], D=(a,b,c)=>[-1,a,b,c];
const sat=([s,a,b,c],x)=>s*(x[a]-x[b])>0||s*(x[a]-x[c])>0;
function compile(v,fs){
 const m=fs.length, clauses=[],domains=[],mk=(d)=>{domains.push(d);return domains.length-1};
 const anchors=()=>{const l=mk([1]),p=mk([2]),h=mk([3]);clauses.push(U(p,l,h),D(p,l,h),U(h,l,p));return {l,p,h}};
 const rail=(p,t,f)=>clauses.push(U(p,t,f),D(p,t,f));
 const copies=Array.from({length:m},()=>Array.from({length:v},()=>{const a=anchors(),t=mk([1,3]),f=mk([1,3]);rail(a.p,t,f);return {...a,t,f}}));
 for(let j=0;j<m-1;j++)for(let i=0;i<v;i++)rail(copies[j][i].p,copies[j][i].t,copies[j+1][i].f);
 const gadgets=fs.map((cl,j)=>{const a=anchors();const rs=cl.map(([i,neg],k)=>{
 const r=copies[j][i];const swap=Boolean(neg) !== (k===0);const t=swap?r.f:r.t,f=swap?r.t:r.f;
 const z=mk(k===0?[1,2]:[2,3]);
 if(k===0)clauses.push(D(z,a.h,a.p),D(z,t,a.p),D(a.l,z,f));
 else clauses.push(U(z,a.l,a.p),U(a.h,z,f),U(z,a.p,t));
 return {i,swap,z,t,f,k};});clauses.push(D(rs[0].z,rs[1].z,rs[2].z));return {...a,rs}});
 return {clauses,domains,copies,gadgets};
}
function run(v,fs,circuit=false){
 const {clauses,domains,copies,gadgets}=compile(v,fs),m=fs.length;stats.formulas++;
 assert(domains.length===5*v*m+6*m,"variables");
 assert(clauses.length===5*v*m+2*v*(m-1)+13*m,"clauses");
 const count=Array(domains.length).fill(0);
 for(const cl of clauses){let ids=cl.slice(1);assert(new Set(ids).size===3,"distinct");ids.forEach(i=>count[i]++);
 for(let k=0;k<3;k++)for(const value of domains[ids[k]]){
 let ok=false;
 for(const a of domains[ids[0]])for(const b of domains[ids[1]])for(const c of domains[ids[2]]){
 const vals=[a,b,c];if(vals[k]!==value)continue;
 if(cl[0]*(a-b)>0||cl[0]*(a-c)>0)ok=true;}
 assert(ok,"GAC");stats.arcSupports++;
 }}
 stats.maxOccurrences=Math.max(stats.maxOccurrences,...count);assert(Math.max(...count)<=9,"degree");
 let min=Infinity;
 for(let mask=0;mask<2**v;mask++){
 const bits=Array.from({length:v},(_,i)=>(mask>>i)&1);
 const e=fs.filter(c=>!c.some(([i,n])=>Boolean(bits[i])!==Boolean(n))).length;min=Math.min(min,e);
 for(const x of [3,4]){const a=Array(domains.length).fill(0);
 const setAnch=r=>{a[r.l]=1;a[r.p]=2;a[r.h]=x};
 for(const col of copies)col.forEach((r,i)=>{setAnch(r);a[r.t]=bits[i]?x:1;a[r.f]=bits[i]?1:x});
 for(const g of gadgets){setAnch(g);for(const r of g.rs){const b=bits[r.i]^Number(r.swap);a[r.z]=r.k===0?1+b:x===4?3:2+b;}}
 const bad=clauses.reduce((n,c)=>n+Number(!sat(c,a)),0);stats.clauseEvaluations+=clauses.length;stats.reconstructions++;
 assert(bad===(x===3?e:0),"energy");}
 }
 if(circuit){stats.circuitTests++;assert(min<=1,"asserted circuit gap");}
}
for(let mask=0;mask<8;mask++)for(let q=0;q<8;q++)run(1,[Array.from({length:3},(_,i)=>[0,(mask>>i)&1]),Array.from({length:3},(_,i)=>[0,(q>>i)&1])]);
for(let k=0;k<64;k++)run(2,[Array.from({length:3},(_,i)=>[(k>>(2*i+1))&1,(k>>(2*i))&1])]);
for(let f=0;f<16;f++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let out=0;out<2;out++){
 const clauses=[];for(let i=0;i<2;i++)for(let j=0;j<2;j++){const z=(f>>(2*i+j))&1;clauses.push([[0,i],[1,j],[2,1-z]])}
 const unit=(i,b)=>Array.from({length:3},()=>[i,1-b]);
 clauses.push(unit(0,a),unit(1,b),unit(2,out));run(3,clauses,true);
}
for(let b=0;b<2;b++)for(let k=0;k<2;k++){
 const t=b?3:1,f=b?1:3;let got=[];
 for(let z=1;z<=3;z++){const good=k===0?(z<3||z<2)&&(z<t||z<2)&&(1<z||1<f):(z>1||z>2)&&(3>z||3>f)&&(z>2||z>t); // upper uses T rail for same literal: U(z;m,T), yes
 if(good)got.push(z);stats.localExtensions++;}
 assert(got.length===1&&got[0]===(k===0?1+b:2+b),"unique extension");
}
return stats;
}
console.log(JSON.stringify(check(),null,2));
