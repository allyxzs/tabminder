# TabMinder · O Cemitério de Abas

![versão](https://img.shields.io/badge/vers%C3%A3o-1.1.0-2ea44f)
![CI](https://github.com/allyxzs/tabminder/actions/workflows/ci.yml/badge.svg)
![testes](https://img.shields.io/badge/testes-6_passando-2ea44f)
![dependências](https://img.shields.io/badge/depend%C3%AAncias-zero-blue)
![idioma](https://img.shields.io/badge/idioma-pt--BR-blue)

Transforme as abas de “vou ler depois” em uma coleção pesquisável. O TabMinder guarda o título e o endereço no próprio navegador e fecha as abas que você selecionar. Depois de sete dias sem visita, os links entram na triagem.

**▶ Demonstração jogável:** https://allyxzs.github.io/tabminder/ — fora da extensão a página abre em **modo demonstração**, com abas e links fictícios para você testar guardar, buscar, triar e fazer backup sem fechar nada de verdade.

![Demonstração do TabMinder](assets/demo.gif)

## Capturas

| Abas abertas (demonstração) | Cemitério com busca e backup | Triagem, uma carta por vez |
| --- | --- | --- |
| ![Abas abertas](assets/print-abertas.png) | ![Cemitério](assets/print-cemiterio.png) | ![Triagem](assets/print-triagem.png) |

## Instalar a extensão no Chromium

1. Baixe ou clone este repositório em uma pasta que você pretende manter.
2. Abra o Chromium ou Google Chrome (versão 120 ou superior) e digite `chrome://extensions` na barra de endereços.
3. Ative **Modo do desenvolvedor**, clique em **Carregar sem compactação** e selecione a pasta que contém `manifest.json`.
4. Abra o menu de extensões e clique em **TabMinder**. Fixe o ícone se quiser ter acesso em um clique.

O código roda diretamente no navegador. A instalação dispensa Node.js, compilação e conta externa.

## Primeiro plantão

- **Abas abertas** mostra páginas HTTP e HTTPS da janela em que você abriu o painel. Marque as desejadas e clique em **Guardar e fechar**. Uma transação grava o link antes do fechamento. Páginas internas, abas fixadas, com áudio, em navegação pendente e janelas anônimas ficam de fora.
- **Cemitério** permite pesquisar título ou URL — a busca ignora acentos, então “revisao” encontra “Revisão”. Endereços idênticos compartilham um registro. **Ressuscitar** abre uma nova aba e retira o link da coleção.
- **Triagem** organiza os links vencidos em rodadas de até dez cartas. Ressuscite, adie a revisão por sete dias ou confirme a exclusão. Para experimentar logo após instalar, use **Revisar antes do prazo** quando não houver pendências.
- **Backup**: no Cemitério, **Exportar backup** baixa um JSON com toda a coleção e **Importar backup** restaura ou mescla um arquivo exportado (endereço repetido mantém o arquivamento mais antigo e o prazo mais distante). Faça backup antes de remover a extensão ou trocar de perfil.

## Como funciona o lembrete

O prazo começa ao arquivar. Voltar à aba correspondente ou carregar novamente o endereço exato no mesmo perfil reinicia os sete dias. Parâmetros e fragmentos fazem parte do endereço. Visitas anteriores à instalação não são consultadas.

O navegador verifica as pendências ao iniciar e, enquanto estiver em execução, aproximadamente a cada 30 minutos. A notificação agrupa links vencidos e abre a triagem com um clique. Cada link gera um aviso por vencimento e permanece disponível até sua decisão. Se o sistema bloquear notificações, consulte a seção **Triagem**. Nenhum link é apagado automaticamente.

## Dados e limites honestos

JavaScript, Manifest V3 e IndexedDB, zero dependências. O banco armazena URL, título, datas de arquivamento e revisão e estado do aviso. A extensão usa as permissões `tabs` para listar, fechar e reconhecer revisitas, `alarms` para agendar verificações e `notifications` para o lembrete. O processamento é local, sem servidor, e-mail, login ou sincronização.

- O arquivo guarda endereços. Conteúdo offline, formulários em edição, posição de rolagem e histórico de navegação da aba não são recuperados. Salve o trabalho em andamento antes de fechar uma página.
- Remover a extensão ou apagar os dados do perfil pode eliminar a coleção — é para isso que serve o backup em JSON.
- A demonstração do GitHub Pages usa dados fictícios e o IndexedDB daquele site; ela não enxerga suas abas reais nem a coleção da extensão.
- A verificação da v1.1.0 foi headless no modo demonstração (21 checks, IndexedDB real) mais 6 testes unitários das regras de busca/backup/prazo. Notificações, alarmes e o fechamento de abas reais dependem do Chromium com a extensão instalada e não foram exercitados num perfil real nesta rodada.

## Desenvolvimento

```bash
node --test        # testes das regras puras (util.js)
node --check app.js && node --check worker.js
```

Estrutura: `index.html` + `app.css` + `app.js` (painel), `db.js` (IndexedDB), `util.js` (regras puras testáveis), `worker.js` (service worker: revisitas, alarmes, notificações) e `manifest.json` (Manifest V3).
