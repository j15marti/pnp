function check(){
  let state=1392;const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>8)%n;};
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p;};
  const assert=(b,msg)=>{if(!b)throw Error(msg);};
  let biasChecks=0,seedChecks=0,protocolChecks=0,leafChecks=0,listChecks=0,policyChecks=0,budgetChecks=0;
  for(const [k,poly] of [[2,7],[3,11],[4,19],[5,37]]){
    const Q=1<<k;
    const mul=(a,b)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&Q)a^=poly;}return c;};
    for(let D=1;D<=Math.min(7,Q);D++){
      for(let y=1;y<(1<<D);y++){
        let roots=0,signed=0;
        for(let v=0;v<Q;v++){
          let p=0,t=1;
          for(let i=0;i<D;i++){if((y>>i)&1)p^=t;t=mul(t,v);}
          if(!p)roots++;
          for(let u=0;u<Q;u++){signed+=parity(u&p)?-1:1;seedChecks++;}
        }
        assert(roots<=D-1&&signed===roots*Q,"polynomial bias");biasChecks++;
      }
    }
  }
  // Full Walsh controls: random binary protocols with a fixed schedule per tree.
  for(let D=2;D<=7;D++){
    const M=1<<D;
    const chars=Array.from({length:M},(_,y)=>Array.from({length:M},(_,q)=>parity(y&q)?-1:1));
    for(let rep=0;rep<40;rep++){
      const a=1+rnd(3),b=1+rnd(3), schedule=[...Array(a).fill(0),...Array(b).fill(1)];
      for(let i=schedule.length-1;i>0;i--){const j=rnd(i+1);[schedule[i],schedule[j]]=[schedule[j],schedule[i]];}
      const leaves=[];
      function build(depth,qs){
        if(depth===schedule.length){
          const g=qs.map(()=>rnd(2)?1:-1);
          const h=chars.map(ch=>qs.reduce((s,q,i)=>s+ch[q]*g[i],0));
          const node={h,m:qs.length};leaves.push(node);return node;
        }
        if(schedule[depth]===0){
          const p=[[],[]];for(const q of qs)p[rnd(2)].push(q);
          return {type:0,children:p.map(z=>build(depth+1,z))};
        }
        return {type:1,children:[build(depth+1,qs),build(depth+1,qs)]};
      }
      const tree=build(0,Array.from({length:M},(_,i)=>i));
      const opt=(node,y)=>node.h?{score:node.h[y],leaves:[node]}:(()=>{
        const [l,r]=node.children.map(x=>opt(x,y));
        return node.type===0?{score:l.score+r.score,leaves:[...l.leaves,...r.leaves]}:(l.score>=r.score?l:r);
      })();
      for(let y=0;y<M;y++){
        const o=opt(tree,y);
        assert(o.leaves.length<=2**a&&o.leaves.reduce((s,l)=>s+l.m,0)===M,"policy partition");policyChecks++;
        for(const denom of [2,4,8]){
          if(o.score*denom>=M){
            assert(o.leaves.some(l=>l.m>0&&l.h[y]>0&&l.h[y]**2*denom**2*2**a>=M*l.m),"leaf witness");leafChecks++;
          }
        }
        protocolChecks++;
      }
      for(const l of leaves)if(l.m){
        for(const denom of [2,4,8]){
          const count=l.h.filter(h=>h>0&&h*h*denom**2*2**a>=M*l.m).length;
          assert(count<=denom**2*2**a,"orthogonal list");listChecks++;
        }
      }
    }
  }
  for(let D=32;D<2048;D++) {
    const h=Math.ceil(Math.log2(D+1))+15;
    assert(7680*(D+1)*2**(-h)<0.25,"union");budgetChecks++;
  }
  return {biasChecks,seedChecks,protocolChecks,leafChecks,listChecks,policyChecks,budgetChecks};
}
console.log(check());
