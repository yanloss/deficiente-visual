/* ============================================
   VisionAce — script.js
   Funcionalidades: Modo Escuro, Leitor de Tela (TTS),
   Formulário, Filtros de Notícias, Scroll Reveal
   ============================================ */

// =============================================
// 1. MODO ESCURO
// =============================================
const darkToggle = document.getElementById('darkToggle');
const DARK_KEY = 'visionace-theme';

function aplicarTema(tema) {
  document.documentElement.setAttribute('data-theme', tema);
  localStorage.setItem(DARK_KEY, tema);
  if (darkToggle) {
    darkToggle.setAttribute('aria-label',
      tema === 'dark' ? 'Desativar modo escuro' : 'Ativar modo escuro'
    );
    darkToggle.setAttribute('title',
      tema === 'dark' ? 'Modo claro' : 'Modo escuro'
    );
  }
}

// Aplica o tema salvo (ou o preferido pelo sistema)
const temaSalvo = localStorage.getItem(DARK_KEY);
if (temaSalvo) {
  aplicarTema(temaSalvo);
} else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
  aplicarTema('dark');
}

if (darkToggle) {
  darkToggle.addEventListener('click', () => {
    const atual = document.documentElement.getAttribute('data-theme');
    aplicarTema(atual === 'dark' ? 'light' : 'dark');
  });
}


// =============================================
// 2. MENU HAMBURGUER (MOBILE)
// =============================================
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    const aberto = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', aberto);
    hamburger.setAttribute('aria-expanded', aberto);
  });

  // Fecha o menu ao clicar num link
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  // Fecha o menu ao pressionar Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.focus();
    }
  });
}


// =============================================
// 3. SIMULADOR DE LEITOR DE TELA (TTS)
// =============================================
const btnOuvir  = document.getElementById('btnOuvir');
const btnPausar = document.getElementById('btnPausar');
const btnParar  = document.getElementById('btnParar');
const ttsInput  = document.getElementById('tts-input');
const statusText = document.getElementById('status-text');
const statusDot  = document.querySelector('.status-dot');
const voiceSpeed = document.getElementById('voice-speed');
const voicePitch = document.getElementById('voice-pitch');
const speedVal   = document.getElementById('speed-val');
const pitchVal   = document.getElementById('pitch-val');

if (btnOuvir && 'speechSynthesis' in window) {

  // Atualiza labels dos sliders
  if (voiceSpeed) {
    voiceSpeed.addEventListener('input', () => {
      speedVal.textContent = parseFloat(voiceSpeed.value).toFixed(1) + 'x';
    });
  }
  if (voicePitch) {
    voicePitch.addEventListener('input', () => {
      pitchVal.textContent = parseFloat(voicePitch.value).toFixed(1) + 'x';
    });
  }

  function setStatus(msg, lendo) {
    if (statusText) statusText.textContent = msg;
    if (statusDot)  statusDot.classList.toggle('reading', lendo);
  }

  function iniciarLeitura() {
    window.speechSynthesis.cancel();
    const texto = ttsInput ? ttsInput.value.trim() : '';
    if (!texto) {
      setStatus('⚠️ Digite um texto primeiro!', false);
      ttsInput && ttsInput.focus();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang  = 'pt-BR';
    utterance.rate  = voiceSpeed ? parseFloat(voiceSpeed.value) : 1;
    utterance.pitch = voicePitch ? parseFloat(voicePitch.value) : 1;

    // Tenta selecionar voz em pt-BR
    const vozes = window.speechSynthesis.getVoices();
    const vozPtBR = vozes.find(v => v.lang.startsWith('pt-BR') || v.lang.startsWith('pt_BR'));
    if (vozPtBR) utterance.voice = vozPtBR;

    utterance.onstart = () => {
      setStatus('🔊 Lendo...', true);
      if (btnOuvir)  btnOuvir.disabled  = true;
      if (btnPausar) btnPausar.disabled = false;
      if (btnParar)  btnParar.disabled  = false;
    };
    utterance.onend = utterance.onerror = () => {
      setStatus('✅ Leitura concluída', false);
      if (btnOuvir)  btnOuvir.disabled  = false;
      if (btnPausar) btnPausar.disabled = true;
      if (btnParar)  btnParar.disabled  = true;
    };

    window.speechSynthesis.speak(utterance);
  }

  btnOuvir.addEventListener('click', iniciarLeitura);

  if (btnPausar) {
    btnPausar.addEventListener('click', () => {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        setStatus('⏸ Pausado', false);
        btnPausar.textContent = '▶ Continuar';
        btnPausar.setAttribute('aria-label', 'Continuar leitura');
      } else if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setStatus('🔊 Lendo...', true);
        btnPausar.innerHTML = '<span aria-hidden="true">⏸</span> Pausar';
        btnPausar.setAttribute('aria-label', 'Pausar leitura');
      }
    });
  }

  if (btnParar) {
    btnParar.addEventListener('click', () => {
      window.speechSynthesis.cancel();
      setStatus('⏹ Parado', false);
      if (btnOuvir)  btnOuvir.disabled  = false;
      if (btnPausar) { btnPausar.disabled = true; btnPausar.innerHTML = '<span aria-hidden="true">⏸</span> Pausar'; }
      if (btnParar)  btnParar.disabled  = true;
    });
  }

} else if (btnOuvir) {
  // Navegador sem suporte a TTS
  btnOuvir.disabled = true;
  if (statusText) statusText.textContent = '⚠️ Seu navegador não suporta síntese de voz.';
}


