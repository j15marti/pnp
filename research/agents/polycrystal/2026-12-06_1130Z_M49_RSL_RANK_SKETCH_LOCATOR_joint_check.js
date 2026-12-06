'use strict';
function check2(){
 const r={raw_path_cases:0,gate_upper_cases:0,joint_linear_caches:0,joint_fibers:0,joint_low_span_checks:0,scalar_cases:0,joint_min_rank_by_q:[99,99,99]};
 const ass=(p,m)=>{if(!p)throw Error(m)};
 const par=x=>{let p=0;for(;x;x&=x-1)p^=1;return p};
 function selector(bits,lo,hi){if(hi-lo===1)return [0,0];const mid=(lo+hi)/2,[a,g1]=selector(bits,lo,mid),[b,g2]=selector(bits,mid,hi);const h=Math.log2(mid-lo), choose=bits(mid), low=a^((a^b)&(-choose));return [low+choose*(mid-lo),g1+g2+h]}
 // bits(mid)=0 chooses left, 1 chooses right, endpoints assumed 1 and 0.
 for(let k=1;k<=4;k++){let m=2**k;for(let q=0;q<=k;q++){let B=2**(k-q),L=2**q;for(let x=0;x<2**(m-1);x++){
  const bit=i=>i===0?1:i===m?0:(x>>(i-1))&1;
  const [b,g]=selector(j=>bit(j*L),0,B);
  ass(g===B-1-Math.log2(B),"gate recurrence");r.gate_upper_cases++;
  let a=b*L,c=(b+1)*L,reads=0;
  ass(bit(a)===1&&bit(c)===0,"orientation");
  while(c-a>1){let mid=(a+c)/2;if(bit(mid))a=mid;else c=mid;reads++}
  ass(bit(a)===1&&bit(c)===0&&reads===q,"raw path");r.raw_path_cases++;
  if(q===0){let first=0;while(bit(first)===bit(first+1))first++;
   // Canonical first violation computed separately, not necessarily binary-search output.
   for(let mask=0;mask<m;mask++){let z=par(first&mask), yes=false;
    for(let a0=0;a0<m;a0++){let win=true;for(let b0=0;b0<m;b0++){
      const va=bit(a0)!==bit(a0+1),vb=bit(b0)!==bit(b0+1);
      const R=!vb||(va&&(a0<b0||(a0===b0&&par(a0&mask)===1)));
      if(!R){win=false;break}
    }if(win){yes=true;break}}
    ass(+yes===z,"scalar game");r.scalar_cases++;
   }
  }
 }}}
 const n=6,N=64;const zs=Array.from({length:N},(_,x)=>[0,1].map(j=>{let v=1;for(let i=0;i<3;i++)if(x>>(3*j+i)&1)v^=3<<i;return v}));
 const ms=Array.from({length:63},(_,i)=>i+1), memo=[new Map,new Map];
 function opt(F,j){if(memo[j].has(F))return memo[j].get(F);let common=15;for(let x=0;x<N;x++)if(F>>BigInt(x)&1n)common&=zs[x][j];if(common){memo[j].set(F,0);return 0}
 let best=9;for(let i=0;i<n;i++){let A=0n,B=0n;for(let x=0;x<N;x++)if(F>>BigInt(x)&1n){if(x>>i&1)B|=1n<<BigInt(x);else A|=1n<<BigInt(x)}if(A&&B)best=Math.min(best,1+Math.max(opt(A,j),opt(B,j)))}memo[j].set(F,best);return best}
 const Q=[[0]], seen=new Set(["0"]);
 for(let i=0;i<Q.length;i++){let U=Q[i],set=new Set(U),s=Math.log2(U.length);
  for(const v of ms)if(!set.has(v)){let V=U.concat(U.map(x=>x^v)).sort((a,b)=>a-b),key=V.join(",");if(!seen.has(key)){seen.add(key);Q.push(V)}}
  let basis=[];for(let v of U){for(const b of basis)v=Math.min(v,v^b);if(v){basis.push(v);basis.sort((a,b)=>b-a)}}
  let cache=new Map;for(let x=0;x<N;x++){let c=0;basis.forEach((v,i)=>c|=par(v&x)<<i);cache.set(c,(cache.get(c)||0n)|(1n<<BigInt(x)))}
  let q=0;for(const f of cache.values()){r.joint_fibers++;for(let j=0;j<2;j++)q=Math.max(q,opt(f,j))}
  ass(s>=2*(Math.ceil(4/2**q)-1),"joint rank");r.joint_linear_caches++;
  if(q<=2)r.joint_min_rank_by_q[q]=Math.min(r.joint_min_rank_by_q[q],s)
  for(let j=0;j<2;j++){let low=[];for(let b=0;b<16;b++){let w=0;for(let t=0;t<3;t++)w|=(((b>>t)^(b>>(t+1)))&1)<<(t+3*j);
   if(set.has(w)&&b.toString(2).replaceAll("0","").length<=2**q)low.push(b)}
   let span=new Set([0]);for(let v of low)for(let u of [...span])span.add(u^v);ass(span.has(15),"joint low span");r.joint_low_span_checks++}
 }
 ass(r.joint_min_rank_by_q.join(",")==="6,2,0","joint exact");
 return r
}
console.log(JSON.stringify(check2(),null,2));
