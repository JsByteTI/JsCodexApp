# JsCodex

[English](README.md) · **Português**

**Site, vídeos e documentação: [codex.jsbyte.com.br](https://codex.jsbyte.com.br/pt)**

Um agente de inteligência artificial para Android que conversa, cria e edita código e executa tarefas nos seus projetos.

- **Modelo local:** roda no próprio telefone e funciona sem internet depois de baixado.
- **Claude Code (opcional):** instalado pelo app quando você pede; usa internet e a sua conta Claude.
- **C++, SDL3 e Python 3 no telefone:** `g++`, `gcc`, `python3` e `pip` já vêm dentro, então a IA escreve um jogo, compila e abre, sem computador.
- **Ferramentas de verdade:** `git`, `curl`, `wget`, `ssh`, `make` e `cmake` funcionam no terminal do app, sem instalar mais nada.
- **Editor e terminal** dentro do app, com Node.js pronto para usar.
- **Seis idiomas:** português, inglês, espanhol, francês, alemão e italiano.

<p align="center"><a href="https://github.com/JsByteTI/JsCodexApp/releases/download/v0.1.2/JsCodex-0.1.2.apk"><img src="prints/baixar.svg" width="260" alt="Baixar o APK"></a><br>Versão 0.1.2, 135 MB. Android 8 ou mais novo, de 64 bits (arm64-v8a). Abra o arquivo no celular e autorize a instalação.</p>

## 3 jogos em C++, feitos no celular

<p align="center"><a href="prints/games-demo.mp4"><img src="prints/games-demo.gif" width="720" alt="O Claude criando Neon Breakout, Neon Shooter e Fruit Slash no JsCodex"></a><br>O Claude escreve cada jogo em C++ com SDL3, o app compila no próprio telefone, e ele abre em tela cheia.<br><a href="prints/games-demo.mp4">Ver o vídeo</a> (91 s, em inglês). Gravado em um celular, com as esperas cortadas e a imagem acelerada; um script digitou os pedidos e jogou. Criar cada jogo levou de 2 a 9 minutos.</p>

## Telas

<table>
  <tr>
    <td align="center"><img src="prints/home.png" width="240" alt="Início"><br><b>Início</b><br>Conversas e modelo no mesmo lugar</td>
    <td align="center"><img src="prints/local-ai.png" width="240" alt="IA local"><br><b>IA local</b><br>Cria código sem internet, no telefone</td>
    <td align="center"><img src="prints/editor.png" width="240" alt="Editor"><br><b>Editor</b><br>JsCode, com abas e explorador</td>
  </tr>
  <tr>
    <td align="center"><img src="prints/console.png" width="240" alt="Console"><br><b>Console</b><br>Terminal com Node.js pronto para usar</td>
    <td align="center"><img src="prints/permission.png" width="240" alt="Você decide"><br><b>Você decide</b><br>Pergunta antes de editar ou executar</td>
    <td align="center"><img src="prints/claude.png" width="240" alt="Claude"><br><b>Claude</b><br>Opcional, com a sua própria conta</td>
  </tr>
</table>

<sub>Início, Você decide e Claude foram capturados em um celular. IA local, Editor e Console são as telas do app desenhadas em um computador, com um projeto de exemplo.</sub>

### O Claude trabalhando

<p align="center"><a href="prints/claude-demo.mp4"><img src="prints/claude-demo.gif" width="300" alt="O Claude criando uma calculadora de gorjeta no JsCodex"></a><br>Gravado em um celular: o Claude escreve uma calculadora de gorjeta, pede permissão, e ela funciona no editor.<br><a href="prints/claude-demo.mp4">Ver o vídeo</a> (65 s, em inglês). A prévia toca no dobro da velocidade, e as esperas foram encurtadas.</p>

## Sobre este repositório

Este repositório traz o aplicativo **já compilado** e um script para você montar o seu próprio APK, com o seu nome, o seu ícone e a sua assinatura. O código-fonte original não está aqui.

## Montar o seu APK

Você precisa do [Node.js](https://nodejs.org) 18 ou mais novo e do Java 11 ou mais novo. No Ubuntu ou Debian, o Java se instala assim:

```bash
sudo apt install openjdk-17-jre-headless unzip
```

Depois:

```bash
git clone https://github.com/JsByteTI/JsCodexApp.git
cd JsCodexApp
npm run ferramentas
npm run build
```

O `npm run ferramentas` é só na primeira vez: baixa do Google cerca de 140 MB de ferramentas do Android para a pasta do projeto, depois de você aceitar os termos delas. Se você já tem o Android SDK em `ANDROID_HOME`, com `platforms;android-33` e `build-tools`, pode pular esse passo.

Na primeira vez, o `npm run build` cria a sua assinatura e pede uma senha. O APK sai na pasta `saida`.

**Guarde o arquivo `assinatura.keystore` e a senha.** Sem os dois você não consegue atualizar o seu app. Nunca envie esse arquivo para o GitHub; o `.gitignore` já o deixa de fora.

### O que você pode mudar

| Onde | O quê |
|---|---|
| `config.json` | `nome` do app, `pacote` (troque `com.seunome.jscodex` por um só seu), `versao` e `codigo` (aumente a cada atualização) |
| `res/drawable-xxxhdpi/icon_front.png` | O desenho do ícone |
| `res/drawable/icon_back.xml` | O fundo do ícone |

## Instalar no celular

Precisa de Android 8 ou mais novo e de um telefone de 64 bits (arm64-v8a).

**Por USB:** ligue a Depuração USB nas Opções do desenvolvedor, conecte o cabo, toque em Permitir no celular e rode:

```bash
npm run abrir
```

**Por Wi-Fi, sem cabo (Android 11 ou mais novo):** com o celular e o computador na mesma rede, rode uma vez o comando abaixo e siga o que aparece na tela. Depois, `npm run abrir` instala e abre pelo Wi-Fi.

```bash
npm run wifi
```

Instalar de novo por cima mantém as conversas. Quando terminar, desligue a depuração no celular.

**Sem computador:** [baixe o APK pronto](https://github.com/JsByteTI/JsCodexApp/releases/download/v0.1.2/JsCodex-0.1.2.apk) no celular e abra. Se você montou o seu, copie o APK da pasta `saida` para o celular e abra. O Android vai pedir para permitir a instalação.

Na primeira vez, escolha um modelo para baixar, de preferência no Wi-Fi: eles ocupam de 0,3 GB a alguns GB.

## Permissões

- **Todos os arquivos** (opcional): só para mexer em projetos fora da pasta do app.
- **Notificações e segundo plano:** para continuar uma tarefa com o app fora da tela.
- **Internet:** para baixar modelos, usar o Claude, procurar atualizações e enviar opiniões.

## Seus dados

Com o modelo local, as conversas e os arquivos ficam no telefone. Ao usar o Claude, as mensagens e os arquivos que ele ler vão para a Anthropic, com a sua conta. O agente pede permissão antes de editar ou executar; confira o que ele propõe.

Uma vez por dia, o app pergunta ao `codex.jsbyte.com.br` se há versão nova; nada das suas conversas ou arquivos vai junto. **Enviar opinião**, nos Ajustes, envia ao JsByte só o texto que você escrever e as versões do app e do Android.

## Licença

Leia a [LICENCA.md](LICENCA.md). As licenças dos programas incluídos estão em [LICENCAS-DE-TERCEIROS.txt](LICENCAS-DE-TERCEIROS.txt).

Claude é marca da Anthropic, que não participa deste projeto.

[jsbyte.com.br](https://jsbyte.com.br) · [github.com/JsByteTI](https://github.com/JsByteTI)