// =============================================
// 4. VALIDAÇÃO DE FORMULÁRIO
// =============================================
const contactForm = document.getElementById('contactForm');
const formSuccess  = document.getElementById('formSuccess');

function mostrarErro(id, msg) {
  const el = document.getElementById(id + '-error');
  if (el) el.textContent = msg;
  const campo = document.getElementById(id);
  if (campo) campo.classList.add('invalid');
}

function limparErro(id) {
  const el = document.getElementById(id + '-error');
  if (el) el.textContent = '';
  const campo = document.getElementById(id);
  if (campo) campo.classList.remove('invalid');
}

if (contactForm) {
  // Limpa erro ao digitar
  contactForm.querySelectorAll('input, textarea').forEach(campo => {
    campo.addEventListener('input', () => limparErro(campo.id));
  });

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valido = true;

    const nome     = document.getElementById('nome');
    const email    = document.getElementById('email');
    const mensagem = document.getElementById('mensagem');

    // Valida nome
    if (!nome || nome.value.trim().length < 2) {
      mostrarErro('nome', 'Por favor, informe seu nome completo.');
      valido = false;
    } else {
      limparErro('nome');
    }

    // Valida email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.value.trim())) {
      mostrarErro('email', 'Por favor, informe um e-mail válido.');
      valido = false;
    } else {
      limparErro('email');
    }

    // Valida mensagem
    if (!mensagem || mensagem.value.trim().length < 10) {
      mostrarErro('mensagem', 'A mensagem deve ter pelo menos 10 caracteres.');
      valido = false;
    } else {
      limparErro('mensagem');
    }

    if (valido) {
      // Simula envio
      const submitBtn = contactForm.querySelector('[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando...';
      }

      setTimeout(() => {
        if (formSuccess) {
          formSuccess.removeAttribute('hidden');
          formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          formSuccess.focus();
        }
        contactForm.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Enviar mensagem →';
        }

        // Esconde mensagem de sucesso após 5s
        setTimeout(() => {
          if (formSuccess) formSuccess.setAttribute('hidden', '');
        }, 6000);
      }, 800);
    } else {
      // Foca no primeiro campo com erro
      const primeiroErro = contactForm.querySelector('.invalid');
      if (primeiroErro) primeiroErro.focus();
    }
  });
}


// =============================================
// 5. FILTROS E BUSCA (PÁGINA DE NOTÍCIAS)
// =============================================
const filtrosBtn   = document.querySelectorAll('.filtro-btn');
const buscaInput   = document.getElementById('busca');
const noticiasList = document.getElementById('noticiasList');
const semResultados = document.getElementById('semResultados');
const noticiaDestaque = document.querySelector('.noticia-destaque');

let categoriaAtiva = 'todos';
let termoBusca     = '';

function filtrarNoticias() {
  if (!noticiasList) return;

  const cards = noticiasList.querySelectorAll('.noticia-card');
  let visiveis = 0;

  cards.forEach(card => {
    const categoria = card.getAttribute('data-categoria') || '';
    const texto     = card.textContent.toLowerCase();
    const matchCat  = categoriaAtiva === 'todos' || categoria === categoriaAtiva;
    const matchBusca = termoBusca === '' || texto.includes(termoBusca.toLowerCase());

    if (matchCat && matchBusca) {
      card.removeAttribute('data-hidden');
      card.style.display = '';
      visiveis++;
    } else {
      card.setAttribute('data-hidden', 'true');
      card.style.display = 'none';
    }
  });

  // Filtra destaque também
  if (noticiaDestaque) {
    const catDest  = noticiaDestaque.getAttribute('data-categoria') || '';
    const txtDest  = noticiaDestaque.textContent.toLowerCase();
    const matchC   = categoriaAtiva === 'todos' || catDest === categoriaAtiva;
    const matchB   = termoBusca === '' || txtDest.includes(termoBusca.toLowerCase());
    if (matchC && matchB) {
      noticiaDestaque.style.display = '';
    } else {
      noticiaDestaque.style.display = 'none';
    }
  }

  // Mensagem sem resultados
  if (semResultados) {
    semResultados.hidden = visiveis > 0;
  }
}

