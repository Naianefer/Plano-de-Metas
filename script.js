/* script.js - metas com progresso, observação, concluir e filtros */

const STORAGE = "metas_v5";
const form = document.getElementById("form-meta");
const titulo = document.getElementById("titulo");
const categoria = document.getElementById("categoria");
const prioridade = document.getElementById("prioridade");
const semestre = document.getElementById("semestre");
const dataConclusao = document.getElementById("dataConclusao");
const observacao = document.getElementById("observacao");

const lista = document.getElementById("metas-lista");
const buscar = document.getElementById("buscar");
const filtroCategoria = document.getElementById("filtro-categoria");
const filtroSemestre = document.getElementById("filtro-semestre");
const sortBy = document.getElementById("sortBy");
const clearBtn = document.getElementById("clearBtn");

let metas = JSON.parse(localStorage.getItem(STORAGE) || "[]");

// === Funções auxiliares ===
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
function save() {
  localStorage.setItem(STORAGE, JSON.stringify(metas));
}
function iconFor(cat) {
  switch (cat) {
    case "Pessoal": return "❤️";
    case "Profissional": return "💼";
    case "Financeira": return "💰";
    case "Aprendizado": return "📚";
    default: return "🔖";
  }
}

// === Adicionar nova meta ===
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!titulo.value.trim() || !categoria.value) {
    alert("Preencha pelo menos o título e a categoria da meta.");
    return;
  }

  const novaMeta = {
    id: uid(),
    titulo: titulo.value.trim(),
    categoria: categoria.value,
    prioridade: prioridade.value || "",
    semestre: semestre.value || "",
    dataConclusao: dataConclusao.value || "",
    observacao: observacao.value.trim() || "",
    progresso: 0,
    createdAt: new Date().toISOString(),
    concluida: false
  };

  metas.unshift(novaMeta);
  save();
  render();
  form.reset();
});

// === Marcar como concluída ===
function toggleConcluida(id) {
  const idx = metas.findIndex((m) => String(m.id) === String(id));
  if (idx === -1) return;
  metas[idx].concluida = !metas[idx].concluida;
  save();
  render();
}

// === Editar título ===
function editTitle(id) {
  const idx = metas.findIndex((m) => String(m.id) === String(id));
  if (idx === -1) return;
  const meta = metas[idx];
  const novoTitulo = prompt("Editar título da meta:", meta.titulo);
  if (novoTitulo === null) return;
  const trimmed = novoTitulo.trim();
  if (trimmed === "") return alert("O título não pode ficar vazio.");
  metas[idx].titulo = trimmed;
  save();
  render();
}

