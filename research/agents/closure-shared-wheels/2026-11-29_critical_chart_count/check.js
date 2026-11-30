// Node.js, no dependencies. Selected finite checks, not asymptotic proof.
function main(){
let seed=9328571;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
const assert=(a,b)=>{if(!a)throw Error(b)};
const perm=n=>{let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const bit=(x,i)=>(x>>i)&1;
let C={formulas:0,words:0,chartTests:0,hornCalls:0,hornLiteralChecks:0,guardQueries:0,graphCases:0,graphSubsets:0,overlapChecks:0};
function formula(p,s,T){return [...p.map((v,i)=>[-(i+1),v+1,s[i]+1]),...T.map(t=>t.map(v=>-v-1))]}
function valid(F,n){let d=Array.from({length:n},()=>[0,0]),seen=new Set();for(let c of F){assert(new Set(c.map(Math.abs)).size===3,"proper");let k=c.slice().sort((a,b)=>a-b).join();assert(!seen.has(k),"duplicate");seen.add(k);for(let l of c)d[Math.abs(l)-1][+(l<0)]++}assert(d.every(a=>a[0]===2&&a[1]===2),"balance")}
const sat=(F,x)=>F.every(c=>c.some(l=>bit(x,Math.abs(l)-1)===(l>0?1:0)));
function chart(p,s,T,mask){let F=T.map(t=>t.map(v=>-v-1));for(let i=0;i<p.length;i++)if(bit(mask,i))F.push([i+1],[-p[i]-1],[s[i]+1]);else F.push([-i-1,p[i]+1]);return F}
function horn(F,n,guard){C.hornCalls++;let a=Array(n).fill(0);let rows=F.map(c=>[c.filter(l=>l<0).map(l=>-l-1),c.find(l=>l>0)]);for(const [i,b] of guard)rows.push(b?[[],i+1]:[[i],undefined]);let change=true;while(change){change=false;for(const [pre,pos] of rows){C.hornLiteralChecks+=pre.length+1;if(pre.every(i=>a[i])){if(!pos)return false;if(!a[pos-1]){a[pos-1]=1;change=true}}}}return true}
function countChart(F,n,guard,K){let total=0;let fixed=new Map(guard);function go(i){if(total>=K||!horn(F,n,[...fixed]))return;if(i===n){total++;return}if(fixed.has(i)){go(i+1);return}for(let b=0;b<2&&total<K;b++){fixed.set(i,b);go(i+1);fixed.delete(i)}}go(0);return total}
for(const n of [3,6,9,12])for(let z=0;z<6;z++){
let p=[],s=[],a=perm(n);for(let i=0;i<n;i++){p[a[i]]=a[(i+1)%n];s[a[i]]=a[(i+2)%n]}let b=perm(n),T=[];for(let i=0;i<n;i+=3)T.push(b.slice(i,i+3));let F=formula(p,s,T);valid(F,n);C.formulas++;
let sol=[];for(let x=0;x<2**n;x++){C.words++;let ok=sat(F,x),D=0;for(let i=0;i<n;i++)if(bit(x,i)&&!bit(x,p[i]))D|=1<<i;assert(sat(chart(p,s,T,D),x)===ok,"canonical");C.chartTests++;if(ok)sol.push([x,D]);}
let pop=d=>d.toString(2).replace(/0/g,"").length;
for(let z=0;z<3;z++){let g=z===0?[]:[[rand(n),rand(2)]];for(let q=0;q<=2;q++){let K=7,got=0;for(let d=0;d<2**n&&got<K;d++){if(pop(d)>q)continue;got+=countChart(chart(p,s,T,d),n,g,K-got)}let expected=Math.min(K,sol.filter(([x,d])=>pop(d)<=q&&g.every(([i,b])=>bit(x,i)===b)).length);assert(got===expected,"capped Horn");C.guardQueries++;}}
}
let overlap=[];
for(let n of [9,12,18,48,96,192,384,768,1536,3072]){
let p=Array.from({length:n},(_,i)=>(i+1)%n),s=p.map(i=>(i+1)%n);let T=[[0,1,3],[2,4,7],[5,6,8]];for(let i=9;i<n;i+=3)T.push([i,i+1,i+2]);let F=formula(p,s,T);valid(F,n);if(n<=18){let a=0,b=0;for(let x=0;x<2**n;x++)if(!(x&3)){if(!(x&4))a+=+sat(F,x);else b+=+sat(F,x);C.overlapChecks++}assert(a===1&&b===0,"guard singleton")}
overlap.push({n,m:F.length,charts:"2^"+n,positiveGuardCount:1,negativeGuardCount:0,sourceN:8*("p cnf "+n+" "+F.length+"\n"+F.map(c=>c.join(" ")+" 0\n").join("")).length})}
for(let v=2;v<=8;v++)for(let z=0;z<8;z++){
let E=[];for(let i=1;i<v;i++)E.push([i-1,i]);for(let i=0;i<v;i++)for(let j=i+2;j<v;j++)if(rand(3)===0)E.push([i,j]);let cyc=Array.from({length:v},()=>[]),T=[],n=0;for(let [u,w] of E)for(let j=0;j<3;j++){let a=n++,b=n++,c=n++;cyc[u].push(a,b);cyc[w].push(c);T.push([a,b,c])}let p=[],s=[];for(let L of cyc)for(let j=0;j<L.length;j++){p[L[j]]=L[(j+1)%L.length];s[L[j]]=L[(j+L.length-1)%L.length]}let F=formula(p,s,T);valid(F,n);for(let x=0;x<2**v;x++){let a=Array(n);for(let i=0;i<v;i++)for(let j of cyc[i])a[j]=bit(x,i);let ok=F.every(c=>c.some(l=>a[Math.abs(l)-1]===(l>0?1:0)));let is=E.every(([u,w])=>!(bit(x,u)&&bit(x,w)));assert(ok===is,"independent set bijection");C.graphSubsets++}C.graphCases++;
}
return {counters:C,overlap,discrepancies:0,scope:"finite selected checks; graph reduction verifies cycle-constant assignments; no physical memory or CM measured"}
}
console.log(JSON.stringify(main(),null,2));
