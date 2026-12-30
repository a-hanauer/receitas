# Mostra o motivo e a pilha de uma queda do app no simulador.
import json, sys
t = open(sys.argv[1]).read().split('\n', 1)[1]
d = json.loads(t)
print('QUEDA', json.dumps(d.get('exception')), json.dumps(d.get('asi'))[:600])
im = d.get('usedImages', [])
for nome, q in (('motivo', d.get('lastExceptionBacktrace')), ('pilha', next((x['frames'] for x in d['threads'] if x.get('triggered')), []))):
    for f in (q or [])[:26]: print('QUEDA', nome, im[f['imageIndex']].get('name'), f.get('symbol'), f.get('sourceFile', ''), f.get('sourceLine', ''))