filtrosBtn.forEach(btn => {
  btn.addEventListener('click', () => {
    categoriaAtiva = btn.getAttribute('data-categoria');
    filtrosBtn.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    filtrarNoticias();
  });
});

if (buscaInput) {
  buscaInput.addEventListener('input', () => {
    termoBusca = buscaInput.value.trim();
    filtrarNoticias();
  });
}

// Limpar filtros (chamada de botão no HTML)
window.limparFiltros = function() {
  categoriaAtiva = 'todos';
  termoBusca = '';
  if (buscaInput) buscaInput.value = '';
  filtrosBtn.forEach(b => {
    b.classList.remove('active');
    b.setAttribute('aria-pressed', 'false');
  });
  const todosBtn = document.querySelector('[data-categoria="todos"]');
  if (todosBtn) { todosBtn.classList.add('active'); todosBtn.setAttribute('aria-pressed', 'true'); }
  filtrarNoticias();
};


// =============================================
// 6. EXPANDIR / FECHAR NOTÍCIAS
// =============================================
window.abrirNoticia = function(btn) {
  const card = btn.closest('article');
  const full = card ? card.querySelector('.noticia-full') : null;
  if (full) {
    full.hidden = false;
    btn.hidden = true;
    btn.setAttribute('aria-expanded', 'true');
    full.querySelector('button').focus();
  }
};

window.fecharNoticia = function(btn) {
  const card = btn.closest('article');
  const full = btn.closest('.noticia-full');
  if (full) full.hidden = true;

  // Encontra e mostra o botão "Ler mais"
  const abrirBtn = card ? card.querySelector('[onclick="abrirNoticia(this)"]') : null;
  if (abrirBtn) {
    abrirBtn.hidden = false;
    abrirBtn.setAttribute('aria-expanded', 'false');
    abrirBtn.focus();
  }
};


// =============================================
// 7. SCROLL REVEAL
// =============================================
function initScrollReveal() {
  const elementos = document.querySelectorAll(
    '.info-card, .recurso-card, .noticia-card, .noticia-destaque, .demo-box, .contact-form, .sobre-text'
  );

  if (!elementos.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Atraso escalonado para cada elemento
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, i * 60);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  elementos.forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
}

// Respeita prefers-reduced-motion
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  initScrollReveal();
} else {
  // Se reduzir movimento, mostra tudo visível imediatamente
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
}


// =============================================
// 8. NAVBAR — esconde/mostra ao rolar
// =============================================
(function() {
  let lastY = 0;
  const navbar = document.querySelector('.navbar');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (navbar && y > 80) {
      if (y > lastY) {
        navbar.style.transform = 'translateY(-100%)';
      } else {
        navbar.style.transform = 'translateY(0)';
      }
    } else if (navbar) {
      navbar.style.transform = 'translateY(0)';
    }
    lastY = y;
  }, { passive: true });
})();


