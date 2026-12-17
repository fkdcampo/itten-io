# Itten.io

Versão inicial do site institucional da Itten: hero branca com o logo original, em HTML estático e responsivo.

## Estrutura

- `dist/index.html`: página inicial.
- `dist/assets/itten.webp`: logo fornecido pela Itten.

Não há dependências, backend ou etapa de build.

## Hostinger

Sirva o conteúdo da pasta `dist/` como raiz pública do site (por exemplo, em `public_html/`). O arquivo `index.html` deve ficar na raiz pública e a pasta `assets/` ao seu lado.

## Replit

Importe o repositório. Para um deployment estático, configure a pasta pública como `dist`, sem comando de build. Para visualizar localmente, execute:

```sh
python3 -m http.server 8080 --directory dist
```

Abra a porta 8080 no ambiente. O domínio itten.io não é alterado por este repositório.
