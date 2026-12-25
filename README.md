# LightDeFi ES — site em espanhol (cópia do arquivo)

Cópia fiel do es.lightdefi.org a partir do snapshot do Wayback Machine
`20251011225948` (11/10/2025), feita em 25/12/2026 porque o servidor
antigo estava fora do ar (503). WordPress/Elementor espelhado como
estático: home, /blog/ e /equipo/ + CSS/JS/imagens/fontes originais.

Ajustes pedidos pelo dono:
- Link de compra (antes PancakeSwap) → https://dex.lightdefi.org
- Menu: White Paper → https://dex.lightdefi.org/whitepaper-light-defi.pdf
- Menu: CertiK Audit → https://dex.lightdefi.org/certik-audit-light-defi.pdf

Arquivos que o Wayback não tinha do subdomínio es foram completados com
os idênticos do site principal/pt (mesmos plugins/tema). As 8 miniaturas
de blog em espanhol (32 arquivos) não existem em cache nenhum — foram
substituídas por placeholder com a logo. Posts individuais do blog,
paginação e feed/wp-json não foram espelhados (igual ao site principal).

`mirror.py` reproduz o espelhamento. Deploy: qualquer hospedagem estática
(Cloudflare Pages) apontando a raiz deste repo; domínio es.lightdefi.org
após aprovação do dono.
