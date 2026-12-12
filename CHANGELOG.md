# Changelog

## 1.1.0 — 2026-12-12

- **Modo demonstração**: fora da extensão (GitHub Pages ou arquivo aberto direto), a página não quebra mais com erro cru (`chrome is not defined`); ela abre jogável, com abas e links fictícios, banner explicando e nenhuma aba real fechada.
- **Backup em JSON**: exportar e importar a coleção no Cemitério, com validação do arquivo e mescla por endereço (mantém o arquivamento mais antigo e o prazo mais distante). Antes, remover a extensão apagava tudo sem saída.
- **Busca sem acento**: “revisao” encontra “Revisão”; caixa também é ignorada.
- Regras puras (prazo de sete dias, busca, backup) extraídas para `util.js`, com 6 testes unitários (`node --test`) e CI no GitHub Actions (Node 18/20/22).
- Versão no rodapé do painel e no `manifest.json`.

## 1.0.0 — 2026-11-22

- Primeira versão: extensão Manifest V3 que arquiva abas selecionadas no IndexedDB, cemitério pesquisável, triagem após sete dias sem visita, revisita reiniciando o prazo e notificação agrupada via alarmes.
