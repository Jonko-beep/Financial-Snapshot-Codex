import { useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const DEFAULT_COLORS = {
  assets: '#22c55e',
  liabilities: '#3b82f6',
  income: '#16a34a',
  expenses: '#f97316'
};

const sample = {
  assets: [{ id: crypto.randomUUID(), name: 'Checking', amount: 6200, color: DEFAULT_COLORS.assets }, { id: crypto.randomUUID(), name: 'Brokerage', amount: 14500, color: DEFAULT_COLORS.assets }],
  liabilities: [{ id: crypto.randomUUID(), name: 'Student Loan', amount: 11800, color: DEFAULT_COLORS.liabilities }],
  income: [{ id: crypto.randomUUID(), name: 'Take-home Pay', amount: 4200, color: DEFAULT_COLORS.income }],
  expenses: [{ id: crypto.randomUUID(), name: 'Rent + Utilities', amount: 1700, color: DEFAULT_COLORS.expenses }, { id: crypto.randomUUID(), name: 'Food + Transit', amount: 800, color: DEFAULT_COLORS.expenses }]
};

const scenarios = { conservative: { mean: 0.03, vol: 0.08 }, base: { mean: 0.06, vol: 0.13 }, aggressive: { mean: 0.09, vol: 0.2 } };

const money = (n) => `$${Math.round(n).toLocaleString()}`;
const sum = (arr) => arr.reduce((s, i) => s + Number(i.amount || 0), 0);

function mc({ start, annual, years, runs, mean, vol }) {
  const randn = () => {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const paths = [];
  for (let i = 0; i < runs; i++) {
    let v = start;
    const path = [v];
    for (let y = 1; y <= years; y++) {
      // yearly return shock around scenario mean
      v = Math.max(0, v * (1 + mean + vol * randn()) + annual);
      path.push(v);
    }
    paths.push(path);
  }
  const rows = [];
  for (let y = 0; y <= years; y++) {
    const arr = paths.map((p) => p[y]).sort((a, b) => a - b);
    rows.push({
      year: new Date().getFullYear() + y,
      conservative: arr[Math.floor(runs * 0.1)],
      expected: arr[Math.floor(runs * 0.5)],
      optimistic: arr[Math.floor(runs * 0.9)]
    });
  }
  return rows;
}

function CategorySection({ title, items, setItems, defaultColor }) {
  const add = () => setItems([...items, { id: crypto.randomUUID(), name: 'New Category', amount: 0, color: defaultColor }]);
  const del = (id) => setItems(items.filter((x) => x.id !== id));
  const patch = (id, key, value) => setItems(items.map((x) => x.id === id ? { ...x, [key]: key === 'amount' ? Number(value) : value } : x));
  return <section className='card'><div className='row'><h3>{title}</h3><button onClick={add}>+ Add</button></div>{items.map(i => <div key={i.id} className='item'><input value={i.name} onChange={e => patch(i.id,'name',e.target.value)} /><input type='number' value={i.amount} onChange={e => patch(i.id,'amount',e.target.value)} /><input type='color' value={i.color || defaultColor} onChange={e => patch(i.id,'color',e.target.value)} /><button onClick={() => del(i.id)}>Delete</button></div>)}</section>;
}

export default function App() {
  const saved = localStorage.getItem('fs_v2_data');
  const initial = saved ? JSON.parse(saved) : sample;
  const [assets, setAssets] = useState(initial.assets);
  const [liabilities, setLiabilities] = useState(initial.liabilities);
  const [income, setIncome] = useState(initial.income);
  const [expenses, setExpenses] = useState(initial.expenses);
  const [scenario, setScenario] = useState('base');
  const [years, setYears] = useState(15);

  const dataState = { assets, liabilities, income, expenses };
  localStorage.setItem('fs_v2_data', JSON.stringify(dataState));

  const netWorth = sum(assets) - sum(liabilities);
  const monthlySavings = sum(income) - sum(expenses);

  const projection = useMemo(() => mc({ start: netWorth, annual: monthlySavings * 12, years, runs: 2000, ...scenarios[scenario] }), [netWorth, monthlySavings, years, scenario]);
  const last = projection[projection.length - 1];

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(dataState, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'financial-snapshot-v2.json'; a.click();
  };

  return <main>
    <header><h1>Financial Snapshot V2</h1><p>Simple net worth + Monte Carlo forecast for early-career planning.</p></header>
    <section className='kpis card'>
      <div><h4>Current Net Worth</h4><strong>{money(netWorth)}</strong></div>
      <div><h4>Monthly Savings</h4><strong>{money(monthlySavings)}</strong></div>
      <div><h4>Expected ({last.year})</h4><strong>{money(last.expected)}</strong></div>
      <div><h4>Optimistic</h4><strong>{money(last.optimistic)}</strong></div>
      <div><h4>Conservative</h4><strong>{money(last.conservative)}</strong></div>
    </section>
    <section className='card'><div className='row'><h3>Forecast Controls</h3><button onClick={exportJson}>Export JSON</button></div>
      <label>Scenario <select value={scenario} onChange={e => setScenario(e.target.value)}>{Object.keys(scenarios).map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Years <input type='range' min='5' max='30' value={years} onChange={e => setYears(Number(e.target.value))} /> {years}</label>
      <p className='explain'>This forecast runs 2,000 randomized market paths. Expected is the middle outcome, optimistic is the top 10%, and conservative is the bottom 10%.</p>
    </section>
    <section className='card chart'>
      <ResponsiveContainer width='100%' height={320}>
        <LineChart data={projection}><CartesianGrid strokeDasharray='3 3' /><XAxis dataKey='year' /><YAxis tickFormatter={money} /><Tooltip formatter={(v) => money(v)} /><Legend />
          <Line dataKey='optimistic' stroke='#10b981' dot={false} />
          <Line dataKey='expected' stroke='#2563eb' dot={false} strokeWidth={3} />
          <Line dataKey='conservative' stroke='#f97316' dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </section>
    <div className='grid'>
      <CategorySection title='Assets' items={assets} setItems={setAssets} defaultColor={DEFAULT_COLORS.assets} />
      <CategorySection title='Liabilities' items={liabilities} setItems={setLiabilities} defaultColor={DEFAULT_COLORS.liabilities} />
      <CategorySection title='Monthly Income' items={income} setItems={setIncome} defaultColor={DEFAULT_COLORS.income} />
      <CategorySection title='Monthly Expenses' items={expenses} setItems={setExpenses} defaultColor={DEFAULT_COLORS.expenses} />
    </div>
  </main>;
}
