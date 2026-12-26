(() => {
  const C = window.DALMITECH, $$ = s => document.querySelectorAll(s);
  const digitos = n => n.replace(/\D/g, '');

  $$('[data-wa]').forEach(a => {
    if (!C.whatsapp) { if (a.classList.contains('flutuante')) a.remove(); return; }
    a.href = window.linkWhatsApp(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener';
  });

  const destinos = { whatsapp: () => window.linkWhatsApp(''), telefone2: v => 'tel:+' + digitos(v), email: v => 'mailto:' + v };
  $$('[data-campo]').forEach(p => {
    const campo = p.dataset.campo, v = C[campo];
    if (!v) return p.remove();
    const alvo = p.querySelector('a, b');
    alvo.textContent = v;
    if (destinos[campo]) alvo.href = destinos[campo](v);
  });
  $$('[data-rede]').forEach(a => { if (C[a.dataset.rede]) a.href = C[a.dataset.rede]; else a.remove(); });
  const redes = document.querySelector('.redes'); if (!redes.children.length) redes.remove();
  document.getElementById('ano').textContent = new Date().getFullYear();
  if (C.nuit) document.getElementById('nuit').textContent = `, NUIT ${C.nuit}`;

  // Dados estruturados para o Google, sempre iguais aos da configuração
  const ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'ProfessionalService', name: C.nome,
    telephone: [C.whatsapp, C.telefone2].filter(Boolean), email: C.email || undefined,
    address: { '@type': 'PostalAddress', addressLocality: 'Maputo', addressCountry: 'MZ' }, areaServed: 'Moçambique',
    openingHours: 'Mo-Su 08:00-17:00', sameAs: [C.facebook, C.instagram, C.linkedin].filter(Boolean) });
  document.head.append(ld);

  const botao = document.querySelector('.menu-botao'), menu = document.getElementById('menu');
  const alternar = aberto => { menu.classList.toggle('aberto', aberto); botao.setAttribute('aria-expanded', aberto); };
  botao.onclick = () => alternar(!menu.classList.contains('aberto'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) alternar(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { alternar(false); botao.focus(); } });

  // O botão flutuante sai do caminho no chat, no formulário e no rodapé
  const flutuante = document.querySelector('.flutuante');
  if (flutuante) {
    const visiveis = new Set();
    const obs = new IntersectionObserver(es => { es.forEach(e => visiveis[e.isIntersecting ? 'add' : 'delete'](e.target)); flutuante.classList.toggle('fora', visiveis.size > 0); });
    $$('.topo-texto, .demo, .planos, .contacto, .pedido, .fecho-texto, .rodape').forEach(s => obs.observe(s));
  }
  const linha = document.querySelector('.linha');
  if (linha) new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { linha.classList.add('visivel'); o.disconnect(); } }), { threshold: .4 }).observe(linha);

  // Formulários: juntam os campos preenchidos numa mensagem e abrem o WhatsApp
  $$('form[data-abertura]').forEach(f => {
    const validar = c => { const mau = !c.value.trim(); c.setAttribute('aria-invalid', mau); document.getElementById(c.getAttribute('aria-describedby')).hidden = !mau; return !mau; };
    const obrigatorios = [...f.querySelectorAll('[required]')];
    obrigatorios.forEach(c => c.addEventListener('input', () => { if (c.getAttribute('aria-invalid') === 'true') validar(c); }));
    f.onsubmit = e => {
      e.preventDefault();
      const maus = obrigatorios.filter(c => !validar(c));
      if (maus.length) return maus[0].focus();
      const linhas = [...new FormData(f)].filter(([, v]) => v.trim() && v.trim() !== '0').map(([k, v]) => `${k}: ${v.trim()}`);
      window.open(window.linkWhatsApp(['Olá, Dalmitech! ' + f.dataset.abertura, ...linhas].join('\n')), '_blank', 'noopener');
    };
  });
})();
