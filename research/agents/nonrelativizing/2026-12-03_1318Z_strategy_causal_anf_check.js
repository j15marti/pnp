// Run: node strategy_causal_anf_check.js
// Exact finite semantics, not an implementation/benchmark of Reingold.
function check(m,u,dep,edges){
 const H=1<<u, mask=(1<<H)-1;
 function table(c){let t=0;for(let h=0;h<H;h++){let v=0;for(let a=h;;a=(a-1)&h){v^=(c>>a)&1;if(!a)break;}t|=v<<h;}return t;}
 const es=edges.map(([i,j,c])=>[i,j,table(c)]);
 const dom=dep.map(d=>Array.from({length:1<<(1<<d)},(_,f)=>{let t=0;for(let h=0;h<H;h++)t|=((f>>(h&((1<<d)-1)))&1)<<h;return t;}));
 let vals=[];
 function rec(i){if(i===m)return es.every(([x,y,b])=>(vals[x]^vals[y])===b);for(const v of dom[i]){vals[i]=v;if(rec(i+1))return true;}return false;}
 const brute=rec(0);
 function coeff(a){const adj=Array.from({length:2*(m+1)},()=>[]);function add(i,j,b){for(let x=0;x<2;x++){let v=2*i+x,w=2*j+(x^b);adj[v].push(w);adj[w].push(v);}}
 for(const [i,j,c] of edges)add(i,j,(c>>a)&1);
 for(let i=0;i<m;i++)if(a&~((1<<dep[i])-1))add(i,m,0);
 for(let i=0;i<=m;i++){let seen=new Set([2*i]),q=[2*i];for(let k=0;k<q.length;k++)for(let v of adj[q[k]])if(!seen.has(v)){seen.add(v);q.push(v);}if(seen.has(2*i+1))return false;}return true;}
 let pred=true;for(let a=0;a<H;a++)pred=pred&&coeff(a);
 if(pred!==brute)throw Error(JSON.stringify({m,u,dep,edges,pred,brute}));return brute;
}
function run(){
 let count=0,yes=0,seed=7273;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
 for(let d=0;d<8;d++)for(let c=0;c<64;c++){let dep=[d&1,(d>>1)&1,(d>>2)&1];let edges=[[0,1,c&3],[1,2,(c>>2)&3],[2,0,(c>>4)&3]];yes+=Number(check(3,1,dep,edges));count++;}
 for(let j=0;j<2400;j++){let m=2+rand(3),u=2,dep=Array.from({length:m},()=>rand(u+1));let fs=dep.map(d=>rand(1<<(1<<d)));let es=[];for(let x=0;x<m;x++)for(let y=x+1;y<m;y++)if(rand(3)!==0)es.push([x,y,j%2===0?(fs[x]^fs[y]):rand(16)]);yes+=Number(check(m,u,dep,es));count++;}
 let helly=0;for(let n of [4,8,16,32,64,128])for(let cut=0;cut<n;cut++){let H=i=>Number(cut<n-1&&i>cut);for(let i=0;i<n;i++)if(i!==cut&&((H(i)^H((i+1)%n))!==Number(i===n-1)))throw Error("Helly");helly++;}
 return {games:count,true:yes,false:count-yes,proper_subset_witnesses:helly,discrepancies:0};
}

console.log(run());
