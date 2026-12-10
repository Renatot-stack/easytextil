const costFields = [
  ["tecido", "Tecido"],
  ["aviamentos", "Aviamentos"],
  ["salarios", "Salários dos funcionários"],
  ["energia", "Conta de luz"],
  ["agua", "Conta de água"],
  ["aluguel", "Aluguel"],
  ["manutencao", "Manutenção de máquinas"],
  ["embalagens", "Embalagens"],
  ["transporte", "Transporte / frete"],
  ["outros", "Outros custos"],
];

document.getElementById("custos").innerHTML = costFields
  .map(
    ([id, label]) =>
      `<label>${label} (R$)<input type="number" id="${id}" min="0" step=".01" value="0"></label>`,
  )
  .join("");

const sizes = {
  letras: ["PP", "P", "M", "G", "GG"],
  numeros: ["34", "36", "38", "40", "42", "44", "46", "48", "50"],
  idade: [
    "0-3 meses",
    "3-6 meses",
    "6-12 meses",
    "1 ano",
    "2 anos",
    "3 anos",
    "4 anos",
    "5 anos",
    "6 anos",
    "7 anos",
    "8 anos",
    "9 anos",
    "10 anos",
    "11 anos",
    "12 anos",
  ],
};

let selected = [];

function renderSizes() {
  const type = document.getElementById("tipoTamanho").value;
  const box = document.getElementById("opcoesTamanho");
  box.innerHTML = sizes[type]
    .map(
      (s) =>
        `<button type="button" class="chip ${selected.includes(s) ? "active" : ""}" data-size="${s}">${s}</button>`,
    )
    .join("");
  box.querySelectorAll(".chip").forEach(
    (b) =>
      (b.onclick = () => {
        selected.includes(b.dataset.size)
          ? (selected = selected.filter((x) => x !== b.dataset.size))
          : selected.push(b.dataset.size);
        renderSizes();
      }),
  );
}

document.getElementById("tipoTamanho").onchange = () => {
  selected = [];
  renderSizes();
};
renderSizes();

const area = document.getElementById("areaImagem"),
  fileInput = document.getElementById("inputImagem");
let imagem = "";

area.onclick = () => fileInput.click();
["dragover"].forEach((e) =>
  area.addEventListener(e, (x) => {
    x.preventDefault();
  }),
);
area.addEventListener("drop", (e) => {
  e.preventDefault();
  if (e.dataTransfer.files[0]) readImage(e.dataTransfer.files[0]);
});
fileInput.onchange = (e) => {
  if (e.target.files[0]) readImage(e.target.files[0]);
};

function readImage(file) {
  if (file.size > 2 * 1024 * 1024) {
    alert("Use uma imagem de até 2 MB.");
    return;
  }
  const r = new FileReader();
  r.onload = () => {
    imagem = r.result;
    area.innerHTML = `<img src="${imagem}" alt="Prévia do modelo">`;
    area.appendChild(fileInput);
  };
  r.readAsDataURL(file);
}

const params = new URLSearchParams(location.search),
  editId = params.get("id");

async function initProduto() {
  const user = await requireAuth();
  if (!user) return;
  if (!editId) return;

  const sb = await getSupabase();
  const { data: p } = await sb
    .from("products")
    .select("*")
    .eq("id", editId)
    .single();
  if (!p) return;

  document.getElementById("titulo").textContent = "Editar produto";
  document.getElementById("nome").value = p.nome;
  document.getElementById("quantidade").value = p.quantidade;
  document.getElementById("tipoTamanho").value = p.tipo_tamanho || "letras";
  selected = p.tamanhos || [];
  renderSizes();
  imagem = p.imagem || "";
  if (imagem) area.innerHTML = `<img src="${imagem}" alt="Prévia do modelo">`;
  for (const [id] of costFields) {
    document.getElementById(id).value = p.custos?.[id] ?? 0;
  }
}

initProduto();

document.getElementById("produtoForm").onsubmit = async (e) => {
  e.preventDefault();
  const user = await requireAuth();
  if (!user) return;

  const quantidade = Number(document.getElementById("quantidade").value);
  if (quantidade <= 0) {
    alert("Informe uma quantidade válida.");
    return;
  }

  const custos = {};
  let total = 0;
  for (const [id] of costFields) {
    custos[id] = Number(document.getElementById(id).value || 0);
    total += custos[id];
  }

  const sb = await getSupabase();

  const payload = {
    user_id: user.id,
    nome: document.getElementById("nome").value.trim(),
    tipo_tamanho: document.getElementById("tipoTamanho").value,
    tamanhos: selected,
    quantidade,
    custos,
    total,
    custo_unitario: total / quantidade,
    imagem,
    updated_at: new Date().toISOString(),
  };

  if (!payload.nome) {
    alert("Informe o nome da peça.");
    return;
  }

  let res;
  if (editId) {
    res = await sb.from("products").update(payload).eq("id", editId);
  } else {
    res = await sb.from("products").insert(payload);
  }

  if (res.error) {
    alert("Erro ao salvar no banco: " + res.error.message);
    return;
  }

  document.getElementById("resultado").innerHTML =
    `Custo total do lote: <b>${money(total)}</b><br><br>Preço mínimo por peça, sem prejuízo e sem margem de lucro:<br><strong>${money(payload.custo_unitario)}</strong>`;
  setTimeout(() => (location.href = "index.html"), 700);
};
