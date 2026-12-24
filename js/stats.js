/* AssignMate — enjin statistik (ala SPSS asas). Bergantung pada jStat. Tiada akses DOM. */
(function(){
const J=()=>window.jStat;
const LIKERT={'sangat tidak setuju':1,'tidak setuju':2,'tidak pasti':3,'neutral':3,'neutral / tidak pasti':3,'setuju':4,'sangat setuju':5,'strongly disagree':1,'disagree':2,'neither agree nor disagree':3,'agree':4,'strongly agree':5,'sangat tidak puas hati':1,'tidak puas hati':2,'puas hati':4,'sangat puas hati':5,'tidak pernah':1,'jarang':2,'kadang-kadang':3,'kerap':4,'sangat kerap':5,'never':1,'rarely':2,'sometimes':3,'often':4,'always':5,'sangat tidak bersetuju':1,'tidak bersetuju':2,'bersetuju':4,'sangat bersetuju':5,'amat tidak setuju':1,'amat tidak bersetuju':1,'amat setuju':5,'amat bersetuju':5,'berpuas hati':4,'sangat berpuas hati':5,'tidak berpuas hati':2,'sangat tidak berpuas hati':1,'selalu':5,'sentiasa':5};
const likertKey=v=>String(v).trim().toLowerCase().replace(/\s+/g,' ').replace(/^kadang kadang$/,'kadang-kadang');
function toNum(v){if(v==null)return NaN;if(typeof v==='number')return v;const s=String(v).trim();if(!s)return NaN;const k=likertKey(s);if(Object.hasOwn(LIKERT,k))return LIKERT[k];/* "5 - Sangat setuju" = 5, tetapi julat "18-25" bukan nombor */const m=s.match(/^(-?\d+(?:[.,]\d+)?)(?:\s*[-–.)]\s*(?![\s\d]).*)?$/);return m?parseFloat(m[1].replace(',','.')):NaN}
const isNum=v=>Number.isFinite(v);
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const vari=a=>{const m=mean(a);return a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1)};
const sd=a=>Math.sqrt(vari(a));
const median=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2};
const pT=(t,df)=>2*(1-J().studentt.cdf(Math.abs(t),df));
const pF=(F,d1,d2)=>1-J().centralF.cdf(F,d1,d2);
const pChi=(x,df)=>1-J().chisquare.cdf(x,df);
function colNums(rows,c){return rows.map(r=>toNum(r[c]))}
function desc(vals){const a=vals.filter(isNum);if(!a.length)return{n:0};return{n:a.length,mean:mean(a),sd:a.length>1?sd(a):0,min:Math.min(...a),max:Math.max(...a),median:median(a)}}
function freq(vals){const m=new Map();let n=0;vals.forEach(v=>{const k=v==null?'':String(v).trim();if(!k)return;n++;m.set(k,(m.get(k)||0)+1)});return{n,rows:[...m].sort((a,b)=>b[1]-a[1]).map(([v,c])=>({v,n:c,pct:c/n*100}))}}
function alpha(cols){const k=cols.length,n0=cols[0].length,rows=[];for(let i=0;i<n0;i++){const r=cols.map(c=>c[i]);if(r.every(isNum))rows.push(r)}
 const n=rows.length;if(k<2||n<3)return{k,n,alpha:NaN,items:[]};
 const a=sub=>{const kk=sub.length,iv=sub.reduce((s,j)=>s+vari(rows.map(r=>r[j])),0),tv=vari(rows.map(r=>sub.reduce((s,j)=>s+r[j],0)));return kk/(kk-1)*(1-iv/tv)};
 const all=[...Array(k).keys()];
 const items=all.map(j=>{const rest=all.filter(x=>x!==j),tot=rows.map(r=>rest.reduce((s,x)=>s+r[x],0)),it=rows.map(r=>r[j]);return{citc:pear(it,tot).r,ifDel:k>2?a(rest):NaN,mean:mean(it),sd:sd(it)}});
 return{k,n,alpha:a(all),items}}
function pear(x,y){const p=[];for(let i=0;i<x.length;i++)if(isNum(x[i])&&isNum(y[i]))p.push([x[i],y[i]]);const n=p.length;if(n<3)return{r:NaN,n,p:NaN};
 const mx=mean(p.map(v=>v[0])),my=mean(p.map(v=>v[1]));let sxy=0,sxx=0,syy=0;p.forEach(([a,b])=>{sxy+=(a-mx)*(b-my);sxx+=(a-mx)**2;syy+=(b-my)**2});
 const r=sxy/Math.sqrt(sxx*syy);const t=r*Math.sqrt((n-2)/Math.max(1e-300,1-r*r));return{r,n,p:Math.abs(r)>=1?0:pT(t,n-2)}}
function groups(y,g){const m=new Map();for(let i=0;i<y.length;i++){const k=g[i]==null?'':String(g[i]).trim();if(!k||!isNum(y[i]))continue;if(!m.has(k))m.set(k,[]);m.get(k).push(y[i])}return m}
function levene(arrs){const z=arrs.map(a=>{const m=mean(a);return a.map(x=>Math.abs(x-m))});return anovaArr(z)}
function anovaArr(arrs){const all=arrs.flat(),N=all.length,k=arrs.length,gm=mean(all);const ssb=arrs.reduce((s,a)=>s+a.length*(mean(a)-gm)**2,0),ssw=arrs.reduce((s,a)=>{const m=mean(a);return s+a.reduce((t,x)=>t+(x-m)**2,0)},0);
 const d1=k-1,d2=N-k,F=(ssb/d1)/(ssw/d2);return{F,d1,d2,p:pF(F,d1,d2),eta2:ssb/(ssb+ssw),N}}
