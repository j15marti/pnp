// ATC-M49-NTF finite regression checker; run node on this file.
function check(){
let checks=0, circuits=0; const ok=(v)=>{if(!v)throw Error("assertion "+checks);checks++};
const n=2,full=(1<<(1<<n))-1, base=[0,full,10,12];
function rec(vals,trace,depth){
 if(depth===3){circuits++;for(let x=0;x<4;x++)for(let y=0;y<4;y++)if((x&y)===x){
 let zx=0,zy=0;for(let v of trace){zx=2*zx+((v>>x)&1);zy=2*zy+((v>>y)&1)}
 ok(zx>=zy);for(let v of vals)if(((v>>x)&1)>((v>>y)&1))ok(zx>zy);
 }return}
 for(let a=0;a<vals.length;a++){let v=full^vals[a];rec([...vals,v],[...trace,v],depth+1);
 for(let b=a;b<vals.length;b++)for(let v of [vals[a]&vals[b],vals[a]|vals[b]])rec([...vals,v],trace,depth+1);}
}
rec(base,[],0);
let chains=0;
function perm(arr,prev=[]){if(!arr.length){chains++;let g=0;const L=prev.length;for(let j=0;j<=L;j++){let z=L-j;ok(z===L-g.toString(2).replace(/0/g,"").length);if(j<L){ok(z>(z-1));ok((j%2)!==((j+1)%2));g|=1<<prev[j]}}return;}for(let i=0;i<arr.length;i++)perm(arr.filter((_,j)=>i!==j),[...prev,arr[i]])}
for(let r=1;r<=3;r++)perm(Array.from({length:(1<<r)-1},(_,i)=>i));
const choose=(n,k)=>{if(k<0||k>n)return 0;let t=1;for(let i=1;i<=k;i++)t=t*(n-i+1)/i;return t};
let posteriorCases=0;
for(let L=1;L<=31;L++)for(let q=0;q<=L;q++){let best=0;for(let j=0;j<=q;j++){let a=0;for(let k=0;k<=L;k++){let p=choose(k,j)*choose(L-k,q-j)/choose(L,q);ok(p>=0&&p<=1+1e-10);a=Math.max(a,p);posteriorCases++}best+=a/(L+1)}ok(best<=(q+1)/(L+1)+1e-10)}
// For one-hot selector, any strict output decrease on any comparable pair
// requires a guard increase; all possible small monotone payloads on 2 bits.
let selectorCases=0;
for(let h=0;h<16;h++){let mono=true;for(let x=0;x<4;x++)for(let y=0;y<4;y++)if((x&y)===x&&((h>>x)&1)>((h>>y)&1))mono=false;if(!mono)continue;
for(let r=1;r<=2;r++){let L=(1<<r)-1, G=1<<L, N=G*4*8;
const fn=(v)=>{let g=v&(G-1),x=(v>>L)&3,s=v>>(L+2),p=g.toString(2).replace(/0/g,"").length%2;return +!!((s&1&&p)||(s&2&&!p)||(s&4&&((h>>x)&1)))};
for(let a=0;a<N;a++)for(let b=0;b<N;b++)if((a&b)===a&&((a&(G-1))===(b&(G-1)))){ok(fn(a)<=fn(b));selectorCases++}
}}
return {checks,circuits,chains,posteriorCases,selectorCases};
}
console.log(check());
