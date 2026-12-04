function check(){
 const gcd=(a,b)=>b===0n?a:gcd(b,a%b);
 const F=(a,b=1)=>{a=BigInt(a);b=BigInt(b);let g=gcd(a,b);return [a/g,b/g]};
 const add=(a,b)=>F(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
 const mul=(a,b)=>F(a[0]*b[0],a[1]*b[1]);
 const div=(a,b)=>F(a[0]*b[1],a[1]*b[0]);
 const lt=(a,b)=>a[0]*b[1]<b[0]*a[1];
 const eq=(a,b)=>!lt(a,b)&&!lt(b,a);
 const mx=(a,b)=>lt(a,b)?b:a;
 const one=F(1);
 const e=(k,b)=>div(add(one,mul(F(k),b)),F(k+1));
 const w=(i,j)=>div(add(i.q,mul(F(j.k),i.s)),F(j.k+1));
 let edge=0,opt=0,cm=0,graphs=0,stable=0;
 for(let k=1;k<=12;k++)for(let q=10;q<=50;q+=5)for(let s=0;s<=q;s+=5){
   let Q=F(q,10),S=F(s,10),bound=w({q:Q,s:S},{k});
   for(let b=1;b<=50;b++){
     let B=F(b,50),v=mx(Q,div(S,B));
     if(lt(mul(e(k,B),v),bound))throw Error("edge lower bound");
     if(lt(v,div(add(Q,S),add(one,B))))throw Error("CM envelope");
     edge++;cm++;
   }
   if(s>0){let B=div(S,Q);if(!eq(mul(e(k,B),mx(Q,div(S,B))),bound))throw Error("optimizer");opt++;}
 }
 const matrix=a=>a.map(i=>a.map(j=>w(i,j)));
 function exhaustive(W){let n=W.length,bad=false;
   for(let root=0;root<n;root++){
     function walk(path,prod){let i=path[path.length-1];if(lt(mul(prod,W[i][root]),one))bad=true;
       for(let j=root+1;j<n;j++)if(!path.includes(j))walk([...path,j],mul(prod,W[i][j]));}
     walk([root],one);
   }return bad;
 }
 function potentials(W){let n=W.length,d=Array(n).fill(one);
   for(let z=0;z<n;z++){let next=d.slice();
     for(let i=0;i<n;i++)for(let j=0;j<n;j++){let v=mul(d[i],W[i][j]);if(lt(v,next[j]))next[j]=v;}
     if(next.every((v,j)=>eq(v,d[j])))return false;
     if(z===n-1)return true;d=next;
   }throw Error("unreachable");
 }
 let seed=384729;
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 for(let z=0;z<800;z++){let a=Array.from({length:2+rand(5)},()=>{let q=10+rand(51);return {k:1+rand(12),q:F(q,10),s:F(rand(q+1),10)}}),W=matrix(a);if(exhaustive(W)!==potentials(W))throw Error("cycle disagreement");graphs++;
   let b=a.map(i=>({...i,q:add(F(i.k+1),i.s)}));if(exhaustive(matrix(b)))throw Error("stable menu");stable++;
 }
 const a=[{k:1,q:F(33,10),s:F(1,10)},{k:3,q:F(15,10),s:F(9,10)},{k:8,q:F(4),s:F(9,10)}],W=matrix(a);
 for(let i=0;i<3;i++){if(!lt(one,W[i][i]))throw Error("self");for(let j=i+1;j<3;j++)if(!lt(one,mul(W[i][j],W[j][i])))throw Error("pair");}
 const product=mul(mul(W[0][2],W[2][1]),W[1][0]);if(!eq(product,F(2747,3000)))throw Error("triple");
 return {edge,optimizer:opt,cm,graphs,stable,triple:"2747/3000",failures:0};
}
console.log(JSON.stringify(check()));
