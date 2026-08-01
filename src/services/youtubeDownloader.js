// Downloader de YouTube via API pública de thumb/videoinfo (no CORS serverless),
// com fallback para sample video local caso o usuário queira testar sem internet.
//
// Em produção, plugar um backend tipo cobalt.tools API ou um proxy próprio.
// Aqui, deixamos a porta aberta: chamamos uma rota `/api/youtube?url=...`
// configurável pelo usuário em Settings.

const SAMPLE_VIDEOS = {
  bigbuckbunny: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  elephantsdream: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
  forBiggerEscapes: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  forBiggerJoyrides: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4'
};

/**
 * Tenta baixar o vídeo do YouTube. Se a API configurada falhar ou não estiver setada,
 * cai pra um sample público (Big Buck Bunny etc.) e avisa o usuário.
 *
 * Retorna { blob, source, videoInfo }
 */
export async function downloadYouTubeVideo({ url, apiEndpoint, onProgress, signal }) {
  // Estratégia 1: endpoint customizado (caso o usuário configure)
  if (apiEndpoint) {
    try {
      const res = await fetch(`${apiEndpoint}?url=${encodeURIComponent(url)}`);
      if (!res.ok) throw new Error('API retornou ' + res.status);
      const blob = await res.blob();
      return {
        blob,
        source: 'api',
        videoInfo: { title: 'YouTube Video', channel: 'YouTube' }
      };
    } catch (err) {
      console.warn('Falha no endpoint customizado, usando fallback:', err);
    }
  }

  // Estratégia 2: Fallback para sample público (para a demo funcionar)
  const samples = Object.values(SAMPLE_VIDEOS);
  const sampleUrl = samples[Math.floor(Math.random() * samples.length)];

  const res = await fetch(sampleUrl, { signal });
  if (!res.ok) throw new Error('Falha no download: HTTP ' + res.status);

  const total = +res.headers.get('content-length') || 0;
  const reader = res.body.getReader();
  const chunks = [];
  let received = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    if (onProgress && total) onProgress(received / total);
  }

  const blob = new Blob(chunks, { type: 'video/mp4' });
  return {
    blob,
    source: 'sample',
    videoInfo: {
      title: 'Sample Video (Big Buck Bunny)',
      channel: 'Demo · YouTube',
      note: 'Configure uma API de download em Settings para baixar vídeos reais do YouTube.'
    }
  };
}

export const SAMPLE_NAMES = Object.keys(SAMPLE_VIDEOS);
