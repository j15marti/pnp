function checker(){
let seed=20261204;const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
const A=(p,msg)=>{if(!p)throw Error(msg)};
const pop=m=>m.toString(2).replace(/0/g,"").length;
function reach(n,E,s,mask,only=-2){let R=Array(n).fill(false);R[s]=true;let Q=[s],adj=Array.from({length:n},()=>[]);for(let [u,v,g] of E)if(g<0||(!(mask>>g&1)&&(only===-2||g===only)))adj[u].push(v);for(let u of Q)for(let v of adj[u])if(!R[v]){R[v]=true;Q.push(v)}return R}
function optimum(n,E,k,t=n-1){let best=Infinity;for(let m=0;m<1<<k;m++)if(!reach(n,E,0,m)[t])best=Math.min(best,pop(m));return best}
function native(n,E,k){let size=0;const p=Array.from({length:k+3},()=>size++),C=[],a=[];const add=(s,i,j,l)=>C.push([s,i,j,l]);for(let i=0;i<k+2;i++){let z=size++;add(1,p[i+1],p[i],z);add(1,z,p[i],p[i+1]);a.push(z)}
const rails=Array.from({length:n},()=>size++),aux=rails.map(()=>size++);for(let j=0;j<n;j++){add(1,p[1],rails[j],aux[j]);add(-1,p[k+1],rails[j],aux[j])}
add(-1,p[k+1],rails[0],p[0]);add(1,p[1],rails[n-1],p[k+2]);
const edgeAux=E.map(([u,v,g])=>{let z=size++,lo=g<0?p[1]:p[g+1],hi=g<0?p[1]:p[g+2];add(1,hi,z,rails[u]);add(-1,lo,z,rails[v]);return z});return {size,p,C,a,rails,aux,edgeAux}}
const ok=(c,X)=>{let [s,i,j,l]=c;return s*(X[i]-X[j])>0||s*(X[i]-X[l])>0};
function pins(k,m){let p=[1,2];for(let g=0;g<k;g++)p.push(p.at(-1)+1+(m>>g&1));p.push(p.at(-1)+1);return p}
let local=0,profiles=0,witnesses=0,networks=0,reverse=0,nativeProfiles=0,gateProfiles=0,mincutChecks=0;
for(let k=1;k<=4;k++)for(let m=0;m<1<<k;m++){let p=pins(k,m),H=p.at(-1);
for(let v=1;v<=H;v++){let feasible=false;for(let z=1;z<=H;z++)feasible||=(p[1]>v||p[1]>z)&&(p[k+1]<v||p[k+1]<z);A(feasible===(v<p[1]||v>p[k+1]),"rail");local++}
for(let g=-1;g<k;g++)for(let a of [p[0],p.at(-1)])for(let b of [p[0],p.at(-1)]){let lo=g<0?p[1]:p[g+1],hi=g<0?p[1]:p[g+2],feasible=false;for(let z=1;z<=H;z++)feasible||=(hi>z||hi>a)&&(lo<z||lo<b);A(feasible===(a===p[0]||b===p.at(-1)||(g>=0&&!!(m>>g&1))),"guard");local++}}
for(let it=0;it<160;it++){let n=2+rand(6),k=1+rand(5),E=Array.from({length:rand(18)},()=>[rand(n),rand(n),rand(k+1)-1]);let F=native(n,E,k);A(F.C.every(c=>new Set(c.slice(1)).size===3),"proper");networks++;
for(let m=0;m<1<<k;m++){let p=pins(k,m),R=reach(n,E,0,m),sat=!R[n-1],ref=false;
for(let b=0;b<1<<n;b++)if((b&1)&&!(b>>(n-1)&1)&&E.every(([u,v,g])=>!(b>>u&1)||(b>>v&1)||(g>=0&&(m>>g&1))))ref=true;
A(sat===ref,"label cut");profiles++;
if(sat){let X=Array(F.size);F.p.forEach((v,i)=>X[v]=p[i]);F.a.forEach((v,i)=>X[v]=p[i+1]);F.rails.forEach((v,i)=>{X[v]=R[i]?p.at(-1):p[0];X[F.aux[i]]=R[i]?p[0]:p.at(-1)});
E.forEach(([u,v,g],j)=>{let lo=g<0?p[1]:p[g+1];X[F.edgeAux[j]]=R[u]&&!R[v]?lo+1:R[u]?p[0]:!R[v]?p.at(-1):p[0]});
A(X.every(x=>x>=1&&x<=p.at(-1))&&F.C.every(c=>ok(c,X)),"native reconstruction");witnesses++}
}}
function compile(n,C){let E=[];for(let [a,b,g] of C)E.push([a^1,b,g],[b^1,a,g]);return E}
function twoLayer(n,E){let V=2*n,N=2+2*V*n,G=[];for(let i=0;i<n;i++){let o=1+2*V*i,p=2*i,q=p^1;G.push([0,o+p,-1],[o+q,o+V+q,-1],[o+V+p,N-1,-1]);for(let [u,v,g] of E)G.push([o+u,o+v,g],[o+V+u,o+V+v,g])}return [N,G]}
const lit=(a,b)=>!!((b>>(a>>1)&1)^(a&1));
for(let it=0;it<140;it++){let n=1+rand(5),k=1+rand(4),C=Array.from({length:rand(18)},()=>[rand(2*n),rand(2*n),rand(k+1)-1]),[N,G]=twoLayer(n,compile(n,C));
for(let m=0;m<1<<k;m++){let sat=false;for(let b=0;b<1<<n;b++)if(C.every(([a,c,g])=>(g>=0&&(m>>g&1))||lit(a,b)||lit(c,b)))sat=true;A(sat===!reach(N,G,0,m)[N-1],"two-layer");reverse++}}
for(let it=0;it<100;it++){let t=1+rand(3),n=2+rand(3),k=t+1,H=2*t+1,C=[];
for(let j=0;j<10;j++){let a=rand(t+n),b=rand(t+n),c=rand(t+n);if(new Set([a,b,c]).size===3&&(a<t||(b<t&&c<t)))C.push([rand(2)?1:-1,a,b,c])}
let B=[],bad=false;function clause(a,b,g){if(a===-1||b===-1)return;if(a===-2&&b===-2){A(g<0,"empty guarded");bad=true;return}if(a===-2)a=b;if(b===-2)b=a;B.push([a,b,g])}
function th(v,h){if(h<=1)return -1;if(h>H)return -2;return 2*((v-t)*(H-1)+h-2)}
const neg=l=>l<0?(l===-1?-2:-1):l^1;
function gt(a,b){if(a<t&&b<t)return 2*(a+1)>2*(b+1)?-1:-2;if(a<t)return neg(th(b,2*(a+1)));if(b<t)return th(a,2*(b+1)+1);throw Error("uncovered")}
for(let v=t;v<t+n;v++){for(let h=2;h<H;h++)clause(neg(th(v,h+1)),th(v,h),-1);for(let g=0;g<k;g++){let h=2*g+1;clause(neg(th(v,h)),th(v,h+1),g)}}
for(let [s,a,b,c] of C)clause(s===1?gt(a,b):gt(b,a),s===1?gt(a,c):gt(c,a),-1);
let [N,G]=twoLayer(n*(H-1),compile(n*(H-1),B));if(bad)G.push([0,N-1,-1]);
for(let m=0;m<1<<k;m++){let allowed=Array.from({length:H},(_,i)=>i+1).filter(v=>v%2===0||m>>(v-1)/2&1),X=Array.from({length:t},(_,i)=>2*(i+1)),sat=false;
function rec(j){if(j===n){sat||=C.every(c=>ok(c,X));return}for(let v of allowed){X[t+j]=v;rec(j+1);if(sat)return}}rec(0);A(sat===!reach(N,G,0,m)[N-1],"native reverse");nativeProfiles++}}
function safe(n,E,g){let Q=E.filter(e=>e[2]===g);return Q.every(([u])=>{let R=reach(n,E,u,0,g);return Q.every(([,v])=>R[v])})}
function augment(n,E,k){let G=E.filter(e=>e[2]<0),N=n;for(let g=0;g<k;g++){let Q=E.filter(e=>e[2]===g);if(!Q.length)continue;if(!safe(n,E,g))return null;let a=N++,b=N++;for(let [u,v] of Q)G.push([u,a,-1],[b,v,-1]);G.push([a,b,g])}return [N,G]}
function cut(n,E,s,t,k){let cap=Array.from({length:n},()=>Array(n).fill(0)),big=k+1;for(let [u,v,g] of E)cap[u][v]+=g<0?big:1;let flow=0;while(flow<big){let pred=Array(n).fill(-1),Q=[s];pred[s]=s;for(let u of Q)for(let v=0;v<n;v++)if(cap[u][v]>0&&pred[v]<0){pred[v]=u;Q.push(v)}if(pred[t]<0)return flow;let a=big;for(let v=t;v!==s;v=pred[v])a=Math.min(a,cap[pred[v]][v]);for(let v=t;v!==s;v=pred[v]){cap[pred[v]][v]-=a;cap[v][pred[v]]+=a}flow+=a}return Infinity}
for(let it=0;it<100;it++){let n=2+rand(7),k=1+rand(6),E=[];for(let g=0;g<k;g++){let u=rand(n),l=1+rand(4);for(let j=0;j<l;j++)E.push([u,rand(n),g])}let l=rand(8);for(let j=0;j<l;j++)E.push([rand(n),rand(n),-1]);let [N,G]=augment(n,E,k);for(let m=0;m<1<<k;m++){A(reach(n,E,0,m)[n-1]===reach(N,G,0,m)[n-1],"gate reach");gateProfiles++}A(cut(N,G,0,n-1,k)===optimum(n,E,k),"min cut");mincutChecks++}
for(let m=1;m<=8;m++){let n=2+2*m,k=m+1,E=[];for(let j=0;j<m;j++)E.push([0,1+2*j,j],[1+2*j,2+2*j,m],[2+2*j,n-1,j]);A(optimum(n,E,k)===1,"true cut");let G=[];for(let g=0;g<k;g++){let Q=E.filter(e=>e[2]===g);for(let [u] of Q)for(let [,v] of Q)G.push([u,v,g])}A(optimum(n,G,k)===m,"unsafe cross ratio")}
return {local,networks,profiles,witnesses,reverse,nativeProfiles,gateProfiles,mincutChecks,unsafeControls:8}}
console.log(JSON.stringify(checker()));
