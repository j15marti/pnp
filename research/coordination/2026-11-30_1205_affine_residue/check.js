function run(){
 const assert=(a,m)=>{if(!a)throw Error(m||"check failed")};
 const par=x=>{let s=0;for(;x;x>>=1)s^=x&1;return s};
 const choose=(n,k)=>{let c=1n;if(k>n)return 0n;for(let i=1;i<=k;i++)c=c*BigInt(n-i+1)/BigInt(i);return c};
 let digitChecks=0, simplexWords=0, localWords=0, crtChecks=0;
 for(const p of [2,3,5,7])for(let j=0;p**j<=100;j++)for(let e=0;e<=100;e++){assert(Number(choose(e,p**j)%BigInt(p))===Math.floor(e/p**j)%p);digitChecks++}
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 for(let w=0;w<8;w++){let count=0;for(let b=0;b<8;b++){const x=w+(b<<3);const F=S([1,2,3],4,5,6);count+=Number(F.every(c=>c.some(l=>((x>>(Math.abs(l)-1)&1)^Number(l<0))===1)));localWords++}assert((count>0)===(w>0))}
 for(let d=1;d<=9;d++){const g=(1<<d)-1;let z=0;for(let u=0;u<1<<d;u++){let E=0,T=0;for(let v=1;v<=g;v++){let x=par(u&v);let O=[];for(let w=0;w<8;w++)if(par(w)){O.push([0,1,2].reduce((s,i)=>s+(((i===0?x:0)^(w>>i&1))),0))}E+=O.filter(t=>t===0).length;T+=O.filter(t=>t%2===0).length;}assert(E===(u===0?0:1<<(d-1))&&T===4*E);if(E%3===0&&T/2%3===0)z++;simplexWords++}assert(z===1)}
 const P=[1,0,0,0,0,1],Q=[0,0,1,1,0,0];for(const q of [2,3])for(let a=0;a<q;a++){assert(P.reduce((s,c,i)=>s+(i%q===a?c:0),0)===Q.reduce((s,c,i)=>s+(i%q===a?c:0),0));crtChecks++}
 return {digitChecks,simplexWords,localWords,crtChecks};
}
console.log(JSON.stringify(run()));
