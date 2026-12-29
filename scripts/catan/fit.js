/* eslint-disable */
// node fit.js <map met g*.csv>: conditionele logit (Newton), 7/8 train, 1/8 test
const fs=require('fs'),M=require('../../public/catan/model.js');const F=M.FEAT,K=F.length,dir=process.argv[2];
const G=[];for(let i=1;i<=8;i++)for(const l of fs.readFileSync(`${dir}/g${i}.csv`,'utf8').trim().split('\n')){const a=Float64Array.from(l.split(','));G.push(a)}
const cut=G.length*7/8|0;
function fit(map,D){const x0=map(G[0],0),k=x0.length;let w=Array(k).fill(0),H;for(let it=0;it<5;it++){const g=Array(k).fill(0);H=Array.from({length:k},()=>Array(k).fill(0));
 for(let i=0;i<cut;i++){const X=[0,1,2,3].map(p=>map(G[i],p)),e=X.map(x=>Math.exp(x.reduce((s,v,j)=>s+v*w[j],0))),Z=e.reduce((a,b)=>a+b),m=Array(k).fill(0);for(let p=0;p<4;p++)for(let j=0;j<k;j++)m[j]+=e[p]/Z*X[p][j];for(let j=0;j<k;j++){g[j]+=X[G[i][0]][j]-m[j]}for(let p=0;p<4;p++){const q=e[p]/Z;for(let j=0;j<k;j++){const d=X[p][j]-m[j];if(d)for(let l=0;l<=j;l++)H[j][l]+=q*d*(X[p][l]-m[l])}}}
 for(let j=0;j<k;j++){for(let l=0;l<j;l++)H[l][j]=H[j][l];H[j][j]+=1e-3}
 const A=H.map((r,j)=>[...r,...r.map((_,l)=>+(l===j))]);for(let j=0;j<k;j++){const d=A[j][j];for(let c=0;c<2*k;c++)A[j][c]/=d;for(let r=0;r<k;r++)if(r!==j){const f=A[r][j];for(let c=0;c<2*k;c++)A[r][c]-=f*A[j][c]}}
 const I=A.map(r=>r.slice(k));w=w.map((v,j)=>v+I[j].reduce((s,q,l)=>s+q*g[l],0));H=I}
 let ll=0,hit=0;for(let i=cut;i<G.length;i++){const u=[0,1,2,3].map(p=>map(G[i],p).reduce((s,v,j)=>s+v*w[j],0)),Z=u.reduce((a,b)=>a+Math.exp(b),0);ll+=u[G[i][0]]-Math.log(Z);hit+=u.indexOf(Math.max(...u))===G[i][0]}
 const n=G.length-cut;return{w,se:H.map((r,j)=>Math.sqrt(r[j])),ll:ll/n,hit:hit/n}}
const f=(g,p)=>g.subarray(1+p*K,1+p*K+K),sum=x=>x[0]+x[1]+x[2]+x[3]+x[4];
const V={pips:(g,p)=>[sum(f(g,p))],lineair:(g,p)=>[...f(g,p)],
 'zonder schaars':(g,p)=>[...f(g,p).subarray(0,K-1)],
 'wortel':(g,p)=>{const x=f(g,p);return[...[0,1,2,3,4].map(i=>Math.sqrt(x[i])),...x]}};
const R={};for(const n in V){R[n]=fit(V[n]);console.log(n,'ll',R[n].ll.toFixed(5),'top1',(R[n].hit*100).toFixed(1)+'%')}
console.log('kans-ll',Math.log(.25).toFixed(5));F.forEach((n,j)=>console.log(n.padEnd(10),R.lineair.w[j].toFixed(4),'±',R.lineair.se[j].toFixed(4)));
console.log('wortel',R.wortel.w.map(x=>x.toFixed(3)).join(' '));
const tab=(nm,key)=>{const t={};for(const g of G)for(let p=0;p<4;p++){const k=key(f(g,p),p);(t[k]??=[0,0])[0]++;t[k][1]+=g[0]===p}console.log(nm,Object.keys(t).sort((a,b)=>a-b).filter(k=>t[k][0]>1500).map(k=>`${k}:${(100*t[k][1]/t[k][0]).toFixed(1)}%(${t[k][0]})`).join('  '))};
tab('stippen',x=>sum(x));tab('soorten',x=>x[5]);tab('getallen',x=>x[6]);tab('haven31',x=>x[7]);tab('haven21 stippen',x=>x[8]);tab('beurt',(x,p)=>p+1);
F.slice(0,5).forEach((n,i)=>tab(n,x=>x[i]));
