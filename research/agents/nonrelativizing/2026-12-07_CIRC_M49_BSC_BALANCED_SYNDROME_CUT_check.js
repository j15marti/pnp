const result=(function checker(){
  let n={rank:0,essential:0,residual:0,rectangle:0,tag:0,bias:0,subspace:0};
  const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
  const dot=(x,y)=>pop(x&y)&1;
  const rank=arr=>{let b=[];for(let x of arr){while(x){let k=31-Math.clz32(x);if(b[k])x^=b[k];else{b[k]=x;break}}}return b.filter(Boolean).length};
  const syn=(cols,y)=>cols.reduce((s,a,i)=>s^(((y>>i)&1)?a:0),0);
  const assert=(a,k)=>{if(!a)throw Error(k+" failed");n[k]++};
  const cols=[1,2,3,4,5,6,7], N=cols.length, r=3;
  const v=Array.from({length:1<<N},(_,i)=>syn(cols,i));
  for(let J=0;J<1<<N;J++)if(pop(J)<=2){
    let inside=cols.filter((_,i)=>(J>>i)&1),outside=cols.filter((_,i)=>!((J>>i)&1));
    assert(rank(outside)===r,"rank");
    for(let i=0;i<N;i++)if(!(J>>i&1))assert(rank(cols.filter((_,j)=>!(J>>j&1)&&i!==j))===r,"rank");
    for(let f=0;f<256;f++)if(pop(f)%2){
      for(let s=1;s<8;s++)assert(Array.from({length:8},(_,i)=>i).some(z=>((f>>z)&1)!==((f>>(z^s))&1)),"tag");
      for(let past=0;past<1<<N;past++)if(!(past&~J)){
        for(let i=0;i<N;i++)if(!(J>>i&1)){
          let seen=false;for(let future=0;future<1<<N;future++)if(!(future&J)&&((f>>v[past|future]&1)!==(f>>v[(past|future)^(1<<i)]&1))){seen=true;break}
          assert(seen,"essential");
        }
      }
      for(let p=0;p<1<<N;p++)if(!(p&~J))for(let t=0;t<p;t++)if(!(t&~J)&&v[p]!==v[t]){
        let seen=false;for(let future=0;future<1<<N;future++)if(!(future&J)&&(f>>v[p|future]&1)!==(f>>v[t|future]&1)){seen=true;break}
        assert(seen,"residual");
      }
    }
  }
  // tag is low 2 bits, remaining coordinate is payload. S is {0} or {0,1}.
  for(let S of [1,3]){
    const f=z=>((z&3)===0)? +(z===0):((z&3)===3?0:((S>>(z>>2))&1));
    assert(Array.from({length:8},(_,i)=>f(i)).reduce((a,b)=>a+b,0)%2===1,"tag");
    const ker=v.map((a,i)=>a===0?i:-1).filter(i=>i>=0);
    for(let J=0;J<1<<N;J++)if(rank(cols.filter((_,i)=>!(J>>i&1)))===r){
      for(let y of ker)for(let yp of ker){
        let u=v[y&J],up=v[yp&J];
        if(u!==up&&(u&3)===(up&3))assert(f(v[(y&J)|(yp&~J)])===0,"rectangle");
      }
    }
  }
  // Elementary GF(32) evaluation/Hadamard matrix for two field coefficients.
  const mul=(a,b)=>{let t=0;while(b){if(b&1)t^=a;b>>=1;a<<=1;if(a&32)a^=37}return t};
  const C=[];
  for(let x=0;x<32;x++)for(let l=1;l<32;l++){
    let a=l;for(let j=0;j<5;j++)a|=dot(l,mul(x,1<<j))<<(5+j);C.push(a)
  }
  assert(rank(C)===10,"rank");
  for(let w=1;w<1024;w++){let sum=C.reduce((s,a)=>s+(dot(w,a)?-1:1),0);assert(Math.abs(sum)*16<=C.length,"bias")}
  let seed=1729;
  const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed};
  for(let j=0;j<500;j++){
    let W=[];while(W.length<3){let x=(rnd()>>>10)&1023;if(rank([...W,x])>W.length)W.push(x)}
    let count=C.filter(a=>W.every(w=>!dot(w,a))).length;
    assert(count*16<=3*C.length,"subspace");
  }
  return n
})();
console.log(result,Object.values(result).reduce((a,b)=>a+b,0));