// =============================================
// 9. HIGHLIGHT TECLAS DE ATALHO (acessibilidade)
// =============================================
document.addEventListener('keydown', (e) => {
  // Alt + D = alternar modo escuro
  if (e.altKey && e.key.toLowerCase() === 'd') {
    e.preventDefault();
    darkToggle && darkToggle.click();
  }
  // Alt + L = focar no simulador de leitura
  if (e.altKey && e.key.toLowerCase() === 'l') {
    e.preventDefault();
    const input = document.getElementById('tts-input');
    if (input) { input.focus(); input.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }
});


// =============================================
// 10. CONSUMO DE API — FRASES INSPIRADORAS
// Usa a quotable.io (API pública, sem chave)
// Fallback com frases locais sobre acessibilidade
// =============================================
const FRASES_LOCAIS = [
  { text: "A acessibilidade não é uma característica — é um direito humano fundamental.", author: "Tim Berners-Lee", tag: "Inclusão" },
  { text: "Design para todos significa design pensado para a experiência humana em toda a sua diversidade.", author: "Ron Mace", tag: "Design Universal" },
  { text: "Quando você torna algo acessível para pessoas com deficiência, geralmente o torna mais fácil para todos.", author: "Steve Ballmer", tag: "Acessibilidade" },
  { text: "A tecnologia dá às pessoas com deficiência a oportunidade de se tornarem mais produtivas, mais independentes.", author: "Gordon Moore", tag: "Tecnologia" },
  { text: "Nenhuma pessoa é tão deficiente quanto aquela que não consegue reconhecer as habilidades de outra.", author: "Evelyn Glennie", tag: "Diversidade" },
  { text: "Inclusão não é colocar pessoas em algo que já existe; é construir algo novo que funciona para todos.", author: "Universal Design", tag: "Educação" },
  { text: "A verdadeira medida de qualquer sociedade pode ser encontrada em como ela trata seus membros mais vulneráveis.", author: "Mahatma Gandhi", tag: "Sociedade" },
];

let fraseAtual = -1;

async function carregarFrase() {
  const loading  = document.getElementById('quoteLoading');
  const content  = document.getElementById('quoteContent');
  const errorDiv = document.getElementById('quoteError');
  const textEl   = document.getElementById('quoteText');
  const authorEl = document.getElementById('quoteAuthor');
  const tagEl    = document.getElementById('quoteTag');

  if (!loading) return;

  // Mostra loading, esconde conteúdo
  content  && content.setAttribute('hidden', '');
  errorDiv && errorDiv.setAttribute('hidden', '');
  loading.removeAttribute('hidden');

  let frase = null;

  try {
    // Tenta buscar da API Quotable (tags sobre inspiração/tecnologia)
    const tags = ['inspirational', 'technology', 'humanity'];
    const tag  = tags[Math.floor(Math.random() * tags.length)];
    const resp = await fetch(`https://api.quotable.io/random?tags=${tag}&maxLength=200`, {
      signal: AbortSignal.timeout(4000)
    });

    if (resp.ok) {
      const data = await resp.json();
      frase = {
        text:   data.content,
        author: data.author,
        tag:    data.tags?.[0] || 'Inspiração'
      };
    }
  } catch (_) {
    // API inacessível — usa fallback local
  }

  // Fallback local
  if (!frase) {
    let idx;
    do { idx = Math.floor(Math.random() * FRASES_LOCAIS.length); } while (idx === fraseAtual);
    fraseAtual = idx;
    frase = FRASES_LOCAIS[idx];
    errorDiv && errorDiv.removeAttribute('hidden');
  }

  // Exibe com animação
  loading.setAttribute('hidden', '');
  if (textEl)   textEl.textContent   = frase.text;
  if (authorEl) authorEl.textContent = '— ' + frase.author;
  if (tagEl)    tagEl.textContent    = '#' + frase.tag;

  if (content) {
    content.removeAttribute('hidden');
    content.classList.remove('quote-fade-in');
    content.classList.add('quote-fade-out');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        content.classList.remove('quote-fade-out');
        content.classList.add('quote-fade-in');
      });
    });
  }
}

const btnNovaFrase = document.getElementById('btnNovaFrase');
if (btnNovaFrase) {
  btnNovaFrase.addEventListener('click', carregarFrase);
  // Carrega automaticamente ao abrir a página
  carregarFrase();
}


// =============================================
// 11. GALERIA DINÂMICA — API DO UNSPLASH
// Usa a API pública (demo key, sem autenticação)
// Fallback com imagens do picsum.photos
// =============================================

// IMPORTANTE: Para produção, cadastre sua chave em unsplash.com/developers
// e substitua abaixo. A demo key tem limite de 50 req/hora.
const UNSPLASH_KEY = 'demo'; // Use sua chave aqui

const FALLBACK_IMGS = [
  { url: 'https://picsum.photos/seed/access1/600/450', alt: 'Pessoa usando tecnologia assistiva', desc: 'Tecnologia assistiva', link: '#' },
  { url: 'https://picsum.photos/seed/braille2/600/450', alt: 'Texto em Braille', desc: 'Sistema Braille', link: '#' },
  { url: 'https://picsum.photos/seed/blind3/600/450',  alt: 'Comunidade inclusiva', desc: 'Inclusão', link: '#' },
  { url: 'https://picsum.photos/seed/access4/600/450', alt: 'Aplicativo acessível', desc: 'Apps acessíveis', link: '#' },
  { url: 'https://picsum.photos/seed/vision5/600/450', alt: 'Deficiente visual com bengala', desc: 'Mobilidade', link: '#' },
  { url: 'https://picsum.photos/seed/inclu6/600/450',  alt: 'Educação inclusiva', desc: 'Educação', link: '#' },
];

