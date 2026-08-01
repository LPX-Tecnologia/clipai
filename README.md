# 🎬 ClipAI

> Crie clipes verticais (1080×1920) com legendas animadas a partir de vídeos do YouTube e poste automaticamente no TikTok e YouTube.

![Stack](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)
![Stack](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)
![Stack](https://img.shields.io/badge/FFmpeg.wasm-0.12-007808)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Funcionalidades

- 🎥 **Download** automático de vídeos do YouTube
- ✂️ **Corte** de trechos de 5 a 60 segundos
- 📱 **Conversão vertical 1080×1920** para TikTok / Reels / Shorts
- 🎙️ **Extração de áudio** do clipe
- 💬 **Legendas animadas** com 4 estilos (Moderno, Clássico, Animado, Minimalista)
- 🎨 Personalização de **cor**, **tamanho** e **efeito** da legenda
- 🔀 Sincronização palavra-por-palavra com o áudio
- 📤 **Postagem automática** em TikTok e YouTube via OAuth
- 👤 **Login / cadastro** com preferências salvas por usuário
- 📊 Barra de **progresso em tempo real** com status por etapa
- 🕐 **Histórico de clipes** com download e remoção

## 🚀 Stack

- **React 18** com Hooks
- **Vite 5** para build rápido
- **@ffmpeg/ffmpeg 0.12** (WebAssembly) — todo o processamento de vídeo acontece no navegador
- **CSS moderno** com design responsivo e tema dark
- **localStorage** para persistência de usuários, configs e histórico

## 📦 Como rodar

```bash
# 1. Instalar dependências
npm install

# 2. Dev server (http://localhost:5173)
npm run dev

# 3. Build de produção
npm run build

# 4. Servir o build (http://localhost:4173)
npm run preview
```

> ⚠️ O ffmpeg.wasm exige headers **Cross-Origin-Opener-Policy: same-origin** e **Cross-Origin-Embedder-Policy: require-corp**. O `vite.config.js` já configura isso tanto para `dev` quanto para `preview`.

## 🏗️ Arquitetura

```
src/
├── main.jsx                  # Entry point
├── App.jsx                   # Root: auth gate + dashboard
├── styles/
│   └── index.css             # Design system (tokens + utilities)
├── components/
│   ├── AuthScreen.jsx        # Login / cadastro
│   ├── Header.jsx            # Top bar com menu de usuário
│   ├── Dashboard.jsx         # Layout principal + orquestração
│   ├── ConfigPanel.jsx       # Painel de configurações
│   ├── PlatformManager.jsx   # Conectar/desconectar TikTok/YouTube
│   ├── ProcessingStatus.jsx  # Status em tempo real
│   ├── ResultsArea.jsx       # Preview do clipe + resultado de postagens
│   ├── HistoryPanel.jsx      # Histórico de clipes
│   ├── Toast.jsx             # Notificações
│   └── Icons.jsx             # Ícones SVG inline (zero dependência)
├── hooks/
│   ├── useAuth.js            # Login / registro / sessão
│   ├── useConfig.js          # Configurações persistidas
│   ├── usePlatforms.js       # Conexões com plataformas
│   └── useHistory.js         # Histórico de clipes
├── services/
│   ├── ffmpegService.js      # Wrapper do ffmpeg.wasm
│   ├── youtubeDownloader.js  # Download com fallback
│   ├── subtitleGenerator.js  # Geração + filtros de legenda
│   └── platformPoster.js     # OAuth + postagem (mock)
└── utils/
    ├── storage.js            # Helpers de localStorage
    └── helpers.js            # uid, formatação, validação de URL
```

## 🔄 Pipeline de processamento

```
YouTube URL
   │
   ▼ 1. download
Blob de vídeo
   │
   ▼ 2. cut + verticalize  (ffmpeg.wasm)
MP4 1080×1920
   │
   ▼ 3. extract audio
MP3
   │
   ▼ 4. generate subtitles
[ { start, end, text } ]
   │
   ▼ 5. burn subtitles  (ffmpeg.wasm, segunda passada)
MP4 com legendas renderizadas
   │
   ▼ 6. post (TikTok / YouTube)
URLs das postagens
```

## 🔌 Integrando APIs reais

Por padrão o app usa **vídeos públicos de exemplo** para download e **OAuth simulado** para postagem. Para uso em produção, plugue suas APIs nos seguintes pontos:

### Download do YouTube

Em `src/services/youtubeDownloader.js`, configure um endpoint customizado (ex: cobalt.tools API ou seu próprio proxy) no campo **Endpoint de download do YouTube** das Configurações.

### Postagem no TikTok

Substitua `postToPlatform({ platform: 'tiktok' })` em `src/services/platformPoster.js` pela [TikTok Content Posting API](https://developers.tiktok.com/doc/tiktok-api-v2-video-upload/).

### Postagem no YouTube

Substitua `postToPlatform({ platform: 'youtube' })` pela [YouTube Data API v3](https://developers.google.com/youtube/v3/guides/using_resumable_upload_endpoint) usando **Resumable Upload** para Shorts.

### Transcrição de áudio

Substitua `generateSubtitles()` em `src/services/subtitleGenerator.js` por:
- [OpenAI Whisper API](https://platform.openai.com/docs/guides/speech-to-text)
- [AssemblyAI](https://www.assemblyai.com/)
- [Deepgram](https://deepgram.com/)

A função deve retornar `{ segments: [{ start, end, text }] }`.

## 🛡️ Segurança

- Senhas são armazenadas em **plain text** apenas para fins de demo local. **Não use em produção** — implemente hash + salt server-side (bcrypt, argon2).
- O OAuth de plataformas é **simulado**. Em produção, use **PKCE flow** com tokens de curta duração.
- O ffmpeg.wasm roda 100% no cliente — nenhum vídeo é enviado para servidor.

## 📄 Licença

MIT — use, modifique, distribua à vontade.

---

Feito com 💜 — bom corte!
