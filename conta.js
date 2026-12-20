/* Vade Mecum OAB — contas de usuário (login, verificação de e-mail) e banco de dados (Firebase).
   Usado quando a plataforma roda fora do Claude (ex.: GitHub Pages).
   A configuração abaixo é pública por natureza: quem protege os dados são as regras do Firestore (firestore.rules). */
(function(){
"use strict";
const FB_VER = "13.5.1";
const FB_CFG = {
  apiKey: "AIzaSyA6tGuvS4iXPip-so4_efrxS7TPMSJPqqQ",
  authDomain: "vade-mecum-oab.firebaseapp.com",
  projectId: "vade-mecum-oab",
  storageBucket: "vade-mecum-oab.firebasestorage.app",
  messagingSenderId: "574614240090",
  appId: "1:574614240090:web:7c0dc7dcb428e2da3f1163"
};
const OWNERS = ["matheusfelipe@unitins.br"]; /* acesso ao painel do projeto (dados de uso) */

const CONTA = window.CONTA = { ativo: false, perfis: {}, onPerfis: null, user: null };
if (!FB_CFG) return;
CONTA.ativo = true;

const e = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MSG = {
  "auth/email-already-in-use": "Este e-mail já tem conta. Use a aba Entrar.",
  "auth/invalid-email": "E-mail inválido.",
  "auth/invalid-credential": "E-mail ou senha incorretos.",
  "auth/wrong-password": "E-mail ou senha incorretos.",
  "auth/user-not-found": "E-mail ou senha incorretos.",
  "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
  "auth/missing-password": "Digite a senha.",
  "auth/too-many-requests": "Muitas tentativas. Aguarde alguns minutos e tente de novo.",
  "auth/network-request-failed": "Sem conexão. Verifique a internet e tente de novo."
};
const msg = err => MSG[err && err.code] || "Não foi possível concluir. Tente de novo.";

/* ---------- tela de acesso ---------- */
const css = `
#acc{position:fixed;inset:0;z-index:9999;background:#990000;display:grid;place-items:center;padding:20px;overflow:auto;font-family:Raleway,system-ui,sans-serif}
#acc .box{background:#fff;color:#121317;width:min(420px,100%);border-radius:10px;padding:28px 26px;box-shadow:0 20px 60px rgba(0,0,0,.35);border-top:6px solid #EA2700}
#acc img{display:block;width:100%;max-width:300px;margin:0 auto 18px}
#acc h1{font-family:"Palatino Linotype","Book Antiqua",Palatino,Georgia,serif;font-size:26px;margin:0 0 4px;text-align:center;color:#990000}
#acc .sub{text-align:center;color:#61636b;font-size:14px;margin:0 0 18px}
#acc .tabs{display:flex;gap:6px;margin-bottom:16px}
#acc .tabs button{flex:1;text-align:center;justify-content:center;padding:9px;border:1px solid #e6e3dd;background:#f7f6f3;border-radius:6px;font:inherit;font-weight:600;cursor:pointer;color:#61636b}
#acc .tabs button.on{background:#990000;border-color:#990000;color:#fff}
#acc label{display:block;font-size:13px;font-weight:600;margin:10px 0 4px}
#acc input{width:100%;padding:11px 12px;border:1px solid #d8d4cc;border-radius:6px;font:inherit;font-size:15px;background:#fff;color:#121317}
#acc input:focus{outline:2px solid #990000;outline-offset:0;border-color:#990000}
#acc .go{width:100%;text-align:center;justify-content:center;margin-top:16px;padding:12px;border:0;border-radius:6px;background:#990000;color:#fff;font:inherit;font-weight:700;font-size:15px;cursor:pointer}
#acc .go:disabled{opacity:.6;cursor:wait}
#acc .lnk{background:none;border:0;color:#990000;font:inherit;font-size:13px;text-decoration:underline;cursor:pointer;padding:0;margin-top:12px}
#acc .err{color:#b42318;font-size:13px;min-height:18px;margin-top:10px}
#acc .ok{color:#1f7a4c;font-size:13px;min-height:18px;margin-top:10px}
#acc .note{font-size:12px;color:#61636b;margin-top:14px;line-height:1.45}
#acc .hint{font-size:12px;color:#61636b;margin-top:4px}
.conta-foot{margin-top:10px;font-size:12px;line-height:1.4}
.conta-foot button{background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;padding:0;font:inherit}`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

let box = null;
function shell(inner){
  if (!box){ box = document.createElement("div"); box.id = "acc"; box.setAttribute("role","dialog"); box.setAttribute("aria-modal","true"); document.body.appendChild(box); }
  box.innerHTML = `<div class="box"><img src="ladpog-light.png" alt="LADPOG — Liga Acadêmica de Direito Privado Orlando Gomes"><h1>Vade Mecum OAB</h1>${inner}</div>`;
}
function fechar(){ if (box){ box.remove(); box = null; } }

/* ---------- Firebase ---------- */
let A, F, auth, fs;
async function carregar(){
  const base = `https://www.gstatic.com/firebasejs/${FB_VER}/`;
  const [appM, authM, fsM] = await Promise.all([import(base+"firebase-app.js"), import(base+"firebase-auth.js"), import(base+"firebase-firestore.js")]);
  const app = appM.initializeApp(FB_CFG);
  A = authM; F = fsM;
  auth = A.getAuth(app); auth.languageCode = "pt-BR";
  fs = F.initializeFirestore(app, { ignoreUndefinedProperties: true });
}
/* o link do e-mail leva direto à página própria (acao.html), com a identidade da LADPOG */
const voltar = () => ({ url: new URL("acao.html", location.href).href, handleCodeInApp: true });

function telaLogin(modo, aviso){
  const cad = modo === "cad";
  shell(`<p class="sub">${cad ? "Crie sua conta gratuita" : "Entre para continuar de onde parou"}</p>
  <div class="tabs"><button type="button" data-m="ent" class="${cad?"":"on"}">Entrar</button><button type="button" data-m="cad" class="${cad?"on":""}">Criar conta</button></div>
  <form id="accF" novalidate>
    ${cad ? `<label for="accN">Como quer aparecer no ranking</label><input id="accN" maxlength="30" autocomplete="nickname" placeholder="Ex.: Ana R." required><div class="hint">Apelido público. Seu e-mail nunca aparece.</div>` : ""}
    <label for="accE">E-mail</label><input id="accE" type="email" autocomplete="email" required>
    <label for="accP">Senha</label><input id="accP" type="password" minlength="6" autocomplete="${cad?"new-password":"current-password"}" required>
    ${cad ? `<div class="hint">Pelo menos 6 caracteres.</div>` : ""}
    <button class="go" type="submit">${cad ? "Criar conta" : "Entrar"}</button>
    <div class="err" id="accX" role="alert"></div><div class="ok" id="accO">${e(aviso||"")}</div>
  </form>
  ${cad ? "" : `<button class="lnk" type="button" id="accR">Esqueci minha senha</button>`}
  <p class="note">Seu progresso fica salvo na sua conta e você pode estudar em qualquer aparelho. Guardamos só o apelido, o e-mail e o seu progresso de estudo; o ranking mostra apenas o apelido e os números de desempenho.</p>`);
  box.querySelectorAll("[data-m]").forEach(b => b.onclick = () => telaLogin(b.dataset.m));
  const f = box.querySelector("#accF"), X = box.querySelector("#accX"), go = f.querySelector(".go");
  f.onsubmit = async ev => {
    ev.preventDefault(); X.textContent = "";
    const em = f.querySelector("#accE").value.trim(), pw = f.querySelector("#accP").value;
    const ap = cad ? f.querySelector("#accN").value.trim() : "";
    if (cad && ap.length < 2){ X.textContent = "Escolha um apelido com pelo menos 2 letras."; return; }
    go.disabled = true;
    try {
      if (cad){
        const c = await A.createUserWithEmailAndPassword(auth, em, pw);
        await A.updateProfile(c.user, { displayName: ap });
        try { localStorage.setItem("vmoabApelido", ap); } catch(_){}
        await A.sendEmailVerification(c.user, voltar());
      } else {
        await A.signInWithEmailAndPassword(auth, em, pw);
      }
    } catch(err){ X.textContent = msg(err); go.disabled = false; }
  };
  const R = box.querySelector("#accR");
  if (R) R.onclick = async () => {
    const em = box.querySelector("#accE").value.trim();
    if (!em){ X.textContent = "Digite seu e-mail acima e clique de novo em Esqueci minha senha."; return; }
    try { await A.sendPasswordResetEmail(auth, em, voltar()); box.querySelector("#accO").textContent = "Se houver conta com esse e-mail, enviamos um link para criar uma nova senha."; X.textContent = ""; }
    catch(err){ X.textContent = msg(err); }
  };
}

let poll = null;
function telaVerificar(u){
  shell(`<p class="sub">Falta só confirmar seu e-mail</p>
  <p style="font-size:15px;line-height:1.5">Enviamos um link de confirmação para <b>${e(u.email)}</b>. Abra o e-mail, clique no link e volte aqui: a plataforma abre sozinha.</p>
  <p class="note">Não chegou? Olhe a caixa de spam ou lixo eletrônico.</p>
  <button class="go" type="button" id="accV">Já confirmei</button>
  <div class="err" id="accX" role="alert"></div><div class="ok" id="accO"></div>
  <button class="lnk" type="button" id="accS">Reenviar e-mail</button> &nbsp; <button class="lnk" type="button" id="accL">Usar outra conta</button>`);
  const X = box.querySelector("#accX"), O = box.querySelector("#accO");
  const checar = async manual => {
    try { await u.reload(); } catch(_){}
    if (auth.currentUser && auth.currentUser.emailVerified){ clearInterval(poll); await auth.currentUser.getIdToken(true); pronto(auth.currentUser); }
    else if (manual){ X.textContent = "Ainda não identificamos a confirmação. Clique no link do e-mail e tente de novo."; }
  };
  box.querySelector("#accV").onclick = () => checar(true);
  box.querySelector("#accS").onclick = async () => { try { await A.sendEmailVerification(u, voltar()); O.textContent = "E-mail reenviado."; X.textContent = ""; } catch(err){ X.textContent = msg(err); } };
  box.querySelector("#accL").onclick = () => { clearInterval(poll); A.signOut(auth); };
  clearInterval(poll); poll = setInterval(() => checar(false), 5000);
}

/* ---------- adaptador com a mesma interface do banco usado na versão no Claude ---------- */
function adaptador(){
  const emJson = p => /^(data|uso)\//.test(p);
  const dec = v => (v && typeof v.json === "string") ? JSON.parse(v.json) : v;
  const snap = s => ({ exists: s.exists(), data: () => dec(s.data()) });
  const lista = s => ({ docs: s.docs.map(x => ({ id: x.id, data: () => dec(x.data()) })) });
  return {
    doc: p => { const r = F.doc(fs, p); return { get: async () => snap(await F.getDoc(r)), set: v => F.setDoc(r, emJson(p) ? { json: JSON.stringify(v), u: Date.now() } : v), delete: () => F.deleteDoc(r) }; },
    collection: n => { const c = F.collection(fs, n); return { get: async () => lista(await F.getDocs(c)), onSnapshot: (cb, er) => F.onSnapshot(c, s => cb(lista(s)), er) }; }
  };
}

let resolver = null, iniciado = false;
async function pronto(u){
  if (iniciado) return; iniciado = true;
  CONTA.user = u;
  /* garante que o token já traga o e-mail confirmado (exigido pelas regras do banco) */
  try { await u.getIdToken(true); } catch(_){}
  const pref = F.doc(fs, "perfis/" + u.uid);
  try {
    const p = await F.getDoc(pref);
    if (!p.exists()){
      let ap = u.displayName || ""; try { ap = ap || localStorage.getItem("vmoabApelido") || ""; } catch(_){}
      await F.setDoc(pref, { apelido: (ap || "Estudante").slice(0, 30), criado: Date.now() });
    }
  } catch(_){}
  F.onSnapshot(F.collection(fs, "perfis"), s => {
    const m = {}; s.docs.forEach(d => { const v = d.data(); m[d.id] = { name: v.apelido || "Estudante" }; });
    CONTA.perfis = m; if (CONTA.onPerfis) CONTA.onPerfis(m);
  }, () => {});
  rodape();
  fechar();
  resolver({
    d: adaptador(),
    u: {
      id: async () => u.uid,
      profiles: async ids => { const o = {}; ids.forEach(i => { if (CONTA.perfis[i]) o[i] = CONTA.perfis[i]; }); return o; },
      isOwner: async () => OWNERS.includes(String(u.email || "").toLowerCase())
    }
  });
}

function rodape(){
  const s = document.getElementById("sync"); if (!s) return;
  let el = document.getElementById("contaFoot");
  if (!el){ el = document.createElement("div"); el.id = "contaFoot"; el.className = "conta-foot"; s.after(el); }
  const nm = (CONTA.perfis[CONTA.user.uid] && CONTA.perfis[CONTA.user.uid].name) || CONTA.user.displayName || "Estudante";
  el.innerHTML = `Conectado como <b>${e(nm)}</b><br><button type="button" id="contaSair">Sair</button>`;
  el.querySelector("#contaSair").onclick = CONTA.sair;
}

CONTA.apelido = async ap => {
  ap = String(ap || "").trim().slice(0, 30);
  if (ap.length < 2) throw new Error("curto");
  await F.setDoc(F.doc(fs, "perfis/" + CONTA.user.uid), { apelido: ap }, { merge: true });
  try { await A.updateProfile(CONTA.user, { displayName: ap }); } catch(_){}
  rodape();
};
CONTA.sair = async () => {
  try { if (typeof window.flushAgora === "function") await window.flushAgora(); } catch(_){}
  try { localStorage.removeItem("vmoab"); localStorage.removeItem("vmoabApelido"); } catch(_){}
  await A.signOut(auth);
  location.reload();
};

/* inicia: resolve com {d,u} quando houver usuário com e-mail confirmado */
CONTA.iniciar = () => new Promise(async res => {
  resolver = res;
  shell(`<p class="sub">Carregando…</p>`);
  try { await carregar(); }
  catch(_){ shell(`<p class="sub">Não foi possível carregar o sistema de contas. Verifique a internet e recarregue a página.</p>`); return; }
  A.onAuthStateChanged(auth, u => {
    if (iniciado){ if (!u) location.reload(); return; }
    if (!u) telaLogin("ent");
    else if (!u.emailVerified) telaVerificar(u);
    else pronto(u);
  });
});
})();
