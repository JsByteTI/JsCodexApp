# JsCodex

**English** · [Português](README.pt.md)

**Website, videos and documentation: [codex.jsbyte.com.br](https://codex.jsbyte.com.br/en)**

An artificial intelligence agent for Android that chats, creates and edits code, and runs tasks in your projects.

- **Local model:** runs on the phone itself and works offline once downloaded.
- **Claude Code (optional):** installed by the app when you ask for it; uses the internet and your Claude account.
- **C++, SDL3 and Python 3 on the phone:** `g++`, `gcc`, `python3` and `pip` are included, so the AI can write a game, compile it and open it, with no computer.
- **Real developer tools:** `git`, `curl`, `wget`, `ssh`, `make` and `cmake` work in the terminal of the app, with nothing else to install.
- **Editor and terminal** inside the app, with Node.js ready to use.
- **Six languages:** English, Portuguese, Spanish, French, German and Italian.

<p align="center"><a href="https://github.com/JsByteTI/JsCodexApp/releases/download/v0.1.2/JsCodex-0.1.2.apk"><img src="prints/download.svg" width="260" alt="Download APK"></a><br>Version 0.1.2, 135 MB. Android 8 or newer, 64-bit (arm64-v8a). Open the file on the phone and allow the installation.</p>

## 3 C++ games, made on a phone

<p align="center"><a href="prints/games-demo.mp4"><img src="prints/games-demo.gif" width="720" alt="Claude creating Neon Breakout, Neon Shooter and Fruit Slash in JsCodex"></a><br>Claude writes each game in C++ with SDL3, the app compiles it on the phone, and it opens full screen.<br><a href="prints/games-demo.mp4">Watch the video</a> (91 s). Recorded on a phone, with the waits cut and the footage sped up; a script typed the requests and played. Creating each game took about 2 to 9 minutes.</p>

## Screens

<table>
  <tr>
    <td align="center"><img src="prints/home.png" width="240" alt="Home"><br><b>Home</b><br>Chats and model in one place</td>
    <td align="center"><img src="prints/local-ai.png" width="240" alt="Local AI"><br><b>Local AI</b><br>Creates code offline, on the phone</td>
    <td align="center"><img src="prints/editor.png" width="240" alt="Editor"><br><b>Editor</b><br>JsCode, with tabs and file explorer</td>
  </tr>
  <tr>
    <td align="center"><img src="prints/console.png" width="240" alt="Console"><br><b>Console</b><br>Terminal with Node.js ready to use</td>
    <td align="center"><img src="prints/permission.png" width="240" alt="You decide"><br><b>You decide</b><br>Asks before editing or running</td>
    <td align="center"><img src="prints/claude.png" width="240" alt="Claude"><br><b>Claude</b><br>Optional, with your own account</td>
  </tr>
</table>

<sub>Home, You decide and Claude were captured on a phone. Local AI, Editor and Console are the app's screens rendered on a computer, with a sample project.</sub>

### Claude at work

<p align="center"><a href="prints/claude-demo.mp4"><img src="prints/claude-demo.gif" width="300" alt="Claude creating a tip calculator in JsCodex"></a><br>Recorded on a phone: Claude writes a tip calculator, asks for permission, and it runs in the editor.<br><a href="prints/claude-demo.mp4">Watch the video</a> (65 s). The preview plays at double speed, and the waits were shortened.</p>

## About this repository

This repository has the app **already compiled** and a script to build your own APK, with your name, your icon and your signature. The original source code is not here.

## Build your APK

You need [Node.js](https://nodejs.org) 18 or newer and Java 11 or newer. On Ubuntu or Debian, install Java like this:

```bash
sudo apt install openjdk-17-jre-headless unzip
```

Then:

```bash
git clone https://github.com/JsByteTI/JsCodexApp.git
cd JsCodexApp
npm run ferramentas
npm run build
```

`npm run ferramentas` ("tools") is only for the first time: it downloads about 140 MB of Android tools from Google into the project folder, after you accept their terms. If you already have the Android SDK in `ANDROID_HOME`, with `platforms;android-33` and `build-tools`, you can skip this step.

The first time, `npm run build` creates your signature and asks for a password. The APK is written to the `saida` folder. The scripts print their messages in Portuguese.

**Keep the `assinatura.keystore` file and its password.** Without both you cannot update your app. Never upload that file to GitHub; `.gitignore` already leaves it out.

### What you can change

| Where | What |
|---|---|
| `config.json` | `nome`: app name; `pacote`: package (replace `com.seunome.jscodex` with one of your own); `versao` and `codigo`: version and version code (raise them on every update) |
| `res/drawable-xxxhdpi/icon_front.png` | The icon artwork |
| `res/drawable/icon_back.xml` | The icon background |

## Install on the phone

You need Android 8 or newer and a 64-bit phone (arm64-v8a).

**Over USB:** turn on USB debugging in Developer options, plug in the cable, tap Allow on the phone and run:

```bash
npm run abrir
```

**Over Wi-Fi, no cable (Android 11 or newer):** with the phone and the computer on the same network, run the command below once and follow what appears on the screen. After that, `npm run abrir` ("open") installs and opens the app over Wi-Fi.

```bash
npm run wifi
```

Installing again over the app keeps your chats. When you finish, turn debugging off on the phone.

**Without a computer:** [download the ready-made APK](https://github.com/JsByteTI/JsCodexApp/releases/download/v0.1.2/JsCodex-0.1.2.apk) on the phone and open it. If you built your own, copy the APK from the `saida` folder to the phone and open it. Android will ask you to allow the installation.

The first time, choose a model to download, preferably over Wi-Fi: they take from 0.3 GB to a few GB.

## Permissions

- **All files** (optional): only to work on projects outside the app folder.
- **Notifications and background:** to continue a task while the app is off screen.
- **Internet:** to download models, use Claude, check for updates and send feedback.

## Your data

With the local model, chats and files stay on the phone. When you use Claude, the messages and the files it reads go to Anthropic, under your account. The agent asks for permission before editing or running anything; check what it proposes.

Once a day, the app asks `codex.jsbyte.com.br` whether there is a new version; nothing from your chats or files is sent. **Send feedback**, in Settings, sends JsByte only the text you write and the app and Android versions.

## License

Read [LICENCA.md](LICENCA.md). The licenses of the included programs are in [LICENCAS-DE-TERCEIROS.txt](LICENCAS-DE-TERCEIROS.txt).

Claude is a trademark of Anthropic, which does not take part in this project.

[jsbyte.com.br](https://jsbyte.com.br) · [github.com/JsByteTI](https://github.com/JsByteTI)
