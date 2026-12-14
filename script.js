const tarefasPadrao = [
  { id: 1, texto: "Limpeza interna de coolers e dissipadores", categoria: "Hardware", concluida: false },
  { id: 2, texto: "Verificação de saúde do SSD/HD (S.M.A.R.T.)", categoria: "Hardware", concluida: false },
  { id: 3, texto: "Teste de conectividade de rede, IP e DNS", categoria: "Rede & Segurança", concluida: false },
  { id: 4, texto: "Verificação de status do Antivírus e Firewall", categoria: "Rede & Segurança", concluida: false },
  { id: 5, texto: "Atualização do Sistema Operacional e drivers", categoria: "Sistema", concluida: false },
  { id: 6, texto: "Limpeza de arquivos temporários e validação de backup", categoria: "Sistema", concluida: false }
];

let tarefas = JSON.parse(localStorage.getItem('checklist_ti_v5')) || tarefasPadrao.map(t => ({ ...t }));
let filtroAtual = 'Todos';

const listaEl = document.getElementById('lista-tarefas');
const inputNovaTarefa = document.getElementById('nova-tarefa');
const selectCategoria = document.getElementById('categoria-tarefa');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const inputEquipamento = document.getElementById('equipamento');
const inputTecnico = document.getElementById('tecnico');
const inputObservacoes = document.getElementById('observacoes');
const dataRelatorioEl = document.getElementById('data-relatorio');

function atualizarDataHora() {
  const agora = new Date();
  const dataFormatada = agora.toLocaleDateString('pt-BR');
  const horaFormatada = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  dataRelatorioEl.textContent = `Data do Atendimento: ${dataFormatada} às ${horaFormatada}`;
}

inputEquipamento.value = localStorage.getItem('ti_equipamento') || '';
inputTecnico.value = localStorage.getItem('ti_tecnico') || '';
inputObservacoes.value = localStorage.getItem('ti_observacoes') || '';

inputEquipamento.addEventListener('input', () => localStorage.setItem('ti_equipamento', inputEquipamento.value));
inputTecnico.addEventListener('input', () => localStorage.setItem('ti_tecnico', inputTecnico.value));
inputObservacoes.addEventListener('input', () => localStorage.setItem('ti_observacoes', inputObservacoes.value));

function salvarERenderizar() {
  localStorage.setItem('checklist_ti_v5', JSON.stringify(tarefas));
  renderizar();
}

function atualizarProgresso() {
  if (tarefas.length === 0) {
    progressBar.style.width = '0%';
    progressText.textContent = '0% concluído';
    return;
  }
  const concluidas = tarefas.filter(t => t.concluida).length;
  const porcentagem = Math.round((concluidas / tarefas.length) * 100);
  progressBar.style.width = porcentagem + '%';
  progressText.textContent = `${porcentagem}% concluído (${concluidas}/${tarefas.length})`;
}

function renderizar() {
  listaEl.innerHTML = '';
  const filtradas = filtroAtual === 'Todos'
    ? tarefas
    : tarefas.filter(t => t.categoria === filtroAtual);

  filtradas.forEach(tarefa => {
    const li = document.createElement('li');
    li.className = 'task-item';

    const label = document.createElement('label');
    label.className = 'task-left';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = tarefa.concluida;
    checkbox.addEventListener('change', () => alternarTarefa(tarefa.id));

    const spanTexto = document.createElement('span');
    spanTexto.className = tarefa.concluida ? 'task-text done' : 'task-text';
    spanTexto.textContent = tarefa.texto;

    label.appendChild(checkbox);
    label.appendChild(spanTexto);

    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = tarefa.categoria;

    const btnDel = document.createElement('button');
    btnDel.type = 'button';
    btnDel.className = 'btn-del';
    btnDel.textContent = '✕';
    btnDel.title = 'Remover item';
    btnDel.addEventListener('click', () => removerTarefa(tarefa.id));

    li.appendChild(label);
    li.appendChild(badge);
    li.appendChild(btnDel);
    listaEl.appendChild(li);
  });

  atualizarProgresso();
}

function alternarTarefa(id) {
  tarefas = tarefas.map(t => t.id === id ? { ...t, concluida: !t.concluida } : t);
  salvarERenderizar();
}

function removerTarefa(id) {
  tarefas = tarefas.filter(t => t.id !== id);
  salvarERenderizar();
}

function adicionarTarefa() {
  const texto = inputNovaTarefa.value.trim();
  if (!texto) {
    inputNovaTarefa.focus();
    return;
  }
  tarefas.push({
    id: Date.now(),
    texto: texto,
    categoria: selectCategoria.value,
    concluida: false
  });
  inputNovaTarefa.value = '';
  salvarERenderizar();
}

document.getElementById('btn-adicionar').addEventListener('click', adicionarTarefa);
inputNovaTarefa.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') adicionarTarefa();
});

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filtroAtual = btn.dataset.filter;
    renderizar();
  });
});

document.getElementById('btn-reset').addEventListener('click', () => {
  if (confirm('Deseja restaurar a lista padrão e limpar todos os campos?')) {
    tarefas = tarefasPadrao.map(t => ({ ...t, concluida: false }));
    inputEquipamento.value = '';
    inputTecnico.value = '';
    inputObservacoes.value = '';
    localStorage.removeItem('ti_equipamento');
    localStorage.removeItem('ti_tecnico');
    localStorage.removeItem('ti_observacoes');
    atualizarDataHora();
    salvarERenderizar();
  }
});

document.getElementById('btn-pdf').addEventListener('click', () => {
  atualizarDataHora();
  window.print();
});

atualizarDataHora();
renderizar();
