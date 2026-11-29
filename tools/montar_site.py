"""Monta a pasta dist/ com o jogo pronto para hospedar (Netlify, GitHub Pages, qualquer site estático).

Copia o index.html, os scripts e estilos que ele carrega e a pasta img/ (fotos, logos, mapas,
agentes). A música fica de fora por padrão, porque num site público qualquer pessoa poderia
baixar o arquivo; use --com-musica se quiser incluir music/tema.mp3 mesmo assim.

Uso (na raiz do projeto):  python tools/montar_site.py [--com-musica]
Depois é só arrastar a pasta dist/ em https://app.netlify.com/drop
"""
import os, re, sys, shutil

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(RAIZ, 'dist')


def main():
    com_musica = '--com-musica' in sys.argv
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    os.makedirs(DIST)
    html = open(os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
    locais = [f for f in re.findall(r'(?:src|href)="([^"]+)"', html) if not re.match(r'https?:|//|data:', f)]
    for f in ['index.html'] + locais:
        origem = os.path.join(RAIZ, f)
        if not os.path.isfile(origem):
            print('  faltando:', f)
            continue
        os.makedirs(os.path.dirname(os.path.join(DIST, f)) or DIST, exist_ok=True)
        shutil.copy2(origem, os.path.join(DIST, f))
    if os.path.isdir(os.path.join(RAIZ, 'img')):
        shutil.copytree(os.path.join(RAIZ, 'img'), os.path.join(DIST, 'img'))
    else:
        print('  sem a pasta img/: rode tools/baixar_imagens.py e tools/baixar_mapas.py antes')
    tema = os.path.join(RAIZ, 'music', 'tema.mp3')
    if com_musica and os.path.isfile(tema):
        os.makedirs(os.path.join(DIST, 'music'))
        shutil.copy2(tema, os.path.join(DIST, 'music', 'tema.mp3'))
    # cache longo para imagens (não mudam), curto para o jogo (muda a cada versão)
    open(os.path.join(DIST, '_headers'), 'w', encoding='utf8').write(
        '/img/*\n  Cache-Control: public, max-age=604800\n/*.js\n  Cache-Control: public, max-age=0, must-revalidate\n/*.css\n  Cache-Control: public, max-age=0, must-revalidate\n')
    total, n = 0, 0
    for pasta, _, arqs in os.walk(DIST):
        for a in arqs:
            total += os.path.getsize(os.path.join(pasta, a)); n += 1
    print(f'dist/ pronta: {n} arquivos, {total / 1e6:.1f} MB' + (' (com a música)' if com_musica else ' (sem a música)'))


if __name__ == '__main__':
    main()
