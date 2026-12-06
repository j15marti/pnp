function transferCheck(){
let seed=123456789, counts={sources:0,expanded_memberships:0,trace_pairs:0,affine_pairs:0,transport_endpoints:0,path_controls:0};
function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
function ok(c,m){if(!c)throw Error(m)}
for(let n=1;n<=3;n++)for(let g=0;g<=3;g++)for(let rep=0;rep<40;rep++){
  let m=n+g, mask=(1<<m)-1;
  function form(k){return (rng()&((1<<k)-1))|((rng()&1)<<m)}
  const gates=Array.from({length:g},(_,i)=>[form(n+i),form(n+i)]), out=form(m);
  const val=(f,u)=>parity(f&(u|(1<<m)));
  let E=new Set(),groups=Array.from({length:1<<g},()=>[]),A=new Map(),B=new Map(),endpoints=[];
  for(let s=0;s<(1<<g);s++)for(let u=0;u<(1<<m);u++){
    if(!val(out,u))continue;
    let valid=true,choice=-1,term=true;
    for(let i=0;i<g;i++){
      const a=1^((u>>>(n+i))&1), b=val(gates[i][0],u)&val(gates[i][1],u);
      if(a===b){valid=false;if(a===1&&choice<0)choice=i}
      if(!((s>>>i)&1?a:b))term=false;
    }
    if(!term)continue;
    const id=(s<<m)|u;E.add(id);groups[s].push(u);
    if(valid){A.set(id,id);endpoints.push(id)}else{ok(choice>=0,"invalid trace branch");A.set(id,id^(1<<(m+choice)))}
  }
  let single=[];
  for(let s=0;s<groups.length;s++){
    const U=groups[s];if(U.length===1){single.push((s<<m)|U[0]);continue;}
    if(!U.length)continue;
    let d=U[0]^U[1];ok(d!==0,"kernel");for(let u of U)B.set((s<<m)|u,(s<<m)|(u^d));
  }
  for(let i=0;i<single.length;i+=2){
    let x=single[i],y=single[i+1]??x;B.set(x,y);B.set(y,x);
  }
  for(let id of E){ok(E.has(A.get(id))&&A.get(A.get(id))===id,"trace pairing");ok(E.has(B.get(id))&&B.get(B.get(id))===id,"affine pairing");counts.trace_pairs++;counts.affine_pairs++}
  let endpointSet=new Set(endpoints),P=new Map();
  for(let start of endpoints){
    let cur=start,step=0,side=1;
    while(true){
      let next=(side===1?B:A).get(cur);
      if(next===cur){P.set(start,side===1?start:cur);break;}
      cur=next;side^=1;ok(++step<=E.size+1,"alternating loop");
    }
    ok(endpointSet.has(P.get(start)),"endpoint membership");
  }
  let fixed=0;for(let start of endpoints){ok(P.get(P.get(start))===start,"endpoint involution");fixed+=Number(P.get(start)===start);counts.transport_endpoints++}
  ok(fixed===(endpoints.length&1),"transport parity");
  counts.sources++;counts.expanded_memberships+=E.size;
}
for(let m=1;m<=15;m++){
 const N=1<<m,A=x=>x===0||x===N-1?x:(x&1)?x+1:x-1,B=x=>x^1;
 let x=0,steps=0;
 while(x!==N-1){x=steps%2?A(x):B(x);steps++}
 ok(steps===N-1,"path length");counts.path_controls++;
}
return counts;
}
console.log(JSON.stringify(transferCheck(),null,2));
