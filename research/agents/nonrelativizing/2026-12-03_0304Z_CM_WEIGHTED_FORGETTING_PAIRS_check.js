console.log(JSON.stringify((function main(){
  const out={exhaustive_labelings:0,seeded_labelings:0,forgetting_pair_checks:0,high_stage_checks:0,multi_stage_controls:0,hybrid_rejections:0};
  function assert(ok,msg){if(!ok)throw Error(msg)}
  function dichotomy(r,labels){
    const B=Math.floor(r/2), seen=new Map();
    for(let j=B;j<=r;j++) {
      seen.clear();
      for(let p=0;p<2**j;p++){
        const s=labels[j][p];if(s.length>=B)continue;
        if(seen.has(s)) return {kind:"pair",j,p:seen.get(s),q:p};
        seen.set(s,p);
      }
    }
    for(let p=0;p<2**r;p++){
      let cm=0;
      for(let j=B;j<=r;j++)cm+=labels[j][p>>(r-j)].length;
      if(cm>=B*(r-B))return {kind:"high",p,cm};
    }
    throw Error("dichotomy failed");
  }
  for(const r of [2,3]){
    const nodes=2**(r+1)-2;
    for(let mask=0;mask<2**nodes;mask++){
      const labels=[[]];let i=0;
      for(let j=1;j<=r;j++)labels[j]=Array.from({length:2**j},()=>mask&(1<<i++)?"":"11");
      const d=dichotomy(r,labels);out.exhaustive_labelings++;
      if(d.kind==="high")out.high_stage_checks++;
    }
  }
  let rng=17;const rand=n=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng%n};
  for(let r=4;r<=8;r++){
    const B=Math.floor(r/2), low=Array.from({length:2**B-1},(_,i)=>(i+1).toString(2).slice(1));
    for(let z=0;z<1200;z++){
      const labels=[[]];
      for(let j=1;j<=r;j++){
        const used=new Set();
        labels[j]=Array.from({length:2**j},(_,i)=>{
          const a=rand(low.length+1),s=low[a];
          if(s===undefined||(z%2===0&&used.has(s)))return "1".repeat(B)+i.toString(2);
          used.add(s);return s;
        });
      }
      const d=dichotomy(r,labels);out.seeded_labelings++;if(d.kind==="high")out.high_stage_checks++;
    }
  }
  // All adaptive depth-2 address trees on six bits, all pairs of distinct leaves.
  for(let root=0;root<6;root++)for(let a=0;a<6;a++)if(a!==root)for(let b=0;b<6;b++)if(b!==root){
    const leaves=Array.from({length:4},(_,i)=>new Map([[root,i>>1],[i>>1?b:a,i&1]]));
    const leaf=x=>2*x[root]+x[x[root]?b:a];
    for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
      const A=leaves[i],B=leaves[j],x=Array(6).fill(0),y=Array(6).fill(0);
      for(const k of new Set([...A.keys(),...B.keys()])){x[k]=A.get(k)??B.get(k);y[k]=B.get(k)??A.get(k)}
      const dif=x.map((v,k)=>v!==y[k]?k:-1).filter(k=>k>=0);
      assert(leaf(x)===i&&leaf(y)===j&&dif.length>0&&dif.every(k=>A.has(k)&&B.has(k)),"forgetting pair");
      out.forgetting_pair_checks++;
    }
  }
  // Uniform self-dual RM((m-1)/2,m) controls. A dummy scan then
  // parity-check rows gives an exact deterministic code decider.
  const pop=x=>{let p=0;while(x){x&=x-1;p++}return p};
  for(const m of [5,7]){
    const N=2**m, dist=2**((m+1)/2), D=dist-1;
    const mons=Array.from({length:N},(_,i)=>i).filter(i=>pop(i)<=(m-1)/2);
    const cols=Array.from({length:N},(_,i)=>mons.reduce((v,a,j)=>(i&a)===a?v|(1n<<BigInt(j)):v,0n));
    const rows=mons.map(a=>Array.from({length:N},(_,i)=>i).filter(i=>(i&a)===a));
    function parity(x){let p=0;while(x){x&=x-1n;p^=1}return p}
    function complete(fixed){
      const piv=new Map();
      for(const [i,b] of fixed){
        let x=cols[i],v=b;
        while(x){const k=x.toString(2).length-1;if(!piv.has(k)){piv.set(k,[x,v]);break}const [y,w]=piv.get(k);x^=y;v^=w}
        assert(x!==0n||v===0,"no codeword extension");
      }
      let c=0n;
      for(const k of [...piv.keys()].sort((a,b)=>a-b)){
        const [x,v]=piv.get(k);if(parity(x&c)!==v)c|=1n<<BigInt(k);
      }
      return cols.map(x=>parity(x&c));
    }
    const start="D:0";
    function addr(s){const [p,a,b]=s.split(":");return p==="D"?+a:p==="P"?rows[+a][+b]:-1}
    function step(s,v){
      const [p,a,b,c]=s.split(":");if(p==="D")return +a+1<N?`D:${+a+1}`:"P:0:0:0";
      assert(p==="P","step from halt");const w=(+c)^v;
      return +b+1<rows[+a].length?`P:${a}:${+b+1}:${w}`:w?"NO":+a+1<rows.length?`P:${+a+1}:0:0`:"YES";
    }
    function run(x){let s=start;const states=[s],reads=[];while(addr(s)>=0){const i=addr(s);reads.push(i);s=step(s,x[i]);states.push(s)}return {s,states,reads}}
    for(let r=2;r<=Math.min(7,Math.floor((D+1)/2));r++){
      const B=Math.floor(r/2),L=Math.floor(D/(2*r-1)),Q=B*(r-B);
      for(let mode=0;mode<3;mode++){
        const low=new Set();for(let i=0;i<2**B-1&&mode!==0;i++)low.add(`D:${1+i*(mode===1?1:r)}`);
        const lowNames=[...low];
        function encode(s){const i=lowNames.indexOf(s);return i>=0?(i+1).toString(2).slice(1):"1".repeat(B)+s.split("").map(c=>c.charCodeAt(0).toString(2).padStart(8,"0")).join("")}
        let fixed=new Map(),s=start;const stages=[];
        for(let z=0;z<L;z++){
          const levels=Array.from({length:r+1},()=>[]);
          function rec(s,vals,steps,mem){
            if(vals.size===r)return;
            while(fixed.has(addr(s))||vals.has(addr(s))){const i=addr(s);s=step(s,fixed.get(i)??vals.get(i));steps++;assert(addr(s)>=0,"early halt")}
            const i=addr(s);assert(i>=0,"early halt");
            for(let b=0;b<2;b++){const v=new Map(vals);v.set(i,b);const ns=step(s,b),ms=[...mem,encode(ns).length];const nd={s:ns,v,steps:steps+1,ms};levels[v.size].push(nd);rec(ns,v,steps+1,ms)}
          }
          rec(s,new Map(),0,[]);
          let pair=null;
          for(let j=B;j<=r&&!pair;j++){const seen=new Map();for(const nd of levels[j])if(encode(nd.s).length<B){if(seen.has(nd.s)){pair=[seen.get(nd.s),nd];break}seen.set(nd.s,nd)}}
          if(pair){
            const [a,b]=pair,base=new Map(a.v),alt=new Map(b.v);
            for(const k of new Set([...base.keys(),...alt.keys()])){if(!base.has(k))base.set(k,alt.get(k));if(!alt.has(k))alt.set(k,base.get(k))}
            const dif=[...base.keys()].filter(k=>base.get(k)!==alt.get(k));
            assert(dif.length>0&&dif.length<=r&&base.size<=2*r-1,"stage pair");
            for(const [k,v] of base){assert(!fixed.has(k),"not disjoint");fixed.set(k,v)}
            stages.push({kind:"pair",steps:a.steps,altSteps:b.steps,alt,dif,s:a.s});s=a.s;
          }else{
            const a=levels[r].find(nd=>nd.ms.slice(B-1).reduce((a,b)=>a+b,0)>=Q);
            assert(a,"no high path");for(const [k,v] of a.v)fixed.set(k,v);
            stages.push({kind:"high",steps:a.steps,s:a.s});s=a.s;
          }
          assert(fixed.size<=D,"dual budget");
        }
        const x=complete(fixed),t=run(x);assert(t.s==="YES","code control");
        let at=0,pairs=0,high=0;
        for(const z of stages){
          const before=at;at+=z.steps;assert(t.states[at]===z.s,"baseline cut");
          if(z.kind==="high"){high++;assert(t.states.slice(before+1,at+1).reduce((a,v)=>a+encode(v).length,0)>=Q,"CM stage")}
          else{
            pairs++;const y=x.slice();for(const [k,v] of z.alt)y[k]=v;
            const h=run(y);assert(h.s==="NO"&&h.states[before+z.altSteps]===z.s,"hybrid rejection");
            assert(z.dif.some(k=>t.reads.slice(at).includes(k)),"forced reread");out.hybrid_rejections++;
          }
        }
        const counts=new Map();for(const i of t.reads)counts.set(i,(counts.get(i)||0)+1);
        const R=[...counts.values()].filter(v=>v>1).length;
        const CM=t.states.reduce((a,v)=>a+encode(v).length,0);
        assert(R>=pairs&&CM>=Q*high&&CM+Q*R>=Q*L,"joint bound");
        out.multi_stage_controls++;
      }
    }
  }
  return out;
})(),null,2));
