function checker(){
let seed=123456789; const rnd=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n};const pc=x=>{let s=0;while(x){s+=x&1;x>>>=1}return s};const ct={bank:0,linear:0,adaptive:0,mask:0,variance:0,recovery:0,probe:0};
for(let M=2;M<=9;M++){let N=1<<M;for(let k=0;k<100;k++){
 let q=1+rnd(6), fs=[],ds=[];
 for(let j=0;j<q;j++){let d=1+rnd(2),terms=[[0,rnd(11)-5]];for(let i=0;i<M;i++)terms.push([1<<i,rnd(11)-5]);if(d===2)for(let i=0;i<M;i++)for(let l=i+1;l<M;l++)terms.push([(1<<i)|(1<<l),rnd(7)-3]);let vals=Array.from({length:N},(_,x)=>+(terms.reduce((s,[m,w])=>s+(((x&m)===m)?w:0),0)>0));let I=0;for(let x=0;x<N;x++)for(let i=0;i<M;i++)I+=vals[x]!==vals[x^(1<<i)];if(d===1){if(I/N>Math.sqrt(M)+1e-10)throw Error('linear influence');ct.linear++}if(I/N>8*d*Math.sqrt(M)+1e-10)throw Error('PTF influence');fs.push(vals);ds.push(d)}
 let h=Array.from({length:N},(_,x)=>fs.reduce((s,f,i)=>s+(f[x]<<i),0)), decode=Array.from({length:1<<q},()=>rnd(2)),err=0,edges=0,cap=0;
 for(let x=0;x<N;x++){err+=decode[h[x]]!==(pc(x)&1);for(let i=0;i<M;i++)edges+=h[x]!==h[x^(1<<i)]}
 for(const f of fs)for(let x=0;x<N;x++)for(let i=0;i<M;i++)cap+=f[x]!==f[x^(1<<i)];
 if(edges>cap||edges<(N-2*err)*M)throw Error('bank edge bound');ct.bank++;
 // Two adaptive batches: one first query; a different second query for each first answer.
 let g0=fs[0],g1=[fs[q-1],fs[Math.floor(q/2)]],out=Array.from({length:N},(_,x)=>(g0[x]<<1)|g1[g0[x]][x]);let first=0,second=[0,0],num=[0,0],infl=[0,0];
 for(let x=0;x<N;x++){num[g0[x]]++;for(let i=0;i<M;i++){let y=x^(1<<i);if(g0[x]!==g0[y])first++;else if(g1[g0[x]][x]!==g1[g0[x]][y])second[g0[x]]++;for(let b=0;b<2;b++)infl[b]+=g1[b][x]!==g1[b][y]}}
 for(let b=0;b<2;b++)if(second[b]>Math.min(num[b]*M,infl[b]))throw Error('adaptive history capacity');
 let dif=0;for(let x=0;x<N;x++)for(let i=0;i<M;i++)dif+=out[x]!==out[x^(1<<i)];if(dif!==first+second[0]+second[1])throw Error('first divergence');ct.adaptive++;
 // Sum of accepting depth-two decision trees: integer polynomial degree <=2 via finite differences.
 let v=Array(N).fill(0);for(let j=0;j<5;j++){let i=rnd(M),a=rnd(M),b=rnd(M),leaves=Array.from({length:4},()=>rnd(2));for(let x=0;x<N;x++){let bit=(x>>i)&1, next=(x>>(bit?a:b))&1;v[x]+=leaves[2*bit+next]}}let coeff=v.slice();for(let i=0;i<M;i++)for(let x=0;x<N;x++)if(x&(1<<i))coeff[x]-=coeff[x^(1<<i)];for(let x=0;x<N;x++)if(pc(x)>2&&coeff[x]!==0)throw Error('probe polynomial');ct.probe++;
}}
for(let n=2;n<=7;n++){let M=1<<n;let masks=Array.from({length:2*M},(_,s)=>Array.from({length:M},(_,i)=>(pc((s>>1)&i)&1)^(s&1)));for(let i=0;i<M;i++)for(let j=i+1;j<M;j++){let v=[0,0,0,0];for(const a of masks)v[2*a[i]+a[j]]++;if(v.some(z=>z!==M/2))throw Error('pairwise independence');ct.mask++}
 for(let k=0;k<40;k++){let x=Array.from({length:M},()=>rnd(7)&1),par=x.reduce((a,b)=>a^b,0),sum=0,sq=0,good=0;let h=Math.ceil(Math.sqrt(M));for(const a of masks){let w=0;for(let i=0;i<M;i++)w+=a[i]^x[i];sum+=w;sq+=(w-M/2)**2;if(a.reduce((a,b)=>a^b,0)!==0)throw Error('mask parity');if(Math.abs(w-M/2)<=h){if((w&1)!==par)throw Error('recovery');good++}}if(sum!==M*M||sq!==2*M*M/4)throw Error('variance');ct.variance++;if(good<1.5*M)throw Error('Chebyshev recovery');ct.recovery++}
}
return ct}
console.log(JSON.stringify(checker()));
