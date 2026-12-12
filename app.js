// Lari Arte — monta o site a partir de content/site.json e content/produtos.json
// (esses dois arquivos são editados pela Lari no painel do Pages CMS).

const CATEGORIAS = { ceramica: "Cerâmica fria", desenho: "Desenho digital" };
const DISPONIBILIDADE = { encomenda: "Sob encomenda", pronta: "Pronta entrega", esgotado: "Esgotado" };

let site = {};
let produtos = [];

const $ = (id) => document.getElementById(id);

async function carregarJSON(caminho) {
  const r = await fetch(caminho, { cache: "no-cache" });
  if (!r.ok) throw new Error(caminho);
  return r.json();
}

function numeroWhats(texto) {
  let n = String(texto || "").replace(/\D/g, "");
  if (n.length === 10 || n.length === 11) n = "55" + n; // sem código do país
  return n;
}

function linkWhats(mensagem) {
  const base = "https://wa.me/" + numeroWhats(site.whatsapp);
  return mensagem ? base + "?text=" + encodeURIComponent(mensagem) : base;
}

function formatarPreco(p) {
  if (p.preco === undefined || p.preco === null || p.preco === "") return "Sob consulta";
  const valor = Number(p.preco).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  return (p.preco_prefixo ? p.preco_prefixo + " " : "") + valor;
}

// Gera um contorno de "papel rasgado" diferente para cada moldura.
function rasgo() {
  const pts = [];
  const borda = (de, ate, fixo, horizontal, dentro) => {
    for (let t = de; (ate > de ? t <= ate : t >= ate); t += (ate > de ? 4 : -4)) {
      const j = Math.random() * 2.6 * dentro;
      const v = fixo + j;
      pts.push(horizontal ? `${t}% ${v}%` : `${v}% ${t}%`);
    }
  };
  borda(0, 100, 0, true, 1);    // topo
  borda(0, 100, 100, false, -1); // direita
  borda(100, 0, 100, true, -1); // base
  borda(100, 0, 0, false, 1);   // esquerda
  return `polygon(${pts.join(",")})`;
}

function criarMoldura(src, alt) {
  const wrap = document.createElement("div");
  wrap.className = "moldura-wrap";
  const m = document.createElement("div");
  m.className = "moldura";
  m.style.setProperty("--rasgo", rasgo());
  const img = document.createElement("img");
  img.src = src || "/images/produtos/foto-em-breve.svg";
  img.alt = alt || "";
  img.loading = "lazy";
  m.appendChild(img);
  wrap.appendChild(m);
  return wrap;
}

function rotacao(i) {
  const r = [-3, 2, -1.5, 3, -2.5, 1.5];
  return r[i % r.length] + "deg";
}

function preencherSite() {
  document.title = `${site.nome} · ${site.slogan}`;
  $("marca-nome").textContent = site.nome;
  $("hero-nome").textContent = site.nome;
  $("hero-slogan").textContent = site.slogan;
  $("rodape-nome").textContent = site.nome;

  if (site.aviso) { $("aviso").textContent = site.aviso; $("aviso").hidden = false; }

  const status = $("status-encomendas");
  if (!site.encomendas_abertas) {
    status.classList.add("fechado");
    status.querySelector(".pontilhado").textContent = "ENCOMENDAS FECHADAS";
  }

  const msgGeral = `Olá, ${site.nome}! Vim pelo site e queria fazer uma encomenda.`;
  ["whats-geral", "rodape-whats", "whats-flutuante"].forEach((id) => ($(id).href = linkWhats(msgGeral)));

  if (site.instagram) {
    const insta = $("rodape-insta");
    insta.href = "https://instagram.com/" + site.instagram.replace(/^@/, "");
    insta.hidden = false;
  }

  $("passos").innerHTML = "";
  (site.como_encomendar || []).forEach((passo) => {
    const li = document.createElement("li");
    li.textContent = passo;
    $("passos").appendChild(li);
  });
  $("prazo").textContent = site.prazo || "";
  $("sobre-texto").textContent = site.sobre || "";
  $("cuidados").innerHTML = "";
  (site.cuidados || []).forEach((c) => {
    const li = document.createElement("li");
    li.textContent = c;
    $("cuidados").appendChild(li);
  });
  $("identificacao").textContent = site.identificacao || "";
}

function montarColagem() {
  const fotos = produtos.flatMap((p) => p.fotos || []).filter((f) => !f.endsWith(".svg"));
  const posicoes = [
    { left: "3%", top: "8%", rot: -9 }, { right: "4%", top: "6%", rot: 8 },
    { left: "7%", bottom: "6%", rot: 6 }, { right: "8%", bottom: "4%", rot: -7 },
  ];
  const colagem = $("hero-colagem");
  posicoes.forEach((pos, i) => {
    if (!fotos[i]) return;
    const m = criarMoldura(fotos[i], "");
    Object.assign(m.style, { left: pos.left, right: pos.right, top: pos.top, bottom: pos.bottom, transform: `rotate(${pos.rot}deg)` });
    colagem.appendChild(m);
  });
}

