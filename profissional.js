// ============================================================
//  ESTADO
// ============================================================
const state = {
  theme:    localStorage.getItem('psus_theme')     || 'light',
  status:   localStorage.getItem('psus_status')    || 'livre',
  profName: localStorage.getItem('psus_prof_name') || 'Dra. Aline',
  notes:    localStorage.getItem('psus_notes')     || '',
  waitingList: [
    { id: 'A-01', label: 'Paciente A-01', motivo: 'Dor de cabeça há 3 dias',  hora: '08:05' },
    { id: 'B-07', label: 'Paciente B-07', motivo: 'Renovação de receita',      hora: '08:20' },
    { id: 'C-12', label: 'Paciente C-12', motivo: 'Pré-natal (rotina)',        hora: '08:40' },
  ],
  selectedPatient: null
};

// ============================================================
//  DOM
// ============================================================
const app           = document.getElementById('app');
const profNameEl    = document.getElementById('profName');
const btnLivre      = document.getElementById('btnLivre');
const btnOcupada    = document.getElementById('btnOcupada');
const btnTheme      = document.getElementById('btnTheme');
const btnInfo       = document.getElementById('btnInfo');
const btnEditName   = document.getElementById('btnEditName');
const contentArea   = document.getElementById('contentArea');
const modalOverlay  = document.getElementById('modalOverlay');
const btnCloseModal = document.getElementById('btnCloseModal');
const toast         = document.getElementById('toast');

// ============================================================
//  MEDICAMENTOS
// ============================================================
const medicamentos = [
  { nome:'Captopril',         dosagem:'25mg',        emoji:'💙', indicacao:'Hipertensão Arterial Sistêmica',          posologia:'12,5–25mg 2x/dia',              contraindicacao:'Gestação, hipercalemia, estenose de artéria renal bilateral', observacoes:'Monitorar função renal e potássio. Pode causar tosse seca.',       categoria:'Cardiovascular'     },
  { nome:'Metformina',        dosagem:'850mg',        emoji:'🟢', indicacao:'Diabetes Mellitus tipo 2',                posologia:'850mg 2x/dia com refeições',     contraindicacao:'Insuficiência renal (TFG<30), acidose, insuficiência cardíaca', observacoes:'Suspender antes de exames com contraste. Iniciar com doses baixas.', categoria:'Endócrino'          },
  { nome:'Amoxicilina',       dosagem:'500mg',        emoji:'🟡', indicacao:'Infecções bacterianas sensíveis',          posologia:'500mg 3x/dia por 7–10 dias',    contraindicacao:'Alergia à penicilina',                                          observacoes:'Completar ciclo mesmo com melhora.',                               categoria:'Antibiótico'        },
  { nome:'Paracetamol',       dosagem:'750mg',        emoji:'🔴', indicacao:'Analgesia e antitérmica',                  posologia:'750mg até 4x/dia (máx:3g/dia)', contraindicacao:'Hepatopatia grave',                                             observacoes:'Não exceder dose máxima.',                                         categoria:'Analgésico'         },
  { nome:'Losartana',         dosagem:'50mg',         emoji:'💜', indicacao:'Hipertensão Arterial, proteção CV',        posologia:'50mg 1x/dia',                   contraindicacao:'Gestação, estenose bilateral da artéria renal',                  observacoes:'Preferível ao captopril se tosse.',                                categoria:'Cardiovascular'     },
  { nome:'Sinvastatina',      dosagem:'40mg',         emoji:'🟠', indicacao:'Dislipidemia, prevenção cardiovascular',   posologia:'40mg à noite',                  contraindicacao:'Hepatopatia ativa, gestação',                                   observacoes:'Monitorar enzimas hepáticas.',                                     categoria:'Cardiovascular'     },
  { nome:'Hidroclorotiazida', dosagem:'25mg',         emoji:'💙', indicacao:'Hipertensão, edema',                       posologia:'25mg pela manhã',               contraindicacao:'Anúria, hipersensibilidade a sulfonamidas',                     observacoes:'Monitorar eletrólitos e função renal.',                            categoria:'Cardiovascular'     },
  { nome:'Omeprazol',         dosagem:'20mg',         emoji:'🟣', indicacao:'DRGE, úlcera péptica, proteção gástrica',  posologia:'20mg em jejum',                 contraindicacao:'Hipersensibilidade ao medicamento',                             observacoes:'Uso prolongado pode diminuir absorção de B12.',                    categoria:'Gastroenterológico' },
  { nome:'Ácido Fólico',      dosagem:'5mg',          emoji:'🟨', indicacao:'Anemia megaloblástica, gestação',          posologia:'5mg/dia',                       contraindicacao:'Anemia perniciosa não tratada',                                 observacoes:'Importante para prevenção de defeitos do tubo neural.',            categoria:'Vitaminas'          },
  { nome:'Salbutamol',        dosagem:'100mcg/dose',  emoji:'🫁', indicacao:'Asma, DPOC — broncodilatação',             posologia:'2 jatos de 4/4h ou SOS',        contraindicacao:'Hipersensibilidade, taquiarritmias graves',                    observacoes:'Educar técnica inalatória.',                                       categoria:'Respiratório'       },
];

