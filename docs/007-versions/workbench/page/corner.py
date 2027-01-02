import subprocess,sys
for f in sys.argv[1:]:
    d=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','crop=4:4:0:0,format=rgb24','-f','rawvideo','-'],capture_output=True).stdout
    d2=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','crop=4:4:1916:1076,format=rgb24','-f','rawvideo','-'],capture_output=True).stdout
    for n,x in (('top left',d),('bottom right',d2)):
        v=[x[i*48+15] for i in range(len(x)//48)]; runs=[]
        for i,a in enumerate(v):
            b=a//16
            if not runs or runs[-1][1]!=b: runs.append([i,b])
        print(f.split('/')[-1],n,[(a,b*16) for a,b in runs][:24])
