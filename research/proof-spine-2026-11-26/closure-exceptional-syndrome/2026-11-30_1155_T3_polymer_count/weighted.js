function check(){
 const assert=(b,m)=>{if(!b)throw Error(m)},sat=(c,x)=>c.some(l=>((x>>>(Math.abs(l)-1))&1)===(l>0?1:0)),en=(F,x)=>F.reduce((s,c)=>s+ +!sat(c,x),0);
 const S=(p,a,b,c)=>[[p[0],-a,b],[p[1],-b,c],[p[2],a,-c],[a,b,c],[-a,-b,-c]];
 let counts=[];for(let p=0;p<8;p++){let k=0;for(let a=0;a<8;a++)k+=+(en(S([1,2,3],4,5,6),p|(a<<3))===0);counts.push(k)}let w=2*counts[1]*counts[7];assert(w===2*counts[1]*counts[7]&&w>0,"weight");let exact=0;for(let x=0;x<256;x++)exact+=+(en(S([1,2,2],3,4,5).concat(S([1,-2,-2],6,7,8)),x)===0);assert(w===exact,"forced enforcer extension factor");
 let U=[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]].flatMap((p,i)=>S(p,4+3*i,5+3*i,6+3*i));let V=U.map(c=>c.slice());V[0][0]=-1;V[10][0]=1;let inputs=[U,V];
 for(let g=2;g<=4;g++){let F=[];for(let i=0;i<g;i++){for(let a=0;a<3;a++){let j=3*((i+1)%g);F.push([3*i+a+1,-(j+(a+1)%3+1),-(j+(a+2)%3+1)])}F.push([3*i+1,3*i+2,3*i+3])}inputs.push(F)}
 let nWords=0,checks=0,componentChecks=0,dfsNodes=0,rows=[];
 for(let F of inputs){let n=3*F.length/4,max=(1<<n)-1;let E=Array.from({length:max+1},(_,x)=>en(F,x));nWords+=E.length;let adj=Array(n).fill(0);for(let c of F)for(let u of c)for(let v of c)if(Math.abs(u)!==Math.abs(v))adj[Math.abs(u)-1]|=1<<(Math.abs(v)-1);function nb(s){let z=0;while(s){let b=s&-s;s^=b;z|=adj[31-Math.clz32(b)]}return z}function comps(s){let a=[];while(s){let c=s&-s;while(true){let t=c|(nb(c)&s);if(t===c)break;c=t}a.push(c);s^=c}return a}
 for(let r=0;r<=1;r++){let pins=(1<<r)-1;for(let b=0;b<=pins;b++){let min=Infinity,a=0;for(let x=0;x<=max;x++)if((x&pins)===b&&E[x]<min){a=x;min=E[x]}for(let h=0;h<=2;h++){let P=[],total=0;for(let x=0;x<=max;x++)if((x&pins)===b&&E[x]<=min+h){total++;let d=x^a;if(d&&comps(d).length===1)P.push([d,E[x]-min]);let cs=comps(d);let w=0;for(let c of cs){let z=E[a^c]-min;assert(z>=0,"nonnegative");w+=z;componentChecks++}assert(w===E[x]-min,"additive");}for(let K of [8,32,128]){let q=0;function go(start,blocked,budget){if(++q>=K)return;for(let i=start;i<P.length;i++){let [s,w]=P[i];if(!(s&blocked)&&w<=budget){go(i+1,blocked|s|nb(s),budget-w);if(q>=K)return}}}go(0,0,h);assert(q===Math.min(K,total),"weighted count");checks++;dfsNodes+=q}if(r===0)rows.push({n,min,h,total,polymers:P.length})}}}}
 return {nWords,checks,componentChecks,dfsNodes,counts,forcedRailExtensionFactor:w,rows}
}
console.log(JSON.stringify(check(),null,2));
