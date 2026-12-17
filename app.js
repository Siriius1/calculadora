// Liga a tela ao motor de cálculo (calc.js).
(function () {
  "use strict";

  const entrada = document.getElementById("entrada");
  const resultado = document.getElementById("resultado");
  const historico = document.getElementById("historico");
  const botaoModo = document.getElementById("modo");

  let modo = "rad";
  let ans = 0;
  const fmt = new Intl.NumberFormat("pt-BR", { maximumSignificantDigits: 12 });

  function inserir(texto) {
    const ini = entrada.selectionStart ?? entrada.value.length;
    const fim = entrada.selectionEnd ?? entrada.value.length;
    entrada.value = entrada.value.slice(0, ini) + texto + entrada.value.slice(fim);
    entrada.focus();
    entrada.setSelectionRange(ini + texto.length, ini + texto.length);
    previa();
  }

  // Mostra o resultado enquanto a pessoa digita, sem marcar erro no meio da digitação.
  function previa() {
    resultado.classList.remove("erro");
    try {
      resultado.textContent = fmt.format(Calc.avaliar(entrada.value, { modo, ans }));
    } catch {
      resultado.textContent = entrada.value ? "…" : "0";
    }
  }

  function calcular() {
    const expressao = entrada.value.trim();
    if (!expressao) return;
    try {
      const valor = Calc.avaliar(expressao, { modo, ans });
      ans = valor;
      resultado.textContent = fmt.format(valor);
      resultado.classList.remove("erro");
      adicionarHistorico(expressao, valor);
      entrada.value = "";
    } catch (erro) {
      resultado.textContent = erro.message;
      resultado.classList.add("erro");
    }
  }

  function adicionarHistorico(expressao, valor) {
    const item = document.createElement("li");
    const botao = document.createElement("button");
    botao.type = "button";
    botao.title = "Usar esta expressão de novo";
    botao.textContent = `${expressao} = ${fmt.format(valor)}`;
    botao.addEventListener("click", () => {
      entrada.value = expressao;
      previa();
      entrada.focus();
    });
    item.append(botao);
    historico.prepend(item);
    while (historico.children.length > 20) historico.lastChild.remove();
  }

  document.getElementById("teclas").addEventListener("click", (evento) => {
    const botao = evento.target.closest("button");
    if (!botao) return;
    if (botao.dataset.ins) inserir(botao.dataset.ins);
    else if (botao.dataset.acao === "igual") calcular();
    else if (botao.dataset.acao === "limpar") {
      entrada.value = "";
      previa();
    } else if (botao.dataset.acao === "apagar") {
      entrada.value = entrada.value.slice(0, -1);
      previa();
    }
  });

  botaoModo.addEventListener("click", () => {
    modo = modo === "rad" ? "deg" : "rad";
    botaoModo.textContent = modo === "rad" ? "RAD" : "DEG";
    previa();
  });

  entrada.addEventListener("input", previa);
  entrada.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
      evento.preventDefault();
      calcular();
    } else if (evento.key === "Escape") {
      entrada.value = "";
      previa();
    }
  });

  entrada.focus();
})();