// ============================================================
//  PCDT (lista de protocolos)
// ============================================================
const pcdt = [
  { letra:'A', nome:'Acidente Vascular Cerebral (AVC) Isquêmico Agudo', tag:['avc','isquemico','neurologia'], url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'A', nome:'Anemia por Deficiência de Ferro',                 tag:['anemia','ferro','ferropriva'],   url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'A', nome:'Artrite Reumatoide',                              tag:['artrite','reumatoide'],          url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'A', nome:'Asma',                                            tag:['asma','broncoespasmo'],          url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'C', nome:'Cefaleia Crônica',                                tag:['cefaleia','enxaqueca'],          url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'D', nome:'Diabetes Mellitus tipo 1',                        tag:['diabetes','dm1','insulina'],     url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'D', nome:'Diabetes Mellitus tipo 2',                        tag:['diabetes','dm2','metformina'],   url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'D', nome:'Dislipidemia',                                    tag:['dislipidemia','colesterol'],     url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'D', nome:'Doença Pulmonar Obstrutiva Crônica (DPOC)',       tag:['dpoc','pulmonar','enfisema'],    url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'D', nome:'Doença Renal Crônica (DRC)',                      tag:['renal','drc','nefropatia'],      url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'E', nome:'Epilepsia',                                       tag:['epilepsia','convulsao'],         url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'H', nome:'Hanseníase',                                      tag:['hanseniase','lepra'],            url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'H', nome:'Hepatite Viral B',                                tag:['hepatite','hbv'],                url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'H', nome:'Hepatite Viral C',                                tag:['hepatite','hcv'],                url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'H', nome:'Hipertensão Arterial Sistêmica',                  tag:['has','hipertensao','pressao'],   url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'H', nome:'Hipotireoidismo',                                 tag:['hipotireoidismo','tsh'],         url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'I', nome:'Infecção do Trato Urinário (ITU)',                tag:['itu','urinaria'],                url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'I', nome:'Insuficiência Cardíaca',                          tag:['insuficiencia','cardiaca','icc'], url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'L', nome:'Lúpus Eritematoso Sistêmico (LES)',               tag:['lupus','les','autoimune'],       url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'O', nome:'Obesidade',                                       tag:['obesidade','peso','imc'],        url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'O', nome:'Osteoporose',                                     tag:['osteoporose','calcio'],          url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'P', nome:'Pré-Natal de Alto Risco',                         tag:['prenatal','gestacao'],           url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'S', nome:'Síndrome Coronariana Aguda',                      tag:['coronariana','iam','infarto'],   url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'T', nome:'Transtorno Depressivo (TDM)',                     tag:['depressao','tdm','humor'],       url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'T', nome:'Tuberculose',                                     tag:['tuberculose','tb','bacilo'],     url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
  { letra:'U', nome:'Úlcera Gastroduodenal e DRGE',                    tag:['ulcera','drge','refluxo'],       url:'https://www.gov.br/saude/pt-br/assuntos/pcdt' },
];
const letrasDisponiveis = [...new Set(pcdt.map(p => p.letra))].sort();

// ============================================================
//  CONDUTAS RÁPIDAS
// ============================================================
const condutasRapidas = {
  'Hipertensão Arterial Sistêmica': {
    criterios:  ['Confirmar PA com técnica adequada (duas medições)','Avaliar adesão medicamentosa','Investigar uso de AINEs e descongestionantes','Pesquisar lesão de órgão-alvo'],
    alarmes:    ['Déficit neurológico focal','Dor torácica típica','Sinais de EAP','Oligúria ou hematúria'],
    encaminhar: ['PA > 180/120 com sintomas → Emergência','Suspeita de emergência hipertensiva','Falha do tratamento na APS'],
  },
  'Diabetes Mellitus tipo 2': {
    criterios:  ['Glicemia jejum ≥ 126 mg/dL em 2 ocasiões','HbA1c ≥ 6,5%','Glicemia casual ≥ 200 + sintomas','TOTG: glicemia 2h ≥ 200 mg/dL'],
    alarmes:    ['Glicemia > 300 mg/dL com cetonúria','Suspeita de cetoacidose','Estado hiperosmolar'],
    encaminhar: ['DM descompensado refratário','Suspeita de complicações graves','Gravidez com DM'],
  },
  'Asma': {
    criterios:  ['Avaliar gravidade da crise','Dispneia, sibilância, uso de musculatura acessória','Saturação de O2 e peak flow','Frequência de uso de resgate'],
    alarmes:    ['Cianose, tiragem subcostal','Impossibilidade de falar frases','Saturação < 90%','Silêncio auscultatório'],
    encaminhar: ['Crise grave → CRIL','Não resposta ao tratamento inicial','Asma de difícil controle'],
  },
  'Tuberculose': {
    criterios:  ['Tosse ≥ 3 semanas + febre + sudorese + emagrecimento','Baciloscopia (BAAR) × 2 amostras','TRM-TB se disponível','Radiografia de tórax compatível'],
    alarmes:    ['Hemoptise volumosa','Insuficiência respiratória','TB meníngea ou miliar'],
    encaminhar: ['Formas graves → internação','TB em criança < 10 anos','Falha ou recidiva'],
  },
  'Infecção do Trato Urinário (ITU)': {
    criterios:  ['Sintomas urinários (disúria, polaciúria)','EAS + urocultura','Considerar trimestre gestacional','Antibiótico conforme protocolo'],
    alarmes:    ['Febre + dor lombar + vômitos → pielonefrite','Sinais de sepse','Contrações uterinas'],
    encaminhar: ['Pielonefrite ou sepse → hospitalização','ITU complicada/recorrente','Trabalho de parto prematuro'],
  },
};

// ============================================================
//  TOAST
// ============================================================
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ============================================================
//  TEMA
// ============================================================
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  btnTheme.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  btnTheme.title = state.theme === 'dark' ? 'Modo claro' : 'Modo noturno';
}
function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('psus_theme', state.theme);
  applyTheme();
  showToast(state.theme === 'dark' ? '🌙 Modo noturno ativado' : '☀️ Modo claro ativado');
}

