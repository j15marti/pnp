"use strict";
function check(){
 const count={globalProof:0,subsets:0,independent:0,cover:0,recovery:0,localWrong:0,oddCycle:0};
 function ok(x,msg){if(!x)throw Error(msg)}
 for(let y=0;y<4;y++)for(let w=0;w<4;w++){
  const M=2,R=2,q=3,P=M*R*(1<<q),dummy=P, V=[];
  for(let i=0;i<M;i++)for(let t=0;t<R;t++)for(let a=0;a<8;a++){
    let s=a&1,b0=(a>>1)&1,b1=(a>>2)&1,b=s?b1:b0;
    let valid=s===((y>>i)&1)?b===((w>>i)&1):b===t;
    V.push({i,t,a,s,valid});
  }
  const edge=(u,v)=>u!==v&&V[u].valid&&V[v].valid&&V[u].i===V[v].i&&(V[u].t===V[v].t||V[u].a!==V[v].a);
  // All global assignments to selector and two local proof bits in each block.
  for(let a=0;a<8;a++)for(let b=0;b<8;b++){
    let z=(a&1)|((b&1)<<1),correct=0;
    for(const v of V)if(v.valid&&v.a===(v.i?b:a))correct++;
    let err=((z^y)&1)+(((z^y)>>1)&1);
    ok(correct<=M*R-err*R/2,"global selector soundness"); count.globalProof++;
  }
  const sets=[];
  for(let i=0;i<M;i++){
    let ids=V.map((v,j)=>v.i===i&&v.valid?j:-1).filter(j=>j>=0),arr=[];
    for(let mask=0;mask<1<<ids.length;mask++){
      count.subsets++;
      let a=ids.filter((_,j)=>(mask>>j)&1);
      if(a.some((u,j)=>a.slice(j+1).some(v=>edge(u,v))))continue;
      count.independent++;
      let bit=a.some(j=>V[j].s===1)?1:0;
      ok(a.length<=R-(bit!==((y>>i)&1)?R/2:0),"block bound");arr.push(a);
    }
    sets.push(arr);
  }
  let max=0;
  for(const a of sets[0])for(const b of sets[1]){
    let omit=new Set([...a,...b]);max=Math.max(max,omit.size);
    let C=new Set(Array.from({length:P+1},(_,i)=>i).filter(i=>!omit.has(i)));
    let challenges=[[dummy]];
    for(let u=0;u<P;u++){if(!V[u].valid)challenges.push([u]);for(let v=u+1;v<P;v++)if(edge(u,v))challenges.push([u,v]);}
    let range=new Set(challenges.map(c=>c.find(j=>C.has(j))));
    ok(!range.has(undefined),"cover");count.cover++;
    // Image can be a subset of C; include singleton choices only for the actual graph.
    let omitted=V.map((v,j)=>range.has(j)?-1:j).filter(j=>j>=0);
    ok(omitted.every(j=>V[j].valid)&&!omitted.some((u,j)=>omitted.slice(j+1).some(v=>edge(u,v))),"actual image");
    let pred=0;for(let i=0;i<M;i++)if(omitted.some(j=>V[j].i===i&&V[j].s===1))pred|=1<<i;
    let err=((pred^y)&1)+(((pred^y)>>1)&1);
    ok(err*R<=2*(M*R-omitted.length),"decoder error");count.recovery++;
  }
  ok(max===M*R,"optimum");
  for(let i=0;i<M;i++)for(let t=0;t<R;t++){
    ok(V.some(v=>v.i===i&&v.t===t&&v.valid&&v.s!==((y>>i)&1)),"local wrong selector escape");
    count.localWrong++;
  }
 }
 for(let n of [3,5,7,9]){
   for(let mask=0;mask<1<<n;mask++){
     let sat=false;
     for(let a=0;a<1<<n&&!sat;a++){
       sat=true;for(let i=0;i<n;i++)if(((mask>>i)&1)&&(((a>>i)&1)===((a>>((i+1)%n))&1))){sat=false;break;}
     }
     ok(sat===(mask!==(1<<n)-1),"odd cycle");count.oddCycle++;
   }
 }
 return count;
}
console.log(JSON.stringify(check(),null,2));
