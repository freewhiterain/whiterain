# Original miniature scores and hand-built virtual instruments for 有风来信.
# Run from site root with Python 3.11, numpy, scipy and FFmpeg (libmp3lame).
from pathlib import Path
import json
import subprocess as sp
import numpy as np
from scipy import signal as sig
R=32000
out = Path(__file__).resolve().parents[1] / "notebook" / "audio"
waves = {}
rnd=np.random.default_rng(13972)
u=rnd.uniform
tau=np.pi*2
def time(n):
    return np.arange(round(n*R),dtype='f')/R
def noise(n,low,high):
    return sig.sosfilt(sig.butter(2,[low,high],btype='bandpass',fs=R,output='sos'),rnd.standard_normal(n,dtype='f')).astype('f')
def place(buf,pos,x,pan,vol):
    # Constant-power panning and wraparound at loop boundaries.
    for i,g in enumerate((np.sqrt(.5-pan*.5), np.sqrt(.5+pan*.5))):
        j=int(pos*R)%len(buf)
        m=min(len(buf)-j,len(x))
        buf[j:j+m,i]+=x[:m]*(g*vol)
        if m<len(x):buf[:len(x)-m,i]+=x[m:]*(g*vol)
def hz(p):return 440*2**((p-69)/12)
def key(p,d,v,bright):
    f=hz(p)*u(.9996,1.0004)
    t=time(d+.9)
    # Strike, slow soundboard bloom and damper.
    life=np.exp(-t*(.38+f*.0015))
    strike=1-np.exp(-t*u(145,250))
    stop=np.exp(-np.maximum(0,t-d)*9.5)
    ph=(tau*f)*t
    # Coupled strings ring out of phase, upper modes fade first.
    b=.000083*max(.65,(f/320)**1.7)
    x=(.84*np.sin(ph)+.24*np.sin(ph*1.00175)+.12*np.sin(ph*.9987))
    for i,a in enumerate([.40,.198,.089,.062,.038,.022,.014,.009],2):
        tone=(1+.8*v if bright else .83+.61*v)
        x+=a*tone*np.exp(-t*(.45*i+i**1.82*.045)*(.52+f/510))*np.sin(ph*i*np.sqrt(1+b*(i*i-1))+u(-.4,.4))
    x+=.043*np.sin(tau*t*u(280,330))*np.exp(-t*19)
    n=min(len(x),int(.18*R))
    x[:n]+=noise(n,220,3000)*np.exp(-t[:n]*34)*.17
    return x*life*strike*stop*v*(330/f)**.11
def air(p,d,pan):
    # A soft, breathed bowed tone underneath the keys.
    t=time(d+2.4)
    x=np.zeros_like(t)
    for offset in [-.0021,.0029]:
        w=tau*hz(p)*(1+offset)*t+.34*np.sin(t*u(2.3,4.6)+u(0,tau))
        x+=.5*np.sin(w)+.085*np.sin(w*2)+.05*np.sin(w*3)
    return x*np.sin(np.minimum(t/1.55,1)*np.pi/2)**2*np.exp(-np.maximum(0,t-d)**1.55*1.85)
def room(buf,tail):
    # Circular convolution, so reverberation continues through the loop seam.
    n=len(buf)
    t=time(tail)
    for j in (0,1):
        impulse=noise(len(t),135,6400)*np.exp(-t*(6.7/tail))*np.minimum(1,np.maximum(0,t-.035)*12)
        impulse*=.34/np.sqrt(np.sum(impulse**2))
        for delay,lvl in [(.027,.082),(.045,-.095),(.079,.088),(.101,.071),(.16,-.051)]:
            impulse[int((delay+u(-.009,.009))*R)]+=lvl
        wet=sig.oaconvolve(buf[:,j]*.67+buf[:,1-j]*.33,impulse)
        wet[:len(impulse)-1]+=wet[n:]
        buf[:,j]+=wet[:n]
def render(name,x,target):
    x-=x.mean(axis=0)
    # Light soft saturation on very rare simultaneous high-velocity peaks.
    x*=10**(target/20)/x.std()
    x=.93*np.tanh(x/.93)
    x=x.astype('<f4')
    print(name,len(x)/R,'seconds',x.std(),np.max(abs(x)),flush=True)
    if name!='sea':
        powers=np.array([y.std() for y in np.array_split(x,70)])
        peaks=(12+88*(powers-powers.min())/np.ptp(powers)).round().astype(int).tolist()
        waves[name] = peaks
    file=out/(name+'.mp3')
    sp.run(['ffmpeg','-v','error','-f','f32le','-ar',str(R),'-ac','2','-i','pipe:0','-codec:a','libmp3lame','-b:a','128k' if name!='sea' else '112k','-metadata','title='+{'sun':'晴窗来信','moon':'月落潮汐','sea':'海岸潮声'}[name],'-write_xing','1','-y',str(file)],input=x.tobytes(),check=True)
    y=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(file),'-f','f32le','-']),dtype='<f4').reshape(-1,2)
    print(name,'mp3 decoded length',len(y)/R,'rms and true sample peak dB',20*np.log10(y.std()),20*np.log10(abs(y).max()),'seam',abs(y[0]-y[-1]).max(),'step rms',np.diff(y,axis=0).std(),flush=True)
