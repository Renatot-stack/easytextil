async function renderAcabamentos() {
  const user = await requireAuth();
  if (!user) return;

  const sb = await getSupabase();
  const { data } = await sb
    .from("acabamentos")
    .select("*")
    .order("created_at", { ascending: false });

  const el = document.getElementById("listaAcabamentos");
  const items = data || [];
  el.innerHTML = items.length
    ? items
        .map(
          (a) =>
            `<div class="list-item"><div><b>${esc(a.nome)}</b><div class="muted">Custo do lote: ${money(a.custo)}</div></div><button class="button danger" onclick="removerAcabamento('${a.id}')">Excluir</button></div>`,
        )
        .join("")
    : '<div class="empty">Nenhum acabamento cadastrado.</div>';
}

async function removerAcabamento(id) {
  const user = await requireAuth();
  if (!user) return;

  const sb = await getSupabase();
  await sb.from("acabamentos").delete().eq("id", id);
  renderAcabamentos();
}

document.getElementById("acabamentoForm").onsubmit = async (e) => {
  e.preventDefault();
  const user = await requireAuth();
  if (!user) return;

  const sb = await getSupabase();

  await sb.from("acabamentos").insert({
    user_id: user.id,
    nome: document.getElementById("acabamentoNome").value.trim(),
    custo: Number(document.getElementById("acabamentoCusto").value),
  });

  e.target.reset();
  renderAcabamentos();
};

renderAcabamentos();
