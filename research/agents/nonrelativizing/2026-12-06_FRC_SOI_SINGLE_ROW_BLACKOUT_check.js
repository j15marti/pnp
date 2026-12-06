// FRC-SOI-SRB finite combinatorial controls, not an asymptotic proof.
const n=3,N=1<<n,claims=N+2;let masks=0,consistent=0,caps=0,nonmonotone=0;
function escape(i){return i<N?i:i===N?N-1:0}
function truth(i,out){return i<N?out!==i:i===N?out===0:out!==0}
for(let mask=0;mask<(1<<claims);mask++){for(let def of [0,N-1]){let first=-1;for(let i=0;i<claims;i++)if(mask>>i&1){first=i;break}let out=first<0?def:escape(first);let sound=true;for(let i=0;i<claims;i++)if((mask>>i&1)&&!truth(i,out))sound=false;if(sound!==(mask===0))throw Error("soundness");masks++;if(sound)consistent++}}
for(let a=0;a<16;a++)for(let b=0;b<16;b++)for(let c=0;c<16;c++){let stages=[a,b,c];let pref=0;for(let m=0;m<stages.length;m++){pref|=stages[m];let expected=stages.slice(0,m+1).some(x=>x!==0);if((pref!==0)!==expected)throw Error("prefix cap");caps++}if(a!==0&&b===0&&c===0)nonmonotone++}
console.log({masks,consistent,caps,nonmonotone});