// ============================================================
//  STATUS
// ============================================================
function setStatus(status) {
  state.status = status;
  localStorage.setItem('psus_status', status);
  btnLivre.classList.toggle('active',   status === 'livre');
  btnOcupada.classList.toggle('active', status === 'ocupada');
  showToast(status === 'livre' ? '✅ Status: Livre' : '🔴 Status: Ocupada');
}

// ============================================================
//  MODAL
// ============================================================
function openModal()  { modalOverlay.classList.add('open');    }
function closeModal() { modalOverlay.classList.remove('open'); }

// ============================================================
//  EDITAR NOME
// ============================================================
function editProfName() {
  const novo = prompt('✏️ Digite seu nome:', state.profName);
  if (novo && novo.trim()) {
    state.profName = novo.trim();
    localStorage.setItem('psus_prof_name', state.profName);
    updateUI();
    showToast(`👋 Olá, ${state.profName}!`);
  }
}

// ============================================================
//  ATUALIZAR UI
// ============================================================
function updateUI() {
  profNameEl.textContent = `👩‍⚕️ ${state.profName}`;
  applyTheme();
  btnLivre.classList.toggle('active',   state.status === 'livre');
  btnOcupada.classList.toggle('active', state.status === 'ocupada');
}

// ============================================================
//  RENDER HELPER
// ============================================================
function renderPanel(html) {
  contentArea.innerHTML = html;
  contentArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ============================================================
//  PROTOCOLOS
// ============================================================
function renderProtocolList(lista) {
  if (lista.length === 0) {
    return `
      <div style="text-align:center;padding:48px 20px;color:var(--text-muted);font-size:15px;">
        😕 Nenhum protocolo encontrado.<br>
        <small style="font-size:13px;margin-top:8px;display:block;">
          Tente outro termo ou acesse o
          <a href="https://www.gov.br/saude/pt-br/assuntos/pcdt" target="_blank"
             style="color:var(--primary);font-weight:700;text-decoration:none;">portal oficial do MS 🔗</a>
        </small>
      </div>`;
  }
  return lista.map(p => `
    <div class="item-card">
      <div class="item-info">
        <h4 class="item-title">
          <span style="background:var(--primary-light);color:var(--primary);border-radius:6px;
            padding:2px 9px;font-size:13px;font-weight:800;margin-right:4px;">${p.letra}</span>
          ${p.nome}
        </h4>
        <p class="item-description">
          🏛️ PCDT — Ministério da Saúde &nbsp;|&nbsp;
          <span style="color:var(--text-muted);font-size:12px;">${p.tag.slice(0,4).join(' • ')}</span>
        </p>
      </div>
      <div class="item-actions">
        <button class="btn-small" onclick="openPcdt('${encodeURIComponent(p.nome)}','${p.url}')">📄 Ver PCDT</button>
        <button class="btn-small success" onclick="showCondutaRapida('${encodeURIComponent(p.nome)}')">⚡ Conduta Rápida</button>
      </div>
    </div>`).join('');
}

function showProtocolos() {
  renderPanel(`
    <div class="panel">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">📚 Protocolos Clínicos e Diretrizes Terapêuticas</h2>
          <p class="panel-subtitle">🏛️ Ministério da Saúde — PCDT Oficiais • Baseado em evidências</p>
        </div>
        <div class="panel-badges">
          <span class="badge">📋 ${pcdt.length} protocolos</span>
          <span class="badge">🏛️ MS • CONITEC</span>
          <button class="source-btn" onclick="window.open('https://www.gov.br/saude/pt-br/assuntos/pcdt','_blank')">🔗 Portal PCDT</button>
        </div>
      </div>
      <div class="search-box">
        <h4 class="search-title">🔍 Pesquisar Protocolo</h4>
        <p class="search-subtitle">Digite o nome da doença, condição ou sigla. Ex.: "HAS", "Diabetes", "ITU", "DPOC"</p>
        <div class="search-input-group">
          <input type="text" id="protocolSearch" class="search-input"
            placeholder="Pesquise por doença ou condição..." oninput="filterProtocolos()" />
          <button class="search-btn" onclick="filterProtocolos()">⚡ Buscar</button>
        </div>
        <div class="quick-examples">
          <button class="example-btn" data-example="HAS">❤️ HAS</button>
          <button class="example-btn" data-example="Diabetes">🩸 Diabetes</button>
          <button class="example-btn" data-example="Asma">🫁 Asma</button>
          <button class="example-btn" data-example="Hepatite">🟡 Hepatite</button>
          <button class="example-btn" data-example="ITU">🧫 ITU</button>
          <button class="example-btn" data-example="Tuberculose">🫁 TB</button>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin:20px 0 8px;align-items:center;">
        <span style="font-size:13px;font-weight:700;color:var(--text-secondary);margin-right:4px;">📖 Por letra:</span>
        ${letrasDisponiveis.map(l => `
          <button class="example-btn" style="padding:6px 14px;font-weight:800;font-size:14px;"
            onclick="filterByLetra('${l}')">${l}</button>`).join('')}
        <button class="example-btn" style="padding:6px 14px;color:var(--danger);border-color:var(--danger);"
          onclick="resetProtocolos()">✖ Limpar</button>
      </div>
      <div id="protocolList" class="item-list" style="margin-top:16px;">
        ${renderProtocolList(pcdt)}
      </div>
    </div>`);
  document.querySelectorAll('.example-btn[data-example]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('protocolSearch').value = btn.dataset.example;
      filterProtocolos();
    });
  });
  setTimeout(() => { const inp = document.getElementById('protocolSearch'); if (inp) inp.focus(); }, 200);
}

