console.log(JSON.stringify((function check(){
 let counts={graphs:0,matrixTests:0,alphaTests:0,lexTests:0,shiftTests:0,cliqueFiberTests:0};
 function assert(x){if(!x)throw Error("assertion failed");}
 function edges(n){let e=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)e.push([i,j]);return e;}
 function graph(n,E){let N=1<<n,D=E.map(([i,j])=>(1<<i)^(1<<j)),adj=Array(N).fill(0n);for(let x=0;x<N;x++)for(const d of D)adj[x]|=1n<<BigInt(x^d);return adj;}
 function alpha(adj){const N=adj.length,bits=Array.from({length:N},(_,i)=>1n<<BigInt(i)),memo=new Map();function go(S){if(!S)return 0;if(memo.has(S))return memo.get(S);let v=-1,best=-1;for(let i=0;i<N;i++)if(S&bits[i]){let a=adj[i]&S;if(!a){let z=1+go(S^bits[i]);memo.set(S,z);return z;}let d=0;while(a){a&=a-1n;d++;}if(d>best){best=d;v=i;}}let R=S^bits[v],z=Math.max(go(R),1+go(R&~adj[v]));memo.set(S,z);return z;}return go((1n<<BigInt(N))-1n);}
 function lex(adj){let N=adj.length,res=Array(N*N).fill(0n);for(let x=0;x<N*N;x++)for(let y=0;y<N*N;y++){let a=Math.floor(x/N),b=Math.floor(y/N),c=x%N,d=y%N;if((a!==b&&(adj[a]&(1n<<BigInt(b))))||(a===b&&(adj[c]&(1n<<BigInt(d)))))res[x]|=1n<<BigInt(y);}return res;}
 function dot(a,b){let x=a&b,p=0;while(x){x&=x-1;p^=1;}return p;}
 function rank(rows){let span=new Set([0]);for(let x of rows)for(let y of [...span])span.add(x^y);return Math.log2(span.size);}
 for(let n=1;n<=4;n++){const all=edges(n);for(let mask=0;mask<(1<<all.length);mask++){const E=all.filter((_,i)=>mask>>i&1),adj=graph(n,E),a=alpha(adj);counts.graphs++;
 let omega=1;for(let S=1;S<(1<<n);S++){let vertices=Array.from({length:n},(_,i)=>i).filter(i=>S>>i&1);if(vertices.every(i=>vertices.every(j=>i===j||E.some(([u,v])=>u===Math.min(i,j)&&v===Math.max(i,j)))))omega=Math.max(omega,vertices.length);}
 assert(a*omega<=1<<n);counts.alphaTests++;
 let chi=n;for(let k=1;k<=n;k++){let ok=false;for(let b=0;b<k**n;b++){let cols=Array.from({length:n},(_,i)=>Math.floor(b/k**i)%k);if(E.every(([i,j])=>cols[i]!==cols[j])){ok=true;break;}}if(ok){chi=k;break;}}
 for(let k=0;k<=2;k++){let q=1<<k,exists=false;for(let b=0;b<q**n;b++){let cols=Array.from({length:n},(_,i)=>Math.floor(b/q**i)%q),proper=E.every(([i,j])=>cols[i]!==cols[j]);let f=x=>cols.reduce((v,c,i)=>v^((x>>i&1)?c:0),0);let ok=true;for(let x=0;x<(1<<n);x++)for(let [i,j] of E)if(f(x)===f(x^(1<<i)^(1<<j)))ok=false;assert(ok===proper);counts.matrixTests++;exists||=ok;}assert(exists===(chi<=q));}
 if(n<=3){assert(alpha(lex(adj))===a*a);counts.lexTests++;}
 }}
 for(let r=1;r<=4;r++){const q=1<<r;for(let t=0;t<=2;t++)for(let code=0;code<q**(t+1);code++){let rows=Array.from({length:t+1},(_,i)=>Math.floor(code/q**i)%q),generated=[];for(let mask=0;mask<(1<<t);mask++){let u=rows[0];for(let i=0;i<t;i++)if(mask>>i&1)u^=rows[i+1];generated.push(u);}assert(rank(generated)===rank(rows));for(let d=1;d<q;d++)assert(generated.some(v=>dot(v,d))===rows.some(v=>dot(v,d)));counts.shiftTests++;}}
 for(let n of [2,4,8,16]){let m=Math.log2(n),E=edges(n),hist=Array(n).fill(0),f=x=>{let a=0;for(let i=0;i<n;i++)if(x>>i&1)a^=i;return a;};for(let x=0;x<(1<<n);x++){let a=f(x);hist[a]++;for(let [i,j] of E){assert(a!==f(x^(1<<i)^(1<<j)));counts.cliqueFiberTests++;}}assert(hist.every(v=>v===(1<<n)/n));}
 return counts;
})(), null, 2));
