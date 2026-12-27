/* eslint-disable */
// node validate.js seed games tegenstander(pips|slim) wij(model|greedy|pips): winst% van 1 speler tegen 3 anderen, wisselende beurt
const M=require('../../public/catan/model.js'),S=require('./sim.js');const [,,seed,n,opp,us]=process.argv,r=S.rng(+seed*104729);
const best=f=>(b,occ,own,rnd,p,all)=>{let B=-1e9,bv;for(let v=0;v<54;v++)if(S.free(occ,v)){const s=f(b,v,own,occ)+rnd()*.5;if(s>B){B=s;bv=v}}return bv};
const P={pips:best((b,v)=>S.pv(b,v)),slim:best((b,v,own)=>{const have=new Set(own.flatMap(x=>M.verts[x].h.map(h=>b.res[h])));return S.pv(b,v)+1.5*new Set(M.verts[v].h.map(h=>b.res[h]).filter(x=>x<5&&!have.has(x))).size}),
 greedy:(b,occ,own)=>M.verts.filter(v=>S.free(occ,v.id)).map(v=>[v.id,M.util(b,[...own,v.id],occ)]).sort((x,y)=>y[1]-x[1])[0][0],
 model:(b,occ,own,rnd,p,all)=>M.recommend(b,all,{cands:10,n:3,rnd})[0].v};
const w=[0,0,0,0],c=[0,0,0,0];for(let i=0;i<+n;i++){const me=i%4,b=M.randomBoard(r),s=S.draft(b,4,[0,1,2,3].map(p=>p===me?P[us]:P[opp]),r),g=S.play(b,s,r);c[me]++;w[me]+=g.w===me}
console.log(JSON.stringify({opp,us,w,c}));
