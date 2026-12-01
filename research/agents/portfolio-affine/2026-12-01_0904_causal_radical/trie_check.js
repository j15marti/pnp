function checkTrie(){
 const bit=i=>1n<<BigInt(i), has=(x,i)=>!!(x&bit(i)), pivot=x=>x.toString(2).length-1;
 function insert(B,x,tag=0n){while(x){let j=pivot(x);if(B.has(j)){let [v,t]=B.get(j);x^=v;tag^=t}else{B.set(j,[x,tag]);return true}}return false}
 function solve(B,x){let t=0n;while(x){let j=pivot(x);if(!B.has(j))return null;let [v,u]=B.get(j);x^=v;t^=u}return t}
 function q(P,x){let v=P.c;for(let i=0;i<P.n;i++)if(has(x,i))v^=P.l[i];for(let [i,j,a] of P.e)if(has(x,i)&&has(x,j))v^=a;return v}
 function brute(P,x=0n,i=0){if(i===P.n)return q(P,x)===0n;let a=brute(P,x,i+1);return P.owners[i]==="E"?a||brute(P,x|bit(i),i+1):a&&brute(P,x|bit(i),i+1)}
 function trie(P){let B=new Map(),keep=[],nl=[],dropped=0;
 for(let i=P.n-1;i>=0;i--)if(P.pure[i]){if(insert(B,P.l[i],bit(i)))keep.push(i);else dropped++}else{keep.push(i);nl.push(i)}
 keep.reverse();let root={},leaves=0,nodes=1;
 for(let z=0n;z<bit(nl.length);z++){let x=0n;for(let j=0;j<nl.length;j++)if(has(z,j))x|=bit(nl[j]);let y=solve(B,q(P,x));if(y===null)continue;x|=y;let v=root;for(let j of keep){let b=+has(x,j);if(!v[b]){v[b]={};nodes++}v=v[b]}leaves++}
 function evalNode(v,i){if(!v)return false;if(i===keep.length)return true;let a=evalNode(v[0],i+1);return P.owners[keep[i]]==="E"?a||evalNode(v[1],i+1):a&&evalNode(v[1],i+1)}
 return {ans:leaves>0&&evalNode(root,0),leaves,nodes,dropped,s:nl.length}}
 let seed=16492026;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 let cases=0,truths=0,dropped=0,leaves=0,nodes=0,maxS=0;
 for(let t=0;t<2500;t++){let n=1+rnd(10),m=1+rnd(6),P={n,m,c:BigInt(rnd(2**m)),l:Array.from({length:n},()=>BigInt(rnd(2**m))),owners:Array.from({length:n},()=>rnd(2)?"E":"A"),pure:Array.from({length:n},()=>rnd(2)===0),e:[]};for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(!P.pure[i]&&!P.pure[j]&&rnd(3)===0){let a=BigInt(rnd(2**m));if(a)P.e.push([i,j,a])}let r=trie(P);if(r.ans!==brute(P))throw Error("trie mismatch "+t);cases++;truths+=+r.ans;dropped+=r.dropped;leaves+=r.leaves;nodes+=r.nodes;maxS=Math.max(maxS,r.s)}
 let growing=[];for(let n of [16,64,256,1024]){ // long quantified sequence of pure coordinates, two nonlinear bits
 let P={n:n+2,m:n,c:0n,l:Array.from({length:n+2},(_,i)=>i<n?bit(i):0n),owners:Array(n+2).fill("E"),pure:Array.from({length:n+2},(_,i)=>i<n),e:[[n,n+1,bit(0)]]};P.owners[n]="A";P.owners[n+1]="E";let a=trie(P);if(!a.ans)throw Error("growing true");P.owners[n+1]="A";let b=trie(P);if(b.ans)throw Error("growing false");growing.push({pure:n,nonlinear:2,leaves:a.leaves,nodes:a.nodes,truths:[a.ans,b.ans]})}
 return {cases,truths,dropped,leaves,nodes,maxS,growing}
}
console.log(JSON.stringify(checkTrie(),null,2));