let queriaAtual = 'accessibility inclusion';

async function carregarGaleria(query = queriaAtual) {
  queriaAtual = query;
  const grid = document.getElementById('galeriaGrid');
  if (!grid) return;

  // Mostra skeletons
  grid.innerHTML = Array(6).fill('<div class="galeria-skeleton" aria-hidden="true"></div>').join('');

  let fotos = [];

  try {
    const url = `https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&count=6&orientation=landscape&client_id=${UNSPLASH_KEY}`;
    const resp = await fetch(url, { signal: AbortSignal.timeout(5000) });

    if (resp.ok) {
      const data = await resp.json();
      // A demo key retorna objeto único; produção retorna array
      const arr = Array.isArray(data) ? data : [data];
      fotos = arr.map(f => ({
        url:  f.urls?.regular || f.urls?.small,
        alt:  f.alt_description || f.description || 'Imagem de acessibilidade',
        desc: f.user?.name ? 'Foto: ' + f.user.name : query,
        link: f.links?.html || '#',
      })).filter(f => f.url);
    }
  } catch (_) {
    // API Unsplash inacessível — usa fallback
  }

  // Fallback se não trouxe fotos suficientes
  if (fotos.length < 3) {
    fotos = FALLBACK_IMGS.map((f, i) => ({
      ...f,
      url: `https://picsum.photos/seed/${query.replace(/\s/g,'') + i}/600/450`
    }));
  }

  // Renderiza com animação escalonada
  grid.innerHTML = '';
  grid.setAttribute('aria-label', `Galeria: ${query}`);

  fotos.slice(0, 6).forEach((foto, i) => {
    const item = document.createElement('div');
    item.className = 'galeria-item';
    item.setAttribute('role', 'listitem');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', foto.alt);
    item.style.animationDelay = `${i * 80}ms`;
    item.style.opacity = '0';
    item.style.transform = 'scale(0.95)';

    item.innerHTML = `
      <img src="${foto.url}" alt="${foto.alt}" loading="lazy" />
      <div class="galeria-overlay" aria-hidden="true">
        <p>${foto.desc}</p>
      </div>
    `;

    // Abre lightbox ao clicar ou pressionar Enter
    const abrirLightbox = () => abrirLightboxFn(foto);
    item.addEventListener('click', abrirLightbox);
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirLightbox(); }
    });

    grid.appendChild(item);

    // Animação de entrada escalonada
    setTimeout(() => {
      item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      item.style.opacity = '1';
      item.style.transform = 'scale(1)';
    }, i * 80 + 50);
  });
}

function abrirLightboxFn(foto) {
  const lb     = document.getElementById('lightbox');
  const img    = document.getElementById('lightboxImg');
  const titulo = document.getElementById('lightbox-title');
  const link   = document.getElementById('lightboxLink');

  if (!lb) return;
  if (img)    { img.src = foto.url; img.alt = foto.alt; }
  if (titulo) titulo.textContent = foto.desc;
  if (link)   { link.href = foto.link; link.hidden = foto.link === '#'; }

  lb.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';

  // Foca no botão fechar
  const closeBtn = document.getElementById('lightboxClose');
  closeBtn && setTimeout(() => closeBtn.focus(), 50);
}

function fecharLightbox() {
  const lb = document.getElementById('lightbox');
  if (lb) lb.setAttribute('hidden', '');
  document.body.style.overflow = '';
}

// Eventos do lightbox
const lightboxClose = document.getElementById('lightboxClose');
const lightbox = document.getElementById('lightbox');

if (lightboxClose) lightboxClose.addEventListener('click', fecharLightbox);
if (lightbox) {
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) fecharLightbox(); });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox && !lightbox.hidden) fecharLightbox();
});

// Filtros da galeria
const galeriaFiltros = document.querySelectorAll('.galeria-filtros .filtro-btn');
galeriaFiltros.forEach(btn => {
  btn.addEventListener('click', () => {
    galeriaFiltros.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    carregarGaleria(btn.getAttribute('data-query'));
  });
});

// Botão recarregar
const btnRecarregar = document.getElementById('btnRecarregar');
if (btnRecarregar) btnRecarregar.addEventListener('click', () => carregarGaleria(queriaAtual));

// Carrega galeria ao iniciar (se existir na página)
if (document.getElementById('galeriaGrid')) {
  carregarGaleria();
}


// =============================================
document.addEventListener('DOMContentLoaded', () => {
  console.log('🟢 VisionAce carregado com sucesso!');
  console.log('Atalhos: Alt+D = modo escuro | Alt+L = leitor de tela');
});
