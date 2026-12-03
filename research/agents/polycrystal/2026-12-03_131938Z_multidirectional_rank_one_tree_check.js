// Deterministic local K3,3 character reconciliation; instrumented operation caps, not total bit work.
function main(){
 const CAP=1000000, masks=[7,13,10,3,12,1,2,4,8];
 let rng=41203; function rnd(n){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng%n}
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 function make(rad,planted){
   let xy=[[0,0]], par=[-1], map=new Map([["0,0",0]]),depth=[0];
   for(let i=0;i<xy.length;i++){if(depth[i]===rad)continue;let [x,y]=xy[i];for(let [a,b] of [[x-1,y],[x+1,y],[x,y+((x+y)%2===0?1:-1)]]){let k=a+","+b;if(!map.has(k)){map.set(k,xy.length);xy.push([a,b]);par.push(i);depth.push(depth[i]+1)}}}
   let next=0, blocks=[],edges=Array.from({length:xy.length},()=>[]), child=Array(xy.length).fill(0), clauses=[], plantedBits=[];
   for(let i=0;i<xy.length;i++){
     let ids=[];if(i===0)ids.push(next++);else {let p=par[i], shared=blocks[p].ids[1+child[p]++];ids.push(shared);edges[p].push([i,shared]);edges[i].push([p,shared])}
     while(ids.length<4)ids.push(next++);
     for(let k of ids)if(plantedBits[k]===undefined)plantedBits[k]=rnd(2);
     let pattern=ids.reduce((s,k,j)=>s|(plantedBits[k]<<j),0);
     let terms=masks.map(m=>({m,b:planted?parity(m&pattern):rnd(2),w:1+rnd(3)}));
     blocks.push({ids,terms});
   }
   const semantic=next;
   for(let {ids,terms} of blocks)for(let {m,b,w} of terms){
      let vs=ids.filter((_,j)=>m&(1<<j)), d=vs.length, pads=Array.from({length:3-d},()=>next++);
      for(let a=0;a<(1<<d);a++)if(parity(a)!==b)for(let p=0;p<(1<<pads.length);p++){
         let lits=[...vs.map((v,j)=>(a&(1<<j))?-(v+1):v+1),...pads.map((v,j)=>(p&(1<<j))?-(v+1):v+1)];
         for(let z=0;z<w;z++)clauses.push(lits);
      }
   }
   return {blocks,edges,clauses,semantic,next,depth};
 }
 function run(F,mode,root=0){
   let work=0, best=Infinity,witness=null;
   function charge(k=1){work+=k;if(work>CAP)throw Error("CAP")}
   function verify(bits){let cost=0;for(let c of F.clauses){charge(3);if(!c.some(l=>Boolean(bits[Math.abs(l)-1]||0)===(l>0)))cost++}if(cost!==best)throw Error("source mismatch "+cost+" "+best)}
   try {
     charge(F.clauses.length*3+F.blocks.length*9); // charge source storage/literal visits, not all generator operations
     if(mode==="enum"){
       let bits=new Uint8Array(F.semantic);
       function visit(k){charge();if(k===bits.length){let e=0;for(let {ids,terms} of F.blocks){let a=ids.reduce((s,v,j)=>s|(bits[v]<<j),0);for(let t of terms){charge();if(parity(t.m&a)!==t.b)e+=t.w}}if(e<best){best=e;witness=bits.slice()}return}bits[k]=0;visit(k+1);bits[k]=1;visit(k+1)}
       visit(0);
     } else {
       let order=[root], parent=Array(F.blocks.length).fill(-2), pin=Array(F.blocks.length);parent[root]=-1;
       for(let i=0;i<order.length;i++)for(let [v,s] of F.edges[order[i]]){charge();if(parent[v]===-2){parent[v]=order[i];pin[v]=s;order.push(v)}}
       let msg=[], choice=[];
       for(let i of order.slice().reverse()){
         let {ids,terms}=F.blocks[i];msg[i]=[Infinity,Infinity];choice[i]=[-1,-1];
         for(let a=0;a<16;a++){
           let cost=0;for(let t of terms){charge();if(parity(t.m&a)!==t.b)cost+=t.w}
           for(let [v,s] of F.edges[i])if(parent[v]===i){charge();cost+=msg[v][(a>>ids.indexOf(s))&1]}
           let q=parent[i]===-1?0:(a>>ids.indexOf(pin[i]))&1;
           if(cost<msg[i][q]){msg[i][q]=cost;choice[i][q]=a}
         }
       }
       best=msg[root][0];witness=new Uint8Array(F.semantic);let known=new Set();
       for(let i of order){let {ids}=F.blocks[i], q=parent[i]===-1?0:witness[pin[i]],a=choice[i][q];for(let j=0;j<4;j++){charge();let v=ids[j],b=(a>>j)&1;if(known.has(v)&&witness[v]!==b)throw Error("glue");known.add(v);witness[v]=b}}
     }
     verify(witness);return {status:"complete",work,min:best};
   } catch(e){if(e.message!=="CAP")throw e;return {status:"cap",work}}
 }
 let output=[];
 for(let r of [0,1,2,3,5,10,20])for(let planted of [true,false]){
   let F=make(r,planted), a=run(F,"dp",0), b=run(F,"dp",F.blocks.length-1), c=run(F,"enum");
   if(a.status==="complete"&&b.status==="complete"&&a.min!==b.min)throw Error("reroot");
   if(a.status==="complete"&&c.status==="complete"&&a.min!==c.min)throw Error("enum");
   if(planted&&a.status==="complete"&&a.min!==0)throw Error("planted");
   output.push({r,planted,blocks:F.blocks.length,variables:F.semantic,clauses:F.clauses.length,a,b,c});
 }
 return output;
}
console.log(JSON.stringify(main(),null,2));
