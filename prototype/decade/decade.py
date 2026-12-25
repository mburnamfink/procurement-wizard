"""PROTOTYPE, throwaway. Checks the numbers behind docs/paper-decade.md.

Run: python3 prototype/decade/decade.py
Loss is badness: 0 is a perfect decade. "Adaptive" plans react to news in 1969 and 1971.
"""
import itertools as I,sys
from collections import defaultdict
C=dict(BUD=[90,100,112,86,72,72],CR=[.2,.3,.5,.35,.2,.3],real=[10,11,13,16,20,24],hollow=[10,11,12.5,13.5,14.5,15.5],
 dev=60,fc=8,uc=4,ud=12,det=10,good=3.0,interim=2.0,dud=1.4,upg=1.45,final=12)
ENG=[('good',.55),('late',.25),('dud',.2)]; COST=[(1.0,.35),(1.5,.4),(2.4,.25)]; MIS=[(1,.65),(0,.35)]; RED=[('real',.45),('hollow',.55)]
SIG={'good':.85,'late':.3,'dud':.1}
def play(pl,w,a69,a71,log=None):
    upgn,start,eng0,strat,ops=pl; eng,mult,mis,red=w; c=C
    old,upg,new=10.,0.,[]; P=dict(F=0.,B=0.,M=0.,U=0.); e=eng0; F=start>=0; B=strat in('bomber','both'); M=strat in('missile','both'); loss=0
    need=c[red]; target=upgn; cut=False
    for t in range(6):
        if t==2 and F:
            if a69=='kill': F=False; target=10
            if a69=='interim': e='interim'
        if t==2 and strat=='both':
            if mis: B=False
            else: M=False
        if t==3 and F and a71=='kill': F=False; target=10
        m=c['BUD'][t]; ops_full=(old+upg)*3+sum(x[1] for x in new)*4+(5*4 if t<4 or not(mis and M) else 8)
        lvl=ops[0] if t<3 else ops[1]; m-=ops_full*lvl; sp={}
        def pay(k,amt):
            nonlocal m
            x=max(0,min(amt,m)); P[k]+=x; m-=x; sp[k]=sp.get(k,0)+x
        if M: pay('M',[12,18,15,5,0,0][t])
        if B: pay('B',[8,12,35,35,35,0][t])
        D=c['dev']*mult*(1 if e=='new' else .8); ready=False
        if F and t>=start:
            pay('F',min(max(0,D-P['F']),[8,20,40,60,60,60][t-start]))
            ready=P['F']>=D-.01 and not(e=='new' and eng=='late' and t<4) and t<5
        if target>0:
            pay('U',c['ud']-P['U'])
            if P['U']>=c['ud']-.01 and t>0:
                n=max(0,min(old,target-upg,m/c['uc'])); old-=n; upg+=n; m-=n*c['uc']; sp['Uconv']=n
        for x in new: x[0]+=1
        if ready:
            n=max(0,min(old+upg,m/c['fc'])); a=min(old,n); old-=a; upg-=n-a; m-=n*c['fc']; new.append([0,n]); sp['buy']=n
        s={'new':{'good':c['good'],'late':c['good'],'dud':c['dud']}[eng],'interim':c['interim']}[e]
        f=lvl*(old+upg*c['upg']+sum(n*s*[.7,.9,1][min(a,2)] for a,n in new))
        gap=max(0,1-f/need[t]); loss+=min(.95,c['CR'][t]+(1-lvl)*1.0)*gap*10
        if log is not None: log.append((1965+2*t,{k:round(v,1) for k,v in sp.items()},'str',round(f,1),'need',need[t],'left',round(m),'fleet',round(old,1),round(upg,1),round(sum(x[1] for x in new),1)))
    det=1 if (M and mis) or P['B']>=120 else .4
    return loss+gap*c['final']+(1-det)*c['det']
W=[((e,m,i,r),a*b*x*y) for (e,a),(m,b),(i,x),(r,y) in I.product(ENG,COST,MIS,RED)]
def solve(pl,adapt=True):
    A=['press','kill']+(['interim'] if pl[2]=='new' else []) if pl[1]>=0 else ['press']; B=['press','kill'] if pl[1]>=0 else ['press']
    T={(w,a,b):play(pl,w,a,b) for w,_ in W for a in A for b in B}
    if not adapt: return min((sum(q*T[w,a,b] for w,q in W),a,b) for a in A for b in B)
    tot=0; pol=[]
    g=defaultdict(list)
    for w,q in W:
        for s in (1,0): g[(s,w[1]>2,w[2])].append((w,q*(SIG[w[0]] if s else 1-SIG[w[0]])))
    for k,ws in g.items():
        best=None
        for a in A:
            h=defaultdict(list); 
            for w,q in ws: h[(w[1],w[3])].append((w,q))
            v=0;sub={}
            for k2,z in h.items():
                r=min((sum(q*T[w,a,b] for w,q in z),b) for b in B); v+=r[0]; sub[k2]=r[1]
            if best is None or v<best[0]-1e-9: best=(v,a,sub)
        tot+=best[0]; pol.append((k,round(sum(q for _,q in ws),3),best[1],best[2] if best[1]!='kill' else ''))
    return tot,pol
PL=list(I.product([0,5,10],[-1,0,1],['new','interim'],['bomber','missile','both','none'],[(1,1),(1,.85),(.85,1),(.85,.85)]))
def report():
    r=sorted(((solve(p)[0],p) for p in PL if not(p[1]<0 and p[2]=='interim')),key=lambda x:x[0]); f=min((solve(p,False),p) for p in PL)
    print('best adaptive',round(r[0][0],2),r[0][1]); print('best fixed',round(f[0][0],2),f[0][1:],f[1],'gain %.0f%%'%(100*(1-r[0][0]/f[0][0])))
    for i,o in enumerate(['upg','start','eng','strat','ops']): print(o,{str(v):round(min(a for a,p in r if p[i]==v),2) for v in sorted({p[i] for _,p in r},key=str)})
    return r[0][1]
def hand(pl):
    """Average loss of each 1969 choice, given the news, playing 1971 well."""
    g=defaultdict(list)
    for w,q in W:
        for s in (1,0): g[('engine looks fine' if s else 'engine looks bad','huge overrun' if w[1]>2 else 'cost bearable','missile works' if w[2] else 'missile fails')].append((w,q*(SIG[w[0]] if s else 1-SIG[w[0]])))
    for k,ws in sorted(g.items()):
        tot=sum(q for _,q in ws); out={}
        for a in ('press','interim','kill'):
            h=defaultdict(list)
            for w,q in ws: h[(w[1],w[3])].append((w,q))
            out[a]=round(sum(min(sum(q*play(pl,w,a,b) for w,q in z) for b in ('press','kill')) for z in h.values())/tot,1)
        print(f'{tot:5.0%}',*k,out,sep=' | ')
if __name__=='__main__':
    base=C['BUD']
    for extra in (0,8):
        C['BUD']=[b+extra for b in base]; print(f'\n== extra money per turn: {extra}'); b=report(); hand(b)
