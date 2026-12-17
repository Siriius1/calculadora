// Calculadora científica: analisa e avalia expressões sem usar eval().
// Gramática (descida recursiva, da menor para a maior precedência):
//   expr    = termo (("+" | "-") termo)*
//   termo   = unario (("*" | "/" | "%") unario | unario implícito)*
//   unario  = ("-" | "+") unario | potencia
//   potencia = posfixo ("^" unario)?        (associativa à direita: 2^3^2 = 2^9)
//   posfixo = primario "!"*
//   primario = numero | constante | funcao "(" expr ")" | "(" expr ")"
(function (global) {
  "use strict";

  const CONSTANTES = { pi: Math.PI, π: Math.PI, e: Math.E };

  const FUNCOES = {
    sin: (x, m) => Math.sin(paraRad(x, m)),
    cos: (x, m) => Math.cos(paraRad(x, m)),
    tan: (x, m) => {
      const r = Math.cos(paraRad(x, m));
      if (Math.abs(r) < 1e-12) throw new Error("Tangente indefinida");
      return Math.sin(paraRad(x, m)) / r;
    },
    asin: (x, m) => deRad(dominio(Math.asin(x), "asin"), m),
    acos: (x, m) => deRad(dominio(Math.acos(x), "acos"), m),
    atan: (x, m) => deRad(Math.atan(x), m),
    sqrt: (x) => {
      if (x < 0) throw new Error("Raiz de número negativo");
      return Math.sqrt(x);
    },
    cbrt: (x) => Math.cbrt(x),
    ln: (x) => logaritmo(x, Math.log),
    log: (x) => logaritmo(x, Math.log10),
    abs: (x) => Math.abs(x),
    exp: (x) => Math.exp(x),
  };

  function paraRad(x, modo) {
    return modo === "deg" ? (x * Math.PI) / 180 : x;
  }
  function deRad(x, modo) {
    return modo === "deg" ? (x * 180) / Math.PI : x;
  }
  function dominio(v, nome) {
    if (Number.isNaN(v)) throw new Error(`Valor fora do domínio de ${nome}`);
    return v;
  }
  function logaritmo(x, fn) {
    if (x <= 0) throw new Error("Logaritmo só existe para números positivos");
    return fn(x);
  }
  function fatorial(n) {
    if (!Number.isInteger(n) || n < 0) {
      throw new Error("Fatorial só existe para inteiros não negativos");
    }
    if (n > 170) throw new Error("Fatorial grande demais");
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }

  function tokenizar(texto) {
    const tokens = [];
    let i = 0;
    while (i < texto.length) {
      const c = texto[i];
      if (/\s/.test(c)) {
        i++;
      } else if (/[0-9.,]/.test(c)) {
        let j = i;
        while (j < texto.length && /[0-9.,]/.test(texto[j])) j++;
        const bruto = texto.slice(i, j).replace(",", ".");
        if (!/^(\d+\.?\d*|\.\d+)$/.test(bruto)) {
          throw new Error(`Número inválido: ${texto.slice(i, j)}`);
        }
        tokens.push({ tipo: "num", valor: Number(bruto) });
        i = j;
      } else if (/[a-zπ]/i.test(c)) {
        let j = i;
        while (j < texto.length && /[a-zπ]/i.test(texto[j])) j++;
        tokens.push({ tipo: "nome", valor: texto.slice(i, j).toLowerCase() });
        i = j;
      } else if ("+-*/%^!()×÷−".includes(c)) {
        const mapa = { "×": "*", "÷": "/", "−": "-" };
        tokens.push({ tipo: "op", valor: mapa[c] || c });
        i++;
      } else {
        throw new Error(`Caractere inesperado: ${c}`);
      }
    }
    return tokens;
  }

  function avaliar(texto, opcoes = {}) {
    const modo = opcoes.modo || "rad";
    const ans = opcoes.ans ?? 0;
    const tokens = tokenizar(texto);
    if (tokens.length === 0) throw new Error("Expressão vazia");
    let pos = 0;

    const espiar = () => tokens[pos];
    const eOp = (v) => espiar() && espiar().tipo === "op" && espiar().valor === v;
    const esperar = (v) => {
      if (!eOp(v)) throw new Error(`Esperava "${v}"`);
      pos++;
    };
    // Começa um fator? Usado para a multiplicação implícita: 2pi, 3(4), (2)(3).
    const comecaFator = () => {
      const t = espiar();
      return t && (t.tipo === "num" || t.tipo === "nome" || (t.tipo === "op" && t.valor === "("));
    };

    function expr() {
      let v = termo();
      while (eOp("+") || eOp("-")) {
        const op = tokens[pos++].valor;
        const d = termo();
        v = op === "+" ? v + d : v - d;
      }
      return v;
    }

    function termo() {
      let v = unario();
      for (;;) {
        if (eOp("*") || eOp("/") || eOp("%")) {
          const op = tokens[pos++].valor;
          const d = unario();
          if (op === "*") v *= d;
          else if (d === 0) throw new Error("Divisão por zero");
          else if (op === "/") v /= d;
          else v %= d;
        } else if (comecaFator()) {
          v *= unario();
        } else {
          return v;
        }
      }
    }

    function unario() {
      if (eOp("-")) {
        pos++;
        return -unario();
      }
      if (eOp("+")) {
        pos++;
        return unario();
      }
      return potencia();
    }

    function potencia() {
      const base = posfixo();
      if (eOp("^")) {
        pos++;
        const expoente = unario();
        const r = Math.pow(base, expoente);
        if (Number.isNaN(r)) throw new Error("Potência indefinida");
        return r;
      }
      return base;
    }

    function posfixo() {
      let v = primario();
      while (eOp("!")) {
        pos++;
        v = fatorial(v);
      }
      return v;
    }

    function primario() {
      const t = espiar();
      if (!t) throw new Error("Expressão incompleta");
      if (t.tipo === "num") {
        pos++;
        return t.valor;
      }
      if (t.tipo === "nome") {
        pos++;
        if (t.valor === "ans") return ans;
        if (t.valor in CONSTANTES) return CONSTANTES[t.valor];
        if (t.valor in FUNCOES) {
          esperar("(");
          const arg = expr();
          esperar(")");
          return FUNCOES[t.valor](arg, modo);
        }
        throw new Error(`Nome desconhecido: ${t.valor}`);
      }
      if (eOp("(")) {
        pos++;
        const v = expr();
        esperar(")");
        return v;
      }
      throw new Error(`Símbolo fora de lugar: ${t.valor}`);
    }

    const resultado = expr();
    if (pos < tokens.length) throw new Error(`Símbolo fora de lugar: ${tokens[pos].valor}`);
    if (!Number.isFinite(resultado)) throw new Error("Resultado fora do alcance");
    // Corta o ruído de ponto flutuante: 0.1 + 0.2 vira 0.3, sin(pi) vira 0.
    const limpo = Math.abs(resultado) < 1e-12 ? 0 : Number(resultado.toPrecision(12));
    return Object.is(limpo, -0) ? 0 : limpo;
  }

  const Calc = { avaliar, tokenizar };
  if (typeof module !== "undefined" && module.exports) module.exports = Calc;
  else global.Calc = Calc;
})(typeof window !== "undefined" ? window : globalThis);
