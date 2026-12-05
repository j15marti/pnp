// M49-BCT exact finite controls; run with node. Product cases use product closure equivalence.
function main(){
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
 const even=Array.from({length:16},(_,i)=>i).filter(i=>pop(i)%2===0);
 const masks=n=>{let a=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++)a.push((1<<i)|(1<<j)|(1<<k));return a};
 const valid=(x,m)=>{for(let j=0;j<m;j++)if(pop((x>>>(4*j))&15)%2)return false;return true};
 function inspect(A,m,full=true){
   let mm=masks(4*m),ps=mm.map(z=>new Set(A.map(x=>x&z)));
   let outside=0,dirs=0,forcedCross=0;
   if(full)for(let y=0;y<2**(4*m);y++)if(!valid(y,m)){
     outside++;if(!mm.some((z,i)=>!ps[i].has(y&z)))return {ok:false,outside,dirs,forcedCross};
   }
   const P=Array.from({length:m},(_,j)=>new Set(A.map(x=>(x>>>(4*j))&15)));
   for(let x of A)for(let j=0;j<m;j++){
      let nc=0;
      for(let i=4*j;i<4*j+4;i++){
        let y=x^(1<<i);
        let ids=mm.filter((z,k)=>!ps[k].has(y&z));
        assert(ids.length>0,"missing critical");
        assert(ids.every(z=>z&(1<<i)),"not critical");
        dirs++;
        if(ids.every(z=>(z&~(15<<(4*j)))!==0)){nc++;forcedCross++;}
      }
      if(P[j].size===7)assert(nc>=2,"seven-point cross floor");
      if(P[j].size===8)assert(nc===4,"full cross floor");
   }
   assert(A.length<=6**m,"capacity");
   return {ok:true,outside,dirs,forcedCross};
 }
 function perm(a){if(!a.length)return [[]];return a.flatMap((x,i)=>perm(a.filter((_,k)=>i!==k)).map(v=>[x,...v]))}
 const pi=perm([0,1,2]), pj=perm([0,1,2,3]);
 let probabilityControls=0;
 for(let pat of [[],[[0,1]],[[0,1],[0,2]],[[1,0]],[[0,1],[1,0]],[[1,0],[1,1]],[[1,0],[2,0]]]){
   let count=0,total=0;
   for(let order of pi)for(let local of pj){
     total++;
     if(local.indexOf(0)===3)continue;
     if(pat.every(([b,i])=>b===0?local.indexOf(i)<local.indexOf(0):order.indexOf(b)<order.indexOf(0)))count++;
   }
   assert(count*24>=(pat.some(([b])=>b!==0)?3:2)*total,"probability floor");
   probabilityControls++;
 }
 let single=0,singleGood=0,max=0,equality=0,sets=[];
 for(let s=1;s<256;s++){
   let A=even.filter((_,i)=>s&(1<<i));
   let z=inspect(A,1);single++;sets.push({A,ok:z.ok});
   if(z.ok){singleGood++;max=Math.max(max,A.length);if(A.length===6){equality++;let missing=even.filter(v=>!A.includes(v));assert((missing[0]^missing[1])===15,"not antipodal");}}
 }
 assert(max===6&&equality===4,"single block optimum");
 let products=0,validProducts=0,maxProducts=0,equalProducts=0;
 for(let p of sets)for(let q of sets){
   products++;if(p.ok&&q.ok){validProducts++;let z=p.A.length*q.A.length;maxProducts=Math.max(maxProducts,z);if(z===36)equalProducts++;}
 }
 assert(maxProducts===36&&equalProducts===16,"product capacity");
 // Full projection witness, with helper block (a xor b, a xor b, 0, 0).
 const helper=even.map(x=>{let h=((x&1)^((x>>1)&1));return x|((h?3:0)<<4)});
 let helperFibers=0,critical=0,cross=0;
 for(let s=1;s<256;s++){
    let A=helper.filter((_,i)=>s&(1<<i));let z=inspect(A,2);
    assert(z.ok,"helper closure");helperFibers++;critical+=z.dirs;cross+=z.forcedCross;
 }
 // Explicit random coupled subsets of valid product or helper fibers.
 let seed=20261205,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 let sampled=0;
 for(let i=0;i<60;i++){
   let B=i%2?helper:even.filter(x=>x!==0&&x!==15).flatMap(x=>even.filter(y=>y!==0&&y!==15).map(y=>x|(y<<4)));
   if(i%3===0)B=B.flatMap(x=>even.filter(y=>y!==0&&y!==15).map(y=>x|(y<<8)));
   let A=B.filter(()=>rand()%5!==0);if(!A.length)A=[B[0]];
   let z=inspect(A,i%3===0?3:2);assert(z.ok,"sample closure");sampled++;critical+=z.dirs;cross+=z.forcedCross;
 }
 function span(a){let s=[0];for(let x of a)if(!s.includes(x))s=s.concat(s.map(y=>y^x));return s}
 function testLinear(H,extra){let D=span(H.concat(extra));let low=span(D.filter(x=>pop(x)<=3));return H.every(x=>low.includes(x))}
 let linearCandidates=0,linearMin=[];
 for(let m=1;m<=3;m++){
   let H=Array.from({length:m},(_,j)=>15<<(4*j)),low=Array.from({length:2**(4*m)-1},(_,i)=>i+1).filter(x=>pop(x)<=3);
   let min=m;
   if(testLinear(H,[]))min=0;linearCandidates++;
   if(m>1)for(let a of low){linearCandidates++;if(testLinear(H,[a]))min=Math.min(min,1);}
   if(m>2)for(let i=0;i<low.length;i++)for(let j=0;j<i;j++){linearCandidates++;if(testLinear(H,[low[i],low[j]]))min=Math.min(min,2);}
   assert(testLinear(H,Array.from({length:m},(_,j)=>1<<(4*j))),"linear upper");
   assert(min===m,"small linear optimum");linearMin.push(min);
 }
 // Randomized zero-summary strategy: select 3 of 4; probe 2, guess final.
 let randomized=0;
 for(let x of even)for(let y=0;y<16;y++)if(pop(y)%2){
    let hit=0;for(let p of pj){let ok=false;for(let i=0;i<2;i++)if((x^y)&(1<<p[i])){ok=true;break;}if(!ok)ok=!!((x^y)&(1<<p[2]));hit+=ok;}
    assert(hit*4>=3*pj.length,"bounded error");randomized++;
 }
 return {probabilityControls,single,singleGood,max,equality,products,validProducts,maxProducts,equalProducts,helperFibers,sampled,critical,cross,linearCandidates,linearMin,randomized,failures:0};
}
console.log(JSON.stringify(main(), null, 2));
