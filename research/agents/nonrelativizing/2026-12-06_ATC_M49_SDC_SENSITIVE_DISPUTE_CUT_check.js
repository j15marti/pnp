// ATC-M49-SDC finite checks; run with node.
function runChecks(){
 let counts={channels:0,entropy:0,tail:0,gates:0,sat:0};const assert=(v,k)=>{if(!v)throw Error(k);counts[k]++};
 const H=ps=>-ps.reduce((a,p)=>a+(p? p*Math.log2(p):0),0);
 // A frozen replay maps an adversary transcript to a query list. Exhaust finite channels.
 for(let s=2;s<=5;s++)for(let m=1;m<=3;m++){
  const masks=Array.from({length:1<<s},(_,i)=>i);
  for(let q=1;q<=Math.min(2,s);q++){
   const lists=masks.filter(x=>x.toString(2).split("1").length-1<=q);
   const listCount=lists.length**m;
   for(let f=0;f<m**s;f++){
    let a=f,route=[],mass=Array(m).fill(0);
    for(let j=0;j<s;j++){route.push(a%m);mass[a%m]++;a=Math.floor(a/m)}
    const ent=H(mass.map(x=>x/s));
    for(let code=0;code<listCount;code++){
     let z=code,arr=[];for(let i=0;i<m;i++){arr.push(lists[z%lists.length]);z=Math.floor(z/lists.length)}
     let hits=0,ind=0;for(let j=0;j<s;j++){hits+=(arr[route[j]]>>j)&1;for(let i=0;i<m;i++)ind+=mass[i]*((arr[i]>>j)&1)}
     const prob=hits/s,baseline=ind/(s*s);
     assert(baseline<=q/s+1e-12,"channels");
     assert(ent+1e-12>=prob*Math.log2(s/q)-1,"entropy");
     for(let b=0;b<=Math.ceil(Math.log2(m));b++){
      // first at most 2^b labels are "short" transcripts, others overflow.
      let short=0,tail=0;for(let j=0;j<s;j++){if(route[j]<2**b)short+=(arr[route[j]]>>j)&1;else tail++}
      assert(short/s<=q*2**b/s+1e-12 && tail/s+1e-12>=prob-q*2**b/s,"tail");
     }
    }
   }
  }
 }
 // For every binary Boolean gate, both consistent opposing child claims imply a discrepant child.
 for(let table=0;table<16;table++)for(let truth=0;truth<4;truth++)for(let claim=0;claim<4;claim++){
  const evalG=x=>(table>>x)&1;
  if(evalG(truth)!==evalG(claim)){
   const j=(truth&1)!==(claim&1)?0:1;
   assert(((truth>>j)&1)!==((claim>>j)&1),"gates");
  }
 }
 const sat=(cls,n)=>{for(let a=0;a<2**n;a++)if(cls.every(c=>c.some(l=>Boolean((a>>(Math.abs(l)-1))&1)===(l>0))))return true;return false};
 // constants z1..z4 false, auxiliaries u,v.
 for(let m=2;m<=6;m++){
  const z=[m+1,m+2,m+3,m+4],u=m+5,v=m+6,base=[];
  for(const c of z)for(const a of [-u,u])for(const b of [-v,v])base.push([-c,a,b]);
  let yes=base.map(x=>x.slice()),marks=[];
  for(let i=1;i<=m;i++){yes.push([i,z[0],z[1]]);marks.push(yes.length);yes.push([i,z[2],z[3]])}
  assert(sat(yes,m+6),"sat");for(const j of marks){const c=yes.map(x=>x.slice());c[j][0]*=-1;assert(!sat(c,m+6),"sat")}
  let no=base.map(x=>x.slice());no.push([1,z[0],z[1]],[-m,z[0],z[1]]);marks=[];
  for(let i=1;i<m;i++){marks.push(no.length);no.push([-i,i+1,z[0]])}
  assert(!sat(no,m+6),"sat");for(const j of marks){const c=no.map(x=>x.slice());c[j][0]*=-1;assert(sat(c,m+6),"sat")}
 }
 return counts;
}
console.log(JSON.stringify(runChecks()));
