// Núcleo independente para uso local no navegador ou Node.js.
"use strict";
const laboratorio = (() => {
  const spec = {
    "id": "catalogo",
    "example": "Tablet,5550.00\nCaneta,3.40,10\nCaderno,12.50,4\nMochila,110.00,2\nNotebook,5550.00",
    "params": [
      [
        "discount",
        "Desconto (%)",
        10,
        0,
        100,
        0.01
      ],
      [
        "budget",
        "Orçamento (R$)",
        10000,
        0,
        1000000000.0,
        0.01
      ],
      [
        "threshold",
        "Preço mínimo (R$)",
        50,
        0,
        1000000.0,
        0.01
      ]
    ],
    "measure": 1,
    "max": 200000
  };
  function check(ok, message) {
    if (!ok) throw new Error(message);
  }
  const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const sum = list => list.reduce((n,x) => n+x, 0);
  const fold = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  function number(x, min=-1e9, max=1e9, integer=false) {
    const text=String(x).trim().replace(",",".");
    const n=Number(text);
    check(/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text) && n>=min && n<=max && (!integer || Number.isInteger(n)),
      "Informe "+(integer?"um inteiro":"um número")+" de "+min+" a "+max+".");
    return n;
  }
  function lines(input, limit=500) {
    const rows=input.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    check(rows.length && rows.length<=limit, "Informe de 1 a "+limit+" linhas não vazias.");
    return rows;
  }
  const pct = (n,d)=>d ? round(n*100/d) : 0;

  function compute(input, p) {
    const items=lines(input).map((line,i)=>{
      const parts=line.split(",").map(x=>x.trim());
      const [name,s,q="1"]=parts;
      check([2,3].includes(parts.length)&&name&&/^\d+(?:\.\d{1,2})?$/.test(s),"Preço ou formato inválido na linha "+(i+1)+".");
      const price=Math.round(number(s,0,1e6)*100), quantity=number(q,1,10000,true);
      const net=price>=Math.round(p.threshold*100)?Math.round(price*(10000-Math.round(p.discount*100))/10000):price;
      return {name,price,quantity,net,index:i+1};
    }).sort((a,b)=>b.price-a.price);
    const total=sum(items.map(x=>x.net*x.quantity)), original=sum(items.map(x=>x.price*x.quantity));
    const max=items[0], median=(items[Math.floor(items.length/2)].price+items[Math.floor((items.length-1)/2)].price)/200;
    let rank=0,cost=0;
    const names=new Map();
    for(const x of items) names.set(fold(x.name),(names.get(fold(x.name))||0)+1);
    const rows=items.map((x,i)=>{
      if(x.price!==items[i-1]?.price) rank=i+1;
      const value=x.net*x.quantity;
      cost+=value;
      return [x.name,x.price/100,rank,x.quantity,x.net/100,value/100,(x.price-x.net)*x.quantity/100,
        pct(value,total),cost/100,cost>Math.round(p.budget*100)?"Excedido":"Cabe",names.get(fold(x.name)),x.index];
    });
    return {metrics:{"Total (R$)":total/100,"Economia":(original-total)/100,"Saldo":(Math.round(p.budget*100)-total)/100,
      "Maior preço":max.price/100,"Mediana":median,"Unidades":sum(items.map(x=>x.quantity))},
      cols:["Produto","Preço","Posição","Qtd.","Líquido","Subtotal","Economia","Parcela (%)","Acumulado","Orçamento","Mesmo nome","Linha"],rows,
      note:"Primeiro no máximo · "+max.name+". "+items.filter(x=>x.price===max.price).length+" produto(s) nesse preço. O limite é avaliado na ordem inicial do ranking."};
  }

  function run(input=spec.example, options={}) {
    check(typeof input==="string" && input.trim().length>0 && input.length<=spec.max,
      "Informe dados de entrada dentro do limite indicado.");
    const p={};
    for (const [key,label,value,lo,hi,step] of spec.params) {
      const raw=options[key] ?? value;
      if (Array.isArray(lo)) {
        check(lo.includes(raw),"Escolha uma opção para "+label+".");
        p[key]=raw;
      } else if (typeof value==="number") {
        p[key]=number(raw,lo,hi,step===1);
      } else {
        p[key]=String(raw).trim();
        check(p[key].length<=100,"Reduza o campo "+label+".");
      }
    }
    const output=compute(input.trim(),p);
    check(output.rows.length && output.rows.length<=5000,"A análise deve produzir de 1 a 5000 linhas.");
    check(output.rows.every(row=>row.length===output.cols.length),"A tabela tem dimensões inconsistentes.");
    check([...Object.values(output.metrics), ...output.rows.flat()].every(v=>typeof v!=="number" || Number.isFinite(v)),
      "Os valores ultrapassaram a precisão disponível.");
    return output;
  }
  function csv(cols,rows) {
    const cell=v=>{
      let s=String(v);
      if(typeof v==="string" && /^[\s\uFEFF]*[=+@-]/u.test(s)) s="'"+s;
      return '"'+s.replaceAll('"','""')+'"';
    };
    return "\uFEFF"+[cols,...rows].map(row=>row.map(cell).join(";")).join("\r\n");
  }
  function select(rows,term="",column=-1,direction=1) {
    const wanted=fold(term.trim());
    const filtered=rows.filter(row=>row.some(value=>fold(value).includes(wanted)));
    if(column>=0) filtered.sort((a,b)=>direction * (typeof a[column]==="number" && typeof b[column]==="number"
      ? a[column]-b[column] : String(a[column]).localeCompare(String(b[column]),"pt-BR",{numeric:true})));
    return filtered;
  }
  return {spec,run,csv,select};
})();
if (typeof module !== "undefined") module.exports=laboratorio;
