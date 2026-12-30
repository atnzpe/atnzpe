// Arquivo: perfil.test.mjs
// Para que serve: testes do README, que é a página do perfil. Conferem se ele continua curto, acessível e sem dado pessoal.
// Como rodar: node --test testes/perfil.test.mjs   (o Node já traz o programa de testes; não instala nada)
import assert from 'node:assert/strict' // compara o resultado com o esperado
import { readFileSync } from 'node:fs' // lê arquivos
import { test } from 'node:test' // cria cada teste

// Texto completo do README, sem os comentários, que ninguém vê na página.
const texto = readFileSync(new URL('../README.md', import.meta.url), 'utf8').replace(/<!--[\s\S]*?-->/g, '')
// Só o que aparece sem clicar: tira os blocos que começam fechados.
const aVista = texto.replace(/<details>[\s\S]*?<\/details>/g, '')

test('diz logo no começo a vaga procurada', () => {
  assert.match(aVista.slice(0, 200), /Busco vaga CLT ou estágio/)
})

test('é leve: até 170 palavras à vista', () => {
  // Troca cada link pelo texto dele, porque o endereço não é lido pelo visitante.
  const palavras = aVista
    .replace(/\]\([^)]*\)/g, ']')
    .split(/\s+/)
    .filter((p) => /[\p{L}\d]/u.test(p))
  assert.ok(palavras.length <= 170, `são ${palavras.length} palavras`)
})

test('não mostra CPF, telefone nem o IBTO', () => {
  assert.doesNotMatch(texto, /\d{3}\.\d{3}\.\d{3}-\d{2}/)
  assert.doesNotMatch(texto, /\(?\d{2}\)?\s?9\d{4}-?\d{4}/)
  assert.doesNotMatch(texto, /ibto/i)
})

test('todo bloco que abre também fecha e tem título', () => {
  // conta: quantas vezes a marca aparece no texto (ex.: '<details>').
  const conta = (marca) => texto.split(marca).length - 1
  assert.equal(conta('<details>'), conta('</details>'))
  assert.equal(conta('<details>'), conta('<summary>'))
})

test('todo link é seguro (https) ou de e-mail', () => {
  const links = [...texto.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1])
  assert.ok(links.length > 0)
  links.forEach((link) => assert.match(link, /^(https:\/\/|mailto:)/))
})
