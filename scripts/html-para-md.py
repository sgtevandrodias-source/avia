"""Gera o .md de um documento legal a partir da página HTML publicada.

Uso: python scripts/html-para-md.py public/privacidade.html POLITICA_DE_PRIVACIDADE.md "<linha de aviso>"

A página HTML (public/) é a versão oficial. O .md na raiz é a cópia para ler
no repositório; gerar um a partir do outro evita que os dois fiquem diferentes.
Só entende o que os documentos usam: h1, h2, p, ul/li, strong, em e a.
"""
import html
import re
import sys

origem, destino = sys.argv[1], sys.argv[2]
avisos = sys.argv[3:]

texto = open(origem, encoding='utf-8').read()
corpo = re.search(r'<main>(.*)</main>', texto, re.S).group(1)
corpo = re.sub(r'<header>.*?</header>', '', corpo, flags=re.S)
corpo = re.sub(r'<footer>.*?</footer>', '', corpo, flags=re.S)


def inline(trecho: str) -> str:
    trecho = re.sub(r'\s+', ' ', trecho)
    trecho = re.sub(r'<strong>(.*?)</strong>', r'**\1**', trecho)
    trecho = re.sub(r'<em>(.*?)</em>', r'*\1*', trecho)

    def link(m):
        href, rotulo = m.group(1), m.group(2)
        if href.startswith('mailto:'):
            return rotulo
        if href.startswith('/'):
            href = 'https://edsavia.com.br' + href
        return rotulo if rotulo == href else f'[{rotulo}]({href})'

    trecho = re.sub(r'<a href="([^"]+)"[^>]*>(.*?)</a>', link, trecho)
    trecho = re.sub(r'<[^>]+>', '', trecho)
    return html.unescape(trecho).strip()


saida = []
for m in re.finditer(r'<(h1|h2|p|ul)([^>]*)>(.*?)</\1>', corpo, re.S):
    tag, attrs, conteudo = m.group(1), m.group(2), m.group(3)
    if tag == 'h1':
        saida.append(f'# {inline(conteudo)}')
        saida.extend(f'> {a}' for a in avisos)
    elif tag == 'h2':
        saida.append(f'## {inline(conteudo)}')
    elif tag == 'ul':
        saida.append('\n'.join(f'- {inline(li)}' for li in re.findall(r'<li>(.*?)</li>', conteudo, re.S)))
    elif 'meta' in attrs:
        saida.append(f'**{inline(conteudo).replace(": ", ":** ", 1)}')
    elif 'destaque' in attrs:
        saida.append(f'> {inline(conteudo)}')
    else:
        saida.append(inline(conteudo))

open(destino, 'w', encoding='utf-8', newline='\n').write('\n\n'.join(saida) + '\n')
print(f'{destino}: {len(saida)} blocos')
