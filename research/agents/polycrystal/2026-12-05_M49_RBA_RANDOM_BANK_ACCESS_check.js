// Exact finite controls for M49-RBA; Node.js
console.log((function checker(){
  let checks=0, cases=0, groups=0;
  function ok(x){if(!x)throw Error("failed at "+checks);checks++}
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
  const pop=x=>{let p=0;while(x){p++;x&=x-1}return p};
  const hash=(...xs)=>{let v=123456789;for(const x of xs){v=Math.imul(v^x,2654435761);v^=v>>>13}return v>>>0};
  for(const D of [3,4,5])for(const g of [1,2])for(const u of [0,1,2])for(const t of [0,1,2])for(let seed=1;seed<=6;seed++){
    const N=1<<D,G=1<<g,B=Array.from({length:N},(_,x)=>x).filter(x=>pop(x)<=t).length;
    const pre=(y,m)=>{let A=0,z=0,h=seed;const len=hash(seed,y)% (D+1);for(let j=0;j<len;j++){let a=hash(y,h,j)%D,b=(m>>a)&1;A|=1<<a;z|=b<<a;h=hash(h,b,a)}return {A,z,a:hash(y,h,seed)%G}};
    const dec=(a,m,y)=>{let h=hash(a,m,seed);for(let j=0;j<t;j++){let i=hash(h,j)%D;h=hash(h,(y>>i)&1,i)}return (h&1)?1:-1};
    const map=new Map();let raw=0,weighted=0,W=0,maxw=0,validMass=0;
    const weights=Array.from({length:N},(_,m)=>1+hash(m,seed)%4);for(const w of weights){W+=w;maxw=Math.max(maxw,w)}
    for(let y=0;y<N;y++)for(let m=0;m<N;m++){
      const q=pre(y,m);if(pop(q.A)>u)continue;let key=q.A*N+q.z;
      if(!map.has(key))map.set(key,{A:q.A,z:q.z,ys:new Map()});
      let v=map.get(key).ys;ok(!v.has(y)||v.get(y)===q.a);v.set(y,q.a);
      const z=dec(q.a,m,y)*(parity(m&y)?-1:1);raw+=z;weighted+=weights[m]*z;validMass+=weights[m];
    }
    let reconstructed=0,weightedRecon=0,massRecon=0;
    for(const {A,z,ys} of map.values()){
      let sumSq=0;
      for(let m=0;m<N;m++){
        let c=0;for(const [y,a] of ys){c+=dec(a,m,y)*(parity(m&y)?-1:1);if((m&A)===z){const q=pre(y,m);ok(q.A===A&&q.z===z&&q.a===a)}}
        sumSq+=c*c;
        if((m&A)===z){reconstructed+=c;weightedRecon+=weights[m]*c;massRecon+=weights[m]*ys.size}
      }
      ok(sumSq<=G*B*ys.size*N);groups++;
    }
    ok(reconstructed===raw&&weightedRecon===weighted&&massRecon===validMass);
    const NT=Array.from({length:N},(_,x)=>x).filter(x=>pop(x)<=u).reduce((s,x)=>s+(1<<pop(x)),0);
    ok(map.size<=NT);
    ok(weighted*weighted<=N*maxw*G*B*NT*validMass);
    ok(raw*raw<=N*N*N*G*B*NT);
    cases++;
  }
  return {cases,groups,checks};
})());
