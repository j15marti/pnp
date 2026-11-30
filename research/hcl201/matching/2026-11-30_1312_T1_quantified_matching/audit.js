function audit(){
 let seed=8154073;const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}, assert=x=>{if(!x)throw Error("mismatch")}, bit=(a,v)=>(a>>(v-1))&1, sat=(rows,a)=>rows.every(c=>c.some(l=>bit(a,Math.abs(l))===Number(l>0)));
 function evalQ(pre,pred,i=0,a=0){if(i===pre.length)return pred(a);let [v,e]=pre[i],r=evalQ(pre,pred,i+1,a),s=evalQ(pre,pred,i+1,a|(1<<(v-1)));return e?r||s:r&&s;}
 function rows(v){return Array.from({length:1+rnd(7)},()=>{let w=[...v];return Array.from({length:Math.min(3,w.length)},()=>w.splice(rnd(w.length),1)[0]*(rnd(2)?1:-1));});}
 let tests=0,yes=0,no=0,localWords=0,globalWords=0,causal=0;
 // 3 global universal bits; h=0,1,2 shared existential bits; two private per component.
 for(let j=0;j<300;j++){let h=j%3,H=Array.from({length:h},(_,i)=>4+i),E1=[6,7],E2=[8,9],U1=[1,2],U2=[2,3],groups=[{u:U1,e:E1,r:rows([...U1,...H,...E1])},{u:U2,e:E2,r:rows([...U2,...H,...E2])}];
  let pre=[...[1,2,3].map(v=>[v,false]),...[...H,...E1,...E2].map(v=>[v,true])],truth=evalQ(pre,a=>sat(groups.flatMap(g=>g.r),a));
  function pack(a,vs){return vs.reduce((z,v,i)=>z|(((a>>i)&1)<<(v-1)),0);}
  let terms=Array.from({length:1<<h},(_,a)=>groups.flatMap(g=>{let out=[];for(let u=0;u<(1<<g.u.length);u++){let possible=false;for(let e=0;e<(1<<g.e.length);e++){localWords++;if(sat(g.r,pack(a,H)|pack(u,g.u)|pack(e,g.e)))possible=true;}if(!possible)out.push([g.u,u]);}return out;}));
  let bad=false;for(let u=0;u<8;u++){globalWords++;let fail=terms.every(ts=>ts.some(([v,a])=>v.every((x,i)=>bit(u,x)===((a>>i)&1))));bad||=fail;}
  assert(truth===!bad);tests++;truth?yes++:no++;
 }
 // Shared x3 after universal x1 and before universal x2. Enumerate its four causal maps.
 for(let j=0;j<200;j++){let pre=[[1,false],[3,true],[2,false],[4,true],[5,true]],groups=[rows([1,2,3,4]),rows([1,2,3,5])],truth=evalQ(pre,a=>sat(groups.flat(),a)),candidate=false;
 for(let table=0;table<4;table++){let ok=groups.every((g,i)=>evalQ(pre.filter(([v])=>v!==3&&v!==5-i),a=>sat(g,a|(((table>>bit(a,1))&1)<<2))));candidate||=ok;}
 assert(truth===candidate);causal++;}
 // Disjoint local winning strategies may fail to agree on a shared existential.
 let g1=[[1,-2],[-1,2]],g2=[[1,2],[-1,-2]],p=[[1,false],[2,true]];
 assert(evalQ(p,a=>sat(g1,a))&&evalQ(p,a=>sat(g2,a))&&!evalQ(p,a=>sat(g1.concat(g2),a)));
 return {tests,yes,no,localWords,globalWords,causal,sharedConflict:1};
}
console.log(JSON.stringify(audit()));
