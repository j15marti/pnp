// ATC-DIR finite checker, deterministic seed; node-compatible.
let seed=20261205;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
function ok(x,msg){if(!x)throw Error(msg);}
function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
function add(B,v){for(let i=B.length-1;i>=0;i--)if(v&(1<<i)){if(B[i])v^=B[i];else{B[i]=v;return 1;}}return 0;}
function tree(n,d){if(!d)return {k:0};let k=1+rnd(3),row=rnd(1<<n);
 if(k===1)return {k,row,t:[tree(n,d-1),tree(n,d-1)]};
 if(k===2)return {k,v:Array.from({length:1<<n},()=>rnd(256)>>>7),t:[tree(n,d-1),tree(n,d-1)]};
 return {k,row,y:rnd(256)>>>7,t:tree(n,d-1)};}
function run(t,a,n){let B=Array(n).fill(0),r=0,q=0,valid=true;while(t.k){
 if(t.k===1){add(B,t.row);t=t.t[parity(t.row&a)];}
 else if(t.k===2){q++;t=t.t[t.v[a]];}
 else{r+=add(B,t.row);if(parity(t.row&a)!==t.y)valid=false;t=t.t;}
 }return {r,q,valid};}
let trees=0, paths=0, banks=0, schedules=0, decodes=0, controls=0, nonzero=0;
for(let z=0;z<800;z++){let n=1+rnd(7),d=3+rnd(5),size=1<<n,L=[1,2,2];
 let rows=Array.from({length:3},()=>{let t=tree(n,d);trees++;let a=Array.from({length:size},(_,i)=>run(t,i,n));paths+=size;
 ok(a.reduce((s,x)=>s+(x.valid?2**(d+x.r-x.q):0),0)<=size*2**d,'fixed state moment');return a;});
 let sum=0;for(let i=0;i<size;i++){let best=-Infinity;for(let j=0;j<3;j++){let x=rows[j][i];if(x.valid)best=Math.max(best,x.r-x.q-L[j]);}if(best!==-Infinity){sum+=2**(d+2+best);nonzero++;}}
 ok(sum<=size*2**(d+2),'prefix state moment');banks++;
}
for(let z=0;z<1000;z++){let n=1+rnd(7),size=1<<n,B=Array(n).fill(0),chosen=[],acts=Array.from({length:1+rnd(14)},()=>({read:(rnd(256)>>>7)===1,row:rnd(size)}));
 for(let a of acts){let v=add(B,a.row);if(!a.read&&v)chosen.push(a.row);}
 let seen=new Map();for(let x=0;x<size;x++){let key=chosen.map(v=>parity(v&x)).join('');for(let j=0;j<acts.length;j++){let a=acts[j],y=parity(a.row&x);if(a.read)key+=y;else{let k=j+':'+key;if(seen.has(k))ok(seen.get(k)===y,'greedy decoding ambiguity');else seen.set(k,y);decodes++;}}}
 schedules++;
}
for(let n=1;n<=12;n++){let B=Array(n).fill(0),r=0;for(let j=0;j<n;j++)r+=add(B,1<<j);for(let j=0;j<n;j++)ok(add(B,1<<j)===0,'repeated output');ok(r===n,'deadline rank');controls++;
 // read-first final-rank relaxation and reverse stream cut profile
 for(let k=0;k<=n;k++){let C=Array(n).fill(0),s=0;for(let j=k;j<n;j++)add(C,1<<j);for(let j=n-1;j>=0;j--)s+=add(C,1<<j);ok(s===k,'reverse rank cut');controls++;}
}
const stats={trees,paths,banks,schedules,decodes,controls,nonzero};if(typeof console!=='undefined')console.log(JSON.stringify(stats));
