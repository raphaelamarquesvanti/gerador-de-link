(() => {
  "use strict";

  // ---------- elementos ----------
  const $ = (sel) => document.querySelector(sel);
  const abas = document.querySelectorAll(".aba");
  const paineis = document.querySelectorAll(".painel");

  const formWpp = $("#form-wpp");
  const formUrl = $("#form-url");
  const pais = $("#pais");
  const telefone = $("#telefone");
  const mensagem = $("#mensagem");
  const contador = $("#contador");
  const urlInput = $("#url");

  const vazio = $("#vazio");
  const resultado = $("#resultado");
  const canvas = $("#qr");
  const linkGerado = $("#link-gerado");
  const btnCopiar = $("#copiar");
  const btnAbrir = $("#abrir");
  const btnBaixar = $("#baixar");
  const btnCompartilhar = $("#compartilhar");
  const corCustom = $("#cor-custom");

  const secHistorico = $("#historico");
  const listaHistorico = $("#lista-historico");
  const btnLimpar = $("#limpar");
  const toast = $("#toast");

  const LARANJA = "#ff5a1f";
  const ROXO = "#7b2cbf";
  const CHAVE_HIST = "geralink:historico";

  let corAtual = "#2d0a4e";
  let conteudoAtual = "";
  let tipoAtual = "wpp";

  // ---------- abas ----------
  abas.forEach((aba) => {
    aba.addEventListener("click", () => trocarAba(aba.dataset.aba));
  });

  function trocarAba(nome) {
    abas.forEach((a) => {
      const ativa = a.dataset.aba === nome;
      a.classList.toggle("ativa", ativa);
      a.setAttribute("aria-selected", ativa);
    });
    paineis.forEach((p) => (p.hidden = p.dataset.painel !== nome));
  }

  // ---------- telefone: máscara ----------
  function soDigitos(v) {
    return v.replace(/\D/g, "");
  }

  function mascaraBR(d) {
    d = d.slice(0, 11);
    if (d.length <= 2) return d.length ? `(${d}` : "";
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  telefone.addEventListener("input", () => {
    limparErro();
    if (pais.value === "55") {
      let d = soDigitos(telefone.value);
      // se colou com +55 na frente, tira
      if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
      telefone.value = mascaraBR(d);
    } else {
      telefone.value = telefone.value.replace(/[^\d\s()-]/g, "").slice(0, 20);
    }
  });

  pais.addEventListener("change", () => {
    limparErro();
    telefone.placeholder = pais.value === "55" ? "(11) 91234-5678" : "Número com código de área";
    telefone.dispatchEvent(new Event("input"));
  });

  function erroTelefone(msg) {
    const campo = telefone.closest(".campo");
    campo.classList.add("erro");
    $("#dica-tel").textContent = msg;
    telefone.focus();
  }

  function limparErro() {
    telefone.closest(".campo").classList.remove("erro");
    $("#dica-tel").textContent = "Só números, com DDD. A gente formata pra você.";
  }

  // ---------- mensagem ----------
  mensagem.addEventListener("input", atualizarContador);
  function atualizarContador() {
    contador.textContent = `${mensagem.value.length}/1000`;
  }
  atualizarContador();

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      mensagem.value = chip.dataset.msg;
      atualizarContador();
      mensagem.focus();
    });
  });

  // ---------- emojis e símbolos ALT ----------
  const seletor = $("#seletor");
  const seletorCats = $("#seletor-cats");
  const seletorGrade = $("#seletor-grade");
  const seletorInfo = $("#seletor-info");
  const ferramentas = document.querySelectorAll(".ferramenta");
  const INFO_PADRAO = "Clique para inserir na mensagem";
  let tipoSeletor = null;

  ferramentas.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tipo = btn.dataset.seletor;
      if (tipoSeletor === tipo) return fecharSeletor();
      abrirSeletor(tipo);
    });
  });

  function abrirSeletor(tipo) {
    tipoSeletor = tipo;
    ferramentas.forEach((b) => b.setAttribute("aria-expanded", b.dataset.seletor === tipo));
    seletor.hidden = false;
    seletorInfo.textContent = tipo === "alt"
      ? "Passe o mouse para ver o código ALT · clique para inserir"
      : INFO_PADRAO;

    const grupos = window.CARACTERES[tipo];
    seletorCats.innerHTML = "";
    grupos.forEach((g, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "seletor__cat" + (i === 0 ? " ativa" : "");
      b.textContent = g.nome;
      b.setAttribute("role", "tab");
      b.addEventListener("click", () => {
        seletorCats.querySelectorAll(".seletor__cat").forEach((c) => c.classList.remove("ativa"));
        b.classList.add("ativa");
        renderGrade(g, tipo);
      });
      seletorCats.appendChild(b);
    });
    renderGrade(grupos[0], tipo);
  }

  function fecharSeletor() {
    tipoSeletor = null;
    seletor.hidden = true;
    ferramentas.forEach((b) => b.setAttribute("aria-expanded", "false"));
  }

  function renderGrade(grupo, tipo) {
    seletorGrade.innerHTML = "";
    seletorGrade.classList.toggle("seletor__grade--alt", tipo === "alt");
    const itens = tipo === "alt"
      ? grupo.itens
      : grupo.itens.split(/\s+/).filter(Boolean).map((e) => [e, null]);

    itens.forEach(([simbolo, codigo]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "caractere" + (codigo ? " caractere--alt" : "");
      b.title = codigo ? `${simbolo}  ${codigo}` : simbolo;
      b.setAttribute("aria-label", codigo ? `${simbolo}, ${codigo}` : simbolo);
      b.textContent = simbolo;
      if (codigo) {
        const s = document.createElement("small");
        s.textContent = codigo;
        b.appendChild(s);
        const mostrar = () => {
          seletorInfo.innerHTML = "";
          const forte = document.createElement("b");
          forte.textContent = simbolo;
          const tecla = document.createElement("kbd");
          tecla.textContent = codigo;
          seletorInfo.append(forte, " segure ", tecla, " no teclado numérico (Windows)");
        };
        b.addEventListener("mouseenter", mostrar);
        b.addEventListener("focus", mostrar);
      }
      b.addEventListener("click", () => inserirNaMensagem(simbolo));
      seletorGrade.appendChild(b);
    });
  }

  function inserirNaMensagem(texto) {
    const max = Number(mensagem.maxLength) || Infinity;
    const ini = mensagem.selectionStart ?? mensagem.value.length;
    const fim = mensagem.selectionEnd ?? mensagem.value.length;
    const novo = mensagem.value.slice(0, ini) + texto + mensagem.value.slice(fim);
    if (novo.length > max) return mostrarToast("Limite de 1000 caracteres atingido");
    mensagem.value = novo;
    const pos = ini + texto.length;
    mensagem.focus({ preventScroll: true });
    mensagem.setSelectionRange(pos, pos);
    atualizarContador();
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !seletor.hidden) fecharSeletor();
  });

  // ---------- gerar: WhatsApp ----------
  formWpp.addEventListener("submit", (e) => {
    e.preventDefault();
    let numero = soDigitos(telefone.value);
    const ddi = pais.value;

    if (ddi === "55") {
      if (numero.startsWith("0")) numero = numero.replace(/^0+/, "");
      if (numero.length < 10 || numero.length > 11) {
        return erroTelefone("Número incompleto. Use DDD + número, ex.: (11) 91234-5678");
      }
    } else if (numero.length < 6 || numero.length > 14) {
      return erroTelefone("Confira o número: parece curto ou longo demais.");
    }

    const texto = mensagem.value.trim();
    let link = `https://wa.me/${ddi}${numero}`;
    if (texto) link += `?text=${encodeURIComponent(texto)}`;

    mostrarResultado(link, "wpp", {
      rotulo: `+${ddi} ${ddi === "55" ? mascaraBR(numero) : numero}`,
      extra: texto,
    });
  });

  // ---------- gerar: qualquer link ----------
  formUrl.addEventListener("submit", (e) => {
    e.preventDefault();
    let valor = urlInput.value.trim();
    if (!valor) return;
    // completa https:// se parecer domínio sem protocolo
    if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(valor) && !/^https?:\/\//i.test(valor)) {
      valor = "https://" + valor;
      urlInput.value = valor;
    }
    mostrarResultado(valor, "url", { rotulo: valor });
  });

  // ---------- resultado ----------
  function mostrarResultado(conteudo, tipo, meta, salvar = true) {
    conteudoAtual = conteudo;
    tipoAtual = tipo;

    vazio.hidden = true;
    resultado.hidden = false;

    linkGerado.value = conteudo;
    const ehLink = /^https?:\/\//i.test(conteudo);
    btnAbrir.hidden = !ehLink;
    btnAbrir.href = ehLink ? conteudo : "#";
    btnCompartilhar.hidden = !navigator.share;

    desenharQR(conteudo);
    if (salvar) adicionarHistorico({ conteudo, tipo, ...meta });

    if (window.matchMedia("(max-width: 860px)").matches) {
      resultado.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // ---------- QR Code ----------
  function desenharQR(texto) {
    const qr = qrcode(0, "M");
    qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
    qr.addData(texto, "Byte");
    qr.make();

    const modulos = qr.getModuleCount();
    const margem = 4;
    const total = modulos + margem * 2;
    const tamanho = canvas.width;
    const cel = tamanho / total;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, tamanho, tamanho);

    const corOlho = corAtual.toLowerCase() === LARANJA ? ROXO : LARANJA;

    const ehOlho = (l, c) =>
      (l < 7 && c < 7) || (l < 7 && c >= modulos - 7) || (l >= modulos - 7 && c < 7);

    // módulos de dados
    ctx.fillStyle = corAtual;
    for (let l = 0; l < modulos; l++) {
      for (let c = 0; c < modulos; c++) {
        if (ehOlho(l, c) || !qr.isDark(l, c)) continue;
        // +0.5 evita frestas entre módulos
        ctx.fillRect(
          Math.floor((c + margem) * cel),
          Math.floor((l + margem) * cel),
          Math.ceil(cel) + 0.5,
          Math.ceil(cel) + 0.5
        );
      }
    }

    // "olhos" (quadrados de posição): borda na cor escolhida, miolo laranja
    [[0, 0], [0, modulos - 7], [modulos - 7, 0]].forEach(([l, c]) => {
      const x = (c + margem) * cel;
      const y = (l + margem) * cel;
      quadradoArredondado(ctx, x, y, cel * 7, cel * 1.6, corAtual);
      quadradoArredondado(ctx, x + cel, y + cel, cel * 5, cel * 1.1, "#ffffff");
      quadradoArredondado(ctx, x + cel * 2, y + cel * 2, cel * 3, cel * 0.8, corOlho);
    });
  }

  function quadradoArredondado(ctx, x, y, lado, raio, cor) {
    ctx.fillStyle = cor;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, lado, lado, raio);
    } else {
      ctx.rect(x, y, lado, lado);
    }
    ctx.fill();
  }

  // cores
  document.querySelectorAll(".cor[data-cor]").forEach((btn) => {
    btn.addEventListener("click", () => escolherCor(btn.dataset.cor, btn));
  });
  corCustom.addEventListener("input", () => {
    escolherCor(corCustom.value, corCustom.closest(".cor"));
  });

  function escolherCor(cor, elemento) {
    corAtual = cor;
    document.querySelectorAll(".cor").forEach((c) => c.classList.remove("ativa"));
    elemento.classList.add("ativa");
    if (conteudoAtual) desenharQR(conteudoAtual);
  }

  // ---------- ações ----------
  btnCopiar.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(conteudoAtual);
    } catch {
      linkGerado.select();
      document.execCommand("copy");
    }
    mostrarToast("Link copiado! ✨");
  });

  btnBaixar.addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = tipoAtual === "wpp" ? "qrcode-whatsapp.png" : "qrcode.png";
    a.click();
    mostrarToast("QR Code baixado 🧡");
  });

  btnCompartilhar.addEventListener("click", async () => {
    try {
      const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
      const arquivo = new File([blob], "qrcode.png", { type: "image/png" });
      const dados = { title: "Meu link", text: conteudoAtual };
      if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
        dados.files = [arquivo];
      }
      await navigator.share(dados);
    } catch {
      /* usuário cancelou */
    }
  });

  // ---------- histórico (localStorage) ----------
  function lerHistorico() {
    try {
      return JSON.parse(localStorage.getItem(CHAVE_HIST)) || [];
    } catch {
      return [];
    }
  }

  function salvarHistorico(lista) {
    try {
      localStorage.setItem(CHAVE_HIST, JSON.stringify(lista));
    } catch {
      /* armazenamento indisponível */
    }
  }

  function adicionarHistorico(item) {
    const lista = lerHistorico().filter((i) => i.conteudo !== item.conteudo);
    lista.unshift(item);
    salvarHistorico(lista.slice(0, 6));
    renderHistorico();
  }

  function renderHistorico() {
    const lista = lerHistorico();
    secHistorico.hidden = lista.length === 0;
    listaHistorico.innerHTML = "";
    lista.forEach((item) => {
      const li = document.createElement("li");
      li.className = "item-hist";
      li.tabIndex = 0;

      const tipo = document.createElement("span");
      tipo.className = "item-hist__tipo" + (item.tipo === "url" ? " item-hist__tipo--url" : "");
      tipo.textContent = item.tipo === "wpp" ? "WhatsApp" : "QR";

      const texto = document.createElement("span");
      texto.className = "item-hist__texto";
      texto.textContent = item.rotulo || item.conteudo;
      if (item.extra) {
        const s = document.createElement("small");
        s.textContent = `“${item.extra}”`;
        texto.appendChild(s);
      }

      li.append(tipo, texto);
      const abrir = () => mostrarResultado(item.conteudo, item.tipo, item, false);
      li.addEventListener("click", abrir);
      li.addEventListener("keydown", (e) => e.key === "Enter" && abrir());
      listaHistorico.appendChild(li);
    });
  }

  btnLimpar.addEventListener("click", () => {
    salvarHistorico([]);
    renderHistorico();
  });

  renderHistorico();

  // ---------- toast ----------
  let timerToast;
  function mostrarToast(msg) {
    toast.textContent = msg;
    toast.classList.add("visivel");
    clearTimeout(timerToast);
    timerToast = setTimeout(() => toast.classList.remove("visivel"), 2200);
  }
})();
