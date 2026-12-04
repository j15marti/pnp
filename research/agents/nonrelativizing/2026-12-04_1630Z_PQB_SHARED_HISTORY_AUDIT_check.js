// SHA-1 finite checker; node <filename>. No asymptotic claim.
function check(){
 let seed=20261204;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 function simulate(x,rule,t){let m=new Map(x.map((v,i)=>[i,v])),last=new Map(),q=0,a=0,R=[];for(let i=1;i<=t;i++){let b=m.get(a)||0,[Q,w,d]=rule[2*q+b];R.push([q,a,b,w,Q,a+d,last.get(a)||0]);m.set(a,w);last.set(a,i);q=Q;a+=d}return R}
 function audit(x,rule,R,b){let t=R.length;if(R[0][0]||R[0][1]||R[t-1][4]!==b)return false;
 for(let i=1;i<=t;i++){let [q,a,v,w,Q,A,p]=R[i-1];if(q<0||q>1||v<0||v>1||w<0||w>1||Math.abs(a)>t||Math.abs(A)>t||p<0||p>=i)return false;
 let [qq,ww,d]=rule[2*q+v];if(Q!==qq||w!==ww||A!==a+d)return false;if(i<t&&(Q!==R[i][0]||A!==R[i][1]))return false;
 if(p?R[p-1][1]!==a||R[p-1][3]!==v:(x[a]||0)!==v)return false;
 for(let j=p+1;j<i;j++)if(R[j-1][1]===a)return false;
 }return true}
 let stats={valid:0,mutated:0,invalid:0,batch:0,stale:0};
 for(let rep=0;rep<1000;rep++){let x=Array.from({length:1+rnd(8)},()=>rnd(2)),rule=Array.from({length:4},()=>[rnd(2),rnd(2),rnd(3)-1]),t=1+rnd(24),R=simulate(x,rule,t),b=R[t-1][4];if(!audit(x,rule,R,b)||audit(x,rule,R,1-b))throw Error("valid");stats.valid++;
 for(let j=0;j<10;j++){let C=R.map(row=>row.slice()),i=rnd(t),k=rnd(7);C[i][k]=[1,5,6].includes(k)?rnd(2*t+1)-t:rnd(2);let expected=JSON.stringify(C)===JSON.stringify(R);if(audit(x,rule,C,b)!==expected)throw Error("mut");stats.mutated++;stats.invalid+=!expected}}
 for(let a=0;a<16;a++)for(let b=0;b<16;b++)for(let v=0;v<4;v++)for(let w=0;w<16;w++){let F=[a,b],ok=true,bug=false;for(let i=0;i<2;i++){let yes=(v>>i)&1,wi=(w>>(2*i))&3;ok&&=Boolean(yes)===Boolean(F[i])&&(!yes||Boolean((F[i]>>wi)&1));for(let z=0;z<4;z++)bug||=Boolean((yes&&!((F[i]>>wi)&1))||(!yes&&((F[i]>>z)&1)))}if(ok===bug)throw Error("batch");stats.batch++}
 let rule=[[0,0,0],[0,1,0],[1,0,0],[1,1,0]],R=simulate([0],rule,3);R[2][6]=1;if(audit([0],rule,R,0))throw Error("stale");stats.stale++;
 return stats
}
console.log(JSON.stringify(check()));
