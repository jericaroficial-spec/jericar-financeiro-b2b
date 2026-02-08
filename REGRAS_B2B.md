# Regras de Negócio — Jericar Financeiro B2B

## 1. Repasse ao Fornecedor
- Margem da agência: 16,67%
- Repasse ao fornecedor: Venda - 16,67% = Venda × 83,33%
- Exemplo: Venda R$ 100.000 → Fornecedor R$ 83.330 | Agência R$ 16.670

## 2. Comissão Total: 8% (dividida)
- Head B2B: 3% das vendas
- Consultor B2B: 1,5% das vendas
- Restante (3,5%): fica com a agência como margem adicional

## 3. Faixas de Comissão B2B (volume alto, até 500k+)

| Faixa de Vendas          | Comissão Consultor (%) | Comissão Head (%) | Fixo Consultor (R$) | Bônus Meta (R$) |
|--------------------------|------------------------|-------------------|---------------------|------------------|
| Até R$ 50.000            | 1,5%                   | 3,0%              | R$ 0                | R$ 0             |
| R$ 50.001 a R$ 100.000   | 2,0%                   | 3,0%              | R$ 1.500            | R$ 0             |
| R$ 100.001 a R$ 200.000  | 2,5%                   | 3,0%              | R$ 2.000            | R$ 500           |
| R$ 200.001 a R$ 350.000  | 3,0%                   | 3,0%              | R$ 2.500            | R$ 1.000         |
| R$ 350.001 a R$ 500.000  | 3,5%                   | 3,0%              | R$ 3.000            | R$ 2.000         |
| R$ 500.001 a R$ 750.000  | 4,0%                   | 3,0%              | R$ 3.500            | R$ 3.500         |
| Acima de R$ 750.000      | 4,5%                   | 3,5%              | R$ 4.000            | R$ 5.000         |

Nota: Head B2B sobe para 3,5% apenas na faixa acima de 750k. Total máximo = 4,5% + 3,5% = 8%.

## 4. Selos de Performance (mesmos do B2C)

| Percentual de Desconto | Selo             | Prêmio Eficiência     |
|------------------------|------------------|-----------------------|
| 0% a 3%               | Vendedor Ouro    | +1,0% sobre vendas    |
| 3,01% a 7%            | Vendedor Prata   | +0,5% sobre vendas    |
| 7,01% a 10%           | Vendedor Bronze  | +0,2% sobre vendas    |
| Acima de 10%          | Alerta de Margem | 0% (sem prêmio)       |

Cálculo: percentual_desconto = desconto_total / vendas_b2b

## 5. Trava de Segurança: 10%
- Limite: 10% das vendas B2B
- Excesso descontado da comissão do consultor
- Valor negativo permitido

## 6. Descontos Autorizados (igual B2C)
- Não impacta selo
- Não impacta trava
- Reduz base de comissão
- Auditado

## 7. Valor Fixo Mensal
- Substitui faixa de comissão variável do consultor
- Demais componentes continuam normais

## 8. Fluxo Financeiro da Agência B2B

```
Faturamento Bruto = Vendas B2B

(-) Repasse Fornecedores = Vendas × 83,33%

(=) Margem Bruta = Vendas × 16,67%

(-) Desconto Concedido (não reduz fornecedor)

(=) Margem Após Desconto

(-) Comissão Consultor B2B (líquida paga)
(-) Comissão Head B2B

(=) Base para Nota Fiscal

(-) Imposto Estimado (6%)

(=) Lucro Líquido
```

## 9. Acessos
- Login geral: oi@jericar.com.br / 123456
- Gestão Agência: senha 0102030405#
- Head B2B: senha headb2b#

## 10. PDFs
- PDF Consultor: comissão, selos, trava, valor final
- PDF Head B2B: comissão do head, resumo de vendas
- PDF Agência (Jericar): fluxo completo com fornecedor, comissões, impostos, lucro
