// Standalone Node.js finite check, no arithmetic proof checker.
function check() {
let decoders=0,checks=0,misses=0,comparatorChecks=0,native=0,nativeOK=0;
function rec(i,j){return {formula:i<j?"A":"G",rule:(i===0||i===j)?"AX":"COPY",parent:i===0||i===j?-1:i-1};}
function ok(i,j,D){const r=rec(i,j); if(i===D-1&&r.formula!=="G")return false;
if(r.rule==="AX")return r.formula==="A"&&r.parent===-1;
return r.rule==="COPY"&&r.parent>=0&&r.parent<i&&rec(r.parent,j).formula===r.formula;}
function cmp(x,y,b){let lt=false,eq=true;for(let k=b-1;k>=0;k--){const u=(x>>k)&1,v=(y>>k)&1;lt=lt||(eq&&u<v);eq=eq&&u===v;}return [lt,eq];}
for(let b=1;b<=9;b++){const D=2**b+1;for(let j=1;j<D;j++){decoders++;let bad=[];
for(let i=0;i<D;i++){const r=ok(i,j,D);checks++;if(!r)bad.push(i);if(i>0){const [lt,eq]=cmp(i-1,j-1,b);if(lt!==(i<j)||eq!==(i===j))throw Error("comparator");comparatorChecks++;}}
if(bad.length!==1||bad[0]!==j)throw Error("defect");if(bad.some(i=>i!==j))throw Error("bank");misses++;}
}
for(let b=1;b<=2;b++){let n=4*b+1, clauses=[];for(let t=0;t<2*b;t++){let v=1+2*t,d=v+1;clauses.push([0,v,d,1],[0,v,d,-1]);}
for(let k=0;k<b;k++){let v=1+2*k,dw=2+2*(b+k);clauses.push([0,v,dw,1],[0,v,dw,-1]);}
let hits=0;for(let a=0;a<3**n;a++){let z=a,vs=[];for(let k=0;k<n;k++){vs.push(z%3+1);z=Math.floor(z/3);}native++;
let sat=clauses.every(([p,v,w,s])=>s*(vs[p]-vs[v])>0||s*(vs[p]-vs[w])>0);
if(sat){hits++;nativeOK++;if(vs[0]!==2)throw Error("pivot");for(let k=0;k<b;k++)if(vs[1+2*k]!==vs[1+2*(b+k)])throw Error("rail equality");}}
if(hits!==2**b)throw Error("native count");}
return {decoders,checks,misses,comparatorChecks,native,nativeOK};}
const result=check(); if(typeof console!=="undefined")console.log(JSON.stringify(result));