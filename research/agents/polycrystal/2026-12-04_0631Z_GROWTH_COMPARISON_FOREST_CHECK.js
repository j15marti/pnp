// Executed independent finite checker; local child enumeration, not the polynomial 2SAT implementation.
console.log(JSON.stringify((function main(){
 let seed=963100,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n},count=0,local=0;
 function check(b,m){if(!b)throw Error(m)}
 function sat(C,v){return C.every(([a,b,c,d])=>v[a]<v[b]||v[c]<v[d])}
 function enumerate(n,q,f){let v=Array(n).fill(1);function rec(i){if(i===n)return f(v);for(let j=1;j<=q;j++){v[i]=j;if(rec(i+1))return true}return false}return rec(0)}
 function treeDP(n,q,edges,C){
  let adj=Array.from({length:n},()=>[]);for(let [a,b] of edges){adj[a].push(b);adj[b].push(a)}
  let localC=Array.from({length:n},()=>[]);for(let cl of C){let z=cl.slice(0,2).find(j=>cl.slice(2).includes(j));localC[z].push(cl)}
  function solve(z,p){let ch=adj[z].filter(a=>a!==p),sub=ch.map(a=>solve(a,z)),D=new Set;
   for(let h=1;h<=q;h++)for(let sign of (p<0?[0]:[-1,0,1])){
    let v=Array(n).fill(0);v[z]=h;if(p>=0)v[p]=h+sign;
    function extend(i){if(i===ch.length)return sat(localC[z],v);let a=ch[i];for(let k=1;k<=q;k++){local++;if(sub[i].has(k+":"+Math.sign(h-k))){v[a]=k;if(extend(i+1))return true}}return false}
    if(extend(0))D.add(h+":"+sign);
   }return D;
  }return solve(0,-1).size>0;
 }
 for(let trial=0;trial<150;trial++){
  let n=3+rand(5),q=2+rand(2),ed=[],nb=Array.from({length:n},()=>[]);
  for(let i=1;i<n;i++){let p=trial%2?rand(i):0;ed.push([i,p]);nb[i].push(p);nb[p].push(i)}
  let C=[];for(let z=0;z<n;z++)if(nb[z].length>=2){let t=1+rand(6);for(let j=0;j<t;j++){let a=nb[z][rand(nb[z].length)],b;do{b=nb[z][rand(nb[z].length)]}while(a===b);let mode=rand(3);C.push(mode===0?[a,z,b,z]:mode===1?[z,a,z,b]:[a,z,z,b])}}
  check(treeDP(n,q,ed,C)===enumerate(n,q,v=>sat(C,v)),"forest DP");count++;
 }
 let R=[[1,2,0],[3,0,2],[2,3,1],[3,0,1],[1,0,3],[2,3,0],[3,1,0],[0,1,3],[0,2,1],[0,1,2]],A=R.map(([a,z,b])=>[a,z,z,b]),selected=new Set(["0,2","1,0","1,2","1,3","2,3","3,0"]);
 check(A.every(([a,b,c,d])=>selected.has([a,b].join())||selected.has([c,d].join())),"2SAT witness");
 check(!enumerate(4,4,v=>sat(A,v)),"cycle obstruction");
 let localIdentity=0,roundChecks=0;
 for(let x=1;x<=9;x++)for(let a=1;a<=x;a++)for(let z=1;z<=x;z++)for(let b=1;b<=x;b++){
  let feasible=false;for(let p=1;p<=x;p++)if((p>a||p>z)&&(p<z||p<b))feasible=true;
  check(feasible===(Math.min(a,z)+2<=Math.max(b,z)),"pivot extension");localIdentity++;
  if(feasible){let w=[a,z,b].map(k=>Math.ceil(k/2));check(w[0]<w[1]||w[1]<w[2],"rounding");roundChecks++}
 }
 return {forest_comparisons:count,local_extension_attempts:local,pivot_assignments:localIdentity,successful_rounding_checks:roundChecks,falsifier_full_domain_assignments:256};
})()));
