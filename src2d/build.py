# Builds ../index.html (the classic 2D board) from these files plus the shared army data, rules and sounds in ../src3d.
# Run: python src2d/build.py
import os
D=os.path.dirname(os.path.abspath(__file__))+'/'
T=D+'../src3d/'
R=lambda p:open(p,encoding='utf-8').read()
armies='\n'.join(l for l in R(T+'armies.js').split('\n') if not l.startswith('import '))
part2_head='\n'.join(R(T+'part2.js').split('\n')[:5])   # recorded sounds: list, loader and player
online=R(T+'online.js').replace("PFX='maxmythchess-'","PFX='maxbattlechess-'")
assert "PFX='maxbattlechess-'" in online
parts=[armies,R(D+'art.js'),R(T+'engine.js'),R(T+'sound.js'),part2_head,R(D+'state.js'),R(D+'battle.js'),R(D+'end.js'),R(T+'setup.js'),online,R(D+'start.js')]
js='\n'.join(parts)
out=R(D+'shell.html').replace('%%JS%%',js)
open(D+'../index.html','w',encoding='utf-8').write(out)
open(D+'check.js','w',encoding='utf-8').write('{\n'+js+'\n}')
print('ok',len(out))