function filterProtocolos() {
  const query = (document.getElementById('protocolSearch')?.value || '').toLowerCase().trim();
  const lista = query ? pcdt.filter(p => p.nome.toLowerCase().includes(query) || p.tag.some(t => t.includes(query))) : pcdt;
  const el = document.getElementById('protocolList');
  if (el) el.innerHTML = renderProtocolList(lista);
}

function filterByLetra(letra) {
  const inp = document.getElementById('protocolSearch');
  if (inp) inp.value = '';
  const el = document.getElementById('protocolList');
  if (el) el.innerHTML = renderProtocolList(pcdt.filter(p => p.letra === letra));
}

function resetProtocolos() {
  const inp = document.getElementById('protocolSearch');
  if (inp) inp.value = '';
  const el = document.getElementById('protocolList');
  if (el) el.innerHTML = renderProtocolList(pcdt);
}

function openPcdt(nomeEncoded, url) {
  showToast(`🔗 Abrindo PCDT: ${decodeURIComponent(nomeEncoded)}`);
  window.open(url, '_blank');
}

function showCondutaRapida(nomeEncoded) {
  const nome = decodeURIComponent(nomeEncoded);
  const conduta = condutasRapidas[nome] || {
    criterios:  ['Anamnese dirigida e exame físico completo','Avaliar critérios diagnósticos do PCDT oficial','Solicitar exames complementares conforme protocolo'],
    alarmes:    ['Instabilidade hemodinâmica','Sinais de gravidade ou deterioração clínica','Alteração de nível de consciência'],
    encaminhar: ['Quadro grave ou instável → Emergência / CRIL','Recursos não disponíveis na UBS','Falha terapêutica'],
  };
  document.getElementById('condutaRapidaBox')?.remove();
  const html = `
    <div id="condutaRapidaBox" class="protocol-answer" style="margin-top:20px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <h4 style="margin:0;">⚡ Conduta Rápida — ${nome}</h4>
        <button onclick="document.getElementById('condutaRapidaBox').remove()"
          style="background:none;border:none;cursor:pointer;font-size:20px;color:var(--text-muted);line-height:1;"
          title="Fechar">✖</button>
      </div>
      <div class="answer-section"><h5>🔎 Critérios Diagnósticos</h5><ul>${conduta.criterios.map(i=>`<li>${i}</li>`).join('')}</ul></div>
      <div class="answer-section"><h5>🚩 Sinais de Alarme</h5><ul>${conduta.alarmes.map(i=>`<li>${i}</li>`).join('')}</ul></div>
      <div class="answer-section"><h5>➡️ Quando Encaminhar</h5><ul>${conduta.encaminhar.map(i=>`<li>${i}</li>`).join('')}</ul></div>
      <div class="answer-footer">
        <button class="protocol-link-btn" onclick="window.open('https://www.gov.br/saude/pt-br/assuntos/pcdt','_blank')">🔗 Ver PCDT Completo no MS</button>
        <div style="margin-top:12px;font-size:12px;color:var(--text-muted);">⚠️ <strong>Ferramenta de apoio.</strong> A decisão final é sempre do profissional.</div>
      </div>
    </div>`;
  document.querySelector('.panel')?.insertAdjacentHTML('beforeend', html);
  document.getElementById('condutaRapidaBox').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ============================================================
//  MEDICAMENTOS
// ============================================================
function showMedicamentos() {
  renderPanel(`
    <div class="panel">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">💊 Farmácia UBS</h2>
          <p class="panel-subtitle">Medicamentos da Relação Nacional (RENAME) • Apoio à prescrição</p>
        </div>
        <div class="panel-badges">
          <span class="badge">💊 ${medicamentos.length} medicamentos</span>
          <span class="badge">🏛️ RENAME</span>
        </div>
      </div>
      <div class="search-box">
        <h4 class="search-title">🔍 Pesquisar Medicamento</h4>
        <p class="search-subtitle">Digite nome, indicação ou categoria. Ex.: "captopril", "diabetes", "antibiótico"</p>
        <div class="search-input-group">
          <input type="text" id="medSearch" class="search-input"
            placeholder="Pesquise por medicamento..." oninput="filterMedicamentos()" />
          <button class="search-btn" onclick="filterMedicamentos()">⚡ Buscar</button>
        </div>
      </div>
      <div id="medList" class="item-list">${renderMedList(medicamentos)}</div>
    </div>`);
  setTimeout(() => { const inp = document.getElementById('medSearch'); if (inp) inp.focus(); }, 200);
}

function renderMedList(lista) {
  if (lista.length === 0) {
    return `<div style="text-align:center;padding:48px;color:var(--text-muted);">😕 Nenhum medicamento encontrado.</div>`;
  }
  return lista.map((m, idx) => `
    <div class="item-card">
      <div class="item-info">
        <h4 class="item-title">${m.emoji} ${m.nome} <span style="background:var(--primary-light);color:var(--primary);border-radius:6px;padding:2px 8px;font-size:12px;">${m.dosagem}</span></h4>
        <p class="item-description"><strong>Indicação:</strong> ${m.indicacao} | <strong>Categoria:</strong> ${m.categoria}</p>
      </div>
      <div class="item-actions">
        <button class="btn-small" onclick="showMedDetail(${idx})">📋 Detalhes</button>
      </div>
    </div>`).join('');
}

function filterMedicamentos() {
  const query = (document.getElementById('medSearch')?.value || '').toLowerCase().trim();
  const lista = query ? medicamentos.filter(m =>
    m.nome.toLowerCase().includes(query) ||
    m.indicacao.toLowerCase().includes(query) ||
    m.categoria.toLowerCase().includes(query)
  ) : medicamentos;
  const el = document.getElementById('medList');
  if (el) el.innerHTML = renderMedList(lista);
}

function showMedDetail(idx) {
  const m = medicamentos[idx];
  document.getElementById('medDetailBox')?.remove();
  const html = `
    <div id="medDetailBox" class="protocol-answer" style="margin-top:20px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <h4 style="margin:0;">${m.emoji} ${m.nome} ${m.dosagem}</h4>
        <button onclick="document.getElementById('medDetailBox').remove()"
          style="background:none;border:none;cursor:pointer;font-size:20px;color:var(--text-muted);">✖</button>
      </div>
      <div class="answer-section"><h5>💡 Indicação</h5><ul><li>${m.indicacao}</li></ul></div>
      <div class="answer-section"><h5>📋 Posologia</h5><ul><li>${m.posologia}</li></ul></div>
      <div class="answer-section"><h5>⚠️ Contraindicações</h5><ul><li>${m.contraindicacao}</li></ul></div>
      <div class="answer-section"><h5>📝 Observações</h5><ul><li>${m.observacoes}</li></ul></div>
    </div>`;
  document.querySelector('.panel')?.insertAdjacentHTML('beforeend', html);
  document.getElementById('medDetailBox').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ============================================================
//  URGÊNCIA / CRIL
// ============================================================
function showUrgencia() {
  renderPanel(`
    <div class="panel">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">🚨 Urgência / CRIL</h2>
          <p class="panel-subtitle">Central de Regulação e Integração — Acesso rápido para emergências</p>
        </div>
        <div class="panel-badges">
          <span class="badge">⚡ Emergência</span>
          <span class="badge">📞 24h</span>
        </div>
      </div>

      <div class="protocol-answer">
        <h4>📞 Contatos de Urgência</h4>
        <div class="answer-section">
          <h5>🚑 SAMU</h5>
          <ul><li><strong>192</strong> — Atendimento móvel de urgência (24h)</li></ul>
        </div>
        <div class="answer-section">
          <h5>🏥 CRIL — Central de Regulação</h5>
          <ul>
            <li>Regulação de leitos e transferências</li>
            <li>Integração com hospitais de referência</li>
            <li>Solicitar vaga via sistema regulatório local</li>
          </ul>
        </div>
        <div class="answer-section">
          <h5>🚩 Critérios para Acionamento Imediato</h5>
          <ul>
            <li>Parada cardiorrespiratória / instabilidade hemodinâmica</li>
            <li>AVC suspeito (janela terapêutica)</li>
            <li>IAM com supra de ST (IAMCSST)</li>
            <li>Insuficiência respiratória aguda grave</li>
            <li>Trauma grave / politrauma</li>
            <li>Convulsão prolongada (estado de mal)</li>
          </ul>
        </div>
        <div class="answer-footer">
          <button class="protocol-link-btn" onclick="showToast('📞 Acionando CRIL (simulado)...')">📞 Acionar CRIL</button>
          <button class="protocol-link-btn" style="background:linear-gradient(135deg,var(--danger),#b91c1c);margin-left:8px;" onclick="showToast('🚑 SAMU 192 acionado (simulado)')">🚑 Chamar SAMU</button>
        </div>
      </div>
    </div>`);
}

// ============================================================
//  MEU ESPAÇO (Anotações)
// ============================================================
function showMeuEspaco() {
  renderPanel(`
    <div class="panel">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">✏️ Meu Espaço</h2>
          <p class="panel-subtitle">Suas anotações pessoais — Salvas localmente no navegador</p>
        </div>
        <div class="panel-badges">
          <span class="badge">🔒 Privado</span>
          <span class="badge">💾 Local</span>
        </div>
      </div>
      <div class="notes-area">
        <textarea id="notesTextarea" class="notes-textarea"
          placeholder="📝 Suas anotações de plantão, lembretes, casos clínicos genéricos...&#10;&#10;⚠️ NÃO INSIRA DADOS DE PACIENTES (LGPD).">${state.notes}</textarea>
        <div class="notes-actions">
          <button class="notes-save-btn" onclick="saveNotes()">💾 Salvar Anotações</button>
          <button class="notes-clear-btn" onclick="clearNotes()">🗑️ Limpar Tudo</button>
        </div>
      </div>
    </div>`);
}

function saveNotes() {
  const txt = document.getElementById('notesTextarea')?.value || '';
  state.notes = txt;
  localStorage.setItem('psus_notes', txt);
  showToast('💾 Anotações salvas!');
}

function clearNotes() {
  if (confirm('🗑️ Deseja limpar todas as anotações?')) {
    state.notes = '';
    localStorage.removeItem('psus_notes');
    const ta = document.getElementById('notesTextarea');
    if (ta) ta.value = '';
    showToast('🗑️ Anotações limpas');
  }
}

// ============================================================
//  ATENDIMENTO e-SUS APS
// ============================================================
function showEsus() {
  renderPanel(`
    <div class="panel">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">👨‍⚕️ Atendimento e-SUS APS</h2>
          <p class="panel-subtitle">Fluxo simulado de atendimento na Atenção Primária</p>
        </div>
        <div class="panel-badges">
          <span class="badge">🏛️ e-SUS APS</span>
          <span class="badge">📋 Simulado</span>
        </div>
      </div>

      <div class="esus-status-bar">
        <div class="esus-branding">
          <span class="esus-govbr">
            <span class="esus-gov-bold">gov</span><span class="esus-gov-dot">.</span><span class="esus-gov-br">br</span>
          </span>
          <span class="esus-divider"></span>
          <span class="esus-label">e-SUS APS</span>
        </div>
        <div class="esus-status-info">Profissional: ${state.profName}</div>
      </div>

      <div class="esus-cards-grid">
        <div class="esus-card" onclick="showEsusFila()">
          <div class="esus-card-inner">
            <div class="esus-card-icon-wrap">👥</div>
            <div class="esus-card-label">Fila de Espera</div>
          </div>
        </div>
        <div class="esus-card" onclick="showToast('📋 Prontuário (em construção)')">
          <div class="esus-card-inner">
            <div class="esus-card-icon-wrap">📋</div>
            <div class="esus-card-label">Prontuário</div>
          </div>
        </div>
        <div class="esus-card" onclick="showToast('💉 Vacinação (em construção)')">
          <div class="esus-card-inner">
            <div class="esus-card-icon-wrap">💉</div>
            <div class="esus-card-label">Vacinação</div>
          </div>
        </div>
        <div class="esus-card" onclick="showToast('📊 Relatórios (em construção)')">
          <div class="esus-card-inner">
            <div class="esus-card-icon-wrap">📊</div>
            <div class="esus-card-label">Relatórios</div>
          </div>
        </div>
      </div>

      <div id="esusPanel"></div>
    </div>`);
}

function showEsusFila() {
  const html = `
    <div class="esus-panel-box">
      <h3>👥 Fila de Espera — ${state.waitingList.length} pacientes</h3>
      <div class="esus-pac-list">
        ${state.waitingList.map((p,i) => `
          <div class="esus-pac-row">
            <div class="esus-pac-num">${p.id}</div>
            <div class="esus-pac-info">
              <strong>${p.label}</strong>
              <span>${p.motivo}</span>
            </div>
            <div class="esus-pac-tempo">⏰ ${p.hora}</div>
            <button class="esus-btn-atender" onclick="atenderPaciente(${i})">▶ Atender</button>
          </div>`).join('')}
      </div>
      <p class="esus-lgpd-note">🔒 Dados fictícios — Conformidade LGPD</p>
    </div>`;
  const panel = document.getElementById('esusPanel');
  if (panel) {
    panel.innerHTML = html;
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function atenderPaciente(idx) {
  const p = state.waitingList[idx];
  if (!p) return;
  state.selectedPatient = p;
  setStatus('ocupada');
  showToast(`▶ Atendendo: ${p.label}`);
}

// ============================================================
//  EVENT LISTENERS
// ============================================================
btnLivre.addEventListener('click',     () => setStatus('livre'));
btnOcupada.addEventListener('click',   () => setStatus('ocupada'));
btnTheme.addEventListener('click',     toggleTheme);
btnInfo.addEventListener('click',      openModal);
btnEditName.addEventListener('click',  editProfName);
btnCloseModal.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

document.querySelectorAll('.quick-card').forEach(card => {
  card.addEventListener('click', () => {
    const action = card.dataset.action;
    switch (action) {
      case 'protocolos':   showProtocolos();   break;
      case 'medicamentos': showMedicamentos(); break;
      case 'urgencia':     showUrgencia();     break;
      case 'meuespaco':    showMeuEspaco();    break;
      case 'esus':         showEsus();         break;
    }
  });
});

// ============================================================
//  INICIALIZAÇÃO
// ============================================================
updateUI();
showToast(`👋 Bem-vinda, ${state.profName}!`);
