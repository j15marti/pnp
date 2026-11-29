
// Exact original-owner violation energy in the abstract signed-NAE ring model.
// Each factor owns exactly three ternary nonzero tests; no duplicate cost is counted.
function pilot(n){
 const signs=Array(n).fill(1),ledger={leafWords:0,joinCandidates:0,updates:0,checkCandidates:0},values=[1,-1];
 const mod0=x=>x%3===0;
 function owner(x,y,z,q,s){return Number(mod0(x-s*y+z))+Number(mod0(x-s*y-z))+Number(mod0(1+x+q))}
 function leaf(i){let M=Array.from({length:2},()=>Array(2));for(let x=0;x<2;x++)for(let y=0;y<2;y++)for(const z of values)for(const q of values){ledger.leafWords++;let c=owner(values[x],values[y],z,q,signs[i]);if(!M[x][y]||c<M[x][y].cost)M[x][y]={cost:c,z,q,i}}return M}
 function join(A,B){let M=Array.from({length:2},()=>Array(2));for(let x=0;x<2;x++)for(let y=0;y<2;y++)for(let k=0;k<2;k++){ledger.joinCandidates++;let c=A[x][k].cost+B[k][y].cost;if(!M[x][y]||c<M[x][y].cost)M[x][y]={cost:c,k}}return M}
 function build(l,r){let t={l,r};if(r-l===1)t.M=leaf(l);else{let m=(l+r)>>1;t.L=build(l,m);t.R=build(m,r);t.M=join(t.L.M,t.R.M)}return t}
 function update(t,i){ledger.updates++;if(t.r-t.l===1)t.M=leaf(i);else{if(i<t.L.r)update(t.L,i);else update(t.R,i);t.M=join(t.L.M,t.R.M)}}
 let T=build(0,n),records=[];
 function check(){let x=T.M[0][0].cost<=T.M[1][1].cost?0:1,c=T.M[x][x].cost,actual=0,w=[];
  function walk(t,x,y){let a=t.M[x][y];if(!t.L){let cost=owner(values[x],values[y],a.z,a.q,signs[t.l]);actual+=cost;w.push([values[x],values[y],a.z,a.q]);return}walk(t.L,x,a.k);walk(t.R,a.k,y)}
  walk(T,x,x);for(let i=0;i<n;i++)if(w[i][1]!==w[(i+1)%n][0])throw Error("bad seam");
  let lower=signs.reduce((a,b)=>a*b,1)===1?0:1;
  // Independent full left-to-right energy DP, leaf functions enumerated again.
  let opt=Infinity;
  for(let start=0;start<2;start++){let cur=[Infinity,Infinity];cur[start]=0;
   for(let i=0;i<n;i++){let next=[Infinity,Infinity];for(let u=0;u<2;u++)for(let v=0;v<2;v++)for(const z of values)for(const q of values){ledger.checkCandidates++;next[v]=Math.min(next[v],cur[u]+owner(values[u],values[v],z,q,signs[i]))}cur=next}
   opt=Math.min(opt,cur[start])
  }
  if(c!==actual||c!==lower||c!==opt)throw Error("energy squeeze");records.push({minimum:c,lower,verified:actual,updateEvents:ledger.updates,joinCandidates:ledger.joinCandidates});
 }
 check();signs[n-1]*=-1;update(T,n-1);check();signs[0]*=-1;update(T,0);check();
 return {n,records,ledger}
}
function run(){return [2,4,8,16,32,64,128,256,512].map(pilot)}

console.log(JSON.stringify(run(),null,2));
