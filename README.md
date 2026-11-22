# TabMinder · O Cemitério de Abas

Transforme as abas de “vou ler depois” em uma coleção pesquisável. O TabMinder guarda o título e o endereço no próprio navegador e fecha as abas que você selecionar. Depois de sete dias sem visita, os links entram na triagem.

## Instalar no Kali Linux

1. Extraia o ZIP em uma pasta que você pretende manter.
2. Abra o Chromium ou Google Chrome (versão 120 ou superior) e digite `chrome://extensions` na barra de endereços.
3. Ative **Modo do desenvolvedor**, clique em **Carregar sem compactação** e selecione a pasta `tabminder` que contém `manifest.json`.
4. Abra o menu de extensões e clique em **TabMinder**. Fixe o ícone se quiser ter acesso em um clique.

O código roda diretamente no navegador. A instalação dispensa Node.js, compilação e conta externa.

## Primeiro plantão

- **Abas abertas** mostra páginas HTTP e HTTPS da janela em que você abriu o painel. Marque as desejadas e clique em **Guardar e fechar**. Uma transação grava o link antes do fechamento. Páginas internas, abas fixadas, com áudio, em navegação pendente e janelas anônimas ficam de fora.
- **Cemitério** permite pesquisar título ou URL. Endereços idênticos compartilham um registro. **Ressuscitar** abre uma nova aba e retira o link da coleção.
- **Triagem** organiza os links vencidos em rodadas de até dez cartas. Ressuscite, adie a revisão por sete dias ou confirme a exclusão. Para experimentar logo após instalar, use **Revisar antes do prazo** quando não houver pendências.

## Como funciona o lembrete

O prazo começa ao arquivar. Voltar à aba correspondente ou carregar novamente o endereço exato no mesmo perfil reinicia os sete dias. Parâmetros e fragmentos fazem parte do endereço. Visitas anteriores à instalação não são consultadas.

O navegador verifica as pendências ao iniciar e, enquanto estiver em execução, aproximadamente a cada 30 minutos. A notificação agrupa links vencidos e abre a triagem com um clique. Cada link gera um aviso por vencimento e permanece disponível até sua decisão. Se o sistema bloquear notificações, consulte a seção **Triagem**. Nenhum link é apagado automaticamente.

## Dados e limites

JavaScript, Manifest V3 e IndexedDB. O banco armazena URL, título, datas de arquivamento e revisão e estado do aviso. A extensão usa as permissões `tabs` para listar, fechar e reconhecer revisitas, `alarms` para agendar verificações e `notifications` para o lembrete. O processamento é local, sem servidor, e-mail, login ou sincronização.

O arquivo guarda endereços. Conteúdo offline, formulários em edição, posição de rolagem e histórico de navegação da aba não são recuperados. Salve o trabalho em andamento antes de fechar uma página. Remover a extensão ou apagar os dados do perfil pode eliminar a coleção.
