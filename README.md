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
| `fonts/` | Nunito e Figtree hospedadas no próprio site |
| `og.jpg` | Imagem da prévia do link (1200 x 630) |

## Decorações de época

A troca é automática pela data (horário de Brasília), no script do `<head>` de `index.html`:

- **Natal:** 20/11 a 25/12
- **Ano Novo:** 26/12 a 31/12
- **Normal:** resto do ano

Para ver qualquer uma fora da data: seletor **Prévia** (canto inferior esquerdo) ou
`?tema=natal`, `?tema=ano-novo`, `?tema=normal` no endereço.

## Antes de ir para o endereço definitivo

- Apagar `<meta name="robots" content="noindex">` em `index.html` (o esboço fica fora do Google de propósito).
- Trocar o endereço `https://lyleproject.github.io/cheirinho-bom-esboco/` em `canonical`, `og:url`, `og:image` e no bloco Schema.org.
- Remover o seletor **Prévia** (bloco `.previa` no fim de `index.html`), se o cliente não precisar mais dele.
- WhatsApp usado: `5511952191883`. Os outros telefones do banner da fachada não foram usados (falta confirmar).
