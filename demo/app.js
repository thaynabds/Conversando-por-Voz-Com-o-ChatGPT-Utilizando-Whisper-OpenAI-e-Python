(() => {
  'use strict';
  const estado = (t, erro) => { const el = document.getElementById('estado'); el.textContent = t; el.className = 'demo-msg' + (erro ? ' erro' : ''); };
  const historico = document.getElementById('historico');
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const podeFalar = 'speechSynthesis' in window;

  // Respostas locais e curtas: não há modelo de linguagem pago nesta demonstração.
  const SABER = [
    { chaves: ['capital de pernambuco'], resposta: 'A capital de Pernambuco é Recife.' },
    { chaves: ['capital do brasil'], resposta: 'A capital do Brasil é Brasília.' },
    { chaves: ['seu nome', 'quem é você', 'quem e voce'], resposta: 'Sou a demonstração de conversa por voz da Thayná. Eu respondo a perguntas simples e leio a resposta em voz alta.' },
    { chaves: ['que horas', 'horas são', 'hora é'], resposta: () => 'Agora são ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.' },
    { chaves: ['que dia', 'data de hoje', 'dia é hoje'], resposta: () => 'Hoje é ' + new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) + '.' },
    { chaves: ['oi', 'olá', 'ola', 'bom dia', 'boa tarde', 'boa noite'], resposta: 'Olá! Pode perguntar.' },
    { chaves: ['obrigad', 'valeu'], resposta: 'De nada!' },
  ];
  const PADRAO = 'Ainda não sei responder isso nesta demonstração. Tente perguntar a hora, a data, a capital do Brasil ou de Pernambuco.';

  function responder(pergunta) {
    const p = pergunta.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const achado = SABER.find((s) => s.chaves.some((c) => p.includes(c.normalize('NFD').replace(/[̀-ͯ]/g, ''))));
    if (!achado) return PADRAO;
    return typeof achado.resposta === 'function' ? achado.resposta() : achado.resposta;
  }

  function falar(texto) {
    if (!podeFalar) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'pt-BR';
    speechSynthesis.speak(u);
  }

  function adicionar(quem, texto) {
    const li = document.createElement('li');
    li.className = quem === 'Você' ? 'eu' : 'ia';
    const t = document.createElement('strong'); t.textContent = quem;
    const p = document.createElement('span'); p.textContent = texto;
    li.append(t, p); historico.append(li);
    li.scrollIntoView({ block: 'nearest' });
  }

  function conversar(texto) {
    const limpo = String(texto || '').trim();
    if (!limpo) return;
    adicionar('Você', limpo);
    const resposta = responder(limpo);
    adicionar('Thayná (demonstração)', resposta);
    falar(resposta);
  }

  document.getElementById('form-texto').addEventListener('submit', (e) => {
    e.preventDefault();
    const campo = e.target.elements.texto;
    conversar(campo.value); campo.value = '';
  });

  const botao = document.getElementById('microfone');
  if (!Rec) {
    botao.disabled = true;
    estado('Este navegador não tem reconhecimento de voz. Use o campo de texto, ou abra no Chrome ou no Edge.', true);
  } else {
    const rec = new Rec();
    rec.lang = 'pt-BR';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    botao.addEventListener('click', () => { estado('Ouvindo… fale agora.'); try { rec.start(); } catch (e) { estado('Aguarde um instante e tente de novo.', true); } });
    rec.addEventListener('result', (ev) => { estado('Transcrição recebida.'); conversar(ev.results[0][0].transcript); });
    rec.addEventListener('error', (ev) => {
      const msgs = { 'not-allowed': 'Permissão do microfone negada.', 'no-speech': 'Não ouvi nada. Tente de novo.', 'audio-capture': 'Nenhum microfone encontrado.' };
      estado(msgs[ev.error] || 'Não foi possível ouvir agora.', true);
    });
    rec.addEventListener('end', () => { const el = document.getElementById('estado'); if (el.textContent === 'Ouvindo… fale agora.') estado(''); });
  }
  document.getElementById('parar').addEventListener('click', () => { if (podeFalar) speechSynthesis.cancel(); });
  document.getElementById('limpar').addEventListener('click', () => { historico.replaceChildren(); estado(''); });
})();
