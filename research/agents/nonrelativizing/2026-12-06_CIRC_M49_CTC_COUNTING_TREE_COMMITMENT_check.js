// CIRC-M49-CTC finite checker: exact integer arithmetic and GF(4)
function check() {
  let counts={pairedPrime:0,pairedF4:0,rawFlip:0,treeLabels:0,disputes:0};
  const assert=(v,k)=>{if(!v)throw Error(k);counts[k]++};
  const mod=(x,p)=>(x%p+p)%p;
  function mul4(a,b){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&4)a^=7;}return r;}
  function pow(a,n,p){let r=1;while(n--)r=mod(r*a,p);return r;}
  function val4(table,n){let r=0;for(let a=0;a<(1<<n);a++)if((table>>a)&1){let w=1;for(let j=0;j<n;j++)w=mul4(w,((a>>j)&1)?2:3);r^=w;}return r;}
  function trueTree(table,n){let N=1<<n,A=Array(2*N).fill(0);for(let a=0;a<N;a++)A[N+a]=(table>>a)&1;for(let i=N-1;i>0;i--)A[i]=A[2*i]^A[2*i+1];return A;}
  for(let n=1;n<=3;n++){
    const N=1<<n;
    for(let F=0;F<(1<<N);F++){
      let c=0;for(let a=0;a<N;a++)c+=(F>>a)&1;
      for(let p of [3,5,7,11,17]){
        let h=0;
        for(let a=0;a<N;a++)for(let b=0;b<N;b++){
          if((a^b)!==N-1||!((F>>a)&1))continue;
          let w=1;
          for(let j=0;j<n;j++)for(let u of [a,b])w=mod(w*(((u>>j)&1)?2:-1),p);
          h=mod(h+w,p);
        }
        assert(h===mod(pow(-2,n,p)*c,p),"pairedPrime");
      }
      let h=0;
      for(let a=0;a<N;a++)for(let b=0;b<N;b++){
        if((a^b)!==N-1||!((F>>a)&1))continue;
        let w=1;for(let j=0;j<n;j++)for(let u of [a,b])w=mul4(w,((u>>j)&1)?2:3);
        h^=w;
      }
      assert(h===(c&1),"pairedF4");
      for(let a=0;a<N;a++)assert(val4(F,n)!==val4(F^(1<<a),n),"rawFlip");
      if(n<=2){
        const H=trueTree(F,n);
        for(let mask=0;mask<(1<<(2*N-1));mask++){
          let A=Array(2*N).fill(0);for(let i=1;i<2*N;i++)A[i]=(mask>>(i-1))&1;
          let valid=true;for(let i=1;i<N;i++)valid&&=A[i]===(A[2*i]^A[2*i+1]);for(let i=N;i<2*N;i++)valid&&=A[i]===H[i];
          assert(valid===A.slice(1).every((v,j)=>v===H[j+1]),"treeLabels");
          if(A[1]===H[1])continue;
          let i=1,won=false;
          while(i<N){if(A[i]!== (A[2*i]^A[2*i+1])){won=true;break;}i=A[2*i]!==H[2*i]?2*i:2*i+1;}
          if(i>=N)won=A[i]!==H[i];
          assert(won,"disputes");
        }
      }
    }
  }
  return counts;
}
console.log(JSON.stringify(check()));
