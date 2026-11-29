function check(){
 const ok=(x)=>{if(!x)throw Error("check failed")};
 const maj=(a,b,c)=>(a+b+c>=2?1:0);
 function g(x,h){if(!h)return x[0];const k=x.length/3;return maj(g(x.slice(0,k),h-1),g(x.slice(k,2*k),h-1),g(x.slice(2*k),h-1))}
 const mob=(a,n)=>{for(let j=0;j<n;j++)for(let i=0;i<a.length;i++)if(i&(1<<j))a[i]^=a[i^(1<<j)];return a};
 const bits=(x,n)=>Array.from({length:n},(_,i)=>(x>>i)&1);
 const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
 const stats=[];
 for(let h=1;h<=2;h++){let n=3**h,a=Uint8Array.from({length:2**n},(_,x)=>g(bits(x,n),h)),ones=a.reduce((s,x)=>s+x,0);ok(ones===2**(n-1));let p=mob(a.slice(),n),count=0,degree=0;for(let i=0;i<p.length;i++)if(p[i]){count++;degree=Math.max(degree,pop(i))}ok(count===3**(2**h-1)&&degree===2**h);let n2=2*n,b=Uint8Array.from({length:2**n2},(_,x)=>a[x&((1<<n)-1)]^a[x>>n]);mob(b,n2);ok(b.reduce((s,x)=>s+x,0)===2*count);stats.push({h,n,assignments:a.length,boundaryAssignments:b.length,degree,count,boundaryTerms:2*count})}
 let local=0;for(let x=0;x<16;x++){let [a,b,c,o]=bits(x,4);let gate=[[a,b],[a,c],[b,c]].every(([p,q])=>(!p||!q||o)&&(p||q||!o));ok(gate===(o===maj(a,b,c)));local++}
 const cycle=v=>Array.from({length:v},(_,i)=>[i,(i+1)%v]);
 const K4=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)K4.push([i,j]);
 const pet=[...cycle(5),...Array.from({length:5},(_,i)=>[i,i+5]),...Array.from({length:5},(_,i)=>[i+5,(i+2)%5+5])];
 const graphs=[...([3,5,7,11].map(v=>({name:"ring"+v,v,edges:cycle(v)}))),{name:"K4",v:4,edges:K4},{name:"Petersen",v:10,edges:pet}];
 let rows=[];
 for(const {name,v,edges} of graphs){let hist=new Int32Array(1<<v);for(let x=0;x<2**edges.length;x++){let s=0;edges.forEach(([a,b],i)=>{if(x&(1<<i))s^=(1<<a)|(1<<b)});hist[s]++}for(let s=0;s<hist.length;s++)ok(hist[s]===(pop(s)%2?0:2**(edges.length-v+1)));rows.push({name,v,edges:edges.length,quotientAssignments:2**edges.length,oddZero:hist[1],evenZero:hist[0]})}
 return {stats,localGateAssignments:local,rows}
}
console.log(JSON.stringify(check(),null,2));
