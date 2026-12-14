# Cheirinho Bom · esboço do site

Site de uma página da **Clínica Veterinária e Pet Shop Cheirinho Bom** (Francisco Morato/SP).
HTML, CSS e JS puros, sem framework e sem etapa de build.

Publicado em: https://lyleproject.github.io/cheirinho-bom-esboco/

## Estrutura

| Arquivo | O que tem |
| --- | --- |
| `index.html` | Todo o conteúdo, os textos e os links de WhatsApp |
| `css/estilo.css` | Visual (mobile first) e as três decorações de época |
| `js/site.js` | Seletor "Prévia", antes e depois, carrosséis, foto ampliada, aberto/fechado |
| `img/` | Fotos em WebP com JPG de reserva |
| `img/deco/` | Ilustrações de época em SVG: guirlanda, aro e ramo de pinheiro (Natal), fogos (Ano Novo) |
| `fonts/` | Fraunces (títulos) e Figtree (textos), hospedadas no próprio site |
| `og.jpg` | Imagem da prévia do link (1200 x 630) |

## Identidade visual

- **Títulos:** Fraunces, serifada de traço macio, com a palavra de destaque em itálico magenta.
- **Textos e botões:** Figtree.
- **Cores:** magenta `#DC0787`, rosa claro `#FFEBEC`, tinta ameixa `#2E0F24`; verde só nos detalhes de saúde.
- **Marca no topo:** nome em tipografia com um selo em arco e patinha. O logo original aparece pequeno, só no rodapé.
- **Fotos em arco:** a moldura em arco se repete na abertura, na galeria e na equipe.

## Decorações de época

A troca é automática pela data (horário de Brasília), no script do `<head>` de `index.html`:

- **Natal:** 20/11 a 25/12. Guirlanda de pinheiro no topo, aro com laço na foto do pet, vinho e verde-pinheiro.
- **Ano Novo:** 26/12 a 31/12. Abertura em azul-noite com fogos dourados e o ano que vem (calculado sozinho).
- **Normal:** resto do ano.

Para ver qualquer uma fora da data: seletor **Prévia** (canto inferior esquerdo) ou
`?tema=natal`, `?tema=ano-novo`, `?tema=normal` no endereço.

## Ao alterar CSS ou JS

Os arquivos são chamados com versão (`css/estilo.css?v=2`, `js/site.js?v=2`) para o navegador não usar
uma cópia antiga. Ao mudar um deles, aumente o número em `index.html`.

## Antes de ir para o endereço definitivo

- Apagar `<meta name="robots" content="noindex">` em `index.html` (o esboço fica fora do Google de propósito).
- Trocar o endereço `https://lyleproject.github.io/cheirinho-bom-esboco/` em `canonical`, `og:url`, `og:image` e no bloco Schema.org.
- Remover o seletor **Prévia** (bloco `.previa` no fim de `index.html`), se o cliente não precisar mais dele.
- WhatsApp usado: `5511952191883`. Os outros telefones do banner da fachada não foram usados (falta confirmar).
