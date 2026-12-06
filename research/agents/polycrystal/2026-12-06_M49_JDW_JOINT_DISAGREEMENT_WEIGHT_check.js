function check(){
 let counts={distance:0,degree:0,refuter:0,list:0}, state=123456789;
 function rnd(n){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%n}
 function ok(x,k){if(!x)throw Error(k);counts[k]++}
 function deg(a,v){let b=a.slice();for(let i=0;i<v;i++)for(let j=0;j<b.length;j++)if(j&(1<<i))b[j]^=b[j^(1<<i)];let d=-1;for(let j=0;j<b.length;j++)if(b[j]){let c=0;for(let x=j;x;x>>>=1)c+=x&1;d=Math.max(d,c)}return d}
 // Exhaust all Boolean tables up to four variables for minimum-weight bound.
 for(let v=1;v<=4;v++){let N=1<<v;for(let f=1;f<2**N;f++){let a=Array.from({length:N},(_,x)=>(f>>>x)&1),w=a.reduce((s,x)=>s+x,0);ok(w>=2**(v-deg(a,v)),"degree")}}
 for(let n=1;n<=3;n++)for(let r=1;r<=3;r++){let v=n+r+1,N=1<<v,m=1<<n;for(let trial=0;trial<200;trial++){
 let F=Array.from({length:m},()=>rnd(2)),Z=F.reduce((s,x)=>s+x,0),pi=Array.from({length:N},(_,x)=>x);for(let j=N-1;j>0;j--){let k=rnd(j+1);[pi[j],pi[k]]=[pi[k],pi[j]]}
 let f0=pi.map(x=>(x>>>(v-1))&1),diff=pi.map(x=>((x>>>n)&((1<<r)-1))===0?F[x&(m-1)]:0),f1=f0.map((x,i)=>x^diff[i]);
 ok(f0.reduce((s,x)=>s+x,0)===N/2&&f1.reduce((s,x)=>s+x,0)===N/2&&diff.reduce((s,x)=>s+x,0)===2*Z,"distance");
 if(Z){let lb=Math.ceil(Math.log2(N/(2*Z)));ok(Math.max(deg(f0,v),deg(f1,v))>=lb,"degree");if(Z===1)ok(deg(diff,v)===v-1,"degree")}
 // degree-1 candidate disagreement, check sampling lower bound if nonzero.
 let mask=rnd(N),c=rnd(2),q=Array.from({length:N},(_,x)=>{let y=x&mask,b=c;while(y){b^=y&1;y>>>=1}return b});
 if(q.some(Boolean)){let mismatch=q.reduce((s,x,i)=>s+(x!==diff[i]),0);ok(mismatch/N>=.5-2**(-r),"refuter")}
 }}
 // all 2-bit cache maps with one-bit tag; all candidate lists of size <=2.
 let N=4,lists=[];for(let a=0;a<16;a++){let l=[];for(let i=0;i<N;i++)if(a>>i&1)l.push(i);if(l.length<=2)lists.push(l)}
 for(let map=0;map<16;map++)for(let l0 of lists)for(let l1 of lists){let hit=0;for(let y=0;y<N;y++)hit+=Number((map>>y&1?l1:l0).includes(y));ok(hit<=Math.min(N,2*2),"list");let q0=0,q1=0;for(let y=0;y<N;y++)if(map>>y&1)q1++;else q0++;ok(hit<=Math.min(q0,2)+Math.min(q1,2),"list")}
 return counts;
}
console.log(JSON.stringify(check()));
