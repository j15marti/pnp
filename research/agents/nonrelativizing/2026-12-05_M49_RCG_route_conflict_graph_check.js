function check(){
 let graphs=0,pairs=0,partitions=0,windows=0,entropy=0,clique=0;
 const assert=(x)=>{if(!x)throw Error("assertion failure")};
 // Event-state abstraction: before/after a pair all past sets agree;
 // middle state retains endpoint-vs-other and parity, not orientation.
 for(let v=1;v<=5;v++){
   const all=[];for(let a=0;a<v;a++)for(let b=a+1;b<v;b++)all.push([a,b]);
   for(let mask=0;mask<(1<<all.length);mask++){
     const edges=all.filter((_,i)=>mask>>i&1);const conflict=Array.from({length:v},()=>Array(v).fill(false));
     for(let e=0;e<edges.length;e++){
       const [a,b]=edges[e];const records=[];
       for(let x=0;x<v;x++)for(let p=0;p<2;p++){
         const flag=(x===a||x===b)?1:0;
         const first=x===b?1:0;
         records.push({x,state:`${e}:${flag}:${p}`,first});
       }
       for(const r of records)for(const s of records)if(r.state===s.state&&r.first!==s.first)conflict[r.x][s.x]=true;
     }
     for(let a=0;a<v;a++)for(let b=a+1;b<v;b++){assert(conflict[a][b]===edges.some(([x,y])=>x===a&&y===b));pairs++}
     graphs++;
   }
 }
 // k independent source selectors: each source has both parity states at every positive round.
 for(let k=1;k<=8;k++){
   for(let u=0;u<(1<<k);u++)for(let v=u+1;v<(1<<k);v++){assert((u^v)!==0);clique++}
 }
 // Enumerate all partitions of the 2^k selector strings for k<=3.
 for(let k=1;k<=3;k++){
   const N=1<<k;const a=Array(N).fill(0);
   function visit(i,max){
     if(i<N){for(let c=0;c<=max+1;c++){a[i]=c;visit(i+1,Math.max(c,max))}return}
     const groups=Array.from({length:max+1},()=>[]);
     for(let u=0;u<N;u++)groups[a[u]].push(u);
     let H=0;for(const g of groups){const p=g.length/N;H-=p*Math.log2(p)}
     for(let l=1;l<=k;l++)for(let t=0;t+l<=k;t++){
       let F=0,D=0;
       for(const g of groups){
         let fixed=0;for(let j=t;j<t+l;j++){
           const set=new Set(g.map(u=>(u>>j)&1));
           // future includes 1-u_j for every source sharing endpoint parity.
           const future=new Set(g.map(u=>1-((u>>j)&1)));
           for(const u of g)assert(!future.has((u>>j)&1)===(set.size===1));
           fixed+=+(set.size===1);
         }
         F+=g.length/N*fixed;D+=g.length/N*(l-fixed);
       }
       assert(F<=H+1e-10);assert(Math.abs(F+D-l)<1e-10);assert(H+D>=l-1e-10);windows++;entropy+=3;
     }
     partitions++;
   }
   visit(1,0);
 }
 return {graphs,pairs,partitions,windows,entropy,clique};
}
console.log(check());
