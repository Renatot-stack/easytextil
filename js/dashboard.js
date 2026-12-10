(async function initDashboard() {
  const user = await requireAuth();
  if (!user) return;
  const sb = await getSupabase();

  const [profileRes, prodRes, facRes, acabRes] = await Promise.all([
    sb.from("profiles").select("empresa").eq("id", user.id).single(),
    sb.from("products").select("id", { count: "exact", head: true }),
    sb.from("faccoes").select("id", { count: "exact", head: true }),
    sb.from("acabamentos").select("id", { count: "exact", head: true }),
  ]);

  const empresa = profileRes.data?.empresa || user.email;
  document.getElementById("empresaTop").textContent = empresa;
  document.getElementById("boasVindas").textContent =
    `Olá, ${empresa}. Aqui está um resumo da sua instalação.`;
  document.getElementById("totalProdutos").textContent = prodRes.count ?? 0;
  document.getElementById("totalFaccoes").textContent = facRes.count ?? 0;
  document.getElementById("totalAcabamentos").textContent = acabRes.count ?? 0;
})();
