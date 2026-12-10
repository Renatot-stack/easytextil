const form = document.getElementById("cadastro");
form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const empresa = form.empresa.value.trim();
  const email = form.email.value.trim().toLowerCase();
  const senha = form.senha.value;
  const msg = document.getElementById("mensagem");

  msg.textContent = "Criando conta...";
  msg.className = "message";

  const sb = await getSupabase();
  const { data, error } = await sb.auth.signUp({ email, password: senha });

  if (error) {
    msg.textContent =
      error.message === "User already registered"
        ? "Este e-mail já está cadastrado."
        : "Erro ao cadastrar: " + error.message;
    msg.className = "message danger";
    return;
  }

  if (data.user) {
    await sb.from("profiles").insert({ id: data.user.id, empresa });
    location.replace("dashboard.html");
  }
});
