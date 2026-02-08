/* =============================================
   Jericar Financeiro B2B v1.0
   Calculadora Financeira — Vendas Corporativas
   ============================================= */

const { useState, useMemo, useCallback, useEffect, useRef } = React;

/* ── Utilitários ── */
const formatBRL = (n) => {
  if (n === null || n === undefined || isNaN(n)) return 'R$ 0,00';
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const onlyDigits = (s) => s.replace(/\D/g, '');
const maskCPF = (v) => {
  v = onlyDigits(v);
  if (v.length > 11) v = v.slice(0, 11);
  return v.replace(/(\d{3})(\d)/, '$1.$2')
           .replace(/(\d{3})(\d)/, '$1.$2')
           .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
};
const pct = (n) => (n * 100).toFixed(2) + '%';
const today = () => {
  const d = new Date();
  return d.toLocaleDateString('pt-BR');
};
const mesAnoAtual = () => {
  const d = new Date();
  const meses = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  return meses[d.getMonth()] + '/' + d.getFullYear();
};

/* ── Credenciais ── */
const CRED_EMAIL = 'oi@jericar.com.br';
const CRED_SENHA = '123456';
const SENHA_GESTAO = '0102030405#';
const SENHA_HEAD = 'headb2b#';

/* ── Faixas de Comissão B2B ── */
const FAIXAS_B2B = [
  { min: 0,      max: 50000,   pConsultor: 0.010, pHead: 0.030, fixo: 0,    bonus: 0    },
  { min: 50001,  max: 100000,  pConsultor: 0.015, pHead: 0.030, fixo: 1000, bonus: 0    },
  { min: 100001, max: 200000,  pConsultor: 0.020, pHead: 0.030, fixo: 1500, bonus: 500  },
  { min: 200001, max: 350000,  pConsultor: 0.025, pHead: 0.030, fixo: 2000, bonus: 800  },
  { min: 350001, max: 500000,  pConsultor: 0.030, pHead: 0.030, fixo: 2500, bonus: 1500 },
  { min: 500001, max: 750000,  pConsultor: 0.035, pHead: 0.030, fixo: 3000, bonus: 2500 },
  { min: 750001, max: Infinity, pConsultor: 0.040, pHead: 0.035, fixo: 3500, bonus: 4000 },
];

const getFaixaB2B = (vendas) => {
  for (const f of FAIXAS_B2B) {
    if (vendas >= f.min && vendas <= f.max) return f;
  }
  return FAIXAS_B2B[FAIXAS_B2B.length - 1];
};

const faixaLabel = (f) => {
  if (f.max === Infinity) return 'Acima de ' + formatBRL(f.min - 1);
  if (f.min === 0) return 'Até ' + formatBRL(f.max);
  return formatBRL(f.min) + ' a ' + formatBRL(f.max);
};

/* ── Selos de Performance ── */
const getSelo = (pctDesc) => {
  if (pctDesc <= 0.03) return { nome: 'Vendedor Ouro', classe: 'selo-ouro', premio: 0.01, icon: '★' };
  if (pctDesc <= 0.07) return { nome: 'Vendedor Prata', classe: 'selo-prata', premio: 0.005, icon: '☆' };
  if (pctDesc <= 0.10) return { nome: 'Vendedor Bronze', classe: 'selo-bronze', premio: 0.002, icon: '◆' };
  return { nome: 'Alerta de Margem', classe: 'selo-alerta', premio: 0, icon: '⚠' };
};

/* ── Cálculos Principais ── */
const calcComissaoB2B = (baseCalcVendas, temFixo, vFixo) => {
  const faixa = getFaixaB2B(baseCalcVendas);
  const comissaoPercentual = round2(baseCalcVendas * faixa.pConsultor);
  const comissaoHead = round2(baseCalcVendas * faixa.pHead);
  const fixoFaixa = faixa.fixo;
  const bonus = faixa.bonus;

  let comissaoConsultor;
  let isFixo = false;
  if (temFixo && vFixo > 0) {
    comissaoConsultor = vFixo;
    isFixo = true;
  } else {
    comissaoConsultor = comissaoPercentual;
  }

  const totalConsultor = round2(comissaoConsultor + fixoFaixa + bonus);

  return {
    comissaoPercentual,
    pConsultor: faixa.pConsultor,
    comissaoHead,
    pHead: faixa.pHead,
    fixoFaixa,
    bonus,
    isFixo,
    totalConsultor,
    faixa
  };
};

/* ── Componente FAQ ── */
const FAQItem = ({ pergunta, resposta }) => {
  const [aberto, setAberto] = useState(false);
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden transition-all-smooth mb-2">
      <button
        onClick={() => setAberto(!aberto)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-all-smooth"
      >
        <span className="font-semibold text-slate-700 text-sm pr-4">{pergunta}</span>
        <span className={`text-slate-400 transition-transform duration-300 ${aberto ? 'rotate-180' : ''}`}>
          ▼
        </span>
      </button>
      <div className={`faq-content px-5 text-sm text-slate-600 leading-relaxed ${aberto ? 'open' : ''}`}>
        {resposta}
      </div>
    </div>
  );
};

/* ── Tela de Login ── */
const LoginScreen = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    if (email === CRED_EMAIL && senha === CRED_SENHA) {
      onLogin();
    } else {
      setErro('E-mail ou senha incorretos.');
    }
  };

  return (
    <div className="login-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center">
              <span className="text-white font-black text-lg">J</span>
            </div>
            <div>
              <h1 className="text-white font-black text-2xl tracking-tight">JERICAR</h1>
              <p className="text-blue-300 text-xs font-semibold tracking-widest">FINANCEIRO B2B</p>
            </div>
          </div>
          <p className="text-slate-400 text-sm">Calculadora de Comissões — Vendas Corporativas</p>
        </div>

        <form onSubmit={handleLogin} className="bg-white/10 backdrop-blur-lg rounded-[2rem] p-8 card-shadow-lg border border-white/10">
          <div className="mb-5">
            <label className="block text-slate-300 text-xs font-bold mb-2 uppercase tracking-wider">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErro(''); }}
              className="w-full bg-white/10 text-white rounded-xl px-4 py-3 text-sm border border-white/10 focus:border-blue-400 placeholder-slate-500"
              placeholder="seu@email.com"
            />
          </div>
          <div className="mb-6">
            <label className="block text-slate-300 text-xs font-bold mb-2 uppercase tracking-wider">Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => { setSenha(e.target.value); setErro(''); }}
              className="w-full bg-white/10 text-white rounded-xl px-4 py-3 text-sm border border-white/10 focus:border-blue-400 placeholder-slate-500"
              placeholder="••••••"
            />
          </div>
          {erro && <p className="text-rose-400 text-xs font-semibold mb-4 text-center">{erro}</p>}
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-3 rounded-2xl transition-all-smooth btn-hover text-sm uppercase tracking-wider"
          >
            Entrar
          </button>
        </form>

        <p className="text-center text-slate-500 text-xs mt-6">Jericar Viagens — Departamento Financeiro B2B v1.0</p>
      </div>
    </div>
  );
};

