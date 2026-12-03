// ARC-1 finite controls. Node.js, no dependencies.
function check(ok,msg){if(!ok)throw Error(msg);}
function mul(a,b,m,p){let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&(1<<m))a^=p;}return z;}
function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
let counts={seeds:0,independence:0,moments:0,tails:0,aggregation:0};
for(const [m,p,t] of [[2,7,3],[3,11,4],[4,19,3],[5,37,2],[6,67,2]]){
  const M=1<<m, n=M**t, tables=[];
  for(let i=0;i<n;i++){let v=i,c=[];for(let j=0;j<t;j++){c.push(v%M);v=Math.floor(v/M);}
    let table=[];for(let x=0;x<M;x++){let y=0;for(let j=t-1;j>=0;j--)y=mul(y,x,m,p)^c[j];table.push(y&1);}tables.push(table);counts.seeds++;}
  for(let r=1;r<=t;r++){for(let a=0;a<M;a++){const xs=Array.from({length:r},(_,j)=>(a+j)%M);
    const hist=Array(1<<r).fill(0);for(const tab of tables){let k=0;for(const x of xs)k=(k<<1)|tab[x];hist[k]++;}
    check(hist.every(v=>v===n/(1<<r)),"independence");counts.independence++;}}
  for(let d=0;d<=m;d++){const S=1<<d;for(let a=0;a<Math.min(M,8);a++){const xs=Array.from({length:S},(_,i)=>a^i);
    for(let mask=0;mask<Math.min(S,8);mask++){for(let u=2;u<=t;u+=2){
      let sum=0n, hits=0;for(const tab of tables){let z=0;for(let j=0;j<S;j++)z+=tab[xs[j]]===parity(j&mask)?1:-1;sum+=BigInt(z)**BigInt(u);if(2*z>=S)hits++;}
      check(sum<=BigInt(n)*BigInt(u*S)**BigInt(u/2),"moment");counts.moments++;
      if(S>=16*u){check(BigInt(hits)*(1n<<BigInt(u))<=BigInt(n),"tail");counts.tails++;}
    }}}
  }
}
for(let M=1;M<=128;M*=2)for(let D=1;D<=M;D*=2)for(let t=1;t<=M;t++)for(let S=1;S<=D;S*=2){
  check(Math.min(t,S)*D>=S*Math.min(t,D),"partition inequality");counts.aggregation++;
}
console.log(JSON.stringify(counts));