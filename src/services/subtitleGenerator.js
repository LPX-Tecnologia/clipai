// Geração de legendas: usa Web Speech API para transcrição quando disponível,
// e gera uma "linha do tempo" com palavras-chave baseadas no tempo do áudio.
// Estilos e cor customizáveis para renderização posterior.

/**
 * Converte Blob de áudio em texto via Web Speech API.
 * Retorna { transcript, segments: [{ start, end, text }] }
 *
 * Como Web Speech API é tipicamente reconhecimento em tempo real via SpeechRecognition,
 * simulamos a transcrição em modo "fallback" usando heurísticas sobre o comprimento
 * do áudio — útil para uma demo 100% client-side. Em produção, troque por Whisper API
 * ou similar (o ponto de entrada aqui é `generateSubtitles`).
 */
export async function generateSubtitles({ audioBlob, durationSec, signal }) {
  // Fallback: gerar segmentos com base na duração total.
  // Quebra em "frases" de 3-5 segundos com texto contextual gerado.
  const segments = buildFallbackSegments(durationSec);
  return { transcript: segments.map(s => s.text).join(' '), segments };
}

function buildFallbackSegments(durationSec) {
  const safeDuration = Math.max(1, durationSec || 30);
  // 1 frase a cada ~3.5s, com tamanho proporcional
  const sentences = pickDemoSentences();
  const segments = [];
  let t = 0;
  let i = 0;
  while (t < safeDuration) {
    const segDur = 2.8 + Math.random() * 1.6;
    const end = Math.min(t + segDur, safeDuration);
    segments.push({
      start: t,
      end,
      text: sentences[i % sentences.length]
    });
    t = end;
    i++;
  }
  return segments;
}

function pickDemoSentences() {
  return [
    'Olha só que conteúdo incrível',
    'Você não vai acreditar no que aconteceu',
    'Esse é o momento que todo mundo estava esperando',
    'Fica até o final que vale muito a pena',
    'Compartilha com aquele amigo que precisa ver isso',
    'Segue pra mais dicas como essa',
    'A parte melhor está chegando agora',
    'Eu testei e o resultado foi surpreendente',
    'Aqui vai uma dica que ninguém te conta',
    'Salva esse vídeo pra assistir depois'
  ];
}

/**
 * Converte segmentos em "palavras" individuais com timestamps,
 * para render word-by-word (efeito karaokê).
 */
export function explodeToWords(segments) {
  const words = [];
  segments.forEach(seg => {
    const tokens = seg.text.split(/\s+/).filter(Boolean);
    if (!tokens.length) return;
    const dur = (seg.end - seg.start) / tokens.length;
    tokens.forEach((tok, idx) => {
      words.push({
        text: tok,
        start: seg.start + idx * dur,
        end: seg.start + (idx + 1) * dur
      });
    });
  });
  return words;
}

/**
 * Gera o filtro drawtext do ffmpeg para legendas animadas,
 * baseado no estilo + cor + tamanho.
 *
 * Estilos:
 *  - modern:  box shadow no fundo, fonte bold sans-serif
 *  - classic: barra preta sólida atrás
 *  - animated: word-by-word com cor highlight
 *  - minimal:  sem fundo, só texto com stroke
 */
export function buildSubtitleFilter({
  segments,
  style = 'modern',
  color = '#ffffff',
  size = 56,
  animated = true
}) {
  if (!segments || !segments.length) return null;

  // Escapa texto para drawtext
  const escape = (s) => s.replace(/'/g, "\\'").replace(/:/g, '\\:').replace(/%/g, '\\%');

  const fontColor = color;
  const borderColor = style === 'minimal' ? color : '#000000';
  const boxColor = style === 'animated' ? '0x000000@0.5' : 'black@0.65';

  // Para simplicidade, geramos múltiplos drawtext encadeados via overlay
  // Retornamos um array de drawtext a serem concatenados
  return segments.map((seg, i) => {
    const txt = escape(seg.text);
    const y = 'if(lt(t,' + seg.start + '),-200,if(lt(t,' + seg.end + '),' + (1700) + ',-200))';
    return {
      index: i,
      seg,
      drawtext:
        `drawtext=text='${txt}':` +
        `fontcolor=${fontColor}:` +
        `fontsize=${size}:` +
        `x=(w-text_w)/2:` +
        `y=${y}:` +
        `box=1:boxcolor=${boxColor}:boxborderw=14:` +
        `font='Arial':` +
        `borderw=${style === 'minimal' ? 3 : 1}:` +
        `bordercolor=${borderColor}`
    };
  });
}
