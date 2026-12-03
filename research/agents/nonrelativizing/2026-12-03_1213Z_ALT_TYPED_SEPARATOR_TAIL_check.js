"use strict";
function checkedRun(){
 let seed=0x6122026, counts={local:0,game:0,marks:0,clause:0,star:0,negative:0}, failures=0;
 function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function bit(x,i){return (x>>>i)&1}
 function check(ok){if(!ok){failures++;throw Error("mismatch "+JSON.stringify(counts))}}
 const vals=n=>Array.from({length:1<<n},(_,i)=>i);
 function parity(x){let r=0;while(x){r^=x&1;x>>>=1}return r}
 function satRow(c,x){return c.type==="A"?parity(x&c.mask)===c.rhs:c.lits.some(([i,b])=>bit(x,i)===b)}
 function satAll(cs,x,u){return cs.every(c=>!bit(c.on,u)||satRow(c,x))}
 function localUnsat(type,n,cs,u,fix=[]){
  const active=cs.filter(c=>bit(c.on,u)).concat(fix.map(([i,b])=>type==="A"?{type,mask:1<<i,rhs:b}:{type,lits:[[i,b]]}));
  const brute=!vals(n).some(x=>active.every(c=>satRow(c,x)));
  let cert=false;
  if(type==="A"){
    // Exhaustive F2 row-combination certificate for this finite test.
    for(let y=0;y<(1<<active.length);y++){let a=0,b=0;for(let i=0;i<active.length;i++)if(bit(y,i)){a^=active[i].mask;b^=active[i].rhs}if(a===0&&b===1){cert=true;break}}
  } else {
    if(active.some(c=>!c.lits.length))cert=true;
    const adj=Array.from({length:2*n},()=>[]);
    for(const c of active){if(!c.lits.length)continue;const [a,b]=c.lits[0], [d,e]=c.lits[c.lits.length-1];adj[2*a+(1-b)].push(2*d+e);adj[2*d+(1-e)].push(2*a+b)}
    function reach(a,b){const seen=new Set([a]),q=[a];for(let j=0;j<q.length;j++){if(q[j]===b)return true;for(const v of adj[q[j]])if(!seen.has(v)){seen.add(v);q.push(v)}}return false}
    cert ||= Array.from({length:n},(_,i)=>i).some(i=>reach(2*i,2*i+1)&&reach(2*i+1,2*i));
  }
  counts.local++;check(cert===brute);return cert;
 }
 function gen(type,n){return Array.from({length:rnd(6)},()=>{const on=rnd(16);return type==="A"?{type,on,mask:rnd(1<<n),rhs:rnd(2)}:{type,on,lits:Array.from({length:rnd(3)},()=>[rnd(n),rnd(2)])}})}
 function projection(x,ids){return ids.reduce((a,id,i)=>a|(bit(x,id)<<i),0)}
 for(const rootType of ["A","B"])for(let iter=0;iter<100;iter++){
  const s=rootType==="A"?1:2, childType=rootType==="A"?"B":"A", n=2*s+1;
  const root=gen(rootType,n),children=[gen(childType,s+1),gen(childType,s+1)];
  const ids=[Array.from({length:s},(_,i)=>i),Array.from({length:s},(_,i)=>s+i)];
  for(const u of vals(2)){
    const fullSat=vals(n+2).some(x=>satAll(root,x,u)&&children.every((cs,j)=>satAll(cs,projection(x,ids[j])|(bit(x,n+j)<<s),u)));
    const possible=children.map(cs=>vals(s).map(a=>localUnsat(childType,s+1,cs,u,Array.from({length:s},(_,i)=>[i,bit(a,i)]))));
    const mmax=1<<(1<<s);
    const allowed=possible.map(ps=>Array.from({length:mmax},(_,i)=>i).filter(m=>ps.every((uns,a)=>!bit(m,a)||uns)));
    let admitted=false;
    // Enumerate every admissible child marking menu (root mark forced).
    for(const m0 of allowed[0])for(const m1 of allowed[1]){
      const ext=root.slice();
      [m0,m1].forEach((m,j)=>{for(const a of vals(s))if(bit(m,a)){
        if(rootType==="A")ext.push({type:"A",on:15,mask:1<<ids[j][0],rhs:1-bit(a,0)});
        else ext.push({type:"B",on:15,lits:ids[j].map((id,i)=>[id,1-bit(a,i)])})
      }});
      const uns=localUnsat(rootType,n,ext,u);
      counts.marks++;if(uns){check(!fullSat);admitted=true}
    }
    counts.game++;check(admitted===!fullSat);
  }
 }
 for(const t of vals(3)){
  const direct=t!==0;
  const selectors=vals(3).some(s=>parity(s)===1&&(s&~t)===0);
  counts.clause++;check(direct===selectors);
 }
 for(let iter=0;iter<128;iter++){
  const cs=Array.from({length:1+rnd(3)},()=>Array.from({length:3},()=>[rnd(4),rnd(2)]));
  for(const u of vals(2)){
    const f=vals(2).some(v=>cs.every(c=>c.some(([i,b])=>bit(u|(v<<2),i)===b)));
    const g=vals(2+3*cs.length).some(t=>cs.every((c,j)=>{
      const s=(t>>>(2+3*j))&7;if(parity(s)!==1)return false;
      return c.every(([i,b],k)=>!bit(s,k)||bit(u|((t&3)<<2),i)===b)
    }));
    counts.star++;check(f===g);
  }
 }
 // Independent satisfiability does not imply shared compatibility.
 counts.negative++;check(localUnsat("A",1,[{type:"A",on:15,mask:1,rhs:1}],0)===false);
 counts.negative++;check(localUnsat("B",1,[{type:"B",on:15,lits:[[0,0]]}],0)===false);
 counts.negative++;check(localUnsat("A",1,[{type:"A",on:15,mask:1,rhs:1},{type:"A",on:15,mask:1,rhs:0}],0)===true);
 return {counts,failures};
}
console.log(JSON.stringify(checkedRun(), null, 2));
