const test = require("node:test");
const assert = require("node:assert/strict");
const { avaliar } = require("../calc.js");

test("respeita a precedência dos operadores", () => {
  assert.equal(avaliar("2 + 3 * 4"), 14);
  assert.equal(avaliar("(2 + 3) * 4"), 20);
  assert.equal(avaliar("10 - 4 - 3"), 3);
  assert.equal(avaliar("100 / 10 / 2"), 5);
});

test("potência é associativa à direita e fica acima do menos unário", () => {
  assert.equal(avaliar("2^3^2"), 512);
  assert.equal(avaliar("-2^2"), -4);
  assert.equal(avaliar("(-2)^2"), 4);
  assert.equal(avaliar("2^-1"), 0.5);
});

test("aceita multiplicação implícita", () => {
  assert.equal(avaliar("2pi"), Number((2 * Math.PI).toPrecision(12)));
  assert.equal(avaliar("3(4 + 1)"), 15);
  assert.equal(avaliar("(1 + 1)(2 + 2)"), 8);
});

test("calcula funções em radianos e em graus", () => {
  assert.equal(avaliar("sin(pi)"), 0);
  assert.equal(avaliar("sin(30)", { modo: "deg" }), 0.5);
  assert.equal(avaliar("acos(0)", { modo: "deg" }), 90);
  assert.equal(avaliar("sqrt(16) + log(1000) + ln(e)"), 8);
});

test("calcula fatorial, resto, vírgula decimal e ans", () => {
  assert.equal(avaliar("5!"), 120);
  assert.equal(avaliar("3!!"), 720);
  assert.equal(avaliar("17 % 5"), 2);
  assert.equal(avaliar("1,5 * 2"), 3);
  assert.equal(avaliar("ans * 2", { ans: 21 }), 42);
  assert.equal(avaliar("0.1 + 0.2"), 0.3);
});

test("recusa expressões inválidas com mensagens em português", () => {
  assert.throws(() => avaliar("1 / 0"), /Divisão por zero/);
  assert.throws(() => avaliar("sqrt(-1)"), /Raiz de número negativo/);
  assert.throws(() => avaliar("ln(0)"), /Logaritmo/);
  assert.throws(() => avaliar("2.5!"), /Fatorial/);
  assert.throws(() => avaliar("(1 + 2"), /Esperava/);
  assert.throws(() => avaliar("1 +"), /incompleta/);
  assert.throws(() => avaliar("foo(2)"), /desconhecido/);
  assert.throws(() => avaliar("2 $ 3"), /inesperado/);
  assert.throws(() => avaliar(""), /vazia/);
});
