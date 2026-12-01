"""Baixa fotos de jogadores, logos de times, ícones de agentes e bandeiras para a pasta img/.

As imagens pertencem à Riot Games, às organizações e à VLR.gg, por isso não ficam no repositório.
Uso (na raiz do projeto):  python tools/baixar_imagens.py
Gera/atualiza photos.js com caminhos locais. Leva alguns minutos (há pausa entre os pedidos).
"""
import os, re, sys, json, time, html, hashlib, collections, unicodedata, urllib.request

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(RAIZ, '.cache_vlr')
HDR = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Referer': 'https://www.vlr.gg/'}
EVENTOS = [('2977', 'vct-2026-americas-stage-2'), ('2976', 'vct-2026-emea-stage-2'), ('2776', 'vct-2026-pacific-stage-2'),
           ('2978', 'vct-2026-china-stage-2'), ('2787', 'challengers-2026-brazil-gamers-club-stage-1')]
try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass


def pagina(url, chave):
    os.makedirs(CACHE, exist_ok=True)
    fp = os.path.join(CACHE, chave + '.html')
    if os.path.exists(fp) and os.path.getsize(fp) > 1000:
        return open(fp, encoding='utf8', errors='ignore').read()
    for tentativa in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=HDR), timeout=25) as r:
                txt = r.read().decode('utf8', 'ignore')
            open(fp, 'w', encoding='utf8').write(txt)
            time.sleep(0.45)
            return txt
        except Exception as e:
            print('  erro', url, e)
            time.sleep(2 + tentativa * 3)
    return ''


def tipo_imagem(b):
    if b[:8] == b'\x89PNG\r\n\x1a\n': return 'png'
    if b[:3] == b'\xff\xd8\xff': return 'jpg'
    if b[:4] == b'RIFF' and b[8:12] == b'WEBP': return 'webp'
    return None


def baixar(url, pasta, nome):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=HDR), timeout=25) as r:
            b = r.read(3_000_000)
    except Exception as e:
        print('  erro', url, e); return ''
    k = tipo_imagem(b)
    if not k: return ''
    rel = f'img/{pasta}/{nome}.{k}'
    os.makedirs(os.path.join(RAIZ, 'img', pasta), exist_ok=True)
    open(os.path.join(RAIZ, rel), 'wb').write(b)
    time.sleep(0.08)
    return rel


def slug(s):
    a = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return (re.sub(r'[^a-z0-9]+', '-', a).strip('-') or 'x') + '-' + hashlib.md5(s.encode()).hexdigest()[:5]


def norm(s):
    return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower())


def main():
    data = open(os.path.join(RAIZ, 'src', 'data.js'), encoding='utf8').read()
    times = [{'tag': t, 'name': n, 'nicks': [x.split('|')[0] for x in p.split(';')]}
             for t, n, p in re.findall(r"\{ t:'([^']+)', n:'([^']+)', l:'\w+'.*?p:'([^']*)' \}", data)]
    livres = re.search(r"FREE_AGENTS = \{ m: -?\d+, p: '([^']*)'", data).group(1)
    nicks = {x.split('|')[0] for x in livres.split(';')}
    for t in times: nicks.update(t['nicks'])
    print(f'{len(times)} times, {len(nicks)} jogadores')

    # id de cada jogador na VLR (páginas de estatísticas dos eventos)
    linha = re.compile(r'<a href="/player/(\d+)/([^"]+)">\s*<i class="flag mod-(\w+)"></i>\s*<div class="st-pl-meta">\s*<div class="st-pl-name text-of">([^<]+)</div>', re.S)
    ids = {}
    for eid, sl in EVENTOS:
        for m in linha.finditer(pagina(f'https://www.vlr.gg/event/stats/{eid}/{sl}?min_rounds=0', 'ev' + eid)):
            ids.setdefault(html.unescape(m.group(4)).strip().lower(), m.groups()[:3])

    item = re.compile(r'<a class="wf-module-item[^"]*" href="(/team/\d+/[^"]+)".*?<img src="([^"]+)".*?<div style="font-weight: 500;">\s*([^<]+?)\s*</div>', re.S)
    jogadores, historico = {}, {}
    for i, nick in enumerate(sorted(nicks, key=str.lower)):
        info = ids.get(nick.lower())
        if not info: continue
        pid, sl, bandeira = info
        txt = pagina(f'https://www.vlr.gg/player/{pid}/{sl}', 'p' + pid)
        m = re.search(r'<div class="wf-avatar mod-player"[^>]*>.*?<img src="([^"]+)"', txt, re.S)
        url = ('https:' + m.group(1)) if m and m.group(1).startswith('//') else (m.group(1) if m else '')
        nome = re.search(r'<h2 class="player-real-name[^"]*">\s*([^<]*?)\s*</h2>', txt)
        foto = baixar(url, 'players', slug(nick.lower())) if 'owcdn' in url else ''
        jogadores[nick.lower()] = {'img': foto, 'name': html.unescape(nome.group(1)) if nome else '', 'flag': bandeira}
        historico[nick.lower()] = [(h, 'https:' + lg if lg.startswith('//') else lg, html.unescape(nm)) for h, lg, nm in item.findall(txt)]
        if i % 25 == 0: print(f'  jogadores {i}/{len(nicks)}')

    # logo: o time em comum no histórico do elenco
    logos = {}
    for t in times:
        cont, meta = collections.Counter(), {}
        for nick in t['nicks']:
            for h, lg, nm in historico.get(nick.lower(), []):
                cont[h] += 1; meta[h] = (lg, nm)
        melhor = max(cont, key=lambda h: cont[h] * 2 + (9 if norm(meta[h][1]) == norm(t['name']) else 6 if norm(meta[h][1]) in norm(t['name']) or norm(t['name']) in norm(meta[h][1]) else 0), default=None)
        if melhor and 'owcdn' in meta[melhor][0]:
            rel = baixar(meta[melhor][0], 'logos', slug(t['tag'].lower()))
            if rel: logos[t['tag'].lower()] = rel

    # ícones dos agentes e bandeiras
    agentes = set(re.findall(r"'([a-z]+)'", re.search(r'const AGENTS = \{(.*?)\};', data, re.S).group(1)))
    for a in sorted(agentes):
        if not os.path.exists(os.path.join(RAIZ, 'img', 'agents', a + '.png')):
            baixar(f'https://www.vlr.gg/img/vlr/game/agents/{a}.png', 'agents', a)
    bandeiras = {}
    for p in jogadores.values():
        f = p['flag']
        if len(f) == 2 and f.isalpha() and f != 'un' and f not in bandeiras:
            bandeiras[f] = baixar(f'https://flagcdn.com/36x27/{f}.png', 'flags', f)

    saida = {'players': jogadores, 'logos': logos, 'flags': {k: v for k, v in bandeiras.items() if v}}
    open(os.path.join(RAIZ, 'src', 'photos.js'), 'w', encoding='utf8').write(
        '// Fotos, logos e bandeiras salvos localmente em img/ (origem: VLR.gg e flagcdn.com).\n'
        'const VLR_DATA = ' + json.dumps(saida, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(f"pronto: {sum(1 for p in jogadores.values() if p['img'])} fotos, {len(logos)} logos, {len(saida['flags'])} bandeiras")


if __name__ == '__main__':
    main()
