/* M49-SCB checker: exact finite modular rank controls, not a real LP or proof. */
console.log(JSON.stringify((function main(){
const pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
const par=x=>pc(x)&1;
const assert=(b,msg)=>{if(!b)throw Error(msg)};
function solve(n,edges){
 const full=(1<<n)-1, half=1<<(n-1), odd=Array.from({length:full+1},(_,i)=>i).filter(i=>par(i));
 const cut=Array.from({length:full+1},(_,s)=>edges.reduce((a,[i,j])=>a+(((s>>i)^(s>>j))&1),0));
 if(cut.slice(1,full).some(v=>v===0))return null;
 function bfs(d){
  const seen=new Set([0]),q=[0];
  for(let p=0;p<q.length;p++)for(let v=0;v<n;v++){
   const t=q[p]^(1<<v);if(cut[t]<=d&&!seen.has(t)){seen.add(t);q.push(t)}
  }return seen.has(full)
 }
 function spanTest(d,P){
  // Independent linear-algebra test on the odd-syndrome truth tables:
  // For each v, compute the nullspace of the zero-on-unviolated restrictions
  // on allowed character coefficients. Insert their evaluation vectors into a basis.
  const allowed=Array.from({length:half},(_,s)=>s).filter(s=>cut[s]<=d);
  const mod=x=>((x%P)+P)%P;
  const inv=x=>{let y=1;for(let i=0;i<P-2;i++)y=y*x%P;return y};
  const chr=(s,z)=>par(s&z)?P-1:1;
  const basis=Array(half).fill(null);
  function insert(a){
   a=a.slice();
   for(let i=0;i<a.length;i++)if(a[i]){
    if(!basis[i]){let t=inv(a[i]);basis[i]=a.map(x=>x*t%P);return false}
    let t=a[i];for(let j=i;j<a.length;j++)a[j]=mod(a[j]-t*basis[i][j])
   }return true
  }
  for(let v=0;v<n;v++){
   const rows=odd.filter(z=>!(z>>v&1)).map(z=>allowed.map(s=>chr(s,z)));
   let piv=[],r=0;
   for(let c=0;c<allowed.length;c++){
    let i=rows.findIndex((a,i)=>i>=r&&a[c]);if(i<0)continue;
    [rows[i],rows[r]]=[rows[r],rows[i]];let t=inv(rows[r][c]);rows[r]=rows[r].map(x=>x*t%P);
    for(let i=0;i<rows.length;i++)if(i!==r&&rows[i][c]){
     let t=rows[i][c];rows[i]=rows[i].map((x,j)=>mod(x-t*rows[r][j]))
    }
    piv.push(c);r++;
   }
   for(let c=0;c<allowed.length;c++)if(!piv.includes(c)){
    let coeff=allowed.map(()=>0);coeff[c]=1;
    piv.forEach((p,i)=>coeff[p]=mod(-rows[i][c]));
    insert(odd.map(z=>mod(coeff.reduce((a,x,i)=>a+x*chr(allowed[i],z),0))));
   }
  }
  let a=Array(half).fill(1);
  for(let i=0;i<a.length;i++)if(a[i]){
   if(!basis[i])return false;let t=a[i];for(let j=i;j<a.length;j++)a[j]=mod(a[j]-t*basis[i][j])
  }
  return true
 }
 let min=-1,checks=0;
 for(let d=0;d<=edges.length;d++){
  const b=bfs(d);assert(b===spanTest(d,101),"rank101");assert(b===spanTest(d,103),"rank103");checks+=2;
  if(b&&min<0)min=d;
 }
 const bis=Math.min(...cut.filter((v,s)=>pc(s)===Math.floor(n/2)));
 assert(min>=bis,"bisection");
 // deterministic first-violated-vertex selector: exact unnormalized Walsh coefficients
 let firstDegree=0,walshChecks=0;
 for(let v=0;v<n;v++)for(let s=0;s<half;s++){
  let a=odd.reduce((a,z)=>a+(((z&-z)===(1<<v))?(par(s&z)?-1:1):0),0);
  if(a)firstDegree=Math.max(firstDegree,cut[s]);walshChecks++;
 }
 assert(firstDegree>=min,"first-degree");
 if(edges.length===n*(n-1)/2){assert(min===Math.floor(n*n/4),"complete barrier");assert(firstDegree===min,"complete sharp");}
 return {min,bis,firstDegree,checks,walshChecks}
}
let graphs=0,rankChecks=0,walshChecks=0,strictBisection=0,strictFirst=0,complete=[],paths=[];
for(let n=2;n<=5;n++){
 let es=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)es.push([i,j]);
 for(let a=0;a<(1<<es.length);a++){
  let edges=es.filter((_,i)=>a>>i&1),z=solve(n,edges);if(!z)continue;
  graphs++;rankChecks+=z.checks;walshChecks+=z.walshChecks;strictBisection+=z.min>z.bis;strictFirst+=z.firstDegree>z.min;
  if(edges.length===es.length)complete.push({n,...z});
 }
 const z=solve(n,Array.from({length:n-1},(_,i)=>[i,i+1]));paths.push({n,...z});
}
// Direct pointwise checks of the signed telescoping certificate and positive
// binary search on paths, in edge variables, with charge at vertex zero.
let pathInputs=0,positiveDepthChecks=0,negativeExamples=0;
for(let n=2;n<=14;n++)for(let x=0;x<1<<(n-1);x++){
 const bit=i=>i===0?1:i===n?0:(x>>(i-1))&1;
 let signed=0,negative=false;
 for(let v=0;v<n;v++){let a=bit(v)-bit(v+1);signed+=a;negative||=a<0}
 assert(signed===1,"telescoping");negativeExamples+=negative;
 let l=0,r=n,q=0;while(r-l>1){let m=(l+r)>>1;q++;if(bit(m)===bit(l))l=m;else r=m}
 assert(bit(l)!==bit(r)&&q<=Math.ceil(Math.log2(n)),"positive binary search");positiveDepthChecks++;pathInputs++;
}
return {graphs,rankChecks,walshChecks,strictBisection,strictFirst,complete,paths,pathInputs,positiveDepthChecks,negativeExamples};
})(), null, 2));
