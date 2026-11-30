function check(){
const assert=(x,m)=>{if(!x)throw Error(m)};
const parity=x=>{let y=0;while(x){y^=1;x&=x-1}return y};
let cases=0,wrong=0,miss=0,anchor=0,sketch=0,tree=0,peak=0;
function step(x,m,t){let a=(t+(m&3))%4;let v=((m>>((a+1)%4))^(x>>(t%4)))&1;return [a,v]}
function ref(x,m,t,q){for(let i=t;i<t+q;i++){let [a,v]=step(x,m,i);m=(m&~(1<<a))|(v<<a)}return m}
function lazy(x,start,t,q,end,a){
let patch=new Map(),read=i=>patch.has(i)?patch.get(i):(start>>i)&1;
for(let i=t;i<t+q;i++){let j=(i+read(0)+2*read(1))%4;let v=read((j+1)%4)^((x>>(i%4))&1);if(v===((start>>j)&1))patch.delete(j);else patch.set(j,v);peak=Math.max(peak,patch.size)}
return read(a)===((end>>a)&1);
}
for(let x=0;x<16;x++)for(let m=0;m<16;m++)for(let t=0;t<4;t++)for(let q=1;q<=4;q++){
let e=ref(x,m,t,q);for(let g=0;g<16;g++){let ok=true;for(let a=0;a<4;a++){let y=lazy(x,m,t,q,g,a);ok=ok&&y;cases++}assert(ok===(e===g),"endpoint");if(g!==e)wrong++;}
}
for(let n=1;n<=12;n++)for(let L=1;L<=n;L++)for(let x=0;x<(1<<n);x++){
let pref=[0];for(let i=1;i<=n;i++)pref.push(pref[i-1]^((x>>(i-1))&1));
for(let t=0;t<=n;t++){let j=Math.min(n,Math.round(t/L)*L);if(j%L!==0)j=Math.floor(t/L)*L;
let v=pref[j];for(let i=Math.min(j,t);i<Math.max(j,t);i++)v^=(x>>i)&1;assert(v===pref[t],"anchor");anchor++;}
}
// Exhaust every binary sketch on 4-bit inputs; optimal adaptive bit probe tree per fiber.
const n=4,all=(1<<16)-1, masks=Array.from({length:n},(_,i)=>{let a=0;for(let x=0;x<16;x++)if((x>>i)&1)a|=1<<x;return a});
const memo=new Map();
function opt(f,t){if(!f)return 0;let key=f*8+t;if(memo.has(key))return memo.get(key);let a=0,b=0;for(let x=0;x<16;x++)if(f>>x&1){if(parity(x&((1<<t)-1)))a++;else b++;}
let p=0;if(a&&b){p=5;for(let i=0;i<n;i++){let l=f&masks[i],r=f&~masks[i];if(l&&r)p=Math.min(p,1+Math.max(opt(l,t),opt(r,t)));}}
memo.set(key,p);return p;}
for(let f=0;f<=all;f++){let P=0;for(let t=1;t<=n;t++){P=Math.max(P,opt(f,t),opt(all^f,t));tree++}
for(let L=1;L<=n;L++){let m=Math.floor(n/L);assert(L>=m*(L-P),"prefix inequality");sketch++}}
return {cases,wrong,anchor,sketch,tree,peak,discrepancies:0};
}
console.log(JSON.stringify(check()));
