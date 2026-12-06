function checker(){
let seed=20261206>>>0;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}let counts={flat:0,flatPoints:0,mixed:0,sharp:0,hash:0};function ck(c,k){if(!c)throw Error(k);counts[k]++}function par(x){let p=0;while(x){p^=1;x&=x-1}return p}function ev(a,x,m){return par(a&x)^((a>>>m)&1)}function lin(mask,forms){let a=0;for(let j=0;j<forms.length;j++)if(mask>>j&1)a^=forms[j];return a}
for(let m=2;m<=7;m++)for(let rep=0;rep<120;rep++){
 let g=rand(m+2),x0=rand(1<<m),base=[...Array.from({length:m},(_,i)=>1<<i),1<<m],forms=base.slice(),gates=[],eq=[];
 for(let j=0;j<g;j++){let a=rand(1<<forms.length),b=rand(1<<forms.length);gates.push([a,b]);let A=lin(a,forms),B=lin(b,forms),val=ev(A,x0,m);eq.push([A,val]);forms.push(val?B:0)}
 let out=rand(1<<forms.length),O=lin(out,forms),v=ev(O,x0,m);eq.push([O,v]);let ct=0;
 for(let x=0;x<(1<<m);x++)if(eq.every(([a,b])=>ev(a,x,m)===b)){ct++;let bits=base.map(a=>ev(a,x,m)).reduce((acc,v,i)=>acc|(v<<i),0);for(let j=0;j<g;j++){let [a,b]=gates[j];bits|=(par(a&bits)&par(b&bits))<<(m+1+j)}ck(par(out&bits)===v,"flatPoints")}
 ck(ct>=2**Math.max(0,m-g-1),"flat")
}
for(let m=2;m<=7;m++)for(let rep=0;rep<100;rep++){
 let M=1<<m,g=rand(m+1),r=rand(m+1),t=rand(5),cache=Array.from({length:M},()=>rand(1<<g)),key=rand(1000000);
 function policy(s){let h=key;for(let i=0;i<s.length;i++)h=(Math.imul(h^s.charCodeAt(i),16777619))>>>0;return h>>>0}
 let wins=0;for(let y=0;y<M;y++){let s=String(cache[y])+":",rr=0,tt=0,ans=-1;while(rr<r||tt<t){let h=policy(s),aff=rr<r&&(tt>=t||h%2===0),a=(h>>>7)%M;if(aff){rr++;s+="a"+a+"="+par(a&y)+":"}else{tt++;if(a===y){ans=a;break}s+="e"+a+"=0:"}}if(ans<0)ans=(policy(s)>>>7)%M;if(ans===y)wins++}
 ck(wins<=Math.min(M,2**(g+r)*(t+1)),"mixed")
}
for(let m=1;m<=10;m++)for(let g=0;g<=m;g++)for(let r=0;r<=m-g;r++)for(let t=0;t<=Math.min(15,2**(m-g-r));t++){
 let M=1<<m,wins=0;for(let y=0;y<M;y++)if((y>>>(g+r))<=t)wins++;ck(wins===Math.min(M,2**(g+r)*(t+1)),"sharp")
}
for(let m=1;m<=10;m++)for(let h=1;h<=m;h++){let k=Math.ceil(m/h),covered=0;for(let j=0;j<k;j++){let start=Math.min(j*h,m-h);covered|=((1<<h)-1)<<start}ck(covered===(1<<m)-1&&((k-1)*h<m),"hash")}
return counts;
}
console.log(checker());

function extra(){
let tests={height:0,rankGrowth:0};function check(x,k){if(!x)throw Error(k);tests[k]++}function par(x){let p=0;while(x){p^=1;x&=x-1}return p}function U(a,b,c){return a>b||a>c}
for(let K=1;K<=4;K++)for(let bad=0;bad<=1;bad++){let sat=false;for(let a=1;a<=K;a++)for(let b=1;b<=K;b++)for(let c=1;c<=K;c++)for(let d=1;d<=K;d++)for(let e=1;e<=K;e++){let ok=U(a,b,c)&&U(c,a,b)&&(!bad||(U(b,d,e)&&U(e,b,d)));check(!ok||a>b&&(!bad||b>d),"height");sat||=ok}check(sat===(K>=2+bad),"height")}
for(let m=1;m<=8;m++)for(let y=0;y<(1<<m);y++){let rows=[],rhs=[],remaining=Array.from({length:1<<m},(_,i)=>i);for(let j=0;j<m;j++){let d=remaining.find(x=>x!==y)^y;let a=d&-d;rows.push(a);rhs.push(par(a&y));remaining=remaining.filter(x=>par(a&x)===par(a&y));check(remaining.length===2**(m-j-1),"rankGrowth")}check(remaining[0]===y,"rankGrowth")}
return tests}
console.log(extra());
