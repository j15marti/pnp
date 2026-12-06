// Finite checks of the affine cover and robust tape-incidence counting. Not a universal-machine simulation.
function check(){
 let checks=0,sets=0,instances=0,approx=0,controls=0;const ok=(v)=>{checks++;if(!v)throw Error("assertion "+checks)};
 function pop(v){let c=0;while(v){v&=v-1;c++}return c}
 function translated(mask,s,M){let a=0;for(let x=0;x<M;x++)if(mask&(1<<x))a|=1<<(x^s);return a}
 function greedy(A,r,j){let M=1<<r,full=(1<<M)-1,B=full^A,sh=[];for(let l=0;l<j;l++){let best=B,t=0;for(let s=0;s<M;s++){let v=B&translated(B,s,M);if(pop(v)<pop(best)){best=v;t=s}}ok(pop(best)*M<=pop(B)**2);B=best;sh.push(t)}return {B,sh}}
 function coverable(A,r,j){let M=1<<r,full=(1<<M)-1;function f(S,k){if(S===full)return true;if(!k)return false;for(let s=0;s<M;s++)if(f(S|translated(S,s,M),k-1))return true;return false}return f(A,j)}
 const isDense=(d,M,k)=>BigInt(M)*BigInt(M-d)**BigInt(k)<BigInt(M)**BigInt(k);
 for(let r=0;r<=3;r++){let M=1<<r,full=(1<<M)-1;for(let A=0;A<=full;A++)for(let j=0;j<=r;j++){let d=pop(A),k=1<<j,g=greedy(A,r,j),cov=coverable(A,r,j);sets++;if(cov)ok(d*k>=M);if(isDense(d,M,k))ok(g.B===0);if(j===r&&d)ok(cov);if(g.B===0)ok(cov)}}
 let seed=123456789;const rnd=(m)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%m};
 function volume(n,e){let a=1,v=1;for(let i=1;i<=e;i++){a=a*(n-i+1)/i;v+=a}return v}
 for(let it=0;it<150;it++){let r=2+rnd(2),M=1<<r,j=rnd(r+1),N=6+rnd(4),e=rnd(2),d=rnd(2),V=volume(N,e),b=N-d-j-Math.ceil(Math.log2(V));if(b<=0)continue;let P=(1<<b)-1,base=rnd(1<<d)<<(N-d);let outs=Array.from({length:M},()=>Array.from({length:P},()=>rnd(1<<N)));let easy=0,hard=0;for(let y=base;y<base+(1<<(N-d));y++){let A=0;for(let s=0;s<M;s++){if(outs[s].some(o=>pop(o^y)<=e))A|=1<<s}let cov=coverable(A,r,j);if(cov)easy++;else{hard++;if(j===r)ok(A===0);ok(!isDense(pop(A),M,1<<j))}approx++}
 ok(easy<1<<(N-d));ok(hard>0);ok(easy<= (1<<j)*P*V);instances++}
 for(let n=1;n<=12;n++)for(let e=0;e<=n;e++)for(let u=0;u<=n;u++){if(u<=2*e+1){for(let z=0;z<=u;z++)ok(Math.min(z,u-z)<=e)}controls++}
 // For the fixed copy-tape program, every target has at least one easy tape.
 for(let y=0;y<256;y++){let easy=0;for(let r=0;r<256;r++)if(r===y)easy++;ok(easy===1)}
 return {checks,sets,instances,approx,controls}
}
console.log(JSON.stringify(check()));
