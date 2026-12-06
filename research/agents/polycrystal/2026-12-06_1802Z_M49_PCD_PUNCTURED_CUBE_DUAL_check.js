const run = ()=>{
let counts={rank:0,dual:0,flat:0,fiber:0,tiling:0,query:0,raw:0};
function rank(xs){const piv=new Map();for(let a of xs){while(a){let p=a.toString(2).length-1;if(piv.has(p))a^=piv.get(p);else{piv.set(p,a);break}}}return piv.size}
const wt=x=>{let k=0;while(x){x&=x-1;k++}return k};
for(let d=1;d<=3;d++)for(let g=2;g<=4;g++){let b=d+1,L=(1<<b)-1,n=g*b,S=[];for(let i=0;i<g;i++)for(let a=1;a<=L;a++)S.push(a<<(i*b));let cols=[];for(let m=0;m<(1<<n);m++)if(wt(m)<=d){let a=0n;for(let i=0;i<S.length;i++)if((S[i]&m)===m)a|=1n<<BigInt(i);cols.push(a)}if(rank(cols)!==g*L-g+1)throw Error("rank");counts.rank++;for(let k=0;k<(1<<g);k++)if(wt(k)%2===0){let mask=0n;for(let i=0;i<g;i++)if(k>>i&1)mask^=BigInt(L===0?0:1)<<0n,mask^=1n<<0n,mask|=((1n<<BigInt(L))-1n)<<BigInt(i*L);for(const v of cols){let a=v&mask,p=0;while(a){a&=a-1n;p^=1}if(p)throw Error("dual");counts.dual++}}
let set=new Set(S);for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++)for(let k=j+1;k<S.length;k++){let a=S[i],b1=S[j],c=S[k];let block=v=>Math.floor((31-Math.clz32(v))/(d+1));if(set.has(a^b1^c)&&!(block(a)===block(b1)&&block(a)===block(c)))throw Error("cross plane");counts.flat++}}
for(let g=3;g<=4;g++){let N=1<<g;for(let mask=1;mask<(1<<N);mask++){let C=[];for(let p=0;p<N;p++)if(mask>>p&1)C.push(p);let good=true;for(let y=0;y<N/2;y++){let label=p=>p===y||p===(y^(N-1));if(C.every(p=>label(p)===label(C[0])))continue;if(!Array.from({length:g},(_,i)=>i).some(i=>[0,1].every(bit=>{let F=C.filter(p=>(p>>i&1)===bit);return F.every(p=>label(p)===label(F[0]))}))) {good=false;break}}
if(good&&C.length>g)throw Error("fiber");counts.fiber++}}
for(let g=3;g<=10;g++){let m=Math.floor(Math.log2(g)),k=1<<m,N=1<<g,groups=new Map();function H(p){let v=0;for(let i=0;i<g;i++)if(p>>i&1)v^=i<k?i:0;return v}for(let p=0;p<N;p++){let c=p^(1<<H(p));if(H(c)!==0)throw Error("syndrome");if(!groups.has(c))groups.set(c,[]);groups.get(c).push(p)}
if(groups.size!==N/k||[...groups.values()].some(x=>x.length!==k))throw Error("tiling");counts.tiling+=N;
for(let [c,ps] of groups)for(let p of ps)for(let y=0;y<N/2;y++){let v=ps.filter(z=>z===y||z===(y^(N-1)));if(v.length>1)throw Error("complement");let ans=false;if(v.length){let i=31-Math.clz32(v[0]^c);ans=(p>>i&1)===(v[0]>>i&1)}if(ans!==(p===y||p===(y^(N-1))))throw Error("query");counts.query++}}
for(let g=2;g<=5;g++)for(let L=1;L<=3;L++){let N=g*L;for(let mask=0;mask<(1<<N);mask++){let rem=0;for(let i=0;i<g;i++)if(((mask>>(i*L))&((1<<L)-1))!==((1<<L)-1))rem++;let columns=[];for(let j=0;j<N;j++)if(!(mask>>j&1)){let i=Math.floor(j/L);columns.push(BigInt(i===g-1?(1<<(g-1))-1:1<<i))}if(rank(columns)!==Math.min(rem,g-1))throw Error("projection");counts.raw++}}
return counts;
};
console.log(JSON.stringify(run(),null,2));
