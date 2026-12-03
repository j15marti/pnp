/* Finite controls only; run with node. */
console.log(JSON.stringify((function check(){
  const stats={sortingCases:0,localGateChecks:0,balancedTemplates:0,variableBalanceChecks:0,sourceWordFlipChecks:0,fullWitnessChecks:0,negativeGateControls:0,rampChecks:0};
  function assert(v,msg){if(!v)throw Error(msg)}
  const val=(l,a)=>l>0?!!a[l]:!a[-l];
  const sat=(cs,a)=>cs.every(c=>c.some(l=>val(l,a)));
  function ordinary(n,x){
    const b=2*Math.log2(n), clauses=[], bits=[], a=[false], fresh=v=>(a.push(!!v),a.length-1);
    const zero=fresh(false),zero2=fresh(false),zero3=fresh(false);
    function add(c){let d=[...new Set(c)];if(d.some(l=>d.includes(-l)))return;for(const v of [zero,zero2,zero3]){if(d.length===3)break;if(!d.includes(v)&&!d.includes(-v))d.push(v)}assert(d.length===3,"pad");clauses.push(d)}
    // Pin clauses MUST occupy first n*b positions; no other varying field.
    const lanes=x.map(v=>Array.from({length:b},(_,j)=>{let z=fresh((v>>j)&1);bits.push(z);add([a[z]?z:-z]);return z}));
    for(let j=1;j<8;j++){// forbid each nonzero triple on the three zero anchors
      clauses.push([zero,zero2,zero3].map((v,k)=>(j>>k)&1?-v:v))
    }
    function gate(f,inputs){
      let out=fresh(f(...inputs.map(i=>a[i])));
      for(let j=0;j<(1<<inputs.length);j++){
        const vv=inputs.map((_,k)=>!!((j>>k)&1)),want=f(...vv);
        const c=inputs.map((i,k)=>vv[k]?-i:i);c.push(want?out:-out);add(c);stats.localGateChecks++;
      }
      return out;
    }
    const AND=(x,y)=>gate((a,b)=>a&&b,[x,y]),OR=(x,y)=>gate((a,b)=>a||b,[x,y]),XOR=(x,y)=>gate((a,b)=>a!==b,[x,y]),NOT=x=>gate(a=>!a,[x]);
    const mux=(s,x,y)=>OR(AND(s,x),AND(NOT(s),y));
    function cmp(a,b){
      let gt=zero;
      for(let j=0;j<a.length;j++)gt=OR(AND(a[j],NOT(b[j])),AND(NOT(XOR(a[j],b[j])),gt));
      return [a.map((v,i)=>mux(gt,b[i],v)),a.map((v,i)=>mux(gt,v,b[i]))];
    }
    for(let k=2;k<=n;k*=2)for(let j=k/2;j>=1;j/=2)for(let i=0;i<n;i++){
      const p=i^j;if(p<=i)continue;
      const [lo,hi]=cmp(lanes[i],lanes[p]);[lanes[i],lanes[p]]=(i&k)===0?[lo,hi]:[hi,lo];
    }
    let ok=NOT(zero);
    for(let i=1;i<n;i++){let diff=zero;for(let j=0;j<b;j++)diff=OR(diff,XOR(lanes[i-1][j],lanes[i][j]));ok=AND(ok,diff)}
    const sorted=lanes.map(l=>l.reduce((s,z,j)=>s+(a[z]?2**j:0),0));
    assert(JSON.stringify(sorted)===JSON.stringify([...x].sort((u,v)=>u-v)),"sort gate semantics");
    assert(a[ok]===(new Set(x).size===n),"ED gate");
    assert(sat(clauses,a),"gate and pins");
    add([ok]);assert(sat(clauses,a)===(new Set(x).size===n),"output constraint");
    return {clauses,a,b,n,pins:bits.length};
  }
  function balanced(src){
    const {clauses,a:values,pins,b,n}=src;let av=values.slice(), nv=av.length-1;
    const ov=v=>(av[++nv]=!!v,nv), ref=ov(false), nae=[];
    for(const [u,v,w] of clauses){
      let tv=false;for(const z of [false,true]){const u1=[val(u,av),val(v,av),z],u2=[!z,val(w,av),false];if(new Set(u1).size===2&&new Set(u2).size===2){tv=z;break}}
      let t=ov(tv);nae.push([u,v,t],[-t,w,ref])
    }
    const count=nv;for(let i=1;i<=count;i++)nae.push([i,i,-i],[i,i,-i]);
    assert(nae.length%2===0,"even NAE");
    // Put first NAE pair from each varying pin clause into a contiguous prefix.
    const order=[...Array(pins).keys()].map(i=>2*i);
    const used=new Set(order);for(let i=0;i<nae.length;i++)if(!used.has(i))order.push(i);
    const out=[], assignment=[false], groups=Array.from({length:nv+1},()=>[]), fresh=v=>(assignment.push(!!v),assignment.length-1);
    for(const idx of order){
      const c=nae[idx].map(l=>{const z=fresh(av[Math.abs(l)]);groups[Math.abs(l)].push(z);return l>0?z:-z});
      out.push(c,c.map(l=>-l))
    }
    const impl=[];for(const list of groups.slice(1)){assert(list.length>=2,"clone cycle");for(let i=0;i<list.length;i++)impl.push([-list[i],list[(i+1)%list.length]])}
    function enforcer(l0,l1,l2){
      let chosen=[false,false,false];
      for(let j=0;j<8;j++){let [a,b,c]=[0,1,2].map(k=>!!((j>>k)&1));if((val(l0,assignment)||!a||b)&&(val(l1,assignment)||!b||c)&&(val(l2,assignment)||a||!c)&&(a||b||c)&&(!a||!b||!c)){chosen=[a,b,c];break}}
      let A=fresh(chosen[0]),B=fresh(chosen[1]),C=fresh(chosen[2]);
      out.push([l0,-A,B],[l1,-B,C],[l2,A,-C],[A,B,C],[-A,-B,-C]);
    }
    assert(impl.length%2===0,"even implication");
    for(let i=0;i<impl.length;i+=2){const a=fresh(true),y=fresh(false);out.push([...impl[i],-a],[...impl[i+1],-a]);enforcer(a,y,y);enforcer(a,-y,-y)}
    const counts=Array.from({length:assignment.length},()=>[0,0]);
    for(const c of out){assert(c.length===3&&new Set(c.map(Math.abs)).size===3,"distinct");for(const l of c)counts[Math.abs(l)][l<0?1:0]++}
    for(const [p,m] of counts.slice(1)){assert(p===2&&m===2,"balance");stats.variableBalanceChecks++}
    const w=6*b, signwords=[];let signs=out.flat().map(l=>l<0?"1":"0").join("");
    while(signs.length%w)signs+="0";for(let j=0;j<signs.length;j+=w)signwords.push(signs.slice(j,j+w));
    stats.balancedTemplates++;
    return {out,assignment,signwords,ids:out.flat().map(Math.abs).join(",")}
  }
  // Independent integer compare/swap control across all n=4 words.
  for(let j=0;j<16**4;j++){
    let x=Array.from({length:4},(_,i)=>(j>>(4*i))&15), v=x.slice();
    for(let k=2;k<=4;k*=2)for(let q=k/2;q>=1;q/=2)for(let i=0;i<4;i++){let p=i^q;if(p>i){let lo=Math.min(v[i],v[p]),hi=Math.max(v[i],v[p]);[v[i],v[p]]=(i&k)===0?[lo,hi]:[hi,lo]}}
    assert(v.every((z,i)=>z===[...x].sort((u,v)=>u-v)[i]),"network");stats.sortingCases++;
  }
  for(const n of [2,4,8]){
    const b=2*Math.log2(n), base=Array.from({length:n},(_,i)=>i), s0=ordinary(n,base), f0=balanced(s0);
    assert(sat(f0.out,f0.assignment),"balanced positive");stats.fullWitnessChecks++;
    for(let i=0;i<n;i++)for(let j=0;j<b;j++){
      const x=base.slice();x[i]^=1<<j;const s=ordinary(n,x),f=balanced(s);
      assert(f.ids===f0.ids&&f.signwords.length===f0.signwords.length,"fixed IDs");
      const dif=f.signwords.map((w,j)=>w===f0.signwords[j]?-1:j).filter(j=>j>=0);
      assert(dif.length===1&&dif[0]===i,"word-local");
      let difbits=0;for(let k=0;k<f.signwords[i].length;k++)difbits+=f.signwords[i][k]!==f0.signwords[i][k];
      assert(difbits===2,"paired signs");stats.sourceWordFlipChecks++;
      if(new Set(x).size===n){assert(sat(f.out,f.assignment),"positive witness");stats.fullWitnessChecks++}
      else{assert(!sat(s.clauses,s.a),"negative gate control");stats.negativeGateControls++}
    }
  }
  // Ramp bound: each nonnegative integer path may increase by at most g.
  // For peak S and initial s0, sum above s0 >= sum_{j>=0} max(0,S-s0-j*g).
  for(let g=1;g<=4;g++)for(let S=0;S<=80;S++)for(let s0=0;s0<=S;s0++){
    let seq=[S],z=S;while(z>s0){z=Math.max(s0,z-g);seq.push(z)}
    const excess=seq.reduce((a,b)=>a+b-s0,0);assert(2*g*excess>=(S-s0)**2,"ramp");stats.rampChecks++;
  }
  return stats;
})(),null,2));
