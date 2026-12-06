function main(){
 let capChecks=0,cutChecks=0,degreeChecks=0,routeChecks=0;
 // All subsets through n=4: cut bound |boundary| >= min(|A|,|Ac|).
 for(let n=1;n<=4;n++){let M=1<<n;for(let A=0;A<(1<<M);A++){let size=0,edge=0;for(let x=0;x<M;x++){let a=(A>>>x)&1;size+=a;for(let i=0;i<n;i++)if(((x>>i)&1)===0)edge+=a!==((A>>>(x^(1<<i)))&1)?1:0;}if(edge<Math.min(size,M-size))throw Error("cut");capChecks++;}}
 // Route singleton source 0 to target u, then add random elementary square circulations.
 let seed=193;function rnd(m){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%m}
 for(let n=2;n<=8;n++){let M=1<<n;for(let u=0;u<M;u++){let f=Array.from({length:n},()=>new Int32Array(M)),x=0;
 for(let i=0;i<n;i++)if((u>>i)&1){f[i][x]++;x^=1<<i;}
 for(let j=0;j<5;j++){let i=rnd(n),l=(i+1+rnd(n-1))%n,z=rnd(M)&~((1<<i)|(1<<l));f[i][z]++;f[l][z^(1<<i)]++;f[i][z^(1<<l)]--;f[l][z]--;}
 for(let z=0;z<M;z++){let d=0;for(let i=0;i<n;i++)d+=((z>>i)&1)?-f[i][z^(1<<i)]:f[i][z];if(d!==+(z===0)-+(z===u))throw Error("divergence");routeChecks++;}
 for(let i=0;i<n;i++){let total=0;for(let z=0;z<M;z++)if(!((z>>i)&1))total+=f[i][z];if(total!==((u>>i)&1))throw Error("cut flow");cutChecks++;
 let h=Array.from({length:M},(_,z)=>f[i][z&~(1<<i)]&1);for(let j=0;j<n;j++)for(let z=0;z<M;z++)if((z>>j)&1)h[z]^=h[z^(1<<j)];if(h[(M-1)^(1<<i)]!==((u>>i)&1)||h[M-1]!==0)throw Error("degree");degreeChecks++;}
 }}
 // 2-phase routes for random permutations and independently sampled intermediate vertices.
 for(let n=2;n<=8;n++){let M=1<<n;for(let trial=0;trial<25;trial++){let p=Array.from({length:M},(_,i)=>i);for(let i=M-1;i;i--){let j=rnd(i+1);[p[i],p[j]]=[p[j],p[i]];}let f=Array.from({length:n},()=>new Int32Array(M));function path(x,y){for(let i=0;i<n;i++)if(((x^y)>>i)&1){let v=x^(1<<i),z=x&~(1<<i);f[i][z]+=((x>>i)&1)?-1:1;x=v;}}for(let x=0;x<M;x++){let z=rnd(M);path(x,z);path(z,p[x]);}for(let x=0;x<M;x++){let d=0;for(let i=0;i<n;i++)d+=((x>>i)&1)?-f[i][x^(1<<i)]:f[i][x];if(d!==0)throw Error("permutation");routeChecks++;}}}
 return {capChecks,cutChecks,degreeChecks,routeChecks};
}
console.log(main());
