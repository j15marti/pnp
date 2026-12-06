/* M49-HCT finite controls; run node file.js. No empirical asymptotic claim. */
function checker(){
 let seed=123456789; const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
 const counts={gadget:0,dyadic:0,energy:0,leaf:0,average:0,game:0};
 function ok(k,b){counts[k]++;if(!b)throw Error(k+" assertion "+counts[k])}
 function parity(x){let r=0;while(x){r^=1;x&=x-1}return r}
 function decomp(a,b,L){let out=[];while(a<b){let s=1;while(a%(2*s)===0 && a+2*s<=b)s*=2;out.push([a,a+s]);a+=s;}return out}
 function boxes(intervals,L){let arr=[[]];for(const [a,b] of intervals)arr=arr.flatMap(x=>decomp(a,b,L).map(d=>x.concat([d])));return arr}
 const inside=(coords,box)=>coords.every((v,j)=>box[j][0]<=v&&v<box[j][1]);
 for(let x=1;x<=5;x++)for(let A=1;A<=x;A++)for(let B=1;B<=x;B++){let found=false;for(let C=1;C<=x;C++)found ||= (A>B||A>C)&&(C>A||C>B);ok("gadget",found===(A>B))}
 for(let m=1;m<=7;m++){let L=1<<m;for(let a=0;a<L;a++)for(let b=a+1;b<=L;b++){let d=decomp(a,b,L);ok("dyadic",d.length<=2*m&&d[0][0]===a&&d.at(-1)[1]===b&&d.every(([u,v],i)=>u%(v-u)===0&&((v-u)&(v-u-1))===0&&(i===0||d[i-1][1]===u)))}}
 for(const [m,B] of [[2,1],[3,1],[2,2],[3,2],[2,3],[4,1]]){const L=1<<m,N=1<<(m*B),coord=Array.from({length:N},(_,x)=>Array.from({length:B},(_,j)=>(x>>(j*m))&(L-1)));
 const one=[];for(let w=1;w<=L;w*=2)for(let a=0;a<L;a+=w)one.push([a,a+w]);let all=[[]];for(let j=0;j<B;j++)all=all.flatMap(a=>one.map(d=>a.concat([d])));const membership=all.map(box=>coord.map((c,i)=>inside(c,box)?i:-1).filter(i=>i>=0));
 for(let trial=0;trial<5;trial++){const g=rand(3),t=rand(4),G=1<<g,cache=coord.map(()=>rand(G));const sizes=Array.from({length:G},(_,a)=>cache.filter(c=>c===a).length);let energySums=Array(G).fill(0),corrSum=0;
 for(let z=0;z<N;z++){let sign=coord.map((_,x)=>1-2*parity(x&z));let energy=Array(G).fill(0);for(const ids of membership){let s=Array(G).fill(0);for(const x of ids)s[cache[x]]+=sign[x];for(let a=0;a<G;a++)energy[a]+=s[a]**2;}let total=0;
 for(let a=0;a<G;a++){energySums[a]+=energy[a];let leaves=[Array.from({length:B},()=>[0,L])];for(let q=0;q<t;q++)leaves=leaves.flatMap(box=>{let j=rand(B),[l,r]=box[j];if(r-l<=1)return [box];let cut=l+1+rand(r-l-1);let lo=box.map(x=>x.slice()),hi=box.map(x=>x.slice());lo[j][1]=cut;hi[j][0]=cut;return [lo,hi]});
 let score=0,K=0,parts=0;for(const leaf of leaves){let val=0;for(let x=0;x<N;x++)if(cache[x]===a&&inside(coord[x],leaf))val+=sign[x];score+=Math.abs(val);const bs=boxes(leaf,L);K+=bs.length;for(const box of bs){let sum=0;for(let x=0;x<N;x++)if(cache[x]===a&&inside(coord[x],box))sum+=sign[x];parts+=Math.abs(sum)}}ok("leaf",score<=parts&&parts**2<=K*energy[a]&&K<=(1<<t)*(2*m)**B);total+=score;}
 corrSum+=total;}
 for(let a=0;a<G;a++)ok("energy",energySums[a]===N*(m+1)**B*sizes[a]);ok("average",corrSum**2<=N**3*(1<<(g+t))*(2*m*(m+1))**B);
 }
 for(let H=0;H<N;H++)for(let z=0;z<N;z++){let root=false;const feasible=coord.map((a)=>a.every((v,j)=>v<=coord[H][j])); // maximum variant, equivalent to minimum after reversing ordering
 for(let a=0;a<N;a++)if(feasible[a]&&parity(a&z)&&!coord.some((b,i)=>feasible[i]&&b.some((v,j)=>v>coord[a][j])))root=true;
 ok("game",root===!!parity(H&z));}
 }
 return counts;
}
console.log(checker());