/* ── Dashboard Principal ── */
const Dashboard = ({ onLogout }) => {
  /* Estado: Identificação */
  const [nomeConsultor, setNomeConsultor] = useState('');
  const [cpfConsultor, setCpfConsultor] = useState('');
  const [mesRef, setMesRef] = useState(mesAnoAtual());

  /* Estado: Vendas */
  const [vendasB2B, setVendasB2B] = useState('');
  const [descontoConsultor, setDescontoConsultor] = useState('');

  /* Estado: Descontos Autorizados (lista dinâmica) */
  const [descontosAutorizados, setDescontosAutorizados] = useState([]);

  const addDesconto = () => {
    setDescontosAutorizados([...descontosAutorizados, { valor: '', autorizado_por: '', data: '' }]);
  };
  const removeDesconto = (idx) => {
    setDescontosAutorizados(descontosAutorizados.filter((_, i) => i !== idx));
  };
  const updateDesconto = (idx, field, val) => {
    const arr = [...descontosAutorizados];
    arr[idx] = { ...arr[idx], [field]: val };
    setDescontosAutorizados(arr);
  };

  /* Estado: Ajustes */
  const [reembolsos, setReembolsos] = useState('');
  const [adiantamentos, setAdiantamentos] = useState('');

  /* Estado: Valor Fixo */
  const [temFixo, setTemFixo] = useState(false);
  const [valorFixo, setValorFixo] = useState('');

  /* Estado: Áreas restritas */
  const [senhaGestao, setSenhaGestao] = useState('');
  const [gestaoLiberada, setGestaoLiberada] = useState(false);
  const [senhaHead, setSenhaHead] = useState('');
  const [headLiberado, setHeadLiberado] = useState(false);

  /* Estado: FAQ */
  const [buscaFAQ, setBuscaFAQ] = useState('');

  /* Parsear valores */
  const v = parseFloat(vendasB2B) || 0;
  const desc = parseFloat(descontoConsultor) || 0;
  const descAut = descontosAutorizados.reduce((acc, d) => acc + (parseFloat(d.valor) || 0), 0);
  const reimb = parseFloat(reembolsos) || 0;
  const adiant = parseFloat(adiantamentos) || 0;
  const vFixo = parseFloat(valorFixo) || 0;

  /* ── Cálculos (useMemo) ── */
  const calc = useMemo(() => {
    /* Base de cálculo (descontos autorizados reduzem base) */
    const baseCalcVendas = Math.max(0, v - descAut);

    /* Comissão */
    const com = calcComissaoB2B(baseCalcVendas, temFixo, vFixo);

    /* Selo de Performance */
    const pctDesconto = v > 0 ? desc / v : 0;
    const selo = getSelo(pctDesconto);
    const premioEficiencia = round2(v * selo.premio);

    /* Trava de Segurança 10% */
    const limiteTrava = round2(v * 0.10);
    const excesso = round2(Math.max(0, desc - limiteTrava));

    /* Total Acumulado Consultor */
    const totalAcumulado = round2(com.totalConsultor + premioEficiencia);

    /* Valor Final Consultor */
    const valorFinal = round2(totalAcumulado - excesso + reimb - adiant);

    /* Comissão Head B2B */
    const comissaoHead = com.comissaoHead;

    /* ── Fluxo Financeiro da Agência ── */
    const faturamentoBruto = v;
    const repasseFornecedor = round2(v * 0.8333); /* 100% - 16,67% */
    const margemBruta = round2(v * 0.1667);
    const margemAposDesconto = round2(margemBruta - desc);
    const comissaoLiquidaPaga = round2(Math.max(0, valorFinal));
    const baseNF = round2(margemAposDesconto - comissaoLiquidaPaga - comissaoHead);
    const imposto = round2(Math.max(0, baseNF) * 0.06);
    const lucroLiquido = round2(baseNF - imposto);

    /* Autogestão */
    const franquiaUtilizada = limiteTrava > 0 ? (desc / limiteTrava) * 100 : 0;
    const margemOuro = round2(Math.max(0, v * 0.03 - desc));
    const margemPrata = round2(Math.max(0, v * 0.07 - desc));
    const margemBronze = round2(Math.max(0, v * 0.10 - desc));

    return {
      baseCalcVendas,
      com,
      pctDesconto,
      selo,
      premioEficiencia,
      limiteTrava,
      excesso,
      totalAcumulado,
      valorFinal,
      comissaoHead,
      faturamentoBruto,
      repasseFornecedor,
      margemBruta,
      margemAposDesconto,
      comissaoLiquidaPaga,
      baseNF,
      imposto,
      lucroLiquido,
      franquiaUtilizada,
      margemOuro,
      margemPrata,
      margemBronze,
      descAut
    };
  }, [v, desc, descAut, descontosAutorizados, reimb, adiant, temFixo, vFixo]);

  /* ── Gestão Agência ── */
  const handleGestao = () => {
    if (senhaGestao === SENHA_GESTAO) {
      setGestaoLiberada(true);
    } else {
      alert('Senha incorreta.');
    }
  };

  /* ── Head B2B ── */
  const handleHead = () => {
    if (senhaHead === SENHA_HEAD) {
      setHeadLiberado(true);
    } else {
      alert('Senha incorreta.');
    }
  };

  /* ── Geração de PDF — Consultor ── */
  const gerarPDFConsultor = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const w = doc.internal.pageSize.getWidth();

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('JERI CAR AGENCIA DE VIAGENS LTDA', w / 2, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Relatório de Comissão — Consultor B2B', w / 2, 28, { align: 'center' });
    doc.text('Gerado em: ' + today(), w / 2, 34, { align: 'center' });

    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(0.5);
    doc.line(14, 38, w - 14, 38);

    /* Identificação */
    doc.autoTable({
      startY: 44,
      head: [['Identificação', 'Dados']],
      body: [
        ['Consultor B2B', nomeConsultor || '—'],
        ['CPF/CNPJ', cpfConsultor || '—'],
        ['Período', mesRef],
      ],
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    /* Vendas e Descontos */
    const vendasBody = [
      ['Vendas B2B', formatBRL(v)],
      ['Desconto Consultor', formatBRL(desc)],
    ];
    descontosAutorizados.forEach((d, i) => {
      const dataFmt = d.data ? d.data.split('-').reverse().join('/') : '—';
      vendasBody.push(['Desc. Autorizado #' + (i+1) + ' (' + (d.autorizado_por || '—') + ' - ' + dataFmt + ')', formatBRL(parseFloat(d.valor) || 0)]);
    });
    if (descontosAutorizados.length > 1) vendasBody.push(['Total Descontos Autorizados', formatBRL(descAut)]);
    vendasBody.push(['Base de Cálculo', formatBRL(calc.baseCalcVendas)]);
    vendasBody.push(['% Desconto s/ Vendas', pct(calc.pctDesconto)]);
    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Vendas e Descontos', 'Valor']],
      body: vendasBody,
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    /* Performance */
    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Performance Comercial', 'Dados']],
      body: [
        ['Selo', calc.selo.nome],
        ['Prêmio Eficiência', formatBRL(calc.premioEficiencia)],
        ['Franquia Utilizada', calc.franquiaUtilizada.toFixed(1) + '%'],
      ],
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    /* Trava de Segurança */
    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Trava de Segurança (10%)', 'Valor']],
      body: [
        ['Limite (10% das vendas)', formatBRL(calc.limiteTrava)],
        ['Desconto Total', formatBRL(desc)],
        ['Excesso', formatBRL(calc.excesso)],
        ['Dedução na Comissão', calc.excesso > 0 ? '-' + formatBRL(calc.excesso) : 'Nenhuma'],
      ],
      theme: 'grid',
      headStyles: { fillColor: [244, 63, 94], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    /* Detalhamento da Comissão */
    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Detalhamento da Comissão', 'Valor']],
      body: [
        ['Comissão (' + (calc.com.pConsultor * 100).toFixed(1) + '%)', formatBRL(calc.com.isFixo ? calc.com.totalConsultor - calc.com.fixoFaixa - calc.com.bonus : calc.com.comissaoPercentual)],
        [calc.com.isFixo ? 'Valor Fixo Mensal' : 'Faixa Fixa', calc.com.isFixo ? formatBRL(vFixo) : formatBRL(calc.com.fixoFaixa)],
        ['Bônus Meta', formatBRL(calc.com.bonus)],
        ['Prêmio Eficiência', formatBRL(calc.premioEficiencia)],
        ['Total Acumulado', formatBRL(calc.totalAcumulado)],
        ['(-) Excesso Trava', formatBRL(calc.excesso)],
        ['(+) Reembolsos', formatBRL(reimb)],
        ['(-) Adiantamentos', formatBRL(adiant)],
        ['VALOR FINAL', formatBRL(calc.valorFinal)],
      ],
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    /* Autogestão */
    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Autogestão — Franquia de Desconto', 'Valor']],
      body: [
        ['Franquia Utilizada', calc.franquiaUtilizada.toFixed(1) + '%'],
        ['Margem p/ Ouro (até 3%)', formatBRL(calc.margemOuro)],
        ['Margem p/ Prata (até 7%)', formatBRL(calc.margemPrata)],
        ['Margem p/ Bronze (até 10%)', formatBRL(calc.margemBronze)],
      ],
      theme: 'grid',
      headStyles: { fillColor: [245, 158, 11], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    /* Assinaturas */
    const ySign = doc.lastAutoTable.finalY + 25;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.line(14, ySign, 90, ySign);
    doc.text('Jean Alves Canuto de Almeida', 14, ySign + 5);
    doc.text('Jericar Viagens — Responsável', 14, ySign + 10);

    doc.line(120, ySign, w - 14, ySign);
    doc.text(nomeConsultor || 'Consultor B2B', 120, ySign + 5);
    doc.text('CPF/CNPJ: ___________________', 120, ySign + 10);

    doc.setFontSize(7);
    doc.setTextColor(150);
    doc.text('Jericar Financeiro B2B v1.0 — Documento gerado automaticamente', w / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });

    doc.save('Comissao_Consultor_B2B_' + (nomeConsultor || 'consultor').replace(/\s/g, '_') + '.pdf');
  };

  /* ── Geração de PDF — Head B2B ── */
  const gerarPDFHead = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const w = doc.internal.pageSize.getWidth();

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('JERI CAR AGENCIA DE VIAGENS LTDA', w / 2, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Relatório de Comissão — Head B2B', w / 2, 28, { align: 'center' });
    doc.text('Gerado em: ' + today(), w / 2, 34, { align: 'center' });

    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(0.5);
    doc.line(14, 38, w - 14, 38);

    doc.autoTable({
      startY: 44,
      head: [['Informações', 'Dados']],
      body: [
        ['Período', mesRef],
        ['Consultor Vinculado', nomeConsultor || '—'],
      ],
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    const headVendasBody = [
      ['Vendas B2B', formatBRL(v)],
      ['Desconto Consultor', formatBRL(desc)],
    ];
    descontosAutorizados.forEach((d, i) => {
      const dataFmt = d.data ? d.data.split('-').reverse().join('/') : '—';
      headVendasBody.push(['Desc. Autorizado #' + (i+1) + ' (' + (d.autorizado_por || '—') + ' - ' + dataFmt + ')', formatBRL(parseFloat(d.valor) || 0)]);
    });
    if (descontosAutorizados.length > 1) headVendasBody.push(['Total Descontos Autorizados', formatBRL(descAut)]);
    headVendasBody.push(['Base de Cálculo', formatBRL(calc.baseCalcVendas)]);
    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Resumo de Vendas', 'Valor']],
      body: headVendasBody,
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Comissão Head B2B', 'Valor']],
      body: [
        ['Percentual', (calc.com.pHead * 100).toFixed(1) + '%'],
        ['Base de Cálculo', formatBRL(calc.baseCalcVendas)],
        ['Comissão Head B2B', formatBRL(calc.comissaoHead)],
      ],
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    /* Assinaturas */
    const ySign = doc.lastAutoTable.finalY + 25;
    doc.setFontSize(8);
    doc.line(14, ySign, 90, ySign);
    doc.text('Jean Alves Canuto de Almeida', 14, ySign + 5);
    doc.text('Jericar Viagens — Responsável', 14, ySign + 10);

    doc.line(120, ySign, w - 14, ySign);
    doc.text('Head B2B', 120, ySign + 5);
    doc.text('CPF/CNPJ: ___________________', 120, ySign + 10);

    doc.setFontSize(7);
    doc.setTextColor(150);
    doc.text('Jericar Financeiro B2B v1.0 — Documento gerado automaticamente', w / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });

    doc.save('Comissao_Head_B2B_' + mesRef.replace('/', '_') + '.pdf');
  };

  /* ── Geração de PDF — Agência (Jericar) ── */
  const gerarPDFAgencia = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const w = doc.internal.pageSize.getWidth();

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('JERI CAR AGENCIA DE VIAGENS LTDA', w / 2, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Relatório Financeiro — Gestão Agência B2B', w / 2, 28, { align: 'center' });
    doc.text('Gerado em: ' + today(), w / 2, 34, { align: 'center' });

    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(0.5);
    doc.line(14, 38, w - 14, 38);

    doc.autoTable({
      startY: 44,
      head: [['Identificação', 'Dados']],
      body: [
        ['Consultor B2B', nomeConsultor || '—'],
        ['CPF/CNPJ', cpfConsultor || '—'],
        ['Período', mesRef],
      ],
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    const agFluxoBody = [
      ['Faturamento Bruto (Vendas B2B)', formatBRL(calc.faturamentoBruto)],
      ['(-) Repasse Fornecedores (83,33%)', formatBRL(calc.repasseFornecedor)],
      ['(=) Margem Bruta (16,67%)', formatBRL(calc.margemBruta)],
      ['(-) Desconto Consultor', formatBRL(desc)],
    ];
    descontosAutorizados.forEach((d, i) => {
      const dataFmt = d.data ? d.data.split('-').reverse().join('/') : '—';
      agFluxoBody.push(['(-) Desc. Aut. #' + (i+1) + ' (' + (d.autorizado_por || '—') + ' - ' + dataFmt + ')', formatBRL(parseFloat(d.valor) || 0)]);
    });
    if (descontosAutorizados.length > 1) agFluxoBody.push(['(-) Total Descontos Autorizados', formatBRL(descAut)]);
    else if (descontosAutorizados.length === 0) agFluxoBody.push(['(-) Desconto Autorizado', formatBRL(0)]);
    agFluxoBody.push(
      ['(=) Margem Após Descontos', formatBRL(calc.margemAposDesconto)],
      ['(-) Comissão Consultor B2B', formatBRL(calc.comissaoLiquidaPaga)],
      ['(-) Comissão Head B2B', formatBRL(calc.comissaoHead)],
      ['(=) Base para Nota Fiscal', formatBRL(calc.baseNF)],
      ['(-) Imposto Estimado (6%)', formatBRL(calc.imposto)],
      ['(=) LUCRO LÍQUIDO', formatBRL(calc.lucroLiquido)],
    );
    const lucroRowIdx = agFluxoBody.length - 1;
    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Fluxo Financeiro B2B', 'Valor']],
      body: agFluxoBody,
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
      didParseCell: function(data) {
        if (data.row.index === lucroRowIdx) {
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.fillColor = [240, 253, 244];
        }
      }
    });

    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Detalhamento de Comissões', 'Consultor B2B', 'Head B2B']],
      body: [
        ['Percentual', (calc.com.pConsultor * 100).toFixed(1) + '%', (calc.com.pHead * 100).toFixed(1) + '%'],
        ['Valor Comissão', formatBRL(calc.com.comissaoPercentual), formatBRL(calc.comissaoHead)],
        ['Faixa Fixa', formatBRL(calc.com.fixoFaixa), '—'],
        ['Bônus Meta', formatBRL(calc.com.bonus), '—'],
        ['Prêmio Eficiência', formatBRL(calc.premioEficiencia), '—'],
        ['(-) Excesso Trava', formatBRL(calc.excesso), '—'],
        ['(+) Reembolsos', formatBRL(reimb), '—'],
        ['(-) Adiantamentos', formatBRL(adiant), '—'],
        ['TOTAL PAGO', formatBRL(calc.comissaoLiquidaPaga), formatBRL(calc.comissaoHead)],
      ],
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
      didParseCell: function(data) {
        if (data.row.index === 8) {
          data.cell.styles.fontStyle = 'bold';
        }
      }
    });

    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Performance', 'Dados']],
      body: [
        ['Selo', calc.selo.nome],
        ['% Desconto s/ Vendas', pct(calc.pctDesconto)],
        ['Franquia Utilizada', calc.franquiaUtilizada.toFixed(1) + '%'],
      ],
      theme: 'grid',
      headStyles: { fillColor: [245, 158, 11], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    doc.setFontSize(7);
    doc.setTextColor(150);
    doc.text('Jericar Financeiro B2B v1.0 — Documento gerado automaticamente', w / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });

    doc.save('Relatorio_Agencia_B2B_' + mesRef.replace('/', '_') + '.pdf');
  };

  /* ── FAQ Data ── */
  const faqData = [
    { p: 'O que são os selos de performance?', r: 'São classificações baseadas no percentual de desconto concedido sobre as vendas. Ouro (0-3%) dá +1% de prêmio, Prata (3,01-7%) dá +0,5%, Bronze (7,01-10%) dá +0,2%, e Alerta (acima de 10%) não dá prêmio.' },
    { p: 'Como funciona a trava de segurança?', r: 'A trava limita o desconto total a 10% das vendas. Qualquer excesso é descontado integralmente da comissão do consultor. O valor pode ficar negativo, significando que o consultor fica devendo.' },
    { p: 'O desconto reduz o valor do fornecedor?', r: 'Não. O desconto concedido pelo consultor sai integralmente da margem da agência. O fornecedor sempre recebe 83,33% do valor cheio da venda.' },
    { p: 'O que é desconto autorizado?', r: 'É um desconto com aval da gerência para fechar vendas estratégicas. Ele reduz a base de cálculo da comissão, mas não impacta o selo de performance nem a trava de segurança.' },
    { p: 'Como funciona o valor fixo mensal?', r: 'Consultores com acordo de remuneração fixa têm o valor fixo substituindo a comissão percentual variável. Os demais componentes (faixa fixa, bônus, prêmio) continuam normais.' },
    { p: 'Como o selo é consolidado no mês?', r: 'O selo é calculado sobre o total acumulado do mês. Isso permite que vendas sem desconto diluam o percentual de desconto, melhorando o selo ao longo do período.' },
    { p: 'O que acontece se a comissão ficar negativa?', r: 'É permitido. Se o excesso da trava for maior que a comissão acumulada, o consultor fica com saldo devedor, que pode ser compensado em meses seguintes.' },
    { p: 'Como acessar a área de Gestão da Agência?', r: 'A área de Gestão da Agência é protegida por senha administrativa. Insira a senha correta no campo indicado para visualizar o fluxo financeiro completo.' },
  ];

  const faqFiltrado = faqData.filter(f =>
    buscaFAQ === '' || f.p.toLowerCase().includes(buscaFAQ.toLowerCase()) || f.r.toLowerCase().includes(buscaFAQ.toLowerCase())
  );

  /* ── Render ── */
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-black text-sm">J</span>
            </div>
            <div>
              <h1 className="font-black text-slate-800 text-lg tracking-tight leading-none">JERICAR FINANCEIRO</h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="badge-b2b">B2B</span>
                <span className="text-slate-400 text-[10px] font-semibold">v1.0</span>
              </div>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="text-slate-400 hover:text-slate-600 text-sm font-semibold transition-all-smooth"
          >
            Sair
          </button>
        </div>
      </header>

      {/* Conteúdo */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-12 gap-6">

          {/* ═══ COLUNA ESQUERDA — INPUTS ═══ */}
          <div className="col-span-12 lg:col-span-5 space-y-6">

            {/* Identificação */}
            <div className="bg-white rounded-[2rem] p-8 card-shadow animate-fade-in">
              <h2 className="font-black text-slate-800 text-base tracking-tight mb-6 flex items-center gap-2">
                <span className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 text-sm">1</span>
                Identificação
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-500 text-xs font-bold mb-1.5 uppercase tracking-wider">Nome do Consultor B2B</label>
                  <input type="text" value={nomeConsultor} onChange={e => setNomeConsultor(e.target.value)}
                    className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 border border-transparent"
                    placeholder="Nome completo" />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-bold mb-1.5 uppercase tracking-wider">CPF / CNPJ</label>
                  <input type="text" value={cpfConsultor} onChange={e => setCpfConsultor(maskCPF(e.target.value))}
                    className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 border border-transparent"
                    placeholder="000.000.000-00" />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-bold mb-1.5 uppercase tracking-wider">Mês de Referência</label>
                  <input type="text" value={mesRef} onChange={e => setMesRef(e.target.value)}
                    className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 border border-transparent"
                    placeholder="Fevereiro/2026" />
                </div>
              </div>
            </div>

            {/* Vendas e Descontos */}
            <div className="bg-white rounded-[2rem] p-8 card-shadow animate-fade-in">
              <h2 className="font-black text-slate-800 text-base tracking-tight mb-6 flex items-center gap-2">
                <span className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 text-sm">2</span>
                Vendas B2B e Descontos
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-500 text-xs font-bold mb-1.5 uppercase tracking-wider">Vendas B2B (R$)</label>
                  <input type="number" value={vendasB2B} onChange={e => setVendasB2B(e.target.value)}
                    className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 border border-transparent"
                    placeholder="0,00" min="0" step="0.01" />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-bold mb-1.5 uppercase tracking-wider">Desconto Consultor (R$)</label>
                  <input type="number" value={descontoConsultor} onChange={e => setDescontoConsultor(e.target.value)}
                    className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 border border-transparent"
                    placeholder="0,00" min="0" step="0.01" />
                </div>
              </div>
            </div>

            {/* Descontos Autorizados */}
            <div className="bg-white rounded-[2rem] p-8 card-shadow animate-fade-in">
              <h2 className="font-black text-slate-800 text-base tracking-tight mb-6 flex items-center gap-2">
                <span className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600 text-sm">3</span>
                Descontos Autorizados
              </h2>

              {descontosAutorizados.length === 0 && (
                <p className="text-slate-400 text-xs mb-4">Nenhum desconto autorizado adicionado.</p>
              )}

              {descontosAutorizados.map((d, idx) => (
                <div key={idx} className="bg-slate-50 rounded-xl p-4 mb-3 border border-slate-200 relative">
                  <button onClick={() => removeDesconto(idx)}
                    className="absolute top-2 right-3 text-rose-400 hover:text-rose-600 text-lg font-bold transition-all-smooth" title="Remover">×</button>
                  <p className="text-amber-600 font-bold text-xs mb-3 uppercase tracking-wider">Desconto #{idx + 1}</p>
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="block text-slate-500 text-[10px] font-bold mb-1 uppercase tracking-wider">Valor (R$)</label>
                      <input type="number" value={d.valor} onChange={e => updateDesconto(idx, 'valor', e.target.value)}
                        className="w-full bg-white rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 border border-slate-200"
                        placeholder="0,00" min="0" step="0.01" />
                    </div>
                    <div>
                      <label className="block text-slate-500 text-[10px] font-bold mb-1 uppercase tracking-wider">Autorizado por</label>
                      <input type="text" value={d.autorizado_por} onChange={e => updateDesconto(idx, 'autorizado_por', e.target.value)}
                        className="w-full bg-white rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 border border-slate-200"
                        placeholder="Nome de quem autorizou" />
                    </div>
                    <div>
                      <label className="block text-slate-500 text-[10px] font-bold mb-1 uppercase tracking-wider">Data da Autorização</label>
                      <input type="date" value={d.data} onChange={e => updateDesconto(idx, 'data', e.target.value)}
                        className="w-full bg-white rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 border border-slate-200" />
                    </div>
                  </div>
                </div>
              ))}

              <button onClick={addDesconto}
                className="w-full mt-2 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold py-2.5 px-4 rounded-xl text-sm transition-all-smooth border border-amber-200 flex items-center justify-center gap-2">
                <span className="text-lg">+</span> Adicionar Desconto Autorizado
              </button>

              {descontosAutorizados.length > 0 && (
                <div className="mt-3 bg-amber-50 rounded-xl px-4 py-2.5 flex items-center justify-between">
                  <span className="text-amber-700 text-xs font-bold uppercase">Total Descontos Autorizados</span>
                  <span className="text-amber-800 font-black text-sm">{formatBRL(descAut)}</span>
                </div>
              )}

              <p className="text-slate-400 text-[10px] mt-2 leading-relaxed">Reduz a base de cálculo da comissão. Não impacta selo nem trava.</p>
            </div>

            {/* Ajustes */}
            <div className="bg-white rounded-[2rem] p-8 card-shadow animate-fade-in">
              <h2 className="font-black text-slate-800 text-base tracking-tight mb-6 flex items-center gap-2">
                <span className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center text-violet-600 text-sm">4</span>
                Ajustes
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-500 text-xs font-bold mb-1.5 uppercase tracking-wider">Reembolsos (R$)</label>
                  <input type="number" value={reembolsos} onChange={e => setReembolsos(e.target.value)}
                    className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 border border-transparent"
                    placeholder="0,00" min="0" step="0.01" />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-bold mb-1.5 uppercase tracking-wider">Adiantamentos (R$)</label>
                  <input type="number" value={adiantamentos} onChange={e => setAdiantamentos(e.target.value)}
                    className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 border border-transparent"
                    placeholder="0,00" min="0" step="0.01" />
                </div>
              </div>
            </div>

            {/* Valor Fixo */}
            <div className="bg-white rounded-[2rem] p-8 card-shadow animate-fade-in">
              <h2 className="font-black text-slate-800 text-base tracking-tight mb-6 flex items-center gap-2">
                <span className="w-8 h-8 bg-cyan-100 rounded-lg flex items-center justify-center text-cyan-600 text-sm">5</span>
                Valor Fixo Mensal
              </h2>
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-600 text-sm font-semibold">Consultor possui valor fixo?</span>
                <div className={`toggle-switch ${temFixo ? 'active' : ''}`} onClick={() => setTemFixo(!temFixo)}></div>
              </div>
              {temFixo && (
                <div className="animate-fade-in">
                  <label className="block text-slate-500 text-xs font-bold mb-1.5 uppercase tracking-wider">Valor Fixo (R$)</label>
                  <input type="number" value={valorFixo} onChange={e => setValorFixo(e.target.value)}
                    className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 border border-transparent"
                    placeholder="0,00" min="0" step="0.01" />
                  <p className="text-slate-400 text-[10px] mt-2 leading-relaxed">Substitui a comissão percentual variável. Demais componentes continuam normais.</p>
                </div>
              )}
            </div>
          </div>

          {/* ═══ COLUNA DIREITA — RESULTADOS ═══ */}
          <div className="col-span-12 lg:col-span-7 space-y-6">

            {/* Performance Comercial */}
            <div className="bg-white rounded-[2rem] p-8 card-shadow animate-fade-in">
              <h2 className="font-black text-slate-800 text-base tracking-tight mb-6">Performance Comercial</h2>
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <span className={`selo-badge ${calc.selo.classe}`}>
                  {calc.selo.icon} {calc.selo.nome}
                </span>
                <span className="text-slate-500 text-xs font-semibold">
                  Desconto: {pct(calc.pctDesconto)} das vendas
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Prêmio Eficiência</p>
                  <p className="text-slate-800 font-black text-lg">{formatBRL(calc.premioEficiencia)}</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Faixa Atual</p>
                  <p className="text-slate-800 font-bold text-xs">{faixaLabel(calc.com.faixa)}</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Base de Cálculo</p>
                  <p className="text-slate-800 font-black text-lg">{formatBRL(calc.baseCalcVendas)}</p>
                </div>
              </div>
            </div>

            {/* Autogestão */}
            <div className="bg-white rounded-[2rem] p-8 card-shadow animate-fade-in">
              <h2 className="font-black text-slate-800 text-base tracking-tight mb-6">Autogestão — Franquia de Desconto</h2>

              <div className="mb-6">
                <div className="flex justify-between mb-2">
                  <span className="text-slate-500 text-xs font-bold">Franquia Utilizada</span>
                  <span className={`text-xs font-black ${calc.franquiaUtilizada > 100 ? 'text-rose-600' : calc.franquiaUtilizada > 70 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {calc.franquiaUtilizada.toFixed(1)}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className={`progress-bar-fill ${calc.franquiaUtilizada > 100 ? 'bg-rose-500' : calc.franquiaUtilizada > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    style={{ width: Math.min(100, calc.franquiaUtilizada) + '%' }}
                  ></div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-center">
                  <p className="text-[10px] font-bold text-yellow-700 uppercase mb-1">Margem p/ Ouro</p>
                  <p className="font-black text-yellow-800 text-sm">{formatBRL(calc.margemOuro)}</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
                  <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Margem p/ Prata</p>
                  <p className="font-black text-slate-700 text-sm">{formatBRL(calc.margemPrata)}</p>
                </div>
                <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 text-center">
                  <p className="text-[10px] font-bold text-orange-700 uppercase mb-1">Margem p/ Bronze</p>
                  <p className="font-black text-orange-800 text-sm">{formatBRL(calc.margemBronze)}</p>
                </div>
              </div>
            </div>

            {/* Trava de Segurança */}
            <div className="bg-white rounded-[2rem] p-8 card-shadow animate-fade-in">
              <h2 className="font-black text-slate-800 text-base tracking-tight mb-6">Trava de Segurança (10%)</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Limite</p>
                  <p className="text-slate-800 font-black text-sm">{formatBRL(calc.limiteTrava)}</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Desconto Total</p>
                  <p className="text-slate-800 font-black text-sm">{formatBRL(desc)}</p>
                </div>
                <div className={`rounded-xl p-4 ${calc.excesso > 0 ? 'bg-rose-50' : 'bg-emerald-50'}`}>
                  <p className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${calc.excesso > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>Excesso</p>
                  <p className={`font-black text-sm ${calc.excesso > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{formatBRL(calc.excesso)}</p>
                </div>
                <div className={`rounded-xl p-4 ${calc.excesso > 0 ? 'bg-rose-50' : 'bg-slate-50'}`}>
                  <p className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${calc.excesso > 0 ? 'text-rose-400' : 'text-slate-400'}`}>Dedução</p>
                  <p className={`font-black text-sm ${calc.excesso > 0 ? 'text-rose-600' : 'text-slate-700'}`}>
                    {calc.excesso > 0 ? '-' + formatBRL(calc.excesso) : 'Nenhuma'}
                  </p>
                </div>
              </div>
            </div>

            {/* Detalhamento da Comissão */}
            <div className="bg-white rounded-[2rem] p-8 card-shadow animate-fade-in">
              <h2 className="font-black text-slate-800 text-base tracking-tight mb-6">Detalhamento da Comissão — Consultor B2B</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm table-striped">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3 px-4 text-slate-500 text-[11px] font-bold uppercase tracking-wider">Componente</th>
                      <th className="text-right py-3 px-4 text-slate-500 text-[11px] font-bold uppercase tracking-wider">Valor</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-700">
                    <tr className="border-b border-slate-100">
                      <td className="py-3 px-4 font-semibold">
                        {calc.com.isFixo ? 'Valor Fixo Mensal' : 'Comissão (' + (calc.com.pConsultor * 100).toFixed(1) + '%)'}
                      </td>
                      <td className="py-3 px-4 text-right font-bold">
                        {calc.com.isFixo ? formatBRL(vFixo) : formatBRL(calc.com.comissaoPercentual)}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="py-3 px-4 font-semibold">Faixa Fixa</td>
                      <td className="py-3 px-4 text-right font-bold">{formatBRL(calc.com.fixoFaixa)}</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="py-3 px-4 font-semibold">Bônus Meta</td>
                      <td className="py-3 px-4 text-right font-bold">{formatBRL(calc.com.bonus)}</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="py-3 px-4 font-semibold">Prêmio Eficiência ({calc.selo.nome})</td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-600">{formatBRL(calc.premioEficiencia)}</td>
                    </tr>
                    <tr className="border-b border-slate-200 bg-blue-50">
                      <td className="py-3 px-4 font-black">Total Acumulado</td>
                      <td className="py-3 px-4 text-right font-black text-blue-700">{formatBRL(calc.totalAcumulado)}</td>
                    </tr>
                    {calc.excesso > 0 && (
                      <tr className="border-b border-slate-100">
                        <td className="py-3 px-4 font-semibold text-rose-600">(-) Excesso Trava</td>
                        <td className="py-3 px-4 text-right font-bold text-rose-600">-{formatBRL(calc.excesso)}</td>
                      </tr>
                    )}
                    {reimb > 0 && (
                      <tr className="border-b border-slate-100">
                        <td className="py-3 px-4 font-semibold text-emerald-600">(+) Reembolsos</td>
                        <td className="py-3 px-4 text-right font-bold text-emerald-600">+{formatBRL(reimb)}</td>
                      </tr>
                    )}
                    {adiant > 0 && (
                      <tr className="border-b border-slate-100">
                        <td className="py-3 px-4 font-semibold text-amber-600">(-) Adiantamentos</td>
                        <td className="py-3 px-4 text-right font-bold text-amber-600">-{formatBRL(adiant)}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Resumo Final */}
            <div className={`rounded-[2rem] p-8 card-shadow-lg animate-fade-in ${calc.valorFinal >= 0 ? 'bg-gradient-to-br from-blue-600 to-blue-800' : 'bg-gradient-to-br from-rose-600 to-rose-800'}`}>
              <h2 className="font-black text-white/80 text-sm tracking-tight mb-2 uppercase">Valor Final — Consultor B2B</h2>
              <p className="font-black text-white text-4xl tracking-tight mb-4">{formatBRL(calc.valorFinal)}</p>
              {calc.valorFinal < 0 && (
                <p className="text-white/70 text-xs font-semibold mb-4">Saldo devedor — o excesso de desconto superou a comissão acumulada.</p>
              )}
              <button
                onClick={gerarPDFConsultor}
                className="bg-white/20 hover:bg-white/30 text-white font-bold py-2.5 px-6 rounded-xl text-sm transition-all-smooth btn-hover"
              >
                Baixar PDF do Consultor
              </button>
            </div>

            {/* ═══ ÁREA HEAD B2B (Restrita) ═══ */}
            <div className="bg-white rounded-[2rem] p-8 card-shadow animate-fade-in">
              <h2 className="font-black text-slate-800 text-base tracking-tight mb-2 flex items-center gap-2">
                Comissão Head B2B
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md uppercase">Acesso Restrito</span>
              </h2>
              <p className="text-slate-400 text-xs mb-6">Insira a senha do Head B2B para visualizar a comissão.</p>

              {!headLiberado ? (
                <div className="flex gap-3">
                  <input
                    type="password"
                    value={senhaHead}
                    onChange={e => setSenhaHead(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleHead()}
                    className="flex-1 bg-slate-50 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 border border-transparent"
                    placeholder="Senha Head B2B"
                  />
                  <button
                    onClick={handleHead}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all-smooth btn-hover"
                  >
                    Acessar
                  </button>
                </div>
              ) : (
                <div className="animate-fade-in">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 mb-4">
                    <p className="text-emerald-500 text-[10px] font-bold uppercase tracking-wider mb-1">Comissão Head B2B ({(calc.com.pHead * 100).toFixed(1)}%)</p>
                    <p className="text-emerald-800 font-black text-3xl">{formatBRL(calc.comissaoHead)}</p>
                    <p className="text-emerald-500 text-xs font-semibold mt-2">Base: {formatBRL(calc.baseCalcVendas)} | Vendas: {formatBRL(v)}</p>
                  </div>
                  <button
                    onClick={gerarPDFHead}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-6 rounded-xl text-sm transition-all-smooth btn-hover"
                  >
                    Baixar PDF do Head B2B
                  </button>
                </div>
              )}
            </div>

            {/* ═══ GESTÃO AGÊNCIA (Restrita) ═══ */}
            <div className="bg-white rounded-[2rem] p-8 card-shadow animate-fade-in">
              <h2 className="font-black text-slate-800 text-base tracking-tight mb-2 flex items-center gap-2">
                Gestão Agência
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md uppercase">Administrativo</span>
              </h2>
              <p className="text-slate-400 text-xs mb-6">Fluxo financeiro completo — acesso restrito à administração.</p>

              {!gestaoLiberada ? (
                <div className="flex gap-3">
                  <input
                    type="password"
                    value={senhaGestao}
                    onChange={e => setSenhaGestao(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleGestao()}
                    className="flex-1 bg-slate-50 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 border border-transparent"
                    placeholder="Senha administrativa"
                  />
                  <button
                    onClick={handleGestao}
                    className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all-smooth btn-hover"
                  >
                    Acessar
                  </button>
                </div>
              ) : (
                <div className="animate-fade-in">
                  <div className="overflow-x-auto mb-6">
                    <table className="w-full text-sm table-striped">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className="text-left py-3 px-4 text-slate-500 text-[11px] font-bold uppercase tracking-wider">Fluxo Financeiro B2B</th>
                          <th className="text-right py-3 px-4 text-slate-500 text-[11px] font-bold uppercase tracking-wider">Valor</th>
                        </tr>
                      </thead>
                      <tbody className="text-slate-700">
                        <tr className="border-b border-slate-100">
                          <td className="py-3 px-4 font-semibold">Faturamento Bruto (Vendas B2B)</td>
                          <td className="py-3 px-4 text-right font-bold">{formatBRL(calc.faturamentoBruto)}</td>
                        </tr>
                        <tr className="border-b border-slate-100">
                          <td className="py-3 px-4 font-semibold text-rose-600">(-) Repasse Fornecedores (83,33%)</td>
                          <td className="py-3 px-4 text-right font-bold text-rose-600">{formatBRL(calc.repasseFornecedor)}</td>
                        </tr>
                        <tr className="border-b border-slate-200 bg-blue-50">
                          <td className="py-3 px-4 font-black">(=) Margem Bruta (16,67%)</td>
                          <td className="py-3 px-4 text-right font-black text-blue-700">{formatBRL(calc.margemBruta)}</td>
                        </tr>
                        <tr className="border-b border-slate-100">
                          <td className="py-3 px-4 font-semibold text-rose-600">(-) Desconto Consultor</td>
                          <td className="py-3 px-4 text-right font-bold text-rose-600">{formatBRL(desc)}</td>
                        </tr>
                        {descontosAutorizados.map((d, i) => {
                          const dataFmt = d.data ? d.data.split('-').reverse().join('/') : '—';
                          return (
                            <tr key={'da'+i} className="border-b border-slate-100">
                              <td className="py-3 px-4 font-semibold text-amber-600">(-) Desc. Aut. #{i+1} ({d.autorizado_por || '—'} — {dataFmt})</td>
                              <td className="py-3 px-4 text-right font-bold text-amber-600">{formatBRL(parseFloat(d.valor) || 0)}</td>
                            </tr>
                          );
                        })}
                        {descontosAutorizados.length > 1 && (
                          <tr className="border-b border-slate-100 bg-amber-50">
                            <td className="py-3 px-4 font-black text-amber-700">(-) Total Descontos Autorizados</td>
                            <td className="py-3 px-4 text-right font-black text-amber-700">{formatBRL(descAut)}</td>
                          </tr>
                        )}
                        {descontosAutorizados.length === 0 && (
                          <tr className="border-b border-slate-100">
                            <td className="py-3 px-4 font-semibold text-amber-600">(-) Desconto Autorizado</td>
                            <td className="py-3 px-4 text-right font-bold text-amber-600">{formatBRL(0)}</td>
                          </tr>
                        )}
                        <tr className="border-b border-slate-200 bg-slate-50">
                          <td className="py-3 px-4 font-black">(=) Margem Após Descontos</td>
                          <td className={`py-3 px-4 text-right font-black ${calc.margemAposDesconto < 0 ? 'text-rose-600' : 'text-slate-800'}`}>
                            {formatBRL(calc.margemAposDesconto)}
                          </td>
                        </tr>
                        <tr className="border-b border-slate-100">
                          <td className="py-3 px-4 font-semibold text-rose-600">(-) Comissão Consultor B2B</td>
                          <td className="py-3 px-4 text-right font-bold text-rose-600">{formatBRL(calc.comissaoLiquidaPaga)}</td>
                        </tr>
                        <tr className="border-b border-slate-100">
                          <td className="py-3 px-4 font-semibold text-rose-600">(-) Comissão Head B2B</td>
                          <td className="py-3 px-4 text-right font-bold text-rose-600">{formatBRL(calc.comissaoHead)}</td>
                        </tr>
                        <tr className="border-b border-slate-200 bg-slate-50">
                          <td className="py-3 px-4 font-black">(=) Base para Nota Fiscal</td>
                          <td className="py-3 px-4 text-right font-black">{formatBRL(calc.baseNF)}</td>
                        </tr>
                        <tr className="border-b border-slate-100">
                          <td className="py-3 px-4 font-semibold text-rose-600">(-) Imposto Estimado (6%)</td>
                          <td className="py-3 px-4 text-right font-bold text-rose-600">{formatBRL(calc.imposto)}</td>
                        </tr>
                        <tr className={`${calc.lucroLiquido >= 0 ? 'bg-emerald-50' : 'bg-rose-50'}`}>
                          <td className="py-3 px-4 font-black">(=) LUCRO LÍQUIDO</td>
                          <td className={`py-3 px-4 text-right font-black text-lg ${calc.lucroLiquido >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {formatBRL(calc.lucroLiquido)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Resumo de Comissões Pagas */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                      <p className="text-blue-400 text-[10px] font-bold uppercase tracking-wider mb-1">Comissão Consultor</p>
                      <p className="text-blue-800 font-black text-lg">{formatBRL(calc.comissaoLiquidaPaga)}</p>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                      <p className="text-emerald-400 text-[10px] font-bold uppercase tracking-wider mb-1">Comissão Head B2B</p>
                      <p className="text-emerald-800 font-black text-lg">{formatBRL(calc.comissaoHead)}</p>
                    </div>
                  </div>

                  {calc.margemAposDesconto < 0 && (
                    <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 mb-6">
                      <p className="text-rose-700 font-bold text-sm">Alerta: Margem negativa detectada!</p>
                      <p className="text-rose-500 text-xs mt-1">O desconto concedido superou a margem bruta da agência nesta operação.</p>
                    </div>
                  )}

                  <button
                    onClick={gerarPDFAgencia}
                    className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-2.5 px-6 rounded-xl text-sm transition-all-smooth btn-hover"
                  >
                    Baixar PDF da Agência
                  </button>
                </div>
              )}
            </div>

            {/* Tabela de Faixas */}
            <div className="bg-white rounded-[2rem] p-8 card-shadow animate-fade-in">
              <h2 className="font-black text-slate-800 text-base tracking-tight mb-6">Tabela de Faixas B2B</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] table-striped">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-2 px-3 text-slate-500 font-bold uppercase tracking-wider">Faixa de Vendas</th>
                      <th className="text-center py-2 px-3 text-slate-500 font-bold uppercase tracking-wider">Consultor</th>
                      <th className="text-center py-2 px-3 text-slate-500 font-bold uppercase tracking-wider">Head</th>
                      <th className="text-right py-2 px-3 text-slate-500 font-bold uppercase tracking-wider">Fixo</th>
                      <th className="text-right py-2 px-3 text-slate-500 font-bold uppercase tracking-wider">Bônus</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-700">
                    {FAIXAS_B2B.map((f, i) => (
                      <tr key={i} className={`border-b border-slate-100 ${calc.com.faixa === f ? 'bg-blue-50 font-bold' : ''}`}>
                        <td className="py-2 px-3">{faixaLabel(f)}</td>
                        <td className="py-2 px-3 text-center">{(f.pConsultor * 100).toFixed(1)}%</td>
                        <td className="py-2 px-3 text-center">{(f.pHead * 100).toFixed(1)}%</td>
                        <td className="py-2 px-3 text-right">{formatBRL(f.fixo)}</td>
                        <td className="py-2 px-3 text-right">{formatBRL(f.bonus)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-slate-400 text-[10px] mt-3">A faixa atual está destacada em azul. Total máximo de comissão: 8% (Consultor + Head).</p>
            </div>

            {/* FAQ */}
            <div className="bg-white rounded-[2rem] p-8 card-shadow animate-fade-in">
              <h2 className="font-black text-slate-800 text-base tracking-tight mb-4">Perguntas Frequentes</h2>
              <input
                type="text"
                value={buscaFAQ}
                onChange={e => setBuscaFAQ(e.target.value)}
                className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 border border-transparent mb-4"
                placeholder="Buscar pergunta..."
              />
              <div className="space-y-0">
                {faqFiltrado.map((f, i) => (
                  <FAQItem key={i} pergunta={f.p} resposta={f.r} />
                ))}
                {faqFiltrado.length === 0 && (
                  <p className="text-slate-400 text-sm text-center py-4">Nenhuma pergunta encontrada.</p>
                )}
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 mt-12 py-6 text-center">
        <p className="text-slate-400 text-xs font-semibold">Jericar Viagens — Departamento Financeiro B2B v1.0</p>
        <p className="text-slate-300 text-[10px] mt-1">Calculadora de Comissões para Vendas Corporativas</p>
      </footer>
    </div>
  );
};

/* ── App Principal ── */
const App = () => {
  const [logado, setLogado] = useState(false);

  return logado
    ? <Dashboard onLogout={() => setLogado(false)} />
    : <LoginScreen onLogin={() => setLogado(true)} />;
};

/* ── Render ── */
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
