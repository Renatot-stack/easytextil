const SUPABASE_URL = "https://clrqlzgiwaulluvamhce.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "sb_publishable_mcs33HWlrc5YWVtQHrXHQg_0LwLIIWL";

const _path = location.pathname.replace(/\/$/, "");
const _isPublicPage =
  _path.endsWith("/login.html") ||
  _path.endsWith("/login") ||
  _path.endsWith("/cadastro.html") ||
  _path.endsWith("/cadastro");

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
    script.src = ["https://cdn.jsdelivr", ".net/npm/@supabase/supabase-js@2"].join("");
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

    document.documentElement.style.visibility = "visible";
    return session?.user || null;
  } catch (err) {
    console.error("Erro na autenticação:", err);
    document.documentElement.style.visibility = "visible";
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
