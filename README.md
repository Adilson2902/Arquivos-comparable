# Produto de maior preço

Exercício de Java que combina leitura de arquivos, tipos genéricos e ordenação natural. O programa recebe uma lista de produtos e encontra o de maior preço em uma passagem pela coleção. Um empate preserva o primeiro item.

## Leitura incremental

A leitura conserva apenas o melhor produto e a linha em processamento. O consumo de memória adicional depende do tamanho da maior linha. Uma marca de ordem de bytes UTF-8 (BOM) no início é ignorada. O preço na saída usa ponto decimal independentemente da região configurada no sistema.

Execute `javac -encoding UTF-8 -d out -sourcepath src test/CatalogoTeste.java && java -ea -cp out CatalogoTeste` para conferir empates, arquivos com BOM e falhas de leitura.

## Executar

Com JDK 8 ou superior, execute na raiz do projeto.

```sh
mkdir -p out
javac -encoding UTF-8 -d out -sourcepath src src/program/Main.java
java -cp out program.Main
java -cp out program.Main teste.txt
```

Os dois comandos de execução devem imprimir `Tablet,5550.00` depois de `MAX:`. Para usar uma lista própria, informe o caminho no lugar de `teste.txt`.

## Formato e validação

Use UTF-8, sem cabeçalho, um produto por linha e ponto como separador decimal. Nomes com vírgulas não são suportados. Linhas em branco são ignoradas. Preços negativos, não finitos ou inválidos interrompem a leitura e indicam a linha.

```text
Caderno,12.50
Caneta,3.40
```

[Main.java](src/program/Main.java) valida o arquivo, [Product.java](src/entities/Product.java) compara os preços e [ProductService.java](src/services/ProductService.java) encontra o máximo entre objetos comparáveis. O exercício usa `Double` para o preço.

## Análise de catálogo

Importe a lista lida pelo exercício Java, encontre empates no topo e simule o custo de uma compra.

Baixe o repositório e abra [o painel local](catalogo/index.html) no navegador. O exemplo já vem preenchido. Use nome,preço com ponto decimal. Acrescente uma terceira coluna opcional de quantidade, como Caneta,3.40,10. Use **Fixar referência**, altere os parâmetros e clique em **Analisar** para comparar os indicadores.

Até 500 linhas. Valores em reais com até duas casas decimais. Desconto arredondado no preço unitário e aplicado antes da multiplicação. O ranking mantém a ordem de entrada nos empates. A análise roda localmente e não altera a aplicação. Use dados fictícios. O CSV respeita a busca e a ordenação. O JSON inclui toda a entrada e os parâmetros.

Para testar o cálculo com Node.js 18 ou superior, execute `node --test catalogo/catalogo.test.cjs`.
