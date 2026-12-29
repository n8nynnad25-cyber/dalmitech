/* Conversas da demonstração. Empresas, pessoas e preços são fictícios.
   As expressões comparam com texto já em minúsculas e sem acentos.
   Cada passo: extrair(t, atual) devolve o valor encontrado ou null;
   "atual" é verdadeiro quando a Damilys acabou de fazer essa pergunta. */
(() => {
  const DIAS = { hoje: 'Hoje', amanha: 'Amanhã', segunda: 'Segunda-feira', terca: 'Terça-feira', quarta: 'Quarta-feira', quinta: 'Quinta-feira', sexta: 'Sexta-feira', sabado: 'Sábado', domingo: 'Domingo' };
  const NUM = { uma: 1, duas: 2, dois: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, dez: 10 };
  const limpo = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const milhares = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  // Devolve o rótulo da primeira regra que corresponder
  const escolher = regras => t => { const r = regras.find(([re]) => re.test(t)); return r ? r[1] : null; };

  const dia = (pergunta, opcoes) => ({
    chave: 'dia', rotulo: 'Dia', pergunta, opcoes,
    extrair: t => { const m = t.match(/\b(hoje|amanha|segunda|terca|quarta|quinta|sexta|sabado|domingo)\b(?! classe)/); return m ? DIAS[m[1]] : null; }
  });
  const hora = (pergunta, opcoes) => ({
    chave: 'hora', rotulo: 'Hora', pergunta, opcoes,
    extrair: (t, atual) => {
      const m = t.match(/\b([01]?\d|2[0-3]) ?(?:h(?:oras)?(?![a-z])|:) ?([0-5]\d)?/) || (atual && t.match(/^(?:as )?([01]?\d|2[0-3])$/));
      return m ? `${m[1]}h${m[2] || '00'}` : null;
    }
  });
  const nome = pergunta => ({
    chave: 'nome', rotulo: 'Nome', pergunta, opcoes: ['Ana (exemplo)', 'Carlos (exemplo)'],
    extrair: (t, atual, cru) => {
      if (!atual || /[\d?]/.test(t) || /^(nao|sim|ok|quero|qual|quanto|porque)\b/.test(t)) return null;
      const n = cru.trim().replace(/^(o meu nome é|meu nome é|chamo-me|me chamo|sou (o|a)?|é (o|a)?)\s*/i, '').replace(/\s*\(exemplo\)$/, '').replace(/[.!]+$/, '');
      return n && n.split(/\s+/).length <= 5 ? n : null;
    }
  });
  const contacto = {
    chave: 'contacto', rotulo: 'Contacto', pergunta: 'Para que número ou e-mail podemos confirmar? Nesta demonstração, use um contacto de exemplo.',
    opcoes: ['84 000 0000 (exemplo)'],
    extrair: (t, atual, cru) => atual && (/(\d[\s-]?){8,}/.test(t) || /\S+@\S+\.\S+/.test(t)) ? cru.trim() : null
  };

  window.CONVERSAS = {
    limpo,
    setores: [
      {
        id: 'restaurante', nome: 'Restaurante', empresa: 'Restaurante Maré Alta', de: 'do Restaurante Maré Alta',
        ajuda: 'Posso reservar a sua mesa ou responder a perguntas sobre o restaurante.',
        inicio: /reserv|mesa|jantar|almoc/, comecar: 'Com muito gosto.',
        opcoes: ['Reservar mesa', 'O que servem?', 'Qual é o horário?', 'Falar com uma pessoa'],
        infos: [
          [/serv(em|e)|ementa|menu|prato|comida|vegetarian/, 'Servimos marisco grelhado, frango à zambeziana, matapa e opções vegetarianas.'],
          [/horario|abert|abrem|fecham/, 'Estamos abertos todos os dias, das 11h00 às 23h00.'],
          [/onde|morada|localiza|fica/, 'Ficamos na zona da Costa do Sol, em Maputo.'],
          [/mpesa|m-pesa|e-?mola|pagar|pagamento|cartao/, 'Aceitamos M-Pesa, e-Mola, cartão e numerário.'],
          [/preco|quanto|custa/, 'Os pratos principais custam entre 550 e 1.400 MZN.']
        ],
        passos: [
          { chave: 'pessoas', rotulo: 'Pessoas', pergunta: 'Para quantas pessoas é a mesa?', opcoes: ['2 pessoas', '4 pessoas', '6 pessoas'],
            extrair: (t, atual) => {
              const u = t.replace(/\b(uma|duas|dois|tres|quatro|cinco|seis|sete|oito|dez)\b(?= pessoa|$)/g, p => NUM[p]);
              const m = u.match(/\b(\d{1,2}) ?(?:pessoa|lugar|pax)/) || u.match(/\bpara (\d{1,2})\b(?! ?(?:h|:|de ))/) || (atual && u.match(/^(?:somos |para )?(\d{1,2})$/));
              return m && +m[1] > 0 ? `${+m[1]} ${+m[1] === 1 ? 'pessoa' : 'pessoas'}` : null;
            } },
          dia('Para que dia?', ['Hoje', 'Sexta-feira', 'Sábado']),
          hora('A que horas?', ['13h00', '19h00', '20h30']),
          { chave: 'zona', rotulo: 'Zona', pergunta: 'Prefere o interior ou a esplanada?', opcoes: ['Interior', 'Esplanada'],
            extrair: escolher([[/interior|dentro/, 'Interior'], [/esplanada|fora|ar livre/, 'Esplanada']]) },
          nome('Em que nome fica a reserva?')
        ],
        titulo: 'Pedido de reserva', fim: d => `Obrigada, ${d.nome}. O seu pedido ficou registado e a equipa irá confirmar a mesa.`
      },
      {
        id: 'escola', nome: 'Escola', empresa: 'Colégio Novo Horizonte', de: 'do Colégio Novo Horizonte',
        ajuda: 'Posso ajudar com matrículas e marcar uma visita à escola.',
        inicio: /matricul|inscri|inscrev|visita|vaga/, comecar: 'Com certeza, terei todo o gosto em ajudar.',
        opcoes: ['Fazer matrícula', 'De que documentos preciso?', 'Quanto custa?', 'Falar com uma pessoa'],
        infos: [
          [/document|papeis/, 'Normalmente pedimos cópia da cédula ou do BI do aluno, certificado da classe anterior, duas fotografias e BI do encarregado de educação.'],
          [/preco|quanto|custa|propina|mensalidade/, 'As mensalidades variam com a classe. A secretaria entrega a tabela completa na visita.'],
          [/horario|abert|abrem|fecham/, 'A secretaria atende de segunda a sexta, das 7h30 às 15h30.'],
          [/transporte|carrinha/, 'Temos transporte para alguns bairros. A secretaria confirma se o seu está incluído.'],
          [/onde|morada|localiza|fica/, 'Ficamos no bairro do Triunfo, em Maputo.']
        ],
        passos: [
          { chave: 'classe', rotulo: 'Classe', pergunta: 'Para que classe é a matrícula?', opcoes: ['Pré-escolar', '1.ª classe', '7.ª classe', '10.ª classe'],
            extrair: (t, atual) => {
              if (/pre-?escol|infantil|creche/.test(t)) return 'Pré-escolar';
              const m = t.match(/\b(1[0-2]|[1-9])\s*[.ªa]*\s*classe/) || (atual && t.match(/^(1[0-2]|[1-9])[.ªa]*$/));
              return m ? `${m[1]}.ª classe` : null;
            } },
          dia('Serão necessários a cédula ou o BI do aluno, o certificado da classe anterior e duas fotografias. Que dia lhe convém para visitar a escola?', ['Segunda-feira', 'Quarta-feira', 'Sexta-feira']),
          { chave: 'periodo', rotulo: 'Período', pergunta: 'De manhã ou à tarde?', opcoes: ['Manhã', 'Tarde'],
            extrair: escolher([[/\bmanha\b/, 'Manhã'], [/\btarde\b(?<!boa tarde)/, 'Tarde']]) },
          nome('Qual é o nome do encarregado de educação?')
        ],
        fechado: ['Sábado', 'Domingo'], avisoFechado: 'As visitas são de segunda a sexta. Que outro dia lhe convém?',
        titulo: 'Visita à escola', fim: d => `Obrigada, ${d.nome}. O pedido de visita ficou registado e a secretaria irá confirmar.`
      },
      {
        id: 'clinica', nome: 'Clínica', empresa: 'Clínica Bem Cuidar', de: 'da Clínica Bem Cuidar',
        ajuda: 'Posso marcar a sua consulta ou dar informações sobre a clínica.',
        inicio: /marcar|marcacao|consulta|medico/, comecar: 'Vamos tratar da sua marcação.',
        opcoes: ['Marcar consulta', 'Que especialidades têm?', 'Aceitam seguros?', 'Falar com uma pessoa'],
        limites: [
          [/urgen|emergen|falta de ar|respirar|dor(es)? no peito|sangr|desmai|inconsciente|convuls/, 'Se é uma urgência, não espere por uma marcação: dirija-se de imediato ao serviço de urgência mais próximo ou peça ajuda a quem estiver consigo.', ['Quero marcar uma consulta', 'Falar com uma pessoa']],
          [/\bdor|doi|febre|tosse|sintoma|remedio|medicament|comprimido|tomar|diagnost/, 'Lamento que não se sinta bem. Não posso fazer diagnósticos nem aconselhar medicação, mas posso marcar uma consulta com um médico.']
        ],
        infos: [
          [/especialidade/, 'Temos clínica geral, pediatria, ginecologia e medicina dentária.'],
          [/seguro/, 'Trabalhamos com várias seguradoras. A recepção confirma a sua antes da consulta.'],
          [/preco|quanto|custa/, 'O valor depende da especialidade. A recepção presta-lhe essa informação antes de confirmar.'],
          [/horario|abert|abrem|fecham/, 'Atendemos de segunda a sábado, das 7h30 às 18h00.'],
          [/onde|morada|localiza|fica/, 'Ficamos no bairro da Sommerschield, em Maputo.']
        ],
        passos: [
          { chave: 'especialidade', rotulo: 'Especialidade', pergunta: 'Para que especialidade?', opcoes: ['Clínica geral', 'Pediatria', 'Ginecologia', 'Medicina dentária'],
            extrair: escolher([[/geral/, 'Clínica geral'], [/pediatr|crianca|filh|bebe/, 'Pediatria'], [/ginecolog/, 'Ginecologia'], [/dentista|dentari|dente/, 'Medicina dentária']]) },
          dia('Que dia prefere?', ['Amanhã', 'Quarta-feira', 'Sábado']),
          { chave: 'periodo', rotulo: 'Período', pergunta: 'Prefere de manhã ou à tarde?', opcoes: ['Manhã', 'Tarde'],
            extrair: escolher([[/\bmanha\b/, 'Manhã'], [/\btarde\b(?<!boa tarde)/, 'Tarde']]) },
          hora(d => d.periodo === 'Tarde' ? 'Tenho estes horários à tarde. Qual prefere?' : 'Tenho estes horários de manhã. Qual prefere?', d => d.periodo === 'Tarde' ? ['14h00', '15h30', '16h30'] : ['8h00', '9h30', '11h00']),
          nome('Em que nome fica a consulta?')
        ],
        fechado: ['Domingo'], avisoFechado: 'Ao domingo não temos consultas. Que outro dia prefere?',
        titulo: 'Pedido de consulta', fim: d => `Obrigada, ${d.nome}. O pedido ficou registado e a recepção irá confirmar a consulta.`
      },
      {
        id: 'advogados', nome: 'Advogados', empresa: 'Mabunda & Associados', de: 'do escritório Mabunda & Associados',
        ajuda: 'Posso marcar uma reunião com um advogado do escritório.',
        inicio: /advogad|reuniao|marcar|caso|processo|contrato/, comecar: 'Vou encaminhar o seu pedido.',
        opcoes: ['Falar com um advogado', 'Que áreas tratam?', 'Quanto custa?', 'Falar com a recepção'],
        limites: [[/posso processar|tenho direito|e legal|e ilegal|o que diz a lei|devo assinar|vou ganhar/, 'Não posso emitir pareceres jurídicos. Essa questão deve ser analisada por um advogado; posso marcar-lhe uma reunião.']],
        infos: [
          [/que areas|quais areas|areas tratam/, 'O escritório trata de direito do trabalho, família, comercial e terras e imobiliário.'],
          [/preco|quanto|custa|honorario/, 'Os honorários dependem do caso e são explicados na primeira reunião.'],
          [/horario|abert|abrem|fecham/, 'Atendemos de segunda a sexta, das 8h00 às 17h00.'],
          [/onde|morada|localiza|fica/, 'O escritório fica na Baixa de Maputo.']
        ],
        passos: [
          { chave: 'area', rotulo: 'Área', pergunta: 'De que área se trata? Não precisa de contar pormenores aqui.', opcoes: ['Trabalho', 'Família', 'Comercial', 'Terras e imobiliário'],
            extrair: escolher([[/trabalh|laboral|despedi|salario/, 'Trabalho'], [/famil|divorci|heranca|pensao/, 'Família'], [/comerci|empresa|socied/, 'Comercial'], [/terra|duat|imobil|casa/, 'Terras e imobiliário']]) },
          dia('Que dia lhe convém para a reunião?', ['Amanhã', 'Terça-feira', 'Quinta-feira']),
          hora('A que horas?', ['9h00', '11h00', '15h00']),
          nome('Qual é o seu nome?'), contacto
        ],
        fechado: ['Sábado', 'Domingo'], avisoFechado: 'O escritório atende de segunda a sexta. Que outro dia lhe convém?',
        titulo: 'Pedido de reunião', fim: d => `Obrigada, ${d.nome}. O pedido ficou registado e o escritório irá confirmar a reunião.`
      },
      {
        id: 'imobiliaria', nome: 'Imobiliária', empresa: 'Imobiliária Acácia', de: 'da Imobiliária Acácia',
        ajuda: 'Posso procurar uma casa para si e marcar a visita.',
        inicio: /arrend|alug|casa|apartamento|flat|imovel|procur|\bt[1-4]\b/, comecar: 'Vamos encontrar uma casa para si.',
        opcoes: ['Arrendar um T2', 'De que documentos preciso?', 'Em que bairros têm casas?', 'Falar com uma pessoa'],
        infos: [
          [/document|papeis/, 'Normalmente pedimos BI, NUIT e comprovativo de rendimentos.'],
          [/que bairros|quais bairros|bairros/, 'Temos casas na Polana, Sommerschield, Malhangalene e Triunfo.'],
          [/caucao|deposito|adiantad/, 'As condições dependem do proprietário e são confirmadas antes da visita.'],
          [/vender|comprar|venda/, 'Também tratamos de compra e venda. Nesta demonstração, posso mostrar-lhe um arrendamento.'],
          [/horario|abert|abrem|fecham/, 'Atendemos de segunda a sábado, das 8h00 às 17h00.']
        ],
        passos: [
          { chave: 'tipo', rotulo: 'Tipologia', pergunta: 'Que tipologia procura?', opcoes: ['T1', 'T2', 'T3'],
            extrair: t => { const m = t.match(/\bt ?([1-4])\b/); return m ? 'T' + m[1] : null; } },
          { chave: 'bairro', rotulo: 'Bairro', pergunta: 'Em que bairro?', opcoes: ['Polana', 'Sommerschield', 'Malhangalene', 'Triunfo'],
            extrair: escolher([[/polana/, 'Polana'], [/sommers/, 'Sommerschield'], [/malhang/, 'Malhangalene'], [/triunfo/, 'Triunfo']]) },
          { chave: 'orcamento', rotulo: 'Orçamento', pergunta: 'Quanto pretende pagar, no máximo, por mês, em meticais?', opcoes: ['Até 30.000 MZN', 'Até 45.000 MZN', 'Até 70.000 MZN'],
            extrair: (t, atual) => {
              const m = t.match(/(\d[\d. ]*) ?(mil\b)?/); if (!m || !(atual || /mzn|metica|\bmil\b|\bmt\b/.test(t))) return null;
              const todos = [...t.matchAll(/(\d[\d. ]*) ?(mil\b)?/g)].map(x => +x[1].replace(/\D/g, '') * (x[2] ? 1000 : 1));
              const n = Math.max(...todos);
              return n >= 5000 && n <= 1000000 ? `Até ${milhares(n)} MZN` : null;
            } },
          { chave: 'escolha', rotulo: 'Imóvel', pergunta: d => `Encontrei 2 casas ${d.bairro === 'Triunfo' ? 'no' : 'na'} ${d.bairro}. Qual gostaria de visitar?`,
            opcoes: d => { const n = +d.orcamento.replace(/\D/g, ''), v = p => milhares(Math.floor(n * p / 500) * 500); return [`${d.tipo} com varanda, ${v(.95)} MZN`, `${d.tipo} com garagem, ${v(.85)} MZN`]; },
            extrair: (t, atual, cru, d) => {
              if (!atual) return null;
              const ops = window.CONVERSAS.setores.find(s => s.id === 'imobiliaria').passos[3].opcoes(d);
              return /varanda|primeir|^1$/.test(t) ? ops[0] : /garagem|segund|^2$/.test(t) ? ops[1] : null;
            } },
          dia('Que dia lhe convém para a visita?', ['Amanhã', 'Quinta-feira', 'Sábado']),
          nome('Em que nome marco a visita?')
        ],
        fechado: ['Domingo'], avisoFechado: 'Ao domingo não fazemos visitas. Que outro dia lhe convém?',
        titulo: 'Pedido de visita', fim: d => `Obrigada, ${d.nome}. O pedido ficou registado e um agente irá confirmar a visita.`
      },
      {
        id: 'outro', nome: 'Outro negócio', empresa: 'Dalmitech & Consultoria', de: 'da Dalmitech',
        ajuda: 'Indique-me o que faz a sua empresa e mostro-lhe como poderia ajudar.',
        inicio: /serve|ajud|negocio|comecar|exemplo/, comecar: 'Vamos ver um exemplo para si.',
        opcoes: ['Ver um exemplo para mim', 'Quanto custa?', 'E se não souber responder?', 'Falar com uma pessoa'],
        infos: [
          [/preco|quanto|custa/, 'Os planos de atendimento começam em 2.900 MT por mês, mais 7.500 MT de implementação. Na página Planos, pode comparar as três opções.'],
          [/nao souber|nao sabe/, 'Informo o cliente de que não disponho da resposta e encaminho a conversa para a sua equipa.']
        ],
        passos: [
          { chave: 'negocio', rotulo: 'Negócio', pergunta: 'O que faz a sua empresa?', opcoes: ['Salão de beleza', 'Oficina', 'Loja', 'Hotel'],
            extrair: (t, atual, cru) => atual && t.length > 2 && !/^(nao|sim|ok)\b/.test(t) && !/\?/.test(t) ? cru.trim() : (escolher([[/salao|cabelei|barbear/, 'Salão de beleza'], [/oficina|mecanic/, 'Oficina'], [/\bloja|boutique/, 'Loja'], [/hotel|pousada|lodge/, 'Hotel']])(t)) },
          { chave: 'tarefa', rotulo: 'Maior necessidade', pergunta: 'O que lhe ocupa mais tempo com os clientes?', opcoes: ['Perguntas repetidas', 'Marcações', 'Pedidos e encomendas'],
            extrair: (t, atual, cru) => escolher([[/pergunta|duvida/, 'Perguntas repetidas'], [/marcac|agenda|reserva/, 'Marcações'], [/pedido|encomenda|venda/, 'Pedidos e encomendas']])(t) || (atual && t.length > 5 && !/\?/.test(t) ? cru.trim() : null) }
        ],
        titulo: 'O seu exemplo',
        fim: d => {
          const n = limpo(d.negocio);
          const frase = escolher([
            [/salao|cabelei|barbear|estetic/, 'Um cliente escreve às 21h: "Têm vaga no sábado para tranças?" Mostro as horas disponíveis e registo a marcação.'],
            [/oficina|mecanic|carro/, 'Um cliente pergunta: "O meu carro já está pronto?" Respondo com o estado da reparação ou aviso o mecânico.'],
            [/loja|boutique|venda|roupa|ferragem/, 'Um cliente pergunta: "Têm o tamanho 42 e fazem entregas?" Respondo, registo o pedido e aviso a equipa.'],
            [/hotel|pousada|lodge|hosped/, 'Um hóspede pergunta: "Têm quarto para duas noites?" Recolho as datas, explico o que está incluído e registo o pedido.']
          ])(n) || 'Um cliente escreve fora do horário de expediente com uma pergunta ou um pedido. Respondo com a informação da sua empresa, tomo nota e aviso a equipa.';
          return `Sim, posso ajudar. Por exemplo:\n${frase}`;
        }
      }
    ]
  };
})();
