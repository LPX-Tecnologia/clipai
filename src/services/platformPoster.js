// Simulação de postagem em TikTok / YouTube com OAuth mock.
// Em produção, plugar APIs oficiais aqui — o ponto de entrada é `postToPlatform`.

/**
 * Autentica o usuário numa plataforma via OAuth simulado.
 * Retorna token persistido em localStorage.
 */
export async function authenticatePlatform(platform, userId) {
  // Simula delay de rede
  await new Promise(r => setTimeout(r, 600 + Math.random() * 600));
  // Em produção: window.location.href = oauthUrl;
  return {
    platform,
    accessToken: 'mock_' + Math.random().toString(36).slice(2, 14),
    refreshToken: 'refresh_' + Math.random().toString(36).slice(2, 14),
    expiresAt: Date.now() + 3600 * 1000,
    account: {
      username: platform === 'tiktok' ? '@meucriador' : '@meucanal',
      displayName: platform === 'tiktok' ? 'Meu Criador' : 'Meu Canal',
      avatar: null
    }
  };
}

/**
 * Publica um clipe em uma plataforma.
 * Retorna { success, url, error? }
 */
export async function postToPlatform({ platform, videoBlob, title, description, hashtags, accessToken }) {
  if (!accessToken) {
    return { success: false, error: 'Não autenticado' };
  }

  // Simula upload (3-6s)
  const totalMs = 3000 + Math.random() * 3000;
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    await new Promise(r => setTimeout(r, totalMs / steps));
  }

  // Simula falha aleatória de 5%
  if (Math.random() < 0.05) {
    return { success: false, error: 'Falha no upload (simulada). Tente novamente.' };
  }

  const tagString = (hashtags || []).filter(Boolean).map(t => '#' + t.replace(/^#/, '')).join(' ');
  const finalDescription = [description, tagString].filter(Boolean).join('\n\n');

  if (platform === 'tiktok') {
    return {
      success: true,
      url: `https://www.tiktok.com/@meucriador/video/${Date.now().toString(36)}`,
      publishedAt: Date.now(),
      caption: finalDescription
    };
  }
  if (platform === 'youtube') {
    return {
      success: true,
      url: `https://youtu.be/${Date.now().toString(36).slice(0, 11)}`,
      publishedAt: Date.now(),
      title: title || 'Novo clipe',
      description: finalDescription
    };
  }
  return { success: false, error: 'Plataforma desconhecida: ' + platform };
}