function montarGrade(filtro = "todos") {
  const grade = $("grade");
  grade.innerHTML = "";
  const lista = produtos.filter((p) => filtro === "todos" || p.categoria === filtro);
  if (!lista.length) {
    grade.innerHTML = '<p class="vazio">Nenhum produto nesta categoria por enquanto.</p>';
    return;
  }
  lista.forEach((p, i) => {
    const card = document.createElement("button");
    card.className = "card" + (p.disponibilidade === "esgotado" ? " esgotado" : "");
    card.style.setProperty("--rot", rotacao(i));
    card.setAttribute("aria-label", `${p.nome}, ${formatarPreco(p)}`);
    card.appendChild(criarMoldura((p.fotos || [])[0], p.nome));

    const et = document.createElement("div");
    et.className = "etiqueta";
    et.innerHTML = `<svg class="adesivo"><use href="#${i % 2 ? "estrela" : "flor"}"/></svg>`;
    const selo = document.createElement("p");
    selo.className = "selo";
    selo.textContent = `${CATEGORIAS[p.categoria] || ""} · ${DISPONIBILIDADE[p.disponibilidade] || ""}`;
    const h3 = document.createElement("h3");
    h3.textContent = p.nome;
    const preco = document.createElement("p");
    preco.className = "preco pontilhado";
    preco.textContent = formatarPreco(p);
    et.append(selo, h3, preco);
    card.appendChild(et);

    card.addEventListener("click", () => abrirDetalhe(p));
    grade.appendChild(card);
  });
}

function abrirDetalhe(p) {
  const fotos = p.fotos && p.fotos.length ? p.fotos : ["/images/produtos/foto-em-breve.svg"];
  const fotoPrincipal = $("detalhe-foto");
  fotoPrincipal.closest(".moldura").style.setProperty("--rasgo", rasgo());
  fotoPrincipal.src = fotos[0];
  fotoPrincipal.alt = p.nome;

  const mini = $("miniaturas");
  mini.innerHTML = "";
  if (fotos.length > 1) {
    fotos.forEach((f, i) => {
      const b = document.createElement("button");
      b.className = i === 0 ? "ativa" : "";
      b.setAttribute("aria-label", `Foto ${i + 1}`);
      b.innerHTML = `<img src="${f}" alt="">`;
      b.addEventListener("click", () => {
        fotoPrincipal.src = f;
        mini.querySelectorAll("button").forEach((x) => x.classList.remove("ativa"));
        b.classList.add("ativa");
      });
      mini.appendChild(b);
    });
  }

  $("detalhe-selo").textContent = `${CATEGORIAS[p.categoria] || ""} · ${DISPONIBILIDADE[p.disponibilidade] || ""}`;
  $("detalhe-nome").textContent = p.nome;
  $("detalhe-preco").textContent = formatarPreco(p);
  $("detalhe-descricao").textContent = p.descricao || "";

  const botao = $("detalhe-whats");
  if (p.disponibilidade === "esgotado") {
    botao.textContent = "Perguntar sobre esse";
    botao.href = linkWhats(`Olá! Vi no site que "${p.nome}" está esgotado. Vai ter de novo?`);
  } else {
    botao.textContent = "Quero esse!";
    botao.href = linkWhats(`Olá! Vim pelo site e tenho interesse em: ${p.nome} (${formatarPreco(p)}).`);
  }
  $("detalhe").showModal();
}

function configurarFiltros() {
  document.querySelectorAll(".filtro").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".filtro").forEach((x) => {
        x.classList.toggle("ativo", x === b);
        x.setAttribute("aria-selected", x === b);
      });
      montarGrade(b.dataset.filtro);
    });
  });
}

function configurarDetalhe() {
  const d = $("detalhe");
  $("fechar").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
}

async function iniciar() {
  configurarFiltros();
  configurarDetalhe();
  try {
    const [s, p] = await Promise.all([carregarJSON("/content/site.json"), carregarJSON("/content/produtos.json")]);
    site = s;
    produtos = (p.produtos || []).filter((x) => x.visivel !== false);
    preencherSite();
    montarColagem();
    montarGrade();
  } catch (e) {
    $("grade").innerHTML = '<p class="vazio">Não foi possível carregar os produtos. Tente recarregar a página.</p>';
    console.error(e);
  }
}

iniciar();
