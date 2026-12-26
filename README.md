# JsCodex

Um agente de inteligência artificial para Android que conversa, cria e edita código e executa tarefas nos seus projetos.

- **Modelo local:** roda no próprio telefone e funciona sem internet depois de baixado.
- **Claude Code (opcional):** instalado pelo app quando você pede; usa internet e a sua conta Claude.
- **Editor e terminal** dentro do app, com Node.js pronto para usar.

Este repositório traz o aplicativo **já compilado** e um script para você montar o seu próprio APK, com o seu nome, o seu ícone e a sua assinatura. O código-fonte original não está aqui.

## Montar o seu APK

Você precisa de:

- [Node.js](https://nodejs.org) 18 ou mais novo
- Java 11 ou mais novo
- Android SDK, com a pasta dele em `ANDROID_HOME` e estes pacotes:

```bash
sdkmanager "platforms;android-33" "build-tools;34.0.0"
```

Depois:

```bash
git clone https://github.com/JsByteTI/JsCodexApp.git
cd JsCodexApp
npm run build
```

Na primeira vez ele cria a sua assinatura e pede uma senha. O APK sai na pasta `saida`.

**Guarde o arquivo `assinatura.keystore` e a senha.** Sem os dois você não consegue atualizar o seu app. Nunca envie esse arquivo para o GitHub; o `.gitignore` já o deixa de fora.

### O que você pode mudar

| Onde | O quê |
|---|---|
| `config.json` | `nome` do app, `pacote` (troque `com.seunome.jscodex` por um só seu), `versao` e `codigo` (aumente a cada atualização) |
| `res/drawable-xxxhdpi/icon_front.png` | O desenho do ícone |
| `res/drawable/icon_back.xml` | O fundo do ícone |

## Instalar no telefone

Precisa de Android 8 ou mais novo e de um telefone de 64 bits (arm64-v8a). Copie o APK para o telefone e abra; o Android vai pedir para permitir a instalação. Na primeira vez, escolha um modelo para baixar, de preferência no Wi-Fi: eles ocupam de 0,3 GB a alguns GB.

## Permissões

- **Todos os arquivos** (opcional): só para mexer em projetos fora da pasta do app.
- **Notificações e segundo plano:** para continuar uma tarefa com o app fora da tela.
- **Internet:** para baixar modelos e usar o Claude.

## Seus dados

Com o modelo local, as conversas e os arquivos ficam no telefone. Ao usar o Claude, as mensagens e os arquivos que ele ler vão para a Anthropic, com a sua conta. O agente pede permissão antes de editar ou executar; confira o que ele propõe.

## Licença

Leia a [LICENCA.md](LICENCA.md). As licenças dos programas incluídos estão em [LICENCAS-DE-TERCEIROS.txt](LICENCAS-DE-TERCEIROS.txt).

Claude é marca da Anthropic, que não participa deste projeto.

[jsbyte.com.br](https://jsbyte.com.br) · [github.com/JsByteTI](https://github.com/JsByteTI)
