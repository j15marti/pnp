// M49-RLC finite checks: full/compact parity masks, probe-optimal correlation, tower-field construction.
let checks=0;
function ok(x,msg){if(!x)throw Error(msg);checks++;}
function par(x){let r=0;while(x){r^=1;x&=x-1;}return r;}
function pop(x){let r=0;while(x){r++;x&=x-1;}return r;}
function dim(n,q){let s=0;for(let i=0;i<(1<<n);i++)if(pop(i)<=q)s++;return s;}
// Quadratic tower: F_{2^(2^j)}, trace-one element c_j, c_{j+1}=c_j*t.
function mul(x,y,r){
 if(r===1)return x&y;
 let h=r/2,mask=(1<<h)-1,a=x&mask,b=x>>h,c=y&mask,d=y>>h;
 let bd=mul(b,d,h),lo=mul(a,c,h)^mul(bd,traceOne(h),h);
 let hi=mul(a,d,h)^mul(b,c,h)^bd;
 return lo|(hi<<h);
}
function traceOne(r){return r===1?1:traceOne(r/2)<<(r/2);}
function tr(x,r){let z=x,v=x;for(let j=1;j<r;j++){v=mul(v,v,r);z^=v;}ok(z===0||z===1,"trace");return z;}
for(let r of [1,2,4,8]){
 let F=1<<r;ok(tr(traceOne(r),r)===1,"trace-one");
 for(let x=1;x<F;x++){let seen=new Set();for(let y=0;y<F;y++)seen.add(mul(x,y,r));ok(seen.size===F,"field invertibility");}
}
function weights(n,r){let F=1<<r,W=Array(1<<n).fill(0);
 for(let a=0;a<F;a++)for(let b=0;b<F;b++){
  let z=1,y=0;for(let i=0;i<n;i++){y|=tr(mul(a,z,r),r)<<i;z=mul(z,b,r);}W[y]++;
 }return W.map(v=>v/(F*F));
}
function test(n,W,delta,all){
 let M=1<<n;
 for(let x=1;x<M;x++){let b=W.reduce((s,p,y)=>s+p*(1-2*par(x&y)),0);ok(Math.abs(b)<=delta+1e-10,"small bias");}
 let memo=new Map();
 function opt(F,y,q){if(!F)return 0;let key=F+","+y+","+q;if(memo.has(key))return memo.get(key);
 let v=0;for(let x=0;x<M;x++)if(F&(1<<x))v+=1-2*par(x&y);
 let best=Math.abs(v);
 if(q)for(let i=0;i<n;i++){let A=0,B=0;for(let x=0;x<M;x++)if(F&(1<<x)){if(x&(1<<i))B|=1<<x;else A|=1<<x;}
 if(A&&B)best=Math.max(best,opt(A,y,q-1)+opt(B,y,q-1));}
 memo.set(key,best);return best;}
 let fibers=all?Array.from({length:(1<<M)-1},(_,i)=>i+1):[65535,32767,255,85,43690,514,1,16383];
 for(let F of fibers){let size=pop(F);for(let q=0;q<=n;q++){
 let corr=W.reduce((s,p,y)=>s+p*opt(F,y,q)/size,0),D=dim(n,q);
 ok(corr<=Math.sqrt(D*(1/size+delta))+1e-9,"spectral bound");
 if(corr>1-1e-10&&D*delta<1)ok(size<=D/(1-D*delta)+1e-9,"exact fiber");
 }}
}
test(3,Array(8).fill(1/8),0,true);
test(3,weights(3,4),2/16,true);
test(4,weights(4,8),3/256,false);
console.log("M49-RLC checks:",checks);
