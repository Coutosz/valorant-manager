"""Baixa os mapas e as habilidades oficiais do VALORANT pela valorant-api.com (em pt-BR).

- img/maps/<mapa>.png         minimapa oficial (usado no mapa ao vivo da partida)
- img/maps/<mapa>-lista.png   faixa do mapa (botões de veto e de mapa)
- img/maps/<mapa>-splash.jpg  tela de carregamento (fundo do mapa ao vivo)
- img/abil/<agente>-<tecla>.png  ícone de cada habilidade
- mapas.js                    callouts com posição no minimapa, grade caminhável de cada mapa
                              (para a IA andar pelos corredores) e nome e tecla das habilidades

As imagens pertencem à Riot Games, por isso não ficam no repositório (a pasta img/ é ignorada).
Uso (na raiz do projeto):  python tools/baixar_mapas.py
"""
import os, re, sys, json, time, urllib.request

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = 'https://valorant-api.com/v1'
HDR = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
TECLA = {'Ability1': 'Q', 'Ability2': 'E', 'Grenade': 'C', 'Ultimate': 'X'}
try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass


def baixar_bytes(url, limite=12_000_000):
    for tentativa in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=HDR), timeout=40) as r:
                return r.read(limite)
        except Exception as e:
            print('  erro', url, e)
            time.sleep(2 + tentativa * 3)
    return b''


def json_api(caminho):
    return json.loads(baixar_bytes(API + caminho).decode('utf8'))['data']


def salvar_png(url, rel):
    """Salva só se o arquivo for mesmo um PNG (nunca grava outro tipo de conteúdo)."""
    if not url:
        return ''
    fp = os.path.join(RAIZ, rel)
    if os.path.exists(fp) and os.path.getsize(fp) > 500:
        return rel
    b = baixar_bytes(url)
    if b[:8] != b'\x89PNG\r\n\x1a\n':
        print('  ignorado (não é PNG):', url)
        return ''
    os.makedirs(os.path.dirname(fp), exist_ok=True)
    open(fp, 'wb').write(b)
    time.sleep(0.05)
    return rel


def salvar_splash(url, base):
    """Splash em JPEG de 1600px (os PNGs originais têm vários MB). Sem Pillow, fica o PNG."""
    rel_png = salvar_png(url, base + '.png')
    if not rel_png:
        return ''
    try:
        from PIL import Image
    except ImportError:
        return rel_png
    rel_jpg = base + '.jpg'
    fj = os.path.join(RAIZ, rel_jpg)
    if not os.path.exists(fj):
        im = Image.open(os.path.join(RAIZ, rel_png)).convert('RGB')
        if im.width > 1600:
            im = im.resize((1600, round(im.height * 1600 / im.width)))
        im.save(fj, quality=84)
    os.remove(os.path.join(RAIZ, rel_png))
    return rel_jpg


# ---------------- grade caminhável (navegação da IA no mapa ao vivo) ----------------
NAV = 128   # células por lado (cada célula = 8 px do minimapa de 1024)
# callouts que a API põe no lugar errado
SPAWN_FIX = {'Summit': {'no Lado Atacante': (0.49, 0.93)}}


def grade_nav(rel_png):
    """Chão = pixel opaco que não é a linha branca de parede. Célula caminhável se >= 55% dela for chão."""
    from PIL import Image, ImageChops
    im = Image.open(os.path.join(RAIZ, rel_png)).convert('RGBA')
    r, g, b, a = im.split()
    opaco = a.point(lambda v: 255 if v > 160 else 0)
    branco = ImageChops.darker(ImageChops.darker(r, g), b).point(lambda v: 255 if v > 215 else 0)
    chao = ImageChops.subtract(opaco, branco)
    media = chao.resize((NAV, NAV), Image.BOX)
    px = media.load()
    return [[1 if px[x, y] >= 0.55 * 255 else 0 for x in range(NAV)] for y in range(NAV)]


def vizinhos(g, x, y):
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            X, Y = x + dx, y + dy
            if (dx or dy) and 0 <= X < NAV and 0 <= Y < NAV and g[Y][X] and (dx == 0 or dy == 0 or g[y][X] or g[Y][x]):
                yield X, Y


def maior_regiao(g):
    """Só a maior área conectada vale (tira ilhas e bordas soltas)."""
    vis, melhor = set(), set()
    for y in range(NAV):
        for x in range(NAV):
            if g[y][x] and (x, y) not in vis:
                comp, fila = {(x, y)}, [(x, y)]
                vis.add((x, y))
                while fila:
                    for v in vizinhos(g, *fila.pop()):
                        if v not in vis:
                            vis.add(v); comp.add(v); fila.append(v)
                if len(comp) > len(melhor):
                    melhor = comp
    return [[1 if (x, y) in melhor else 0 for x in range(NAV)] for y in range(NAV)]


