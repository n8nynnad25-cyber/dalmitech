/* Dados da empresa. Único sítio a alterar quando um contacto muda.
   Um campo vazio ('') faz desaparecer esse elemento da página. */
window.DALMITECH = {
  nome: 'Dalmitech & Consultoria, EI',
  whatsapp: '+258 84 196 2343',   // recebe todas as mensagens do site
  telefone2: '+258 87 296 2343',
  email: 'dalmitech.consultoria@gmail.com',
  morada: 'Maputo, Moçambique',   // substituir pela morada completa, se quiser
  horario: 'Segunda a domingo, das 8h00 às 17h00',
  facebook: '',
  instagram: '',
  linkedin: '',
  nuit: ''
};

window.linkWhatsApp = texto => {
  const n = window.DALMITECH.whatsapp.replace(/\D/g, '');
  if (!n) return 'contacto.html';
  return `https://wa.me/${n}` + (texto ? `?text=${encodeURIComponent(texto)}` : '');
};
