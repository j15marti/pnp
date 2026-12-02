function check(){
  const n=3, W=1<<n;
  const bit=(x,j)=>(x>>(n-1-j))&1;
  function policies(own){let u=0,positions=[];for(const o of own){if(o==="U")u++;else positions.push(1<<u);}let sum=positions.reduce((a,b)=>a+b,0);return Array.from({length:1<<sum},(_,x)=>{let at=0;return positions.map(s=>{const v=(x>>at)&((1<<s)-1);at+=s;return v;});});}
  function traces(own,p){const z=[];let nu=own.filter(o=>o==="U").length;for(let w=0;w<1<<nu;w++){let t=0,u=0,ui=0,ei=0;for(const o of own){let b;if(o==="U"){b=(w>>(nu-1-ui++))&1;u=2*u+b;}else b=(p[ei++]>>u)&1;t=2*t+b;}z.push(t);}return z;}
  function consistent(own,a,b){if(a===b)return true;for(let j=0;j<n;j++)if(bit(a,j)!==bit(b,j))return own[j]==="E";throw Error("difference");}
  function sortedValid(own,ts){let a=[...ts].sort((a,b)=>a-b);return a.every((v,i)=>i===0||consistent(own,a[i-1],v));}
  function pairValid(own,ts){return ts.every((a,i)=>ts.slice(0,i).every(b=>consistent(own,a,b)));}
  function closure(own,ps,pay){function f(j,t,u,ei,S){if(j===n)return !!((pay>>t)&1);if(own[j]==="U")return f(j+1,2*t,2*u,ei,S)&&f(j+1,2*t+1,2*u+1,ei,S);for(let b=0;b<2;b++){let R=S.filter(p=>((p[ei]>>u)&1)===b);if(R.length&&f(j+1,2*t+b,u,ei+1,R))return true;}return false;}return f(0,0,0,0,ps);}
  function bad(own,T,pay){const L=T.map(ts=>ts.filter(t=>!((pay>>t)&1)));function g(i,ts){if(i===L.length)return sortedValid(own,ts);return L[i].some(t=>g(i+1,[...ts,t]));}return g(0,[]);}
  let adjacency=0,games=0,triples=0,weakOnly=0;
  for(let mask=0;mask<W;mask++){const own=Array.from({length:n},(_,j)=>bit(mask,j)?"E":"U");const P=policies(own),T=P.map(p=>traces(own,p));
    for(let s=0;s<1<<W;s++){const ts=Array.from({length:W},(_,i)=>i).filter(i=>(s>>i)&1);if(sortedValid(own,ts)!==pairValid(own,ts))throw Error("adjacency");adjacency++;}
    const banks=[];for(let a=0;a<P.length;a++)for(let b=a;b<P.length;b++)banks.push(a===b?[a]:[a,b]);
    for(let a=0;a+2<P.length;a++)banks.push([a,a+1,a+2]);
    for(let pay=0;pay<1<<W;pay++)for(const ids of banks){const win=closure(own,ids.map(i=>P[i]),pay);if(win===bad(own,ids.map(i=>T[i]),pay))throw Error("duality");if(win&&!ids.some(i=>T[i].every(t=>(pay>>t)&1)))weakOnly++;games++;if(ids.length===3)triples++;}
  }
  let sharp=0;for(let m=1;m<=8;m++){const P=1<<m;for(let missing=0;missing<P;missing++){if(!Array.from({length:P},(_,x)=>x).filter(x=>x!==missing).every(y=>y!==missing))throw Error("sharp");sharp++;}}
  return {adjacency,games,triples,weakOnly,sharp};
}
console.log(JSON.stringify(check(),null,2));
