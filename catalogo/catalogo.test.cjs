const { test } = require("node:test");
const assert = require("node:assert/strict");
const { run, spec, csv, select } = require("./catalogo.js");

test("cenário inicial e exportação do recorte", () => {
  const data=run();
  assert.equal(Object.keys(data.metrics).length,6);
  assert.ok(data.rows.some(row=>typeof row[spec.measure]==="number"));
  const original=structuredClone(data.rows);
  const sorted=select(data.rows,"",0,-1);
  assert.deepEqual(data.rows,original);
  assert.equal(sorted.length,original.length);
  assert.ok(csv(data.cols,sorted).startsWith("\uFEFF"));
  assert.match(csv(["A"],[["=teste"]]), /'=teste/);
  assert.deepEqual(select([["Árvore"],["Lago"]],"arvo"),[["Árvore"]]);
  assert.throws(()=>run(""));
});
test("máximo estável com empate e mediana",()=>{
  const r=run("X,2.00\nA,5\nB,5\nY,1");
  assert.deepEqual(r.rows.map(x=>x[0]),["A","B","X","Y"]);
  assert.deepEqual(r.rows.map(x=>x[2]),[1,1,3,4]);
  assert.equal(r.metrics.Mediana,3.5);
});
test("arredondamento por unidade, quantidade e orçamento",()=>{
  const r=run("A,0.05,3",{threshold:0,discount:50,budget:.08});
  assert.equal(r.metrics["Total (R$)"],.09);
  assert.equal(r.rows[0][9],"Excedido");
  assert.throws(()=>run("A,-2"));
});
