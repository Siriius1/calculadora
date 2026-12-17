# Calculadora científica

Calculadora no navegador com um **parser de expressões próprio** (descida recursiva), sem `eval()`.

Abra o `index.html` no navegador. Dá para usar os botões ou digitar direto: `Enter` calcula, `Esc` limpa.

## O que ela faz

- Precedência correta: `2 + 3 * 4 = 14`, `-2^2 = -4`, `2^3^2 = 512` (potência associativa à direita)
- Multiplicação implícita: `2pi`, `3(4 + 1)`, `(1 + 1)(2 + 2)`
- Funções: `sin cos tan asin acos atan sqrt cbrt ln log abs exp`, em radianos ou graus
- Fatorial (`5!`), resto (`17 % 5`), constantes `pi` e `e`, e `ans` (último resultado)
- Aceita vírgula decimal (`1,5`) e mostra o resultado no formato brasileiro
- Prévia do resultado enquanto você digita e histórico clicável
- Erros em português: divisão por zero, raiz de negativo, parêntese faltando…

## Testes

```bash
npm test
```

Usa o test runner nativo do Node (`node --test`), sem dependências.
