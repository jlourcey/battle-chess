# Builds ../index.html from these source files. Run: python src3d/build.py
import os
D=os.path.dirname(os.path.abspath(__file__))+'/'
R=lambda n:open(D+n,encoding='utf-8').read()
order=['armies.js','part1.js','gear.js','engine.js','sound.js','part2.js','helpers.js','battle.js','promote.js','part3.js','part4.js','setup.js','online.js','start.js']
js='\n'.join(R(n) for n in order)
out=R('shell.html').replace('%%JS%%',js)
open(D+'../index.html','w',encoding='utf-8').write(out)
open(D+'check.mjs','w',encoding='utf-8').write(js.replace("import * as THREE from 'three';","").replace("import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';",""))
print('ok',len(out))