def no_chao(g, x, y, raio=6):
    """Leva o callout para a célula de chão mais próxima (None se estiver longe demais do mapa)."""
    cx, cy, best = int(x * NAV), int(y * NAV), None
    for dy in range(-raio, raio + 1):
        for dx in range(-raio, raio + 1):
            X, Y = cx + dx, cy + dy
            if 0 <= X < NAV and 0 <= Y < NAV and g[Y][X]:
                d = dx * dx + dy * dy
                if best is None or d < best[0]:
                    best = (d, X, Y)
    if not best:
        return None
    if best[0] <= 2:
        return x, y
    return round((best[1] + 0.5) / NAV, 3), round((best[2] + 0.5) / NAV, 3)


def codificar(g):
    import base64
    bits = bytearray(NAV * NAV // 8)
    for y in range(NAV):
        for x in range(NAV):
            if g[y][x]:
                i = y * NAV + x
                bits[i >> 3] |= 1 << (i & 7)
    return base64.b64encode(bytes(bits)).decode()


def norm(s):
    return re.sub(r'[^a-z0-9]', '', s.lower())


def main():
    data = open(os.path.join(RAIZ, 'src', 'data.js'), encoding='utf8').read()
    mapas_jogo = re.findall(r"'([^']+)'", re.search(r'const ALL_MAPS = \[([^\]]+)\]', data).group(1))
    bloco = re.search(r'const AGENTS = \{(.*?)\};', data, re.S).group(1)
    agentes = re.findall(r"'([a-z0-9]+)'", bloco)
    print(f'{len(mapas_jogo)} mapas, {len(agentes)} agentes')

    api_mapas = {norm(m['displayName']): m for m in json_api('/maps?language=pt-BR')}
    MAPAS = {}
    for nome in mapas_jogo:
        m = api_mapas.get(norm(nome))
        if not m or not m.get('callouts'):
            print('  sem dados na API:', nome)
            continue
        s = norm(nome)
        xm, ym, xa, ya = m['xMultiplier'], m['yMultiplier'], m['xScalarToAdd'], m['yScalarToAdd']
        mini = salvar_png(m.get('displayIcon'), f'img/maps/{s}.png')
        try:
            g = maior_regiao(grade_nav(mini)) if mini else None
        except ImportError:
            g = None   # sem Pillow: o mapa ao vivo anda em linha reta
        call, fora = [], []
        for c in m['callouts']:
            loc = c['location']
            x, y = loc['y'] * xm + xa, loc['x'] * ym + ya   # fórmula oficial da valorant-api (eixos trocados)
            fix = SPAWN_FIX.get(nome, {}).get(c['superRegionName'])
            if fix and re.search('Surgimento|Base', c['regionName']):
                x, y = fix
            if g:
                p = no_chao(g, x, y)
                if not p:
                    fora.append(c['superRegionName'] + ' ' + c['regionName']); continue
                x, y = p
            call.append([c['superRegionName'], c['regionName'], round(x, 3), round(y, 3)])
        MAPAS[nome] = {
            'mini': mini,
            'lista': salvar_png(m.get('listViewIcon'), f'img/maps/{s}-lista.png'),
            'splash': salvar_splash(m.get('splash'), f'img/maps/{s}-splash'),
            'call': call,
        }
        if g:
            MAPAS[nome]['nav'] = codificar(g)
        print(f'  {nome}: {len(call)} callouts' + (f' (fora do mapa, ignorados: {", ".join(fora)})' if fora else ''))

    api_ag = {norm(a['displayName']): a for a in json_api('/agents?language=pt-BR&isPlayableCharacter=true')}
    HABIL = {}
    for ag in agentes:
        a = api_ag.get(ag)
        if not a:
            print('  agente sem dados na API:', ag)
            continue
        hab = {}
        for h in a['abilities']:
            k = TECLA.get(h['slot'])
            if k:
                hab[k] = [h['displayName'], salvar_png(h.get('displayIcon'), f'img/abil/{ag}-{k.lower()}.png')]
        HABIL[ag] = hab

    js = ('// Gerado por tools/baixar_mapas.py com dados oficiais do jogo (valorant-api.com, pt-BR).\n'
          '// MAPAS[mapa].call = [região, callout, x, y] com x e y de 0 a 1 no minimapa.\n'
          '// HABIL[agente][tecla] = [nome da habilidade, ícone]. Teclas: Q, E, C e X (ultimate).\n'
          f'const MAPAS = {json.dumps(MAPAS, ensure_ascii=False, separators=(",", ":"))};\n'
          f'const HABIL = {json.dumps(HABIL, ensure_ascii=False, separators=(",", ":"))};\n')
    open(os.path.join(RAIZ, 'src', 'mapas.js'), 'w', encoding='utf8', newline='\n').write(js)
    print(f'mapas.js: {len(MAPAS)} mapas, {len(HABIL)} agentes')


if __name__ == '__main__':
    main()
