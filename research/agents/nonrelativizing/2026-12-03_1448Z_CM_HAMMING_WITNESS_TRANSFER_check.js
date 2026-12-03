/* Finite controls only; run with Node.js. */
console.log(JSON.stringify((function(){
  const stats={pairOracleChecks:0,selectedCircuitChecks:0,balancedTemplates:0,variableBalanceChecks:0,sourceWordFlipChecks:0,fullWitnessChecks:0,negativeFixedWitnessChecks:0};
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
  const val=(l,a)=>l>0?!!a[l]:!a[-l];
  const sat=(cs,a)=>cs.every(c=>c.some(l=>val(l,a)));
  const hd=(a,b)=>a.reduce((s,v,k)=>s+(v!==b[k]),0);
  function truth(x,r){for(let i=0;i<x.length;i++)for(let j=i+1;j<x.length;j++)if(hd(x[i],x[j])<=r)return true;return false;}
  function ordinary(x,i,j,r){
    const n=x.length,b=x[0].length,k=Math.log2(n),clauses=[],a=[false],fresh=v=>(a.push(!!v),a.length-1);
    const zeros=[fresh(false),fresh(false),fresh(false)];
    function add(c){let d=[...new Set(c)];if(d.some(l=>d.includes(-l)))return;for(const z of zeros){if(d.length===3)break;if(!d.includes(z)&&!d.includes(-z))d.push(z)}assert(d.length===3,"pad");clauses.push(d)}
    const lanes=x.map(row=>row.map(v=>{const z=fresh(v);add([v?z:-z]);return z}));
    for(let q=1;q<8;q++)clauses.push(zeros.map((z,t)=>(q>>t)&1?-z:z));
    const s=Array.from({length:k},(_,t)=>fresh((i>>t)&1));
    const t=Array.from({length:k},(_,u)=>fresh((j>>u)&1));
    function gate(f,inputs){const y=fresh(f(...inputs.map(v=>a[v])));for(let mask=0;mask<(1<<inputs.length);mask++){const bits=inputs.map((_,h)=>!!((mask>>h)&1));add([...inputs.map((v,h)=>bits[h]?-v:v),f(...bits)?y:-y])}return y;}
    const AND=(a,b)=>gate((a,b)=>a&&b,[a,b]),OR=(a,b)=>gate((a,b)=>a||b,[a,b]),XOR=(a,b)=>gate((a,b)=>a!==b,[a,b]);
    function mux(s,u,v){const y=fresh(a[s]?a[v]:a[u]);add([s,-u,y]);add([s,u,-y]);add([-s,-v,y]);add([-s,v,-y]);return y;}
    function select(sel){let v=lanes.map(row=>row.slice());for(const z of sel){const next=[];for(let l=0;l<v.length;l+=2)next.push(v[l].map((u,h)=>mux(z,u,v[l+1][h])));v=next}return v[0];}
    const u=select(s),v=select(t);
    assert(u.every((z,h)=>a[z]===!!x[i][h])&&v.every((z,h)=>a[z]===!!x[j][h]),"mux");
    const different=s.map((z,h)=>XOR(z,t[h])).reduce(OR);
    const dist=u.map((z,h)=>XOR(z,v[h]));
    for(let h=1;h<b;h++)for(let l=h;l>0;l--){const aa=dist[l-1],bb=dist[l];dist[l-1]=OR(aa,bb);dist[l]=AND(aa,bb)}
    assert(dist.every((z,h)=>a[z]===(h<hd(x[i],x[j]))),"distance");
    assert(sat(clauses,a),"internal circuit clauses");
    add([different]);add([-dist[r]]);
    assert(sat(clauses,a)===(i!==j&&hd(x[i],x[j])<=r),"fixed selector");
    stats.selectedCircuitChecks++;
    return {clauses,a,pins:n*b,b,n};
  }
  function balanced(src){
    const {clauses,a:values,pins,b,n}=src;let av=values.slice(),nv=av.length-1;
    const ov=v=>(av[++nv]=!!v,nv),ref=ov(false),nae=[];
    for(const [u,v,w] of clauses){let tv=false;for(const z of [false,true])if(new Set([val(u,av),val(v,av),z]).size===2&&new Set([!z,val(w,av),false]).size===2){tv=z;break}const t=ov(tv);nae.push([u,v,t],[-t,w,ref])}
    const count=nv;for(let i=1;i<=count;i++)nae.push([i,i,-i],[i,i,-i]);
    const order=Array.from({length:pins},(_,i)=>2*i),used=new Set(order);
    for(let i=0;i<nae.length;i++)if(!used.has(i))order.push(i);
    const out=[],assignment=[false],groups=Array.from({length:nv+1},()=>[]),fresh=v=>(assignment.push(!!v),assignment.length-1);
    for(const idx of order){const c=nae[idx].map(l=>{const z=fresh(av[Math.abs(l)]);groups[Math.abs(l)].push(z);return l>0?z:-z});out.push(c,c.map(l=>-l))}
    const impl=[];for(const list of groups.slice(1)){assert(list.length>=2,"cycle");for(let i=0;i<list.length;i++)impl.push([-list[i],list[(i+1)%list.length]])}
    function enforcer(l0,l1,l2){let c0=null;for(let j=0;j<8;j++){const [a,b,c]=[0,1,2].map(k=>!!((j>>k)&1));if((val(l0,assignment)||!a||b)&&(val(l1,assignment)||!b||c)&&(val(l2,assignment)||a||!c)&&(a||b||c)&&(!a||!b||!c)){c0=[a,b,c];break}}assert(c0,"enforcer");const A=fresh(c0[0]),B=fresh(c0[1]),C=fresh(c0[2]);out.push([l0,-A,B],[l1,-B,C],[l2,A,-C],[A,B,C],[-A,-B,-C])}
    assert(impl.length%2===0,"paired");
    for(let i=0;i<impl.length;i+=2){const a=fresh(true),y=fresh(false);out.push([...impl[i],-a],[...impl[i+1],-a]);enforcer(a,y,y);enforcer(a,-y,-y)}
    const counts=Array.from({length:assignment.length},()=>[0,0]);
    for(const c of out){assert(c.length===3&&new Set(c.map(Math.abs)).size===3,"distinct");for(const l of c)counts[Math.abs(l)][l<0?1:0]++}
    for(const [p,m] of counts.slice(1)){assert(p===2&&m===2,"balance");stats.variableBalanceChecks++}
    const w=6*b;let signs=out.flat().map(l=>l<0?"1":"0").join("");while(signs.length%w)signs+="0";
    const words=[];for(let i=0;i<signs.length;i+=w)words.push(signs.slice(i,i+w));
    const ids=out.flat().map(Math.abs).join(",");
    stats.balancedTemplates++;
    assert(sat(out,assignment)===sat(clauses,values),"fixed witness balance projection");
    return {out,assignment,words,ids};
  }
  const bits=(v,b)=>Array.from({length:b},(_,i)=>(v>>i)&1);
  for(const [n,b] of [[2,3],[4,2]]){
    for(let code=0;code<2**(n*b);code++){
      const x=Array.from({length:n},(_,i)=>bits(code>>(i*b),b));
      for(let r=0;r<b;r++){
        let exists=false;
        for(let i=0;i<n;i++)for(let j=0;j<n;j++){
          const z=ordinary(x,i,j,r);
          exists ||= sat(z.clauses,z.a);
        }
        assert(exists===truth(x,r),"existential semantics");
        stats.pairOracleChecks++;
      }
    }
  }
  for(const n of [2,4,8]){
    const b=8*Math.log2(n)+1,r=Math.floor(b/8);
    const base=Array.from({length:n},(_,i)=>Array.from({length:b},(_,j)=>((i>>(j%Math.log2(n)))&1)));
    base[1]=base[0].slice();
    const f0=balanced(ordinary(base,0,1,r));assert(sat(f0.out,f0.assignment),"full witness");stats.fullWitnessChecks++;
    for(let i=0;i<n;i++)for(const j of [0,b-1]){
      const x=base.map(v=>v.slice());x[i][j]^=1;
      const a=ordinary(x,0,1,r),f=balanced(a);
      assert(f.ids===f0.ids&&f.words.length===f0.words.length,"fixed structure");
      const dif=f.words.map((w,h)=>w===f0.words[h]?-1:h).filter(h=>h>=0);
      assert(dif.length===1&&dif[0]===i,"one word");
      assert([...f.words[i]].filter((v,h)=>v!==f0.words[i][h]).length===2,"two signs");
      stats.sourceWordFlipChecks++;
      if(sat(a.clauses,a.a)){assert(sat(f.out,f.assignment),"full witness");stats.fullWitnessChecks++}
    }
    const neg=base.map((_,i)=>Array.from({length:b},(_,j)=>(i>>(j%Math.log2(n)))&1));
    assert(!truth(neg,r),"far control");
    const f=balanced(ordinary(neg,0,1,r));assert(!sat(f.out,f.assignment),"negative fixed-selector witness");stats.negativeFixedWitnessChecks++;
  }
  return stats;
})(),null,2));
