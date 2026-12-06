"use strict";
function main(){
 const counts={graphQueries:0,assignmentChecks:0,subsetSupportChecks:0,formalTelescopes:0,pathDecodes:0,rankRoundtrips:0,listControls:0,momentTrials:0}; 
 const ok=(b,msg)=>{if(!b)throw Error(msg)};
 const pc=x=>{let s=0;while(x){s+=x&1;x>>>=1}return s};
 const edges=n=>{let e=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)e.push([i,j]);return e};
 const dist=(n,e,s,t)=>{let d=Array(n).fill(-1),q=[s];d[s]=0;for(let i=0;i<q.length;i++){let u=q[i];for(let [a,b] of e){let v=a===u?b:b===u?a:-1;if(v>=0&&d[v]<0){d[v]=d[u]+1;q.push(v)}}}return d[t]};
 const perms=a=>a.length===0?[[]]:a.flatMap((v,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(p=>[v,...p]));
 const fact=n=>{let z=1;for(let i=2;i<=n;i++)z*=i;return z};
 const binom=(n,k)=>fact(n)/(fact(k)*fact(n-k));
 const rank=p=>{let r=0;for(let i=0;i<p.length;i++)r+=p.slice(i+1).filter(x=>x<p[i]).length*fact(p.length-i-1);return r};
 const unrank=(a,r)=>{let p=[];a=a.slice().sort((x,y)=>x-y);while(a.length){let z=fact(a.length-1),i=Math.floor(r/z);r%=z;p.push(a.splice(i,1)[0])}return p};
 const eq=(a,b)=>a.join(",")===b.join(",");
 for(let n=2;n<=5;n++){
  const E=edges(n);for(let m=0;m<2**E.length;m++){
   let e=E.filter((_,j)=>(m>>j)&1);
   for(let s=0;s<n;s++)for(let t=s+1;t<n;t++){
    let d=dist(n,e,s,t), sat=[], forced=0;
    for(let a=0;a<2**n;a++){
     let v=((a>>s)&1)===0&&((a>>t)&1)===1&&e.every(([i,j])=>((a>>i)&1)===((a>>j)&1));
     if(v)sat.push(a);
     counts.assignmentChecks++;
    }
    ok((sat.length>0)===(d<0),"root");
    if(d<0){for(let v=0;v<n;v++)if(dist(n,e,t,v)>=0)forced|=1<<v;ok(sat.includes(forced)&&sat.every(a=>(a&forced)===forced),"lex witness")}
    counts.graphQueries++;
    if(n<=4&&d>=0){
     let best=Infinity;
     for(let mask=0;mask<2**(e.length+2);mask++){
      let sub=e.filter((_,i)=>((mask>>i)&1)),ps=(mask>>e.length)&1,pt=(mask>>(e.length+1))&1;
      let unsat=true;
      for(let a=0;a<2**n;a++){
       if((!ps||!(a>>s&1))&&(!pt||(a>>t&1))&&sub.every(([i,j])=>(a>>i&1)===(a>>j&1))){unsat=false;break}
      }
      ok(unsat===!!(ps&&pt&&dist(n,sub,s,t)>=0),"support iff path");
      if(unsat)best=Math.min(best,pc(mask));counts.subsetSupportChecks++;
     }
     ok(best===d+2,"minimum support");
    }
   }
  }
 }
 for(let m=0;m<=7;m++){
  let P=perms(Array.from({length:m},(_,i)=>i+1)),t=m+1;
  for(let p of P){
   let path=[0,...p,t],e=path.slice(1).map((v,i)=>[path[i],v]);
   let coeff=1|(1<<0)|(1<<t); // use bit n for constant instead below
   coeff=(1<<(m+2))^(1<<0)^(1<<t);
   for(let [u,v] of e)coeff^=(1<<u)^(1<<v);
   ok(coeff===(1<<(m+2)),"formal GF2 telescoping");counts.formalTelescopes++;
   let S=new Set([0]),out=[];
   while(!S.has(t)){
    let crossing=e.filter(([u,v])=>S.has(u)!==S.has(v));
    ok(crossing.length===1,"unique cut");
    let [u,v]=crossing[0];let w=S.has(u)?v:u;out.push(w);S.add(w);
   }
   ok(eq(out,[...p,t]),"refuter decode");counts.pathDecodes++;
   for(let q=0;q<=m;q++){
    let pref=p.slice(0,q),suffix=p.slice(q),r=rank(suffix);
    ok(r<fact(m-q)&&eq(pref.concat(unrank(Array.from({length:m},(_,i)=>i+1).filter(v=>!pref.includes(v)),r)),p),"factorial cache");
    counts.rankRoundtrips++;
   }
  }
 }
 for(let m=0;m<=3;m++){
  let n=m+2,E=edges(n),P=perms(Array.from({length:m},(_,i)=>i+1));
  let pm=P.map(p=>{let a=[0,...p,n-1],z=0;for(let i=0;i<a.length-1;i++){let u=Math.min(a[i],a[i+1]),v=Math.max(a[i],a[i+1]);z|=1<<E.findIndex(([x,y])=>x===u&&y===v)}return z});
  for(let mask=0;mask<2**E.length;mask++){let k=pc(mask),num=pm.filter(z=>(z&mask)===z).length;ok(num===(k<n-1?0:num)&& (k<n-1||num<=binom(k,n-1)),"list bound");counts.listControls++}
 }
 let seed=49;
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 for(let trial=0;trial<1500;trial++){
  let m=3+rand(3),P=perms(Array.from({length:m},(_,i)=>i+1)),C=4,cl=[1,2,2],total=0;
  let enc=P.map(()=>Array.from({length:C},()=>[rand(C),rand(3)]));
  let policy=Array.from({length:C},()=>Array.from({length:3},()=>({offset:rand(m),stop:rand(m+1),pick:rand(P.length),restore:rand(C)})));
  for(let i=0;i<P.length;i++)for(let u=0;u<C;u++){
   let [v,z]=enc[i][u],d=policy[v][z],pos=[],val=[],at=d.offset;
   while(pos.length<d.stop){while(pos.includes(at))at=(at+1)%m;pos.push(at);val.push(P[i][at]);at=(at+val[val.length-1])%m}
   let matches=P.map((p,j)=>[p,j]).filter(([p])=>pos.every((a,k)=>p[a]===val[k]));
   ok(matches.length===fact(m-pos.length),"ambient factorial cylinder");
   let guess=matches[(d.pick+val.reduce((a,b)=>a+b,0))%matches.length][1];
   let restore=(d.restore+val.reduce((a,b)=>a+b,0))%C;
   if(guess===i&&restore===u)total+=fact(m-pos.length)*2**(2-cl[z]);
  }
  ok(total<=P.length*C*4,"catalytic moment");counts.momentTrials++;
 }
 return counts;
}
console.log(JSON.stringify(main(),null,2));
