let cacheProdutos = [];

async function carregarProdutos() {
  const user = await requireAuth();
  if (!user) return;
  const sb = await getSupabase();
  const { data, error } = await sb
    .from("products")
    .select("*")
    .order("updated_at", { ascending: false });

  if (!error) {
    cacheProdutos = data || [];
    renderProdutos();
  }
}

function renderProdutos() {
  const termo = (document.getElementById("buscador")?.value || "").toLowerCase();
  const lista = document.getElementById("listaProdutos");
  const ps = cacheProdutos.filter((p) => p.nome.toLowerCase().includes(termo));

  if (!ps.length) {
    lista.innerHTML =
      '<div class="empty">Nenhum produto cadastrado.<br><br><a class="button primary" href="produto.html">Cadastrar primeiro produto</a></div>';
    return;
  }

  lista.innerHTML = ps
    .map(
      (p) =>
        `<article class="product"><a href="produto.html?id=${encodeURIComponent(p.id)}">${
          p.imagem
            ? `<img src="${p.imagem}" alt="${esc(p.nome)}">`
            : '<div class="product-placeholder">Sem imagem</div>'
        }<div class="product-body"><h3>${esc(p.nome)}</h3><p>${p.quantidade} peças · ${money(
          p.custo_unitario,
        )} por peça</p><p>Tamanhos: ${esc(
          (p.tamanhos || []).join(", ") || "não informados",
        )}</p></div></a><div class="product-body"><button class="button danger" onclick="event.preventDefault();excluirProduto('${
          p.id
        }')">Excluir</button></div></article>`,
    )
    .join("");
}

function novoProduto() {
  location.href = "produto.html";
}

async function excluirProduto(id) {
  const user = await requireAuth();
  if (!user) return;
  if (!confirm("Excluir este produto?")) return;

  const sb = await getSupabase();
  await sb.from("products").delete().eq("id", id);
  cacheProdutos = cacheProdutos.filter((p) => p.id !== id);
  renderProdutos();
}

async function exportarJSON() {
  const user = await requireAuth();
  if (!user) return;
  const sb = await getSupabase();
  const [pRes, fRes, aRes] = await Promise.all([
    sb.from("products").select("*"),
    sb.from("faccoes").select("*"),
    sb.from("acabamentos").select("*"),
  ]);

  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    products: pRes.data || [],
    faccoes: fRes.data || [],
    acabamentos: aRes.data || [],
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "easytextil-backup.json";
  a.click();
  URL.revokeObjectURL(a.href);
}

document.getElementById("buscador")?.addEventListener("input", renderProdutos);

document.getElementById("arquivoJSON")?.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = async () => {
    try {
      const data = JSON.parse(r.result);
      const user = await requireAuth();
      if (!user) return;
      const sb = await getSupabase();

      if (data.products?.length) {
        const rows = data.products.map((p) => ({
          user_id: user.id,
          nome: p.nome,
          tipo_tamanho: p.tipo_tamanho || p.tipoTamanho || "letras",
          tamanhos: p.tamanhos || [],
          quantidade: Number(p.quantidade || 1),
          custos: p.custos || {},
          total: Number(p.total || 0),
          custo_unitario: Number(p.custo_unitario ?? p.custoUnitario ?? 0),
          imagem: p.imagem || "",
        }));
        await sb.from("products").insert(rows);
      }

      if (data.faccoes?.length) {
        await sb.from("faccoes").insert(
          data.faccoes.map((f) => ({
            user_id: user.id,
            nome: f.nome,
            salario: Number(f.salario || 0),
          })),
        );
      }

      if (data.acabamentos?.length) {
        await sb.from("acabamentos").insert(
          data.acabamentos.map((a) => ({
            user_id: user.id,
            nome: a.nome,
            custo: Number(a.custo || 0),
          })),
        );
      }

      await carregarProdutos();
      alert("Backup importado com sucesso.");
    } catch {
      alert("Arquivo JSON inválido.");
    }
  };
  r.readAsText(file);
});

carregarProdutos();
