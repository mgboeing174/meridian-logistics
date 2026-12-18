import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import reset,export
targets=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['container','truck','ship','locomotive','wagon','crane']
for name in targets:
    reset()
    getattr(__import__(name),name)()
    export(name)