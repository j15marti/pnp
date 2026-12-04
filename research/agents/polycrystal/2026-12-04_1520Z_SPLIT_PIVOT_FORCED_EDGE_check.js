// MCB-3 split-pivot forced comparison verification
function run(){
const ok=(x,m)=>{if(!x)throw Error(m)},sat=(F,a)=>F.every(([s,p,q,r])=>s*(a[p]-a[q])>0||s*(a[p]-a[r])>0);
const C=Array.from({length:8},(_,i)=>[1,2,3].map((v,j)=>(i>>j&1)?-v:v));
let formulaChecks=0,forcedChecks=0,conditionalChecks=0,knownWitnessChecks=0,strictReverseChecks=0;
function build(F){let p=6,q=7,f=[];for(let i=0;i<3;i++)f.push([1,p,2*i,2*i+1],[-1,q,2*i,2*i+1]);F.forEach((cl,j)=>{let [a,b,c]=cl.map(l=>2*(Math.abs(l)-1)+(l<0?1:0)),u=8+j;f.push([1,u,a,b],[1,p,u,c])});return {p,q,n:8+F.length,f}}
function least(g,lo,hi){let r=lo.slice();for(let j=0;j<=g.n;j++){let ch=false;for(let [s,u,v,w] of g.f){if(s!==1)continue;let z=1+Math.min(r[v],r[w]);if(z>r[u]){r[u]=z;ch=true;if(z>hi[u])return null}}if(!ch)return sat(g.f,r)?r:null}return null}
for(let mask=0;mask<256;mask++){
let F=C.filter((_,i)=>mask>>i&1),g=build(F);
let known=Array(g.n).fill(2);known[g.p]=4;known[g.q]=1;for(let u=8;u<g.n;u++)known[u]=3;ok(sat(g.f,known),"known sat");knownWitnessChecks++;
let has=false,rev5=false,rev6=false;
for(let t=0;t<8;t++){
let truth=F.every(cl=>cl.some(l=>Boolean(t>>(Math.abs(l)-1)&1)===(l>0)));has||=truth;
let extension=false;
for(let p=2;p<=4;p++)for(let q=p;q<=4;q++){
let lo=Array(g.n).fill(1),hi=Array(g.n).fill(5);lo[g.p]=hi[g.p]=p;lo[g.q]=hi[g.q]=q;
for(let i=0;i<3;i++){let low=2*i+((t>>i&1)?0:1),high=low^1;hi[low]=p-1;lo[high]=q+1}
let a=least(g,lo,hi);extension||=!!a;conditionalChecks++;
}
ok(extension===truth,"non-strict split extension");rev5||=extension;
let a=Array(g.n).fill(1);a[g.p]=3;a[g.q]=4;
for(let i=0;i<3;i++)a[2*i+((t>>i&1)?1:0)]=5;
for(let u=8;u<g.n;u++){let cl=F[u-8];let [l1,l2]=cl.map(l=>2*(Math.abs(l)-1)+(l<0?1:0));a[u]=(a[l1]===1||a[l2]===1)?2:6}
let r=sat(g.f,a);ok(r===truth,"strict reverse witness");rev6||=r;strictReverseChecks++;
}
ok(has===rev5&&has===rev6,"forced comparison");formulaChecks++;forcedChecks++;
}
return {formulaChecks,knownWitnessChecks,conditionalChecks,strictReverseChecks,forcedChecks}
}
console.log(JSON.stringify(run(),null,2));
