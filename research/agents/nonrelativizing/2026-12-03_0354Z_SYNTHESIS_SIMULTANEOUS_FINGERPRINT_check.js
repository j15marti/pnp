function check(){
 let state=0x5a83d217;function rnd(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n}
 function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){let t=a%b;a=b;b=t}return a}
 function rank(A,R){let a=A.map(r=>r.slice()),j=0;for(let k=0;k<R&&j<a.length;k++){let u=j;while(u<a.length&&!a[u][k])u++;if(u===a.length)continue;[a[j],a[u]]=[a[u],a[j]];for(let v=j+1;v<a.length;v++){if(!a[v][k])continue;let x=a[j][k],y=a[v][k];for(let c=k;c<R;c++)a[v][c]=x*a[v][c]-y*a[j][c];let g=0n;for(let c=k;c<R;c++)g=gcd(g,a[v][c]);if(g>1n)for(let c=k;c<R;c++)a[v][c]/=g}j++}return j}
 const bit=(z,j)=>(z>>j)&1;
 const wt=(z,d,t)=>{let a=1n;for(let j=0;j<d;j++)if(bit(z,j))a*=t[j];return a};
 let comparisons=0, ranks=0, admission=0, misses=0;
 for(let g=0;g<80;g++){
  let n=2+rnd(4),R=1+rnd(5),U=Array.from({length:n},(_,j)=>j).filter(()=>rnd(7)<4),clauses=Array.from({length:2},()=>Array.from({length:2},()=>[rnd(n),rnd(2)])),F=U.length+clauses.length;
  let M=1;while(M<4*(n+1))M*=2;
  const points=Array.from({length:2*R+12},()=>({t:Array.from({length:n},()=>BigInt(1+rnd(M))),s:Array.from({length:F},()=>BigInt(1+rnd(M)))}));
  for(let trial=0;trial<6;trial++){
   const atoms=Array.from({length:R},()=>Array.from({length:1+rnd(4)},()=>{let i=rnd(n),j=rnd(n),mask=1+rnd(15);return z=>Boolean(mask&(1<<(2*bit(z,i)+bit(z,j))))}));
   const A=atoms.map(fs=>Array.from({length:1<<n},(_,z)=>fs.every(f=>f(z))?1n:0n));
   const bad=(c,z)=>clauses[c].every(([i,b])=>bit(z,i)!==b);
   const families=U.map(j=>Array.from({length:1<<j},(_,v)=>A.map(a=>{let sum=0n;for(let z=v;z<(1<<n);z+=1<<j)sum+=(bit(z,j)?-1n:1n)*a[z];return sum}))).concat(clauses.map((_,c)=>Array.from({length:1<<n},(_,z)=>A.map(a=>bad(c,z)?a[z]:0n))));
   const lengths=U.concat(clauses.map(()=>n)), D=families.flat(), l=A.map(a=>a.reduce((x,y)=>x+y,0n));
   const rows=points.map(({t,s})=>{
    const direct=A.map(a=>{let sum=0n;for(let z=0;z<(1<<n);z++){for(let f=0;f<U.length;f++){let j=U[f];sum+=s[f]*wt(z,j,t)*(bit(z,j)?-1n:1n)*a[z]}for(let c=0;c<clauses.length;c++)if(bad(c,z))sum+=s[U.length+c]*wt(z,n,t)*a[z]}return sum});
    for(let i=0;i<R;i++){let v=0n;families.forEach((rows,f)=>rows.forEach((row,z)=>v+=s[f]*wt(z,lengths[f],t)*row[i]));if(v!==direct[i])throw Error("evaluation");comparisons++}return direct;
   });
   const a=rank(D,R),b=rank(rows,R);if(b>a)throw Error("outside span");if(a!==b)misses++;ranks++;
   const exact=rank(D.concat([l]),R)>a,sampled=rank(rows.concat([l]),R)>b;if(exact&&!sampled)throw Error("false reject");if(a===b&&exact!==sampled)throw Error("admission");admission++;
  }
 }
 // False all-universal equality: two diagonal histories, no support defect; last balance is (1,-1).
 const trueRank=rank([[0n,0n],[1n,0n],[0n,-1n]],2);
 const guessedBadSeedRank=rank([[0n,0n],[1n,-1n]],2);
 if(trueRank!==2||guessedBadSeedRank!==1||rank([[1n,-1n],[1n,1n]],2)!==2)throw Error("bad seed control");
 return {dictionaries:ranks,scalar_comparisons:comparisons,admission_checks:admission,rank_misses:misses,bad_seed_controls:1};
}
console.log(check());
