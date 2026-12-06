'use strict';
// M49-CQP finite controls; not an asymptotic proof or SAT benchmark.
function run() {
  const count = {widthClosedCNFs:0, isolationInequalities:0, exactPartitions:0, oneShotControls:0, adjacentControls:0, interactiveControls:0, badSetControls:0, gameControls:0, amplificationControls:0};
  function ok(b,msg){if(!b) throw Error(msg);}
  function pc(v){let n=0;while(v){v&=v-1;n++;}return n;}
  function parity(v){return pc(v)&1;}
  const pow2 = n => 2**n;
  // Width-s CNF closure: remove every cylinder of at most s variables
  // disjoint from the candidate model set. All model sets of s-CNFs
  // are exactly the fixed points of this closure.
  for(let D=1;D<=4;D++){
    const V=pow2(D), full=pow2(V)-1;
    for(let s=1;s<=D;s++){
      let cylinders=[];
      for(let m=0;m<V;m++) if(pc(m)===s){
        for(let a=0;a<V;a++) if((a&m)===a){
          let C=0;for(let x=0;x<V;x++)if((x&m)===a)C|=1<<x;
          cylinders.push(C);
        }
      }
      for(let U=0;U<=full;U++){
        let W=full;for(let C of cylinders)if((C&U)===0)W&=~C;
        if(W!==U)continue;
        count.widthClosedCNFs++;
        let hist=Array(D+1).fill(0);
        for(let x=0;x<V;x++)if(U&(1<<x)){
          let j=0;for(let k=0;k<D;k++)if(!(U&(1<<(x^(1<<k)))))j++;
          hist[j]++;
        }
        for(let j=D;j>=1;j--){
          const n=hist.slice(j).reduce((a,b)=>a+b,0);
          ok(BigInt(n)**BigInt(s)<=1n<<BigInt(s*D-j),"partial isolation bound");
          count.isolationInequalities++;
        }
      }
    }
    // Exact optimal adaptive separation depth for each pair of parity fibers.
    const E=[],O=[];for(let x=0;x<V;x++)(parity(x)?O:E).push(x);
    const Q=pow2(E.length), all=Q-1;
    const em=[],om=[];
    for(let j=0;j<D;j++){
      let a=0,b=0;E.forEach((x,i)=>{if(x&(1<<j))a|=1<<i;});O.forEach((x,i)=>{if(x&(1<<j))b|=1<<i;});
      em.push(a);om.push(b);
    }
    let memo=new Map();
    function sep(a,b){
      if(!a||!b)return 0;
      const key=a*Q+b;if(memo.has(key))return memo.get(key);
      let best=D;
      for(let j=0;j<D;j++){
        const a1=a&em[j],b1=b&om[j],a0=a^a1,b0=b^b1;
        if((a0===a&&b0===b)||(a1===a&&b1===b))continue;
        best=Math.min(best,1+Math.max(sep(a0,b0),sep(a1,b1)));
      }
      memo.set(key,best);return best;
    }
    ok(sep(all,all)===D,"no message parity");
    for(let A=0;A<Q;A++)for(let B=0;B<Q;B++){
      let s=Math.max(sep(A,B),sep(A,all^B),sep(all^A,B),sep(all^A,all^B));
      ok(2*s>=D,"one-bit messages exact tradeoff");
      count.exactPartitions++;
    }
    for(let bad=0;bad<=full;bad++)if(8*pc(bad)<=V){
      for(let b=0;b<2;b++){
        let good=0;
        for(let x=0;x<V;x++)if(parity(x)===b&&!(bad&(1<<x))){
          let g=0;for(let j=0;j<D;j++)if(!(bad&(1<<(x^(1<<j)))))g++;
          if(2*g>=D)good++;
        }
        ok(8*good>=V,"good sensitive vertices");
        count.badSetControls++;
      }
    }
  }
  // Exact upper construction: group parities, last parity inferred from claim.
  for(let D=1;D<=10;D++)for(let s=1;s<=D;s++){
    const G=Math.ceil(D/s), h=G-1, masks=Array.from({length:G},(_,i)=>((1<<Math.min(s,D-i*s))-1)<<(i*s));
    function encode(x){let m=0;for(let i=0;i<h;i++)m|=parity(x&masks[i])<<i;return m;}
    function expand(m,b){return m|((b^parity(m))<<h);}
    for(let x=0;x<pow2(D);x++){
      const b=parity(x), honest=expand(encode(x),b);
      for(let msg=0;msg<pow2(h);msg++){
        const fake=expand(msg,1-b), diff=honest^fake;
        ok(diff!==0,"opposite group totals");
        const j=Math.clz32(diff&-diff)^31;
        ok(j<G&&pc(masks[j])<=s&&parity(x&masks[j])===((honest>>j)&1),"one shot upper");
        count.oneShotControls++;
      }
      for(let j=0;j<D;j++){
        const y=x^(1<<j), diff=honest^expand(encode(y),1-b);
        ok(pc(diff)===1 && (masks[Math.clz32(diff)^31]&(1<<j))!==0,"adjacent pair");
        count.adjacentControls++;
      }
    }
  }
  // Interactive upper, enumerate all possible adversarial bit sequences.
  for(let D=1;D<=10;D++)for(let h=0;h<=Math.ceil(Math.log2(D));h++){
    const G=pow2(h), s=Math.ceil(D/G);
    const group=Array.from({length:G},(_,i)=>{let a=i*s,b=Math.min(D,(i+1)*s);return a>=D?0:((1<<b)-1)^((1<<a)-1);});
    function mask(a,b){let m=0;for(let i=a;i<b;i++)m|=group[i];return m;}
    for(let x=0;x<pow2(D);x++)for(let fake=0;fake<pow2(h);fake++){
      let b=parity(x), p=b, q=1-b, l=0,r=G;
      for(let k=0;k<h;k++){
        const mid=(l+r)>>1, trueLeft=parity(x&mask(l,mid)), falseLeft=(fake>>k)&1;
        if(trueLeft!==falseLeft){p=trueLeft;q=falseLeft;r=mid;}
        else{p^=trueLeft;q^=falseLeft;l=mid;}
        ok(p!==q&&p===parity(x&mask(l,r)),"mismatch invariant");
      }
      ok(r-l===1&&pc(group[l])<=s&&parity(x&group[l])===p&&p!==q,"interactive upper");
      count.interactiveControls++;
    }
  }
  for(let D=1;D<=10;D++)for(let x=0;x<pow2(D);x++){
    const f=a=>parity(x)^a;
    const R=(a,b)=>(b!==f(a))||(a===0&&b===1);
    const win=[0,1].filter(a=>[0,1].every(b=>R(a,b)));
    ok(win.length===parity(x)&&(!win.length||win[0]===0),"root");
    if(!win.length){
      for(let a=0;a<2;a++)ok([0,1].filter(b=>!R(a,b)).join(",")===String(a),"unique NO strategy");
    }
    count.gameControls++;
  }
  for(let h=0;h<=1000;h++){
    let T=Math.ceil(8*((h+1)*Math.LN2+Math.log(16)));if(!(T&1))T++;
    ok((h+1)*Math.LN2-T/8<=-Math.log(16)+1e-12,"amplification");
    count.amplificationControls++;
  }
  return {...count,assertionFailures:0};
}
console.log(JSON.stringify(run(),null,2));
