/* M49-RSR finite consistency checks; not an asymptotic proof or benchmark. */
const result = (function main(){
let count={hash:0,convolution:0,leaves:0,checkpoint:0,phase:0,martingale:0,controls:0};
function check(c,k){if(!c)throw Error("failed "+k);count[k]++}
function hash(b,a,d,x){let z=d;for(let j=0;j<b;j++){let v=0;for(let i=0;i<b;i++)v^=((a>>(i+j))&1)*((x>>i)&1);z^=v<<j}return z}
function pack(x,n,w,rev=false){let z=0n;for(let i=0;i<n;i++)if((x>>i)&1)z|=1n<<BigInt(w*(rev?n-1-i:i));return z}
function fastcheck(b,a,d,x){let w=Math.ceil(Math.log2(b+1)),p=pack(a,2*b-1,w)*pack(x,b,w,true),z=d;for(let j=0;j<b;j++)z^=Number((p>>BigInt(w*(b-1+j)))&1n)<<j;return z}
for(let b=1;b<=3;b++){let N=1<<b,A=1<<(2*b-1);for(let x=0;x<N;x++)for(let y=0;y<N;y++)if(x!==y){let counts=Array(N*N).fill(0);for(let a=0;a<A;a++)for(let d=0;d<N;d++)counts[hash(b,a,d,x)*N+hash(b,a,d,y)]++;for(let c of counts)check(c===A/N,"hash")}}
for(let b=1;b<=5;b++)for(let a=0;a<(1<<(2*b-1));a++)for(let x=0;x<(1<<b);x++)check(hash(b,a,0,x)===fastcheck(b,a,0,x),"convolution");
let rng=123456789;function rand(n){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng%n}
function leaf(b,hs,x,j){for(let l=hs.length-1;l>=0;l--)if((j>>l)&1)x=hash(b,hs[l][0],hs[l][1],x);return x}
function expand(b,hs,x){if(hs.length===0)return [x];let pre=hs.slice(0,-1),h=hs[hs.length-1];return [...expand(b,pre,x),...expand(b,pre,hash(b,h[0],h[1],x))]}
for(let z=0;z<300;z++){let b=2+rand(7),k=2+rand(5),hs=Array.from({length:k},()=>[rand(1<<(2*b-1)),rand(1<<b)]),x=rand(1<<b),leaves=expand(b,hs,x);for(let j=0;j<leaves.length;j++)check(leaf(b,hs,x,j)===leaves[j],"leaves");
let theta=rand(b),T=Math.min(1+rand(80),theta+(leaves.length-(theta?1:0))*b),h=1+rand(12);
function map(t){if(theta&&t<theta)return [0,t];let u=t-theta;return [Math.floor(u/b)+(theta?1:0),u%b]}
function coin(t){let [j,i]=map(t);return (leaf(b,hs,x,j)>>i)&1}
function flatcoin(t){let [j,i]=map(t);return (leaves[j]>>i)&1}
let state=0,outputs=[],states=[],emitted=0,CM=0;function step(s,t,c){let v=(3*s+c+1)%17;return [v,v%4===0||t%7===0]}
for(let t=0;t<T;t++){check(coin(t)===flatcoin(t),"phase");let occ=1+state%7;states.push({t,state,emitted,occ});CM+=occ;let [v,out]=step(state,t,flatcoin(t));state=v;if(out){outputs.push({t,bit:v&1});emitted++}}
let cps=[states[0]],P=0;for(let t=0;t+h<=T;t+=h){let p=states.slice(t,t+h).reduce((a,b)=>a.occ<=b.occ?a:b);P+=p.occ;if(p.t!==cps[cps.length-1].t)cps.push(p)}
check(h*P<=CM,"checkpoint");
for(let i=0;i<outputs.length;i++){let p=cps.filter(c=>c.emitted<=i).at(-1),s=p.state,j=p.emitted,found=false;for(let t=p.t;t<T&&t<p.t+2*h;t++){let [v,out]=step(s,t,coin(t));s=v;if(out){if(j===i){check(t===outputs[i].t&&(v&1)===outputs[i].bit,"checkpoint");found=true;break}j++}}check(found,"checkpoint")}
}
for(let T=1;T<=11;T++)for(let b=1;b<=Math.min(5,T);b++)for(let m=0;m<(1<<T);m++){let residues=0,high=0;for(let t=0;t<T;t++)if((m>>t)&1){residues|=1<<(t%b);high++}if(residues===(1<<b)-1)check(high>=b,"phase")}
for(let depth=1;depth<=4;depth++){let N=1<<depth;for(let mask=0;mask<(1<<N);mask++){let fail=0;for(let i=0;i<N;i++)fail+=(mask>>i)&1;let hit=0;function visit(start,len){let bad=0;for(let i=start;i<start+len;i++)bad+=(mask>>i)&1;if(12*bad>=5*len){hit+=len;return}if(len>1){visit(start,len/2);visit(start+len/2,len/2)}}visit(0,N);check(5*hit<=12*fail,"martingale");if(3*fail<=N)check(5*(N-hit)>=N,"martingale")}}
check(Math.exp(-2*512/144)<1/16,"controls");
check(1/8<1/2&&1/8>0,"controls");
check(1/12===2/3-7/12 || Math.abs(1/12-(2/3-7/12))<1e-12,"controls");
return {count,total:Object.values(count).reduce((a,b)=>a+b,0)};
})();
console.log(JSON.stringify(result));
