'use strict';
function run(){
let counts={checkpoint:0,gap:0,sets:0,approx:0,defect:0};
function chk(x,k){if(!x)throw Error(k);counts[k]++}
function wt(v){let n=0;for(;v;v&=v-1)n++;return n}
for(let t=1;t<=7;t++)for(let code=0;code<3**t;code++){
 let z=code, s=[];for(let i=0;i<t;i++){s.push(1+z%3);z=Math.floor(z/3)}
 let cm=s.reduce((a,b)=>a+b,0);
 for(let h=1;h<=t+2;h++){
 let times=[0],p=0;for(let i=0;i+h<=t;i+=h){let j=i;for(let k=i+1;k<i+h;k++)if(s[k]<s[j])j=k;p+=s[j];times.push(j+1)}
 chk(h*p<=cm,"checkpoint");
 for(let i=0;i<=t;i++){let j=times.filter(x=>x<=i).at(-1);chk(i-j<=2*h-1,"checkpoint")}
 }
}
for(let [n,m] of [[1,1],[1,2],[2,1]])for(let f=0;f<2**(2**(n+m));f++){
 let F=(x,y)=>(f>>(x*2**m+y))&1;
 let win=Array.from({length:2**n},(_,x)=>x).some(x=>Array.from({length:2**m},(_,y)=>F(x,y)).every(Boolean));
 let u=2*n+m+1,edges=[];
 for(let i=0;i<n;i++)edges.push(3<<(2*i));
 for(let x=0;x<2**n;x++)for(let y=0;y<2**m;y++)if(!F(x,y)){
  let e=(1<<(u-1))|(y<<(2*n));for(let i=0;i<n;i++)e|=1<<(2*i+1-((x>>i)&1));edges.push(e)
 }
 for(let r of [1,2]){
  let all=[];for(let j=0;j<r;j++)for(let e of edges)all.push(e<<(j*u));
  let tau=r*u;
  for(let v=0;v<2**(r*u);v++){let w=wt(v); if(w<tau&&all.every(e=>v&e))tau=w;counts.sets++}
  chk(tau===r*(n+(win?0:1)),"gap");
  let universal=0;for(let j=0;j<r;j++){universal|=1<<(j*u+u-1);for(let i=0;i<n;i++)universal|=1<<(j*u+2*i)}
  chk(all.every(e=>universal&e),"approx");
  chk(wt(universal)-tau===(win?r:0),"approx");
  let g=tau-1,threshold=r*(n+1)-1;
  for(let slack=0;slack<r;slack++)chk((g+slack<threshold)===win,"approx");
  if(!win)for(let x=0;x<2**n;x++){let c=0;for(let i=0;i<n;i++)c|=1<<(2*i+((x>>i)&1));let missed=edges.filter(e=>!(e&c));chk(missed.length>0,"defect");for(let e of missed)chk((e>>(u-1))===1&&!F(x,(e>>(2*n))&((1<<m)-1)),"defect")}
 }
}
return counts;
}
console.log(JSON.stringify(run()));
