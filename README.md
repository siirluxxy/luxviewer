# LuxViewer — simulador de thumbnail e título do YouTube

Veja como o **título** e a **thumbnail** de um vídeo vão aparecer no YouTube, **no PC e no celular**, antes de publicar.
Você puxa o seu canal de verdade (nome, foto, banner, inscritos, vídeos e Shorts), cria um vídeo novo com a sua thumb e o seu título e vê ele no meio dos vídeos reais — no Início, nas Inscrições, na página do canal, na página do vídeo e na pesquisa.

Tudo é editável: números de visualização, "há quanto tempo", duração, selo do canal, ordem do feed, tema claro/escuro, tamanho da tela, hora e bateria do celular…

> Projeto de fã, sem ligação com o YouTube/Google. "YouTube" é marca do Google.

---

## Como usar

1. **Abra o site.** Ele começa com um canal de exemplo.
2. Na aba **Canais**, pesquise o seu canal — o jeito mais rápido é colar o **@handle** ou o **link do canal** — e clique em **“É o meu canal”**. O exemplo some e entram os seus dados reais.
   Quer o feed mais realista? Pesquise outros canais e clique em **“+ Feed”**: eles aparecem misturados no Início, nas Inscrições e no menu lateral.
3. Na aba **Vídeos**, clique em **“+ Novo vídeo”** (ou **“+ Novo Short”**):
   - **Thumbnail:** clique na área da thumb, **arraste** a imagem para ela ou **cole com Ctrl + V**. Também dá para arrastar a imagem direto em cima de um vídeo na prévia.
   - **Título:** escreva e veja mudar na hora (o limite do YouTube é 100 caracteres).
   - Visualizações, duração, “publicado há”, notinha de música ♪, ao vivo, estreia… tudo opcional.
4. Lá em cima, escolha **PC**, **Celular** ou **Ambos**, e a página: **Início**, **Inscrições**, **Canal**, **Vídeo** ou **Pesquisa**.
5. Para tirar print, use o **modo apresentação** (último botão no canto de cima, ou tecla **F**): some tudo menos a prévia. **Esc** sai (no celular, toque em “✕ Sair”).

### Dicas

- **Clique** em um vídeo na prévia para editá-lo; **dois cliques** abrem a página do vídeo.
- **Duplicar** um vídeo é o jeito mais fácil de comparar duas thumbs ou dois títulos lado a lado.
- Arraste os vídeos na lista para mudar a ordem do Início.
- Na aba **Layout**: estilo **Atual (2026)** ou **Clássico**, tema, largura da tela do PC, vídeos por linha, tamanho do celular, moldura, cor do cartão puxada da thumb, fonte do app (padrão ou serifada), hora, bateria, chips e abas do topo, prateleira de Shorts, botão “Inscrito”.
- Atalhos: **P** mostra/esconde o painel · **F** modo apresentação · **1 / 2 / 3** troca PC / Celular / Ambos.

### Onde ficam os dados

Tudo fica salvo **só no seu navegador** (nada vai para servidor nenhum). Para levar para outro computador ou mandar para um amigo, use **Projeto → Exportar projeto** (gera um arquivo `.json`) e depois **Abrir projeto** no outro lugar.
No modo anônimo o navegador pode não guardar nada quando a aba fecha.

---

## Chave da API do YouTube (para buscar canais)

Para o site puxar os dados de um canal ele usa a **YouTube Data API v3**, que precisa de uma chave grátis. **Sem chave dá para usar tudo**, só que preenchendo o canal à mão (em Canais → “Limpar o exemplo”).

### Como criar a chave (5 minutos)

1. Entre em <https://console.cloud.google.com> com uma conta Google.
2. Crie um projeto (qualquer nome).
3. Vá em **APIs e serviços → Biblioteca**, procure **YouTube Data API v3** e clique em **Ativar**.
4. Vá em **APIs e serviços → Credenciais → Criar credenciais → Chave de API**.
5. **Restrinja a chave** (importante se ela for ficar no site):
   - **Restrições de aplicativo → Referenciadores HTTP (sites)** e adicione `https://SEU-USUARIO.github.io/*`
   - **Restrições de API → Restringir chave →** marque só **YouTube Data API v3**.

### Onde colocar

- **Para todo mundo que abrir o site:** cole a chave em [`js/config.js`](js/config.js):

  ```js
  window.LUXVIEWER_CONFIG = {
    youtubeApiKey: 'AIza...sua-chave...',
  };
  ```

  A chave fica visível para quem olhar o código do site — por isso a restrição do passo 5. Não tem cobrança: se alguém abusar, o pior que acontece é a cota do dia acabar.
- **Só para você:** cole na aba **Projeto → Chave da API** do site. Ela fica salva apenas no seu navegador.

### Cota grátis

São **10.000 unidades por dia**:

| Ação | Custo aproximado |
|---|---|
| Colar @handle ou link do canal | ~1 unidade |
| Pesquisar canal pelo **nome** | ~100 unidades |
| Importar um canal (dados + vídeos + Shorts) | ~4 a 5 unidades |
| Adicionar vídeo por link | ~2 unidades |

Ou seja: pesquisando pelo nome dá umas 90 buscas por dia; colando o @handle, milhares.

---

## Publicar no GitHub Pages (grátis)

1. Crie uma conta em <https://github.com> (se ainda não tiver).
2. Clique em **New repository**, dê o nome `luxviewer`, deixe **Public** e crie.
3. Na página do repositório, clique em **uploading an existing file** e arraste **o conteúdo desta pasta**: `index.html`, `README.md` e as pastas `css`, `js` e `assets`. Clique em **Commit changes**.
4. Vá em **Settings → Pages**. Em **Source**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)**, e clique em **Save**.
5. Em 1 ou 2 minutos o site fica no ar em `https://SEU-USUARIO.github.io/luxviewer/`.

Para atualizar depois, é só subir os arquivos de novo (o GitHub pode levar uns minutos para mostrar a versão nova).

### Testar no computador

Dá para abrir o `index.html` direto no navegador (dois cliques). Precisa de internet para as fontes e as imagens do YouTube.
Se a sua chave estiver restrita ao endereço do GitHub, ela não funciona aberta do computador: use uma chave sem restrição só no seu navegador (aba **Projeto**).

---

## Arquivos

```
index.html          página
css/app.css         visual do editor (painel, barra, palco)
css/yt.css          imitação do YouTube (PC e celular, tema escuro e claro)
js/config.js        chave da API (opcional)
js/icons.js         ícones
js/utils.js         formatação em pt-BR (15 mil, 1,2 mi, há 3 dias…), imagens
js/store.js         dados do projeto (salvos no navegador)
js/api.js           YouTube Data API v3
js/yt-common.js     peças comuns da prévia
js/yt-desktop.js    YouTube no PC
js/yt-mobile.js     YouTube no celular
js/editor.js        painel de edição
js/app.js           barra, prévia, atalhos
assets/favicon.svg  ícone da aba
```

Não precisa instalar nada nem compilar: é HTML, CSS e JavaScript puro.
