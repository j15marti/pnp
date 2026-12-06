"use strict";
function main(){
 const assert=(c,m)=>{if(!c)throw Error(m)};
 const bit=(x,i)=>(x>>i)&1;
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const q=(x,h)=>{let v=0;for(let i=0;i<h;i++)v^=bit(x,2*i)&bit(x,2*i+1);return v};
 const val=(p,x)=>parity(p& (1|(bit(x,0)<<1)|(bit(x,1)<<2)|((bit(x,0)&bit(x,1))<<3)));
 const stats={systems:256,sat:0,unsat:0,relationChecks:0,forcedChecks:0,selectorChecks:0,uniqueChecks:0,oneAndCandidates:0,anfChecks:0,queryControls:[]};
 for(let P=0;P<16;P++)for(let Q=0;Q<16;Q++){
  const sat=Array.from({length:4},(_,a)=>a).some(a=>!(val(P,a)|val(Q,a)));stats[sat?"sat":"unsat"]++;
  for(let J=1;J<=2;J++)for(let a=0;a<4;a++)for(let z=0;z<(1<<(2*J+2));z++){
   const p=val(P,a),r=val(Q,a),t=q(z,J),w=bit(z,2*J)&bit(z,2*J+1);
   const evalR=b=>{let s=bit(b,0),k=bit(b,1),d=bit(b,2),b1=bit(b,3),b2=bit(b,4);
    let e0=d^w,e1=((1^s)&(k^t))^(s&(1^(p&b1)^(r&b2)));
    return 1^((1^e0)&(1^e1));};
   assert(evalR((t<<1)|(w<<2))===0,"total");
   for(let b=0;b<32;b++){
    const s=bit(b,0),k=bit(b,1),d=bit(b,2),b1=bit(b,3),b2=bit(b,4);
    const valid=d===w && (s?((p&b1)^(r&b2))===1:k===t);
    assert((evalR(b)===0)===valid,"relation");stats.relationChecks++;
    if(!p&&!r&&valid){assert(!s&&k===t&&d===w,"forced");stats.forcedChecks++;}
   }
   if(p||r){let b=1|(w<<2)|((p?1:0)<<3)|((p?0:1)<<4);assert(evalR(b)===0,"selector");stats.selectorChecks++}
   for(let b=0;b<2;b++){assert(((b^w^((1^p)*(1^r)&t))===0)===(b===(w^((1^p)*(1^r)&t))),"unique");stats.uniqueChecks++}
  }
 }
 // Direct enumeration of all normalized one-AND scalar circuits on five bits.
 const aff=[];for(let m=0;m<64;m++){let t=0;for(let x=0;x<32;x++)if(parity((m&31)&x)^bit(m,5))t|=1<<x;aff.push(t)}
 const one=new Set(aff);for(let i=0;i<64;i++)for(let j=i;j<64;j++)for(let k=0;k<64;k++){one.add((aff[i]&aff[j])^aff[k]);stats.oneAndCandidates++}
 for(let F=0;F<4;F++){let t=0;for(let x=0;x<32;x++){let v=(bit(x,1)&bit(x,2))^(bit(F,bit(x,0))&(bit(x,3)&bit(x,4)));if(v)t|=1<<x}assert(one.has(t)===(F===0),"unique one-AND gap")}
 // Independent Möbius transform for explicit degree-six verifier.
 for(const [P,Q] of [[0,0],[15,7],[8,4],[3,12],[9,6]])for(let J=1;J<=2;J++){
   let n=2+2*J+2+5,T=new Uint8Array(1<<n),max=0;
   for(let x=0;x<T.length;x++){let a=x&3,z=(x>>2)&((1<<(2*J+2))-1),b=x>>(2+2*J+2);
    let e0=bit(b,2)^(bit(z,2*J)&bit(z,2*J+1)),s=bit(b,0);
    let e1=((1^s)&(bit(b,1)^q(z,J)))^(s&(1^(val(P,a)&bit(b,3))^(val(Q,a)&bit(b,4))));
    T[x]=1^((1^e0)&(1^e1));}
   for(let i=0;i<n;i++)for(let x=0;x<T.length;x++)if(bit(x,i))T[x]^=T[x^(1<<i)];
   for(let x=0;x<T.length;x++)if(T[x]){let w=0,k=x;while(k){w++;k&=k-1}max=Math.max(max,w)}
   assert(max<=6,"ANF degree");stats.anfChecks++;
 }
 // Exact expected parity decision tree via affine-flat dynamic programming.
 function expected(n,fn){
   const N=1<<n, full=(1n<<BigInt(N))-1n,masks=[],groups=new Map(),memo=new Map();
   for(let k=1;k<N;k++){let m=0n;for(let x=0;x<N;x++)if(parity(k&x))m|=1n<<BigInt(x);masks.push(m)}
   for(let x=0;x<N;x++){let f=fn(x);groups.set(f,(groups.get(f)||0n)|(1n<<BigInt(x)))}
   function dp(S,size){if(memo.has(S))return memo.get(S);for(const m of groups.values())if((S&m)===S){memo.set(S,0);return 0}
    let best=Infinity;const seen=new Set();for(const m of masks){let A=S&m;if(A===0n||A===S)continue;let B=S^A;if(seen.has(A)||seen.has(B))continue;seen.add(A);best=Math.min(best,size+dp(A,size/2)+dp(B,size/2))}
    memo.set(S,best);return best;}
   return {value:dp(full,N)/N,states:memo.size};
 }
 for(let J=1;J<=3;J++){let r=expected(2*J,x=>q(x,J));assert(r.value===J+1-2**(-J),"scalar optimum");stats.queryControls.push({task:"q_"+J,...r})}
 for(let J=1;J<=2;J++){let r=expected(2*J+2,x=>q(x,J)+2*(bit(x,2*J)&bit(x,2*J+1)));assert(r.value===J+2.5-2**(-J),"vector optimum");stats.queryControls.push({task:"pair_"+J,...r})}
 stats.distinctAtMostOneAnd=one.size;
 return stats;
}
console.log(JSON.stringify(main(),null,2));
