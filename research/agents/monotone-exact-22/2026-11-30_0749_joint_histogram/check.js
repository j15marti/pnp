function check(){
 let seed=82731, rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const ok=(a,msg)=>{if(!a)throw Error(msg)};
 const key=(e,t)=>e+","+t;
 const bin=(q,j)=>{let a=1n;for(let i=1;i<=j;i++)a=a*BigInt(q-i+1)/BigInt(i);return a};
 function strict(n,C){let p=Array(n).fill(0),q=p.slice(),s=new Set();for(let c of C){ok(c.length===3&&new Set(c.map(Math.abs)).size===3,"proper");let k=c.slice().sort((a,b)=>a-b).join(",");ok(!s.has(k),"duplicate");s.add(k);for(let l of c)(l>0?p:q)[Math.abs(l)-1]++}ok(p.every(x=>x===2)&&q.every(x=>x===2),"balance")}
 function make(n){for(let a=0;a<100000;a++){let L=[];for(let i=1;i<=n;i++)L.push(i,i,-i,-i);for(let i=L.length-1;i>0;i--){let j=rng(i+1);[L[i],L[j]]=[L[j],L[i]]}let C=[];for(let i=0;i<L.length;i+=3)C.push(L.slice(i,i+3));if(C.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(C.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===C.length)return C}throw Error("generation")}
 function stat(C,x){let e=0,t=0;for(let c of C){let j=0;for(let l of c)j+=+(((x>>(Math.abs(l)-1))&1)==+(l>0));e+=+(j===0);t+=+(j%2===0)}return [e,t]}
 function adj(n,C){let a=Array.from({length:n},()=>new Set());for(let c of C)for(let i of c)for(let j of c)if(Math.abs(i)!==Math.abs(j))a[Math.abs(i)-1].add(Math.abs(j)-1);ok(a.every(s=>s.size<=8),"degree");return a}
 function packs(n,C,x,st,free,A){let p=new Map();for(let i of free){let z=st[x^(1<<i)],y=st[x],k=key(z[0]-y[0],z[1]-y[1]);if(!p.has(k))p.set(k,[]);let v=p.get(k);if(v.every(j=>!A[i].has(j)))v.push(i)}return p}
 let rows=[],words=0,checks=0,subsetChecks=0,zeroMarks=0,linearMarks=0,rectangleMarks=0,guardedNo=0;
 for(let n of [6,9,12])for(let rep=0;rep<8;rep++){
  let C=make(n);strict(n,C);let A=adj(n,C),st=Array.from({length:1<<n},(_,x)=>stat(C,x));words+=st.length;
  let guard=rep%3===0?C[0].map(l=>[Math.abs(l)-1,+(l<0)]):rep%3===1?[[0,rep%2]]:[];
  let free=Array.from({length:n},(_,i)=>i).filter(i=>!guard.some(([j])=>i===j)),xs=st.map((_,x)=>x).filter(x=>guard.every(([i,b])=>((x>>i)&1)===b));
  let H=new Map();for(let x of xs){let k=key(...st[x]);H.set(k,(H.get(k)||0n)+1n)}
  if(!xs.some(x=>st[x][0]===0))guardedNo++;
  for(let K of [2n,3n,5n,BigInt(n)]){
   let marked=new Set();
   for(let x of xs){
    let [e,t]=st[x],p=packs(n,C,x,st,free,A),ar=[...p.entries()];
    for(let [d,v] of ar){let [u,w]=d.split(",").map(Number),q=v.length;
     if(u===0&&w===0&&2n**BigInt(q)>=K){marked.add(key(e,t));zeroMarks++}
     for(let j=0;j<=q;j++)if(bin(q,j)>=K){let k=key(e+j*u,t+j*w);marked.add(k);linearMarks++}
     // replay each selected subset, including nonzero directions
     for(let mask=0;mask<(1<<q);mask++){let z=x,b=0;for(let i=0;i<q;i++)if(mask>>i&1){z^=1<<v[i];b++}ok(key(...st[z])===key(e+b*u,t+b*w),"additive");subsetChecks++}
    }
    for(let a=0;a<ar.length;a++)for(let b=a+1;b<ar.length;b++){
     let [d,v]=ar[a],[f,w0]=ar[b],[u,w]=d.split(",").map(Number),[i,j]=f.split(",").map(Number);if(u*j-w*i===0)continue;
     let w1=w0.filter(h=>v.every(z=>!A[h].has(z)&&h!==z));
     for(let l=0;l<=v.length;l++)for(let m=0;m<=w1.length;m++)if(bin(v.length,l)*bin(w1.length,m)>=K){marked.add(key(e+l*u+m*i,t+l*w+m*j));rectangleMarks++}
    }
   }
   for(let k of marked){ok((H.get(k)||0n)>=K,"false cap mark");checks++}
   rows.push({n,rep,K:String(K),positive:H.size,rare:[...H.values()].filter(c=>c<K).length,marked:marked.size,unmarked:H.size-marked.size});
  }
 }
 // Growing paired proper balanced product controls; exact joint convolution, arbitrary fixed local pins.
 // Fixed six-variable seed, one arm pins all literals of a clause false, other pins the same coordinates to a SAT witness.
 let C=make(6);strict(6,C);let st=Array.from({length:64},(_,x)=>stat(C,x)),sat=st.findIndex(z=>z[0]===0);
 // This seed can be regenerated until satisfiable.
 while(sat<0){C=make(6);strict(6,C);st=Array.from({length:64},(_,x)=>stat(C,x));sat=st.findIndex(z=>z[0]===0)}
 let G=C[0].map(l=>Math.abs(l)-1),base=Array.from({length:64},(_,x)=>x),H0=(xs)=>{let h=new Map();for(let x of xs){let k=key(...st[x]);h.set(k,(h.get(k)||0n)+1n)}return h};
 let U=H0(base),Y=H0(base.filter(x=>G.every(i=>((x>>i)&1)===((sat>>i)&1)))),F=H0(base.filter(x=>C[0].every(l=>((x>>(Math.abs(l)-1))&1)===+(l<0))));
 function con(a,b){let c=new Map();for(let [x,v] of a){let [e,t]=x.split(",").map(Number);for(let [y,w] of b){let [f,s]=y.split(",").map(Number),k=key(e+f,t+s);c.set(k,(c.get(k)||0n)+v*w)}}return c}
 let grow=[],hy=Y,hf=F;
 for(let g=1;g<=128;g++){
  if(g>1){hy=con(hy,U);hf=con(hf,U)}
  if((g&(g-1))===0){let n=6*g,K=BigInt(n)**2n;for(let [label,H] of [["SAT",hy],["guarded UNSAT",hf]]){let min=Math.min(...[...H.keys()].map(k=>Number(k.split(",")[0]))),total=[...H.values()].reduce((a,b)=>a+b,0n);ok(total===2n**BigInt(n-3),"product total");ok(label==="SAT"?min===0:min>0,"labels");grow.push({n,label,min,bins:H.size,rare:[...H.values()].filter(z=>z<K).length,cap:String(K),totalBits:total.toString(2).length})}}
 }
 return {words,checks,subsetChecks,zeroMarks,linearMarks,rectangleMarks,guardedNo,rows,grow,seedClauses:C};
}

console.log(JSON.stringify(check(),null,2));
