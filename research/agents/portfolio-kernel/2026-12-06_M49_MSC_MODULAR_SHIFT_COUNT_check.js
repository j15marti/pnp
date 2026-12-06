function main(){
 const pop=x=>{let t=0;for(;x;x>>=1)t+=x&1;return t};
 const out={nativeGraphs:0,nativeAssignments:0,shiftPolicies:0,bitLifts:0,localTransitions:0,tupleParity:0};
 function ck(b){if(!b)throw Error("assertion failed")}
 for(let n=2;n<=5;n++){let E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)E.push([i,j]);
  for(let g=1;g<(1<<E.length);g++){out.nativeGraphs++;let selected=E.filter((_,j)=>g>>j&1),a=0,b=0;
   for(let x=0;x<(1<<n);x++){let ind=selected.every(([i,j])=>!((x>>i&1)&&(x>>j&1)));a+=+ind;for(let H=1;H<=2;H++){let ok=selected.every(([i,j])=>H>1+(x>>i&1)||H>1+(x>>j&1));ck(ok===(H===2&&ind));b+=+ok;out.nativeAssignments++}}
   ck(a===b)
  }
 }
 for(let M=2;M<=9;M++)for(let delta=1;delta<M;delta++){let gcd=(a,b)=>b?gcd(b,a%b):a;let best=0;
  for(let p=0;p<(1<<M);p++){let c=0;for(let x=0;x<M;x++)if((p>>x&1)&&!(p>>((x+delta)%M)&1))c++;best=Math.max(best,c);out.shiftPolicies++}
  ck(best===gcd(M,delta)*Math.floor(M/gcd(M,delta)/2))
 }
 for(let n=1;n<=3;n++)for(let f=0;f<(1<<(1<<n));f++){let cnt=pop(f),low=0;
  for(let j=1;j<=n+1;j++){let M=1<<j,c=M/2, x=cnt%M,y=(M-x)%M,d=low,e=(c-d+M)%M;ck((d===x)!==(e===y));let chooseLeft=d!==x;low+=chooseLeft?c:0;ck(low===x);out.bitLifts++;
   // All local false-parent transitions, arbitrary claimed split, exact choice.
   for(let x0=0;x0<M;x0++)for(let x1=0;x1<M;x1++){let h=(x0+x1)%M;let wrong=(h+c)%M;
    for(let d0=0;d0<M;d0++){let d1=(wrong-d0+M)%M;let child=d0!==x0?0:1;ck(child===0?d0!==x0:d1!==x1);out.localTransitions++}}
  }ck(low===cnt)
 }
 for(let U=1;U<=64;U++)for(let N=0;N<=U;N++)for(let k=0;k<=6;k++){let p=1<<k;if(N+p>U)continue;for(let i=0;i<p;i++)for(let j=0;j<p-i;j++){let b=(v,r)=>r<=v&&(v&r)===r;ck((b(N,i)&&b(U-N,j))===(b(N+p,i)&&b(U-N-p,j)));out.tupleParity++}}
 return out;
}
console.log(JSON.stringify(main()));
