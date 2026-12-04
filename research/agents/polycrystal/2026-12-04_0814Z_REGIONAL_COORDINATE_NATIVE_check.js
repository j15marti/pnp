console.log(JSON.stringify((function nativeCheck(){
 const ok=(v,m)=>{if(!v)throw Error(m)},bit=i=>1n<<BigInt(i);
 const dot=(a,b)=>{let v=a&b,t=0;while(v){v&=v-1n;t^=1}return t};
 function invert(B,y){let rows=B.map((v,i)=>[v,Number(Boolean(y&bit(i)))]),d=B.length;for(let k=0;k<d;k++){let j=rows.findIndex((r,i)=>i>=k&&Boolean(r[0]&bit(k)));ok(j>=0,"invert");[rows[k],rows[j]]=[rows[j],rows[k]];for(let i=0;i<d;i++)if(i!==k&&rows[i][0]&bit(k)){rows[i][0]^=rows[k][0];rows[i][1]^=rows[k][1]}}
 return rows.reduce((v,r,i)=>v|(r[1]?bit(i):0n),0n)}
 let seed=0x94e2381f;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 function source(d,hard){let B=Array.from({length:d},(_,i)=>bit(i));for(let i=0;i<6*d;i++){let a=rnd(d),b=rnd(d);if(a!==b)B[a]^=B[b]}let next=d+1,C=[],gates=[],ys=[];
 const add=(...a)=>{ok(a.length===3&&new Set(a.map(Math.abs)).size===3,"proper");C.push(a)};
 const binary=(a,b)=>{let p=next++;add(a,b,p);add(a,b,-p)};
 const unit=a=>{let p=next++,q=next++;for(let i of [-1,1])for(let j of [-1,1])add(a,i*p,j*q)};
 const xor=(a,b)=>{let c=next++;add(a,b,-c);add(a,-b,c);add(-a,b,c);add(-a,-b,-c);gates.push([a,b,c]);return c};
 for(let row of B){let ids=Array.from({length:d},(_,i)=>i+1).filter(i=>row&bit(i-1));let a=ids[0];for(let b of ids.slice(1))a=xor(a,b);ys.push(a)}
 for(let i=0;i<d;i++)for(let j=i+1;j<d;j++)binary(-ys[i],-ys[j]);if(hard){unit(ys[0]);unit(ys[1])}
 return {B,C,gates,ys,n:next-1}}
 function numerical(S,h,truth){let A=[1,2,h],C=[[1,1,0,2],[-1,1,0,2],[1,2,1,0]],rail=[];
 for(let i=1;i<=S.n;i++){let p=A.length,q=p+1;rail[i]=[p,q];A.push(truth[i]?h:1,truth[i]?1:h);C.push([1,1,p,q],[-1,1,p,q])}
 const lit=l=>rail[Math.abs(l)][l>0?0:1];
 for(let [X,Y,Z] of S.C){let a=A.length,b=a+1,c=a+2;let vx=Boolean(truth[Math.abs(X)])===(X>0),vy=Boolean(truth[Math.abs(Y)])===(Y>0),vz=Boolean(truth[Math.abs(Z)])===(Z>0);
 if(h===3){ok(vx||vy||vz,"Boolean witness");A.push(vx||vy?2:3,vx?1:2,vy?1:2)}else A.push(3,2,2);
 C.push([1,a,0,1],[-1,b,2,1],[-1,c,2,1],[-1,0,b,lit(X)],[-1,0,c,lit(Y)],[1,2,a,lit(-Z)],[1,a,b,c])}
 for(let [s,a,b,c] of C){ok(new Set([a,b,c]).size===3,"proper numeric");ok(s*(A[a]-A[b])>0||s*(A[a]-A[c])>0,"native clause")}
 return {variables:A.length,clauses:C.length}}
 let cases=[];
 for(let d of [8,16,32,48])for(let hard of [false,true]){let S=source(d,hard),y=1n,z=invert(S.B,y);ok(S.B.every((v,i)=>dot(v,z)===Number(Boolean(y&bit(i)))),"inversion check");let truth=Array(S.n+1).fill(0);for(let i=1;i<=d;i++)truth[i]=Number(Boolean(z&bit(i-1)));for(let [a,b,c] of S.gates)truth[c]=truth[a]^truth[b];ok(S.ys.every((a,i)=>truth[a]===Number(Boolean(y&bit(i)))),"gate semantics");let n=numerical(S,hard?4:3,truth);cases.push({d,hard,booleanClauses:S.C.length,...n})}
 // Exhaustive truth table of proper private numerical clause adapter.
 let adapter=0;for(let t=0;t<8;t++){let X=(t&1)?3:1,Y=(t&2)?3:1,Z=(t&4)?3:1,found=false;for(let a=1;a<=3;a++)for(let b=1;b<=3;b++)for(let c=1;c<=3;c++){let valid=(a>1||a>2)&&(b<3||b<2)&&(c<3||c<2)&&(1<b||1<X)&&(1<c||1<Y)&&(3>a||3>4-Z)&&(a>b||a>c);found||=valid;adapter++}ok(found===Boolean(t),"adapter pointwise")}
 return {cases,adapter,failures:0}
})(),null,2));
