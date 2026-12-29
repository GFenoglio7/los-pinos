// Pedido por WhatsApp, menú y contador. No guarda ni manda datos a ningún servidor:
// el pedido queda en el navegador y sale por el WhatsApp de quien lo arma.
(function () {
  const WA = "https://wa.me/5492804971155?text=";
  const HOLA = "Hola Los Pinos, vengo de la página web. ";
  const CLAVE = "pedido_los_pinos";
  const $ = (s, r = document) => [...r.querySelectorAll(s)];

  let pedido = {};
  try { pedido = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(pedido)); } catch {} };

  $("[data-wa]").forEach((a) => {
    a.href = WA + encodeURIComponent(HOLA + a.dataset.wa);
    a.target = "_blank";
    a.rel = "noopener";
  });

  const btn = document.querySelector(".menu-btn");
  const menu = document.getElementById("menu");
  btn.addEventListener("click", () => {
    btn.setAttribute("aria-expanded", String(menu.classList.toggle("abierto")));
  });
  const actual = location.pathname;
  $("a", menu).forEach((a) => a.pathname === actual && a.setAttribute("aria-current", "page"));

  function poner(nombre, n) {
    n = Math.max(0, Math.min(9999, Math.floor(Number(n)) || 0));
    if (n) pedido[nombre] = n; else delete pedido[nombre];
    guardar();
    pintar();
  }

  function pintar() {
    const items = Object.entries(pedido);
    $(".cuenta").forEach((c) => { c.hidden = !items.length; c.textContent = items.length; });
    $(".fila[data-p]").forEach((f) => { f.querySelector("input").value = pedido[f.dataset.p] || 0; });
    $("[data-add]").forEach((b) => {
      b.textContent = pedido[b.dataset.add] ? "En tu pedido: " + pedido[b.dataset.add] + ". Sumar otro" : "Sumar al pedido";
    });
    const lista = document.getElementById("lista");
    if (!lista) return;
    lista.replaceChildren(...items.map(([p, n]) => {
      const li = document.createElement("li");
      const a = document.createElement("span"); a.textContent = p;
      const b = document.createElement("b"); b.textContent = n;
      li.append(a, b);
      return li;
    }));
    document.getElementById("vacio").hidden = items.length > 0;
    if (items.length) document.getElementById("error").hidden = true;
  }

  $(".fila[data-p]").forEach((f) => {
    const p = f.dataset.p;
    const d = document.createElement("div");
    d.className = "paso";
    const boton = (t, paso, etiqueta) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = t;
      b.setAttribute("aria-label", etiqueta + " " + p);
      b.addEventListener("click", () => poner(p, (pedido[p] || 0) + paso));
      return b;
    };
    const i = document.createElement("input");
    i.type = "number"; i.min = 0; i.inputMode = "numeric";
    i.setAttribute("aria-label", "Cantidad de " + p);
    i.addEventListener("change", () => poner(p, i.value));
    i.addEventListener("focus", () => i.select());
    d.append(boton("−", -1, "Quitar"), i, boton("+", 1, "Sumar"));
    f.append(d);
  });
  $("[data-add]").forEach((b) => b.addEventListener("click", () => poner(b.dataset.add, (pedido[b.dataset.add] || 0) + 1)));

  const form = document.getElementById("form-pedido");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    const items = Object.entries(pedido);
    if (!items.length) { document.getElementById("error").hidden = false; return; }
    const v = (n) => form.elements[n].value.trim();
    let t = HOLA + "Quiero hacer un pedido:\n\n" + items.map(([p, n]) => "- " + n + " x " + p).join("\n");
    t += "\n\nComercio: " + v("comercio") + "\nLocalidad: " + v("localidad");
    if (v("nota")) t += "\nAclaración: " + v("nota");
    window.open(WA + encodeURIComponent(t), "_blank", "noopener");
  });

  pintar();
})();
