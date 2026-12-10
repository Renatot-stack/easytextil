async function renderFaccoes() {
  const user = await requireAuth();
  if (!user) return;

  const sb = await getSupabase();
  const { data } = await sb
    .from("faccoes")
    .select("*")
    .order("created_at", { ascending: false });

  const el = document.getElementById("listaFaccoes");
  const items = data || [];
  el.innerHTML = items.length
    ? items
        .map(
          (f) =>
            `<div class="list-item"><div><b>${esc(f.nome)}</b><div class="muted">Salário total: ${money(f.salario)}</div></div><button class="button danger" onclick="removerFaccao('${f.id}')">Excluir</button></div>`,
        )
        .join("")
    : '<div class="empty">Nenhuma facção cadastrada.</div>';
}

async function removerFaccao(id) {
  const user = await requireAuth();
  if (!user) return;

  const sb = await getSupabase();
  await sb.from("faccoes").delete().eq("id", id);
  renderFaccoes();
}

document.getElementById("faccaoForm").onsubmit = async (e) => {
  e.preventDefault();
  const user = await requireAuth();
  if (!user) return;

  const sb = await getSupabase();

  await sb.from("faccoes").insert({
    user_id: user.id,
    nome: document.getElementById("faccaoNome").value.trim(),
    salario: Number(document.getElementById("faccaoSalario").value),
  });

  e.target.reset();
  renderFaccoes();
};

renderFaccoes();
