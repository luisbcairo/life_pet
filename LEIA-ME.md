# Meu Bichinho

1. No GitHub, crie um repositório novo (ex.: `bichinho`, público).
2. Envie todos os arquivos desta pasta, mantendo `.github/workflows/notificar.yml`.
   Se o envio pelo navegador ignorar a pasta `.github`, use *Add file > Create new file*, digite
   `.github/workflows/notificar.yml` e cole o conteúdo.
3. *Settings > Pages*: publique a branch `main`, pasta raiz.
4. No celular, abra o endereço do Pages. iPhone (iOS 16.4 ou mais novo): Safari > Compartilhar >
   Adicionar à Tela de Início, e abra pelo ícone. Android: Chrome > Instalar app.
5. No app, toque em *Configurar notificações > Ativar*.
6. No repositório: *Settings > Secrets and variables > Actions > New repository secret*. Crie
   `VAPID_PUBLIC`, `VAPID_PRIVATE` e `SUBSCRIPTION` com os valores copiados do app.
7. Teste: aba *Actions > Avisar hora de comer > Run workflow*.

## Nuvem e avisos inteligentes (Firebase, plano gratuito)
1. Em console.firebase.google.com, crie um projeto NOVO e, dentro dele, um *Realtime Database*.
2. Na aba *Regras*, cole e publique:
```
{"rules":{"bichos":{"$id":{".read":"$id.length >= 32",".write":"$id.length >= 32"}}}}
```
3. Copie o endereço do banco, cole no app em *Salvar na nuvem* e toque em *Conectar*.
4. Toque em *Copiar FIREBASE_URL* e crie o secret `FIREBASE_URL` no GitHub.
5. Teste em *Actions > Run workflow*.

Guarde o FIREBASE_URL: é com ele que você recupera o bichinho. Quem o tiver pode ver e alterar o bichinho.

## Bom saber
- O GitHub confere a cada 30 minutos, mas pode atrasar.
- Avisos só das 7h às 22h, no máximo um a cada 3 horas.
- Em repositório público, o agendamento é desativado após 60 dias sem atividade.
- Abra o app uma vez com internet para ele passar a funcionar offline.