// === Renderizar metas ===
function render() {
  lista.innerHTML = "";

  const q = buscar.value.trim().toLowerCase();
  const fc = filtroCategoria.value;
  const fs = filtroSemestre.value;

  let items = metas.slice().filter((it) => {
    const matchQ =
      it.titulo.toLowerCase().includes(q) ||
      (it.observacao && it.observacao.toLowerCase().includes(q));
    const matchC = fc ? it.categoria === fc : true;
    const matchS = fs ? it.semestre === fs : true;
    return matchQ && matchC && matchS;
  });

  // Ordenação
  const s = sortBy.value;
  if (s === "priority") {
    const order = { Alta: 0, Média: 1, Baixa: 2, "": 3 };
    items.sort(
      (a, b) => (order[a.prioridade] || 3) - (order[b.prioridade] || 3)
    );
  } else if (s === "progress") {
    items.sort((a, b) => b.progresso - a.progresso);
  } else {
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  const emptyMsg = document.getElementById("empty");
  if (items.length === 0) {
    emptyMsg.style.display = "block";
    return;
  } else {
    emptyMsg.style.display = "none";
  }

  items.forEach((it) => {
    const li = document.createElement("li");
    li.className = "meta-item";
    if (it.prioridade === "Alta") li.classList.add("prioridade-alta");
    if (it.prioridade === "Média") li.classList.add("prioridade-media");
    if (it.prioridade === "Baixa") li.classList.add("prioridade-baixa");
    if (it.concluida) li.classList.add("meta-concluida");

    // === Estrutura ===
    const left = document.createElement("div");
    left.className = "meta-left";

    // Cabeçalho
    const head = document.createElement("div");
    head.className = "meta-head";

    const title = document.createElement("strong");
    title.textContent = it.titulo;

    const rightHead = document.createElement("div");
    rightHead.style.display = "flex";
    rightHead.style.gap = "8px";

    const catTag = document.createElement("span");
    catTag.className = `categoria-tag categoria-${it.categoria.toLowerCase()}`;
    catTag.textContent = `${iconFor(it.categoria)} ${it.categoria}`;

    const prio = document.createElement("span");
    prio.className = "prio-pill";
    if (it.prioridade === "Alta") prio.classList.add("prio-alta");
    if (it.prioridade === "Média") prio.classList.add("prio-media");
    if (it.prioridade === "Baixa") prio.classList.add("prio-baixa");
    prio.textContent = it.prioridade || "—";

    rightHead.append(catTag, prio);
    head.append(title, rightHead);

    // Subdetalhes
    const sub = document.createElement("div");
    sub.className = "meta-sub";

    const detalhes = document.createElement("div");
    detalhes.className = "meta-detalhes";
    if (it.semestre) {
      const sEl = document.createElement("span");
      sEl.textContent = `⏳ ${it.semestre}`;
      detalhes.appendChild(sEl);
    }
    if (it.dataConclusao) {
      const d = new Date(it.dataConclusao);
      if (!isNaN(d)) {
        const dEl = document.createElement("span");
        dEl.textContent = `📅 ${d.toLocaleDateString("pt-BR")}`;
        detalhes.appendChild(dEl);
      }
    }
    sub.appendChild(detalhes);

    left.append(head, sub);

    // Progresso
    const progRow = document.createElement("div");
    progRow.className = "progresso-row";

    const progContainer = document.createElement("div");
    progContainer.className = "progresso-container";

    const progBar = document.createElement("div");
    progBar.className = "progresso-barra";
    progBar.style.width = `${it.progresso}%`;
    progContainer.appendChild(progBar);

    const progMeta = document.createElement("div");
    progMeta.className = "progresso-meta";
    const progText = document.createElement("div");
    progText.textContent = `${it.progresso}%`;

    const editProg = document.createElement("button");
    editProg.className = "editar-progresso";
    editProg.type = "button";
    editProg.textContent = "Editar";
    editProg.addEventListener("click", () => {
      const nv = prompt("Progresso (0-100):", String(it.progresso));
      if (nv === null) return;
      const p = parseInt(nv);
      if (isNaN(p)) return alert("Valor inválido");
      it.progresso = Math.max(0, Math.min(100, p));
      save();
      render();
    });

    progMeta.append(progText, editProg);
    progRow.append(progContainer, progMeta);
    left.appendChild(progRow);

    // Observação
    const obsRow = document.createElement("div");
    obsRow.className = "obs-row";

    const obsText = document.createElement("div");
    obsText.className = "obs-text";
    obsText.contentEditable = true;
    obsText.innerText =
      it.observacao || "Clique aqui para adicionar observação...";
    obsText.addEventListener("focus", () => {
      if (
        obsText.innerText.trim() === "Clique aqui para adicionar observação..."
      )
        obsText.innerText = "";
    });
    obsText.addEventListener("blur", () => {
      const t = obsText.innerText.trim();
      const idx = metas.findIndex((m) => m.id === it.id);
      if (idx >= 0) {
        metas[idx].observacao =
          t === "" || t === "Clique aqui para adicionar observação..." ? "" : t;
        save();
      }
    });

    obsRow.appendChild(obsText);
    left.appendChild(obsRow);

    // Ações
    const actions = document.createElement("div");
    actions.className = "meta-actions";

    const btnDone = document.createElement("button");
    btnDone.title = "Marcar concluída";
    btnDone.textContent = "✅";
    btnDone.type = "button";
    btnDone.addEventListener("click", () => toggleConcluida(it.id));

    const btnEdit = document.createElement("button");
    btnEdit.title = "Editar título";
    btnEdit.textContent = "✏️";
    btnEdit.type = "button";
    btnEdit.addEventListener("click", () => editTitle(it.id));

    const btnDel = document.createElement("button");
    btnDel.title = "Excluir meta";
    btnDel.textContent = "🗑️";
    btnDel.type = "button";
    btnDel.addEventListener("click", () => {
      if (confirm("Excluir meta?")) {
        metas = metas.filter((m) => m.id !== it.id);
        save();
        render();
      }
    });

    actions.append(btnDone, btnEdit, btnDel);
    li.append(left, actions);
    lista.appendChild(li);
  });
}

// === Filtros e botões ===
buscar.addEventListener("input", render);
filtroCategoria.addEventListener("change", render);
filtroSemestre.addEventListener("change", render);
sortBy.addEventListener("change", render);

clearBtn.addEventListener("click", () => {
  if (confirm("Tem certeza que deseja limpar todas as metas?")) {
    metas = [];
    save();
    render();
  }
});

// === Inicialização ===
render();
