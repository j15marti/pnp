function check(){
  let seed=20261204; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const holds=(C,E,v)=>C.every(([s,a,...ls])=>ls.some(b=>s===1?v[a]>v[b]:v[a]<v[b]))&&E.every(([a,b])=>v[a]<v[b]);
  function types(n,C){let t=Array(n).fill(0);for(let [s,a] of C){if(t[a]&&t[a]!==s)throw Error("mixed base");t[a]=s}return t}
  function orient(n,C,E){let t=types(n,C),u=t.map(s=>s===1),adj=Array.from({length:n},()=>[]),Q=[];for(let [a,b] of E)adj[a].push(b);for(let i=0;i<n;i++)if(u[i])Q.push(i);for(let j=0;j<Q.length;j++)for(let b of adj[Q[j]])if(!u[b]){u[b]=true;Q.push(b)}return t.some((s,i)=>s===-1&&u[i])?null:u}
  function rank(n,C){let watch=Array.from({length:n},()=>[]),p=Array(n).fill(0),r=Array(n).fill(1),seen=Array(C.length).fill(false),Q=[];C.forEach(([a,...ls],i)=>{p[a]++;for(let b of ls)watch[b].push(i)});for(let i=0;i<n;i++)if(!p[i])Q.push(i);for(let j=0;j<Q.length;j++){let b=Q[j];for(let i of watch[b])if(!seen[i]){seen[i]=true;let a=C[i][0];r[a]=Math.max(r[a],r[b]+1);if(--p[a]===0)Q.push(a)}}return Q.length===n?r:null}
  function solve(n,C,E){let u=orient(n,C,E);if(!u)return undefined;let A=[],D=[];for(let [s,...cl] of C)(s===1?A:D).push(cl);for(let [a,b] of E){if(!u[a])D.push([a,b]);else A.push([b,a])}let r=rank(n,A),s=rank(n,D);if(!r||!s)return null;let h=Math.max(...s),v=r.map((z,i)=>u[i]?z+h-1:h+1-s[i]);if(!holds(C,E,v))throw Error("bad reconstruction");return v}
  function brute(n,C,E){let v=Array(n),used=Array(n).fill(false);function go(i){if(i===n)return holds(C,E,v);for(let j=0;j<n;j++)if(!used[j]){used[j]=true;v[i]=j+1;if(go(i+1))return true;used[j]=false}return false}return go(0)}
  let stats={randomSystems:0,orientable:0,sat:0,unsat:0,nonadmittedSat:0,nonadmittedUnsat:0,labelChecks:0,bridgeAssignments:0,bridgeProjections:0,formulaControls:0,witnessChecks:0,deletedWitnessChecks:0,bench:[]};
  for(let trial=0;trial<1200;trial++){
    let n=3+rand(3),t=Array.from({length:n},()=>rand(3)-1),C=[],E=[];
    for(let j=0,m=rand(13);j<m;j++){let a=rand(n),b=rand(n),c=rand(n);if(t[a]&&a!==b&&a!==c&&b!==c)C.push([t[a],a,b,c])}
    for(let j=0,m=rand(9);j<m;j++){let a=rand(n),b=rand(n);if(a!==b)E.push([a,b])}
    let T=types(n,C),label=false;
    for(let mask=0;mask<1<<n;mask++){if(T.every((s,i)=>!s||((mask>>i)&1)===(s===1?1:0))&&E.every(([a,b])=>!((mask>>a)&1)||((mask>>b)&1)))label=true;stats.labelChecks++}
    let o=orient(n,C,E),v=solve(n,C,E),b=brute(n,C,E);
    if(label!==!!o)throw Error("orientation");
    stats.randomSystems++;
    if(o){stats.orientable++;if(!!v!==b)throw Error("decision");stats[b?"sat":"unsat"]++}
    else stats[b?"nonadmittedSat":"nonadmittedUnsat"]++;
  }
  // p occurs only as center of two proper clauses, with r>a and s<q enforced by paired clauses.
  let pairs=new Set();
  for(let a=1;a<=7;a++)for(let q=1;q<=7;q++)for(let p=1;p<=7;p++)for(let r=1;r<=7;r++)for(let z=1;z<=7;z++)for(let s=1;s<=7;s++)for(let w=1;w<=7;w++){
    stats.bridgeAssignments++;
    if((r>a||r>z)&&(z>a||z>r)&&(s<q||s<w)&&(w<q||w<s)&&(p>a||p>r)&&(p<q||p<s)){
      if(!(a<p&&p<q))throw Error("bridge soundness");pairs.add(a+","+q)
    }
  }
  for(let a=1;a<=7;a++)for(let q=1;q<=7;q++){if(pairs.has(a+","+q)!==(q-a>=2))throw Error("projection");stats.bridgeProjections++}
  for(let mask=0;mask<256;mask++){
    // indices: a=0,q=1,p=2,r=3,z=4,s=5,w=6; then positive/negative rails.
    let C=[[1,3,0,4],[1,4,0,3],[-1,5,1,6],[-1,6,1,5],[1,2,0,3],[-1,2,1,5]],F=[];
    for(let i=0;i<3;i++){C.push([1,0,7+2*i,8+2*i],[-1,1,7+2*i,8+2*i])}
    let n=13;
    for(let j=0;j<8;j++)if((mask>>j)&1){let ls=[0,1,2].map(i=>7+2*i+((j>>i)&1));F.push(ls);C.push([1,n,ls[0],ls[1]],[1,0,n,ls[2]]);n++}
    let v=[5,2,6,6,6,1,1,...Array(6).fill(3),...Array(n-13).fill(4)];
    if(!holds(C.filter((_,i)=>i!==5),[],v))throw Error("deleted witness");stats.deletedWitnessChecks++;
    for(let b=0;b<8;b++){
      let v=[3,5,4,4,4,4,4];for(let i=0;i<3;i++){let t=(b>>i)&1;v.push(t?1:6,t?6:1)}
      let sat=F.every(ls=>ls.some(i=>v[i]===1));for(let ls of F)v.push(v[ls[0]]===1||v[ls[1]]===1?2:7);
      if(holds(C,[],v)!==sat)throw Error("formula reconstruction");stats.witnessChecks++;
    }
    stats.formulaControls++;
  }
  // Honeycomb strict-edge reachability, identical directed sources; compare edge/event budget.
  for(let side of [4,8,16,32,64]){
    let n=side*side,E=[];for(let i=0;i<n;i++){let r=Math.floor(i/side),c=i%side;if(c+1<side)E.push([i,i+1]);if(r+1<side&&(r+c)%2===0)E.push([i,i+side])}
    let H=side,roots=Array.from({length:H},(_,i)=>i+side); // simultaneous roots, row 1
    const cap=1000000;
    function run(mode){let u=Array(n).fill(false),events=n+E.length+roots.length;for(let r of roots)u[r]=true;
      if(mode==="queue"){let adj=Array.from({length:n},()=>[]);for(let [a,b] of E){adj[a].push(b);events++}let Q=roots.slice();for(let j=0;j<Q.length;j++){events++;for(let b of adj[Q[j]]){events++;if(!u[b]){u[b]=true;Q.push(b)}}}}
      else{let list=mode==="scanReverse"?E.slice().reverse():E;let change=true;while(change){change=false;for(let [a,b] of list){if(++events>cap)return {events:cap,status:"CAP"};if(u[a]&&!u[b]){u[b]=true;change=true}}}}
      return {events,status:"DONE",reachable:u.filter(Boolean).length}
    }
    let q=run("queue"),f=run("scanForward"),r=run("scanReverse");if(q.status!=="DONE"||[f,r].some(a=>a.status==="DONE"&&a.reachable!==q.reachable))throw Error("benchmark");
    stats.bench.push({n,edges:E.length,hubs:H,queue:q,forward:f,reverse:r});
  }
  return stats;
}
console.log(JSON.stringify(check(),null,2));
