# Lari Arte: como colocar o site no ar

Site estático (HTML, CSS e JS puros, sem build). Os produtos e textos ficam em
`content/produtos.json` e `content/site.json`, que a Lari edita pelo Pages CMS.

## Estrutura

```
index.html          página
style.css           visual (cores, molduras, fontes)
app.js              monta o catálogo e os links do WhatsApp
content/            produtos e textos (editados pelo painel)
images/produtos/    fotos dos produtos (uploads do painel vão para cá)
fonts/              fontes Doto e Nunito (licença OFL)
.pages.yml          configuração do painel Pages CMS
_headers            evita cache dos produtos no Cloudflare
```

## 1. Subir para o GitHub (você, uma vez)

1. Crie uma conta em github.com (se ainda não tiver).
2. Crie um repositório novo, por exemplo `lari-arte` (pode ser privado).
3. Envie todos os arquivos desta pasta, incluindo `.pages.yml` e `_headers`
   (no Windows, arquivos que começam com ponto podem ficar ocultos: ative
   "mostrar itens ocultos"). Dá para arrastar os arquivos na página do
   repositório, em "Add file > Upload files".

## 2. Publicar no Cloudflare Pages (você, uma vez)

1. Entre em dash.cloudflare.com > Workers & Pages > Create > Pages >
   "Connect to Git" e escolha o repositório.
2. Configurações de build:
   - Framework preset: **None**
   - Build command: **(vazio)**
   - Build output directory: **/**
3. Salve. Em cerca de 1 minuto o site estará em `https://lari-arte.pages.dev`
   (ou parecido). A cada alteração no GitHub, ele republica sozinho.

## 3. Ligar o painel Pages CMS (você, uma vez)

1. Acesse app.pagescms.org e entre com a sua conta do GitHub.
2. Autorize o acesso ao repositório `lari-arte` e abra o projeto.
3. Vá em **Collaborators > Invite collaborator** e coloque o e-mail da Lari.
   Ela **não precisa de conta no GitHub**: recebe um link por e-mail e entra
   com esse mesmo e-mail.

## 4. O dia a dia da Lari (no painel)

- **Produtos > adicionar item**: nome, categoria, preço, descrição, fotos e
  disponibilidade. A primeira foto é a capa. Clicar em **Save** publica.
- **Esconder um produto** sem apagar: desmarcar "Mostrar no site".
- **Agenda cheia**: em "Informações do site", desmarcar "Encomendas abertas".
- **Aviso no topo** (ex.: "Pedidos de Natal até 15/12"): campo "Aviso".
- Depois de salvar, o site atualiza em 1 ou 2 minutos.

Dica de fotos: quadradas, com uns 1200 px de lado e menos de 500 KB cada,
para o site continuar rápido no celular.

## Pendências

- Trocar a foto "em breve" da cerâmica personalizada por fotos reais.
- Substituir os recortes dos desenhos (tirados dos stories) pelos arquivos
  originais, que têm mais qualidade.
- Preencher o Instagram e a identificação (nome, CPF/CNPJ e cidade) no rodapé.
- Depois: domínio `.com.br` (Cloudflare Pages > Custom domains).