def tide():
    # Overlapping breakers with independently drifting foam, surf and receding swash.
    x=np.zeros((R*56,2),'f')
    t=time(14)
    for j in range(8):
        a=j*7+u(-1.1,1.1)
        for i,(lo,hi,level,rise,decay) in enumerate([(45,225,.78,2.4,3.2),(160,760,.39,1.8,2.7),(580,3700,.095,1.1,2.4),(1800,8800,.022,.95,2.4)]):
            for pan in [-.89,.85,0]:
                t0=rise+u(1.75,2.25)
                stretch=u(.8,1.2)
                delay=(pan if j%2==0 else -pan)*.49
                env=np.exp(-((t-t0)/np.where(t<t0,rise*.6,decay*stretch))**2)
                env*=.74+.22*np.sin(t*u(1,2))+np.clip(noise(len(t),.1,2)*6,-.18,.18)
                env*=np.minimum(t,1)*np.minimum(14-t,1)
                place(x,a+delay,env*noise(len(t),lo,hi),pan,level*u(.8,1.2))
    for side in [0,1]:
        floor=noise(len(x),78,720)
        x[:,side]+=floor*.135
    render('sea',x,-25.5)

# Chord symbols index bass plus four inner notes. Scale degrees: 1 = tonic above C4.
# In the tunes, columns are eighth notes, 0 means a tie, . means a rest.
chords={
'I':[-13,-9,-6,-4,2], 'I3':[-11,-9,-6,1,2], 'I5':[-9,-6,-4,1,3],
'ii':[-12,-8,-6,-3,1], 'iii':[-11,-7,-4,-2,2],
'IV':[-10,-6,-4,1,3], 'IV6':[-10,-6,-4,-2,1],
'V':[-9,-5,-2,1,2], 'V7':[-9,-5,-2,0,2],
'vi':[-8,-6,-4,-2,3], 'viL':[-15,-11,-6,-4,1], 'V7b':[-14,-9,-5,-2,2],
'iii5':[-14,-11,-7,-5,-2], 'ii4':[-10,-8,-6,-3,1],
}
moonChanges='''
IV I3 ii V
iii vi ii4 V7
IV I3 ii V7
viL iii5 IV6 V
viL V7b I iii
IV I3 ii V7
IV I3 ii V
iii vi IV6 I
'''
moonTune='''
500032 300.12 400065 200000
300052 100.35 600543 2000..
500032 300.56 800965 5000..
600053 200.32 100023 200.35
600085 200.35 900865 3000..
500986 500.32 400065 2000..
500032 300.12 400.65 200000
300052 100.35 600532 1000..
'''
sunChanges='''
I V7b vi iii
IV I3 ii V7
I I3 IV V
iii vi IV6 V7
ii iii IV I5
vi iii ii V7
I V7b vi iii
IV I3 ii4 V
'''
sunTune='''
305802 700.52 600853 500...
400615 300.12 406542 200...
305809 500.35 608956 500.32
300052 100.35 600543 2000..
200461 300502 400685 300...
608853 500.35 602435 200.12
305802 700.52 600853 500...
400615 300.21 200401 2000..
'''
def music(bright):
    changes=(sunChanges if bright else moonChanges).split()
    song=(sunTune if bright else moonTune).split()
    assert len(changes)==len(song)==32 and all(len(s)==6 for s in song)
    beat=60/(119 if bright else 109)
    root=65 if bright else 62
    def p(deg):
        octv,n=divmod(deg-1,7)
        return root+octv*12+[0,2,4,5,7,9,11][n]
    buf=np.zeros((round(beat*192*R),2),'f')
    def note(deg,at,dur,amp):
        a=p(deg)
        v=amp*u(.91,1.08)
        place(buf,at+u(-.014,.014),key(a,dur*beat,v,bright),np.clip((a-60)*.011+u(-.09,.09),-.3,.3),1)
    for j,(code,mel) in enumerate(zip(changes,song)):
        c=chords[code]
        base=j*6*beat
        dyn=.84+.13*np.sin(j*.71)+(.16 if 16<=j<24 else 0)
        note(c[0],base,5.4,.34*dyn)
        if bright:
            rhythm=[(1,1),(2,2),(3,3),(4,2),(5,1)] if j%4 in (0,1) else [(1,1),(2,2),(3,3),(4,4)] if j%4==2 else [(1,1),(2,3),(3,2)]
        else:
            rhythm=[(1,1),(2,2),(2.08,3),(4,1)] if j%4==0 else [(1.03,1),(2,3),(4,2)] if j%2==0 else [(1,1),(2,2),(2.09,3)]
        if j==31:rhythm=[(1,1),(2,2),(2.09,3)]
        for q,k in rhythm:
            note(c[k],base+q*beat,5.75-q,.20*dyn*(1-.042*q))
        for i,a in enumerate(mel):
            if a in '0.': continue
            deg=int(a)
            sustain=len(mel[i+1:])-len(mel[i+1:].lstrip('0'))
            note(deg,base+beat*i+.018,(sustain+1)*.91,.56*dyn*(1 if i==0 else .78))
        if j<31:
            for k,pan in [(1,-.62),(2,.52),(3,.17)]:
                place(buf,base-.18,air(p(c[k]),beat*6+.1,pan),pan,(.044 if bright else .067)*dyn)
        if j%8==7:print('bars',j+1,flush=True)
    room(buf,3.6 if bright else 5)
    render('sun' if bright else 'moon',buf,-21.4)

if __name__ == '__main__':
    out.mkdir(parents=True, exist_ok=True)
    tide()
    rnd = np.random.default_rng(13972)
    u = rnd.uniform
    for name in ('moon','sun'):
        music(name == 'sun')
    (out / 'waves.js').write_text('window.coastPeaks = ' + json.dumps(waves) + ';\n', encoding='utf-8')
