import json,os,sys
tag=sys.argv[1];I=json.load(open(f'gv_{tag}.json'));f='garlab.json';g=json.load(open(f)) if os.path.exists(f) else {};t=json.load(open('gartest.json')) if os.path.exists('gartest.json') else {};n=0
for a in sys.argv[2:]:
    k,v=a.split(':')
    for x in v.split(','):
        n+=1;x=int(x);(t if x%4==1 else g)[I[x]]=k
json.dump(g,open(f,'w'));json.dump(t,open('gartest.json','w'));import collections;print(n,collections.Counter(g.values()),'test',collections.Counter(t.values()))
