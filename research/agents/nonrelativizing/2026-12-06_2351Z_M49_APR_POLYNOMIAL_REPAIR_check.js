function main() {
  let checks=0, seed=0x4ac3be11;
  const stats={support:0,hybrid:0,joint:0};
  function ok(v,k){checks++;stats[k]++;if(!v)throw Error(k+" assertion "+checks)}
  function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  const wt=x=>{let c=0;while(x){x&=x-1;c++}return c}
  function degree(vals,k){
    let a=vals.slice(), d=0;
    for(let i=0;i<k;i++)for(let z=0;z<a.length;z++)if(z&(1<<i))a[z]^=a[z^(1<<i)];
    for(let z=0;z<a.length;z++)if(a[z])d=Math.max(d,wt(z));
    return d;
  }
  function maxSub(s,pred){
    let best=-1;
    for(let x=s;;x=(x-1)&s){if(pred(x)&&(best<0||wt(x)>wt(best)))best=x;if(x===0)break}
    return best;
  }
  for(let k=1;k<=4;k++){
    const m=1<<k;
    for(let code=1;code<(1<<m);code+=2){
      const a=Array.from({length:m},(_,z)=>(code>>>z)&1),d=degree(a,k);
      for(let s=0;s<m;s++){
        const x=maxSub(s,z=>a[z]===1);
        ok(x>=0&&wt(s)-wt(x)<=d,"support");
      }
    }
  }
  for(let it=0;it<1200;it++){
    const k=4+rnd(5),m=1<<k,r=1+rnd(2),q=1+rnd(2),L=rnd(3),fixed=it%3===0;
    const adv=Array.from({length:m},()=>rnd(1<<L));
    const queries=new Map();
    function get(key,kind){
      if(!queries.has(key)){
        if(kind==="m")queries.set(key,rnd(m));
        else{
          const deg=1+rnd(2), terms=Array.from({length:1+rnd(7)},()=>{let x=0;for(let j=0;j<deg;j++)x|=1<<rnd(k);return x});
          if(rnd(2))terms.push(0);
          queries.set(key,terms);
        }
      }
      return queries.get(key);
    }
    const ev=(terms,z)=>terms.reduce((a,t)=>a^Number((z&t)===t),0);
    function trace(z,forced){
      let key="", pol=[];
      function p(id){let terms=get(id,"p");pol.push(terms);key+="p"+ev(terms,forced?0:z)}
      if(fixed)p("fixed");
      key+="a"+adv[z]+";";
      for(let j=0;j<r;j++){
        if(!fixed)p(key+"P"+j);
        const base=key+"M"+j;
        let bits="";
        for(let i=0;i<q;i++)bits+=Number((z&get(base+":"+i,"m"))!==0);
        key+="m"+bits+";";
      }
      if(!fixed)p(key+"last");
      return {key,pol};
    }
    let fibers=new Map();
    for(let z=1;z<m;z++){
      let t=trace(z,false).key;
      if(!fibers.has(t))fibers.set(t,[]);
      fibers.get(t).push(z);
    }
    let outputs=new Map(),ell=0;
    for(const [t,ss] of fibers){
      let best=maxSub(0,()=>true),min=k+1;
      for(let a=1;a<m;a++)if(wt(a)<min&&ss.every(z=>(z&a)!==0)){best=a;min=wt(a)}
      outputs.set(t,best);ell=Math.max(ell,min);
      ok(ss.every(z=>(z&best)!==0),"hybrid");
    }
    const H=(1<<L)*Math.pow(q+1,r),D=fixed?2:2*(r+1);
    let s=m-1, seen=new Set(), all=[], steps=0;
    while(s){
      const t=trace(s,true);
      ok(!seen.has(t.key),"hybrid");seen.add(t.key);steps++;
      const a=outputs.get(t.key)||0;
      const active=(fixed||L===0)?t.pol:(all=all.concat(t.pol));
      const s2=maxSub(s&~a,z=>active.every(f=>ev(f,z)===ev(f,0)));
      ok(s2>=0&&wt(s)-wt(s2)<=ell+D*((fixed||L===0)?1:steps),"hybrid");
      ok(s2!==s,"hybrid");
      if(s2){
        const t2=trace(s2,true);
        if(t2.key===t.key)ok(false,"hybrid");
        if(!fixed&&L!==0)ok(!seen.has(t2.key),"hybrid");
      }
      s=s2;
      ok(steps<=H,"hybrid");
    }
    ok(k<=H*ell+D*((fixed||L===0)?H:H*(H+1)/2),"hybrid");
  }
  for(let it=0;it<4000;it++){
    const k=2+rnd(7),g=rnd(9),q=1+rnd(5),m=1<<k;
    const affine=(count)=>Array.from({length:count+1},()=>rnd(2));
    const gates=Array.from({length:g},(_,i)=>[affine(k+i),affine(k+i)]);
    const out=Array.from({length:q},()=>affine(k+g));
    const lin=(a,x)=>a.reduce((v,c,i)=>v^(c&(i===x.length?1:x[i])),0);
    const evalz=z=>{
      let x=Array.from({length:k},(_,i)=>(z>>i)&1);
      for(const [a,b] of gates)x.push(lin(a,x)&lin(b,x));
      return out.map(a=>lin(a,x)).join("");
    };
    let z0=evalz(0), vals=Array.from({length:m},(_,z)=>Number(evalz(z)===z0));
    ok(degree(vals,k)<=g+q,"joint");
    if(vals.reduce((a,b)=>a+b,0)===1)ok(g+q>=k,"joint");
  }
  return {checks,stats,failures:0};
}
console.log(JSON.stringify(main(),null,2));
