const SUPABASE_URL = "https://clrqlzgiwaulluvamhce.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "sb_publishable_mcs33HWlrc5YWVtQHrXHQg_0LwLIIWL";

const _isPublicPage =
  location.pathname.endsWith("login.html") ||
  location.pathname.endsWith("cadastro.html");

// Oculta o conteúdo imediatamente em páginas protegidas até validar o login
if (!_isPublicPage) {
  document.documentElement.style.visibility = "hidden";
}

let _sb = null;

function getSupabase() {
  return new Promise((resolve, reject) => {
    if (_sb) return resolve(_sb);
    const init = () => {
      _sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      resolve(_sb);
    };
    if (window.supabase) return init();
    const script = document.createElement("script");
    script.src = "https://jsdelivr.net";
    script.onload = init;
    script.onerror = () => reject(new Error("Falha ao carregar SDK do Supabase."));
    document.head.appendChild(script);
  });
}

async function requireAuth() {
  try {
    const sb = await getSupabase();
    const {
      data: { session },
    } = await sb.auth.getSession();

    if (!session && !_isPublicPage) {
      location.replace("login.html");
      return null;
    }

    if (session && _isPublicPage) {
      location.replace("dashboard.html");
      return session.user;
    }

    // Libera a exibição da página apenas após confirmar a sessão
    document.documentElement.style.visibility = "visible";
    return session?.user || null;
  } catch (err) {
    console.error(err);
    if (!_isPublicPage) {
      location.replace("login.html");
    }
    return null;
  }
}

async function logout() {
  const sb = await getSupabase();
  await sb.auth.signOut();
  location.replace("login.html");
}

function money(v) {
  return Number(v || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function esc(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[c],
  );
}

requireAuth();
