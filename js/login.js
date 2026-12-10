const form = document.getElementById("login");
form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = form.email.value.trim().toLowerCase();
  const senha = form.senha.value;
  const msg = document.getElementById("mensagem");

  msg.textContent = "Entrando...";
  msg.className = "message";

  const sb = await getSupabase();
  const { error } = await sb.auth.signInWithPassword({ email, password: senha });

  if (error) {
    msg.textContent = "E-mail ou senha inválidos.";
    msg.className = "message danger";
    return;
  }

  location.replace("dashboard.html");
});