function tInd(y,g){const G=groups(y,g),keys=[...G.keys()];if(keys.length!==2)return{err:'groups',n:keys.length};const [a,b]=keys.map(k=>G.get(k));
 const st=x=>({n:x.length,mean:mean(x),sd:sd(x)}),A=st(a),B=st(b);const sp=Math.sqrt(((A.n-1)*A.sd**2+(B.n-1)*B.sd**2)/(A.n+B.n-2));
 const tS=(A.mean-B.mean)/(sp*Math.sqrt(1/A.n+1/B.n)),dfS=A.n+B.n-2;const se=Math.sqrt(A.sd**2/A.n+B.sd**2/B.n),tW=(A.mean-B.mean)/se,dfW=se**4/((A.sd**2/A.n)**2/(A.n-1)+(B.sd**2/B.n)**2/(B.n-1));
 const lv=levene([a,b]);const equal=lv.p>=.05;return{keys,A,B,levene:{F:lv.F,p:lv.p},student:{t:tS,df:dfS,p:pT(tS,dfS)},welch:{t:tW,df:dfW,p:pT(tW,dfW)},equal,d:(A.mean-B.mean)/sp}}
function tPair(x,y){const d=[];for(let i=0;i<x.length;i++)if(isNum(x[i])&&isNum(y[i]))d.push(x[i]-y[i]);const n=d.length;if(n<3)return{n};const md=mean(d),s=sd(d),t=md/(s/Math.sqrt(n));
 const xs=[],ys=[];for(let i=0;i<x.length;i++)if(isNum(x[i])&&isNum(y[i])){xs.push(x[i]);ys.push(y[i])}return{n,mx:mean(xs),sx:sd(xs),my:mean(ys),sy:sd(ys),md,sdd:s,t,df:n-1,p:pT(t,n-1),d:md/s}}
function anova(y,g){const G=groups(y,g),keys=[...G.keys()];if(keys.length<2)return{err:'groups'};const arrs=keys.map(k=>G.get(k));const r=anovaArr(arrs);return{...r,groups:keys.map((k,i)=>({g:k,n:arrs[i].length,mean:mean(arrs[i]),sd:arrs[i].length>1?sd(arrs[i]):0})),levene:levene(arrs)}}
function chisq(a,b){const ra=[],rb=[];for(let i=0;i<a.length;i++){const x=a[i]==null?'':String(a[i]).trim(),y=b[i]==null?'':String(b[i]).trim();if(x&&y){ra.push(x);rb.push(y)}}
 const R=[...new Set(ra)],C=[...new Set(rb)],n=ra.length;const O=R.map(()=>C.map(()=>0));ra.forEach((x,i)=>O[R.indexOf(x)][C.indexOf(rb[i])]++);
 const rs=O.map(r=>r.reduce((s,x)=>s+x,0)),cs=C.map((_,j)=>O.reduce((s,r)=>s+r[j],0));let x2=0,low=0;O.forEach((r,i)=>r.forEach((o,j)=>{const e=rs[i]*cs[j]/n;if(e<5)low++;x2+=(o-e)**2/e}));
 const df=(R.length-1)*(C.length-1);return{R,C,O,n,x2,df,p:df>0?pChi(x2,df):NaN,V:Math.sqrt(x2/(n*Math.max(1,Math.min(R.length,C.length)-1))),lowPct:low/(R.length*C.length)*100}}
function inv(M){const n=M.length,A=M.map((r,i)=>[...r,...M.map((_,j)=>i===j?1:0)]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;if(Math.abs(A[p][c])<1e-12)return null;[A[c],A[p]]=[A[p],A[c]];const d=A[c][c];for(let j=0;j<2*n;j++)A[c][j]/=d;for(let r=0;r<n;r++)if(r!==c){const f=A[r][c];if(f)for(let j=0;j<2*n;j++)A[r][j]-=f*A[c][j]}}return A.map(r=>r.slice(n))}
function regress(y,Xs){const rows=[];for(let i=0;i<y.length;i++){const xr=Xs.map(x=>x[i]);if(isNum(y[i])&&xr.every(isNum))rows.push([y[i],...xr])}const n=rows.length,k=Xs.length;if(n<=k+1)return{err:'n',n};
 const X=rows.map(r=>[1,...r.slice(1)]),Y=rows.map(r=>r[0]);const XtX=X[0].map((_,i)=>X[0].map((_,j)=>X.reduce((s,r)=>s+r[i]*r[j],0))),XtY=X[0].map((_,i)=>X.reduce((s,r,q)=>s+r[i]*Y[q],0));
 const Ii=inv(XtX);if(!Ii)return{err:'singular'};const B=Ii.map(r=>r.reduce((s,v,j)=>s+v*XtY[j],0));const fit=X.map(r=>r.reduce((s,v,j)=>s+v*B[j],0)),my=mean(Y);
 const sse=Y.reduce((s,v,i)=>s+(v-fit[i])**2,0),sst=Y.reduce((s,v)=>s+(v-my)**2,0),ssr=sst-sse,df1=k,df2=n-k-1,mse=sse/df2,R2=ssr/sst;
 const F=(ssr/df1)/mse,sy=sd(Y);const coefs=B.map((b,j)=>{const se=Math.sqrt(mse*Ii[j][j]),t=b/se,sx=j?sd(X.map(r=>r[j])):0;return{B:b,SE:se,beta:j?b*sx/sy:null,t,p:pT(t,df2)}});
 return{n,k,R:Math.sqrt(Math.max(0,R2)),R2,adjR2:1-(1-R2)*(n-1)/df2,F,df1,df2,p:pF(F,df1,df2),coefs}}
window.AM_STATS={toNum,desc,freq,alpha,pear,tInd,tPair,anova,chisq,regress,LIKERT,likertKey};
})();
