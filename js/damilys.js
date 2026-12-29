/* Demonstração da Damilys.
   Para ligar a uma IA real, substituir responder(): recebe a conversa e o texto
   do cliente e devolve (Promise) { textos: [], opcoes: [], resumo }.
   A chave da API fica sempre num servidor, nunca neste ficheiro. */
(() => {
  const { setores, limpo } = window.CONVERSAS;
  const $ = id => document.getElementById(id);
  const lista = $('mensagens'), rapidas = $('rapidas'), entrada = $('entrada');
  const valor = (v, d) => typeof v === 'function' ? v(d) : v;
  let conversa, vez = 0;

  const novaConversa = setor => ({ setor, dados: {}, comecou: false, terminou: false, falhas: 0 });
  const passoAtual = c => c.setor.passos.find(p => !(p.chave in c.dados));
  const cumprimento = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };

  function continuar(c, antes = []) {
    const p = c.comecou && passoAtual(c);
    if (c.comecou && !p) {
      c.terminou = true;
      return { textos: [...antes, c.setor.fim(c.dados)], opcoes: [], resumo: c.setor.passos.map(x => [x.rotulo, c.dados[x.chave]]) };
    }
    if (p) return { textos: [...antes, valor(p.pergunta, c.dados)], opcoes: valor(p.opcoes, c.dados) };
    return { textos: antes, opcoes: c.setor.opcoes };
  }

  async function responder(c, cru) {
    const t = limpo(cru), s = c.setor, atual = c.comecou ? passoAtual(c) : null;
    const achar = regras => (regras || []).find(([re]) => re.test(t));

    if (c.terminou) return { textos: ['Este pedido já está registado. Para experimentar outra conversa, seleccione "Recomeçar" ou escolha outro tipo de negócio.'], opcoes: [] };

    const limite = achar(s.limites);
    // Uma urgência interrompe a marcação: só continua se o cliente pedir
    if (limite && limite[2]) return { textos: [limite[1]], opcoes: limite[2] };
    if (limite) return continuar(c, [limite[1]]);

    if (/(falar|passar|ligar).*(pessoa|alguem|humano|recep?cao|funcionario)|\b(atendente|humano)\b/.test(t))
      return continuar(c, ['Com certeza. Num serviço real, a conversa seria agora encaminhada para uma pessoa da equipa, com toda a informação já recolhida. Nesta demonstração, podemos continuar.']);

    const info = achar(s.infos), querComecar = s.inicio.test(t);
    if (info && (cru.includes('?') || (!c.comecou && !querComecar))) { c.falhas = 0; return continuar(c, [info[1]]); }

    // Aproveita tudo o que o cliente disse, mesmo que venha numa só frase
    const corrige = /afinal|mudar|alterar|engan/.test(t);
    let achou = false, aviso = null;
    for (const p of s.passos) {
      if (p.chave in c.dados && !corrige) continue;
      const v = p.extrair(t, p === atual, cru, c.dados);
      if (!v) continue;
      if (p.chave === 'dia' && (s.fechado || []).includes(v)) { aviso = s.avisoFechado; continue; }
      c.dados[p.chave] = v; achou = true;
    }
    if (achou || aviso || querComecar) {
      const primeira = !c.comecou;
      c.comecou = true; c.falhas = 0;
      if (aviso) {
        const p = passoAtual(c);
        return p.chave === 'dia' ? { textos: [aviso], opcoes: valor(p.opcoes, c.dados) } : continuar(c, [aviso]);
      }
      return continuar(c, primeira ? [s.comecar] : corrige ? ['Com certeza, já alterei.'] : []);
    }

    if (info) return continuar(c, [info[1]]);
    if (/^(ola|oi|bom dia|boa tarde|boa noite)\b/.test(t)) return continuar(c, [c.comecou ? 'Olá!' : `${cumprimento()}! Em que posso ajudar?`]);
    if (/obrigad/.test(t)) return continuar(c, ['Não tem de quê!']);

    c.falhas++;
    const r = continuar(c, [c.falhas > 1 ? 'Peço desculpa, mas continuo sem compreender. Posso encaminhar a conversa para uma pessoa da equipa.' : 'Peço desculpa, não compreendi. Pode reformular ou escolher uma das opções?']);
    if (!r.opcoes.some(o => /^Falar com/.test(o))) r.opcoes = [...r.opcoes, 'Falar com uma pessoa'];
    return r;
  }

  const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto != null) e.textContent = texto; return e; };
  const descer = () => { lista.scrollTop = lista.scrollHeight; };
  const juntar = e => { lista.append(e); descer(); return e; };

  function mostrarOpcoes(opcoes) {
    rapidas.replaceChildren(...opcoes.map(o => { const b = el('button', '', o); b.type = 'button'; b.onclick = () => { enviar(o); entradaFoco(); }; return b; }));
    descer();
  }
  // No telemóvel, focar a caixa de texto abriria o teclado sem o cliente pedir
  const entradaFoco = () => { if (matchMedia('(pointer: fine)').matches) entrada.focus({ preventScroll: true }); };

  function mostrarResumo(linhas) {
    const caixa = el('div', 'resumo');
    const dl = el('dl');
    linhas.forEach(([r, v]) => { const d = el('div'); d.append(el('dt', '', r), el('dd', '', v)); dl.append(d); });
    const a = el('a', 'botao', 'Pretendo esta solução no meu negócio');
    a.href = window.linkWhatsApp(`Olá, Dalmitech! Experimentei a Damilys (${conversa.setor.nome}) e gostava de a ter no meu negócio.`);
    a.target = '_blank'; a.rel = 'noopener';
    caixa.append(el('h3', '', conversa.setor.titulo), dl, a);
    juntar(caixa);
  }

  async function dizer({ textos, opcoes, resumo }, minha) {
    for (const texto of textos) {
      const espera = el('p', 'msg dela escreve', 'a escrever...');
      espera.setAttribute('aria-hidden', 'true');
      juntar(espera);
      await new Promise(r => setTimeout(r, Math.min(1300, 600 + texto.length * 6)));
      espera.remove();
      if (minha !== vez) return;
      juntar(el('p', 'msg dela', texto));
    }
    if (resumo) mostrarResumo(resumo);
    mostrarOpcoes(opcoes);
  }

  async function enviar(texto) {
    texto = texto.trim();
    if (!texto) return;
    const minha = ++vez;
    lista.querySelectorAll('.escreve').forEach(e => e.remove());
    rapidas.replaceChildren();
    juntar(el('p', 'msg sua', texto));
    dizer(await responder(conversa, texto), minha);
  }

  function abrir(setor) {
    conversa = novaConversa(setor);
    const minha = ++vez;
    lista.replaceChildren(); rapidas.replaceChildren(); entrada.value = '';
    $('chat-empresa').textContent = `Assistente virtual, ${setor.empresa}`;
    document.querySelectorAll('#setores button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === setor.id));
    dizer({ textos: [`${cumprimento()}! Sou a Damilys, assistente virtual ${setor.de}. ${setor.ajuda}`], opcoes: setor.opcoes }, minha);
  }

  $('setores').append(...setores.map(s => { const b = el('button', '', s.nome); b.type = 'button'; b.dataset.id = s.id; b.onclick = () => abrir(s); return b; }));
  $('recomecar').onclick = () => abrir(conversa.setor);
  $('escrever').onsubmit = e => { e.preventDefault(); const t = entrada.value; entrada.value = ''; enviar(t); };
  const pedido = new URLSearchParams(location.search).get('setor');
  abrir(setores.find(s => s.id === pedido) || setores[0]);

  window.DAMILYS = { responder, novaConversa }; // usado nos testes
})();
