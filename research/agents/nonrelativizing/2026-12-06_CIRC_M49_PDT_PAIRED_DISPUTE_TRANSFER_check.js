// CIRC-M49-PDT checker. Node.js; exact integers, no dependencies.
function checker(){
  let paths=0,winning=0,affine=0,list=0,loss=0,tests=0;
  const assert=(x)=>{if(!x)throw Error("assertion failed")};
  const sum=(y,l,r)=>y.slice(l,r).reduce((a,b)=>a+b,0);
  const legal=(u,v,parent,K,h)=>u>=0&&v>=0&&u<=Math.min(K,h)&&v<=Math.min(K,h)&&Math.min(K,u+v)===parent;
  const pick=(a,b,sg)=>sg===1?(a[0]>b[0]?0:a[1]>b[1]?1:-1):(b[0]>a[0]?0:b[1]>a[1]?1:-1);
  for(let m=1;m<=3;m++){
    const N=1<<m,D=2*N;
    for(let mask=0;mask<(1<<N);mask++){
      const y=Array.from({length:D},(_,j)=>((mask>>(j>>1))&1)^(j&1));
      for(let i=0;i<N;i++)for(const sg of [1,-1]){
        const K=sg===1?N:N+1, opp=y.slice(); opp[2*i]=opp[2*i+1]=sg===1?0:1;
        const visit=(lo,size,parent,output)=>{
          if(size===1){paths++;if(parent===y[lo]){winning++;assert((lo>>1)===i);assert(output===y[2*i]);}return;}
          const h=size/2,b=[sum(opp,lo,lo+h),sum(opp,lo+h,lo+size)];
          for(let u=0;u<=Math.min(K,h);u++)for(let v=0;v<=Math.min(K,h);v++){
            if(!legal(u,v,parent,K,h))continue;
            const j=pick([u,v],b,sg);assert(j>=0);
            visit(lo+j*h,h,j?v:u,size===2?u:output);
          }
        };
        visit(0,D,N,-1);
        // At ancestors of target, fake counts are public constants differing by one;
        // changing target bit only switches these two constants.
        for(let size=D;size>2;size/=2){
          const lo=Math.floor(2*i/size)*size,h=size/2,j=(2*i>=lo+h)?1:0;
          for(let a=0;a<2;a++){assert(sum(opp,lo+a*h,lo+(a+1)*h)===h/2+(a===j?-sg:0));affine++;}
        }
        // Each policy here selects legal child pairs adaptively from a history hash.
        // Include truthful policy and 5 generated noncanonical policies.
        for(let seed=-1;seed<5;seed++){
          function pol(lo,size,parent,hash){
            const h=size/2;
            if(seed===-1)return [sum(y,lo,lo+h),sum(y,lo+h,lo+size)];
            const opts=[];for(let u=0;u<=Math.min(K,h);u++)for(let v=0;v<=Math.min(K,h);v++)if(legal(u,v,parent,K,h))opts.push([u,v]);
            return opts.length?opts[((Math.imul(hash^seed,1664525)>>>0)+lo+size)%opts.length]:[0,0];
          }
          function advance(hash,a,b,j){return (Math.imul(hash,31)+7*a[0]+11*a[1]+13*b[0]+17*b[1]+j)|0}
          function forced(){
            let lo=0,size=D,parent=N,hash=seed+11;
            for(;;){
              const a=pol(lo,size,parent,hash);
              if(size===2)return a[0]&1;
              const h=size/2,j=2*i>=lo+h?1:0,b=[h/2,h/2];b[j]-=sg;
              hash=advance(hash,a,b,j);parent=a[j];lo+=j*h;size=h;
            }
          }
          // Public fake transcript generator. Only off-target final pair is ambiguous.
          function replay(guess){
            let lo=0,size=D,parent=N,hash=seed+11;
            while(size>1){
              const h=size/2,a=pol(lo,size,parent,hash);
              let b;
              if(size===2)b=(lo===2*i)?[sg===1?0:1,sg===1?0:1]:[guess,1-guess];
              else {b=[h/2,h/2]; if(2*i>=lo&&2*i<lo+size)b[2*i>=lo+h?1:0]-=sg;}
              if(!legal(a[0],a[1],parent,K,h))return false;
              const j=pick(a,b,sg);if(j<0)return false;
              hash=advance(hash,a,b,j);parent=a[j];lo+=j*h;size=h;
            }
            return parent===y[lo];
          }
          const bit=forced();tests++;
          if(seed===-1)assert(bit===y[2*i]);
          if(bit!==y[2*i]){list++;assert(!replay(0)||!replay(1));loss++;}
        }
      }
    }
  }
  return {paths,winning,affine,adaptivePolicyTests:tests,listMismatchCases:list,listAssertions:loss};
}
console.log(JSON.stringify(checker(),null,2));
