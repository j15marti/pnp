// M49-MNR finite checks; counts do not prove asymptotics.
let checks=0;
function ok(x){if(!x)throw Error("failed assertion "+checks);checks++}
function pop(x){let r=0;while(x){x&=x-1;r++}return r}
function choose(n,k){let r=1n;for(let j=1;j<=k;j++)r=r*BigInt(n-j+1)/BigInt(j);return r}
let seed=49;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
for(let w=1;w<=80;w++){
 let m=4*(w+1),d=Math.floor(m/8),v=0n;
 for(let j=0;j<=d;j++)v+=choose(m,j);
 ok(((1n<<BigInt(w+1))-1n)*v<(1n<<BigInt(m)));
}
for(let w=1;w<=3;w++){
 let m=4*(w+1),d=Math.floor(m/8),lim=1<<m;
 for(let rep=0;rep<100;rep++){
  let centers=Array.from({length:(1<<(w+1))-1},()=>rnd()%lim);
  let y=0;for(;y<lim;y++)if(centers.every(c=>pop(c^y)>d))break;
  ok(y<lim);for(const c of centers)ok(pop(c^y)>d);
  // Both terminal polarities have a common marker mismatch witness.
  for(const c of centers){let j=0;while(j<m&&!((c^y)&(1<<j)))j++;
   ok(j<m);ok(((c>>j)&1)!==((y>>j)&1));
  }
 }
}
for(let t=1;t<=100;t++)for(let h=1;h<=t+1;h++){
 let s=Array.from({length:t},()=>1+rnd()%100),cm=s.reduce((a,b)=>a+b,0),picked=[];
 for(let i=0;i+h<=t;i+=h){let j=i;for(let k=i+1;k<i+h;k++)if(s[k]<s[j])j=k;picked.push(j+1)}
 ok(h*picked.reduce((a,j)=>a+s[j-1],0)<=cm);
 let ends=[0,...picked,t];for(let i=1;i<ends.length;i++)ok(ends[i]-ends[i-1]<=2*h);
}
console.log(checks+" assertions passed");
