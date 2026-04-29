import { useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const DEFAULT_COLORS = { assets: '#22c55e', liabilities: '#3b82f6', income: '#16a34a', expenses: '#f97316', goals: '#a855f7' };
const scenarios = { conservative: { mean: 0.03, vol: 0.08 }, base: { mean: 0.06, vol: 0.13 }, aggressive: { mean: 0.09, vol: 0.2 } };
const money = (n) => `$${Math.round(n || 0).toLocaleString()}`;
const sum = (arr) => arr.reduce((s, i) => s + Number(i.amount || 0), 0);

const sample = {
  assets: [{ id: crypto.randomUUID(), name: 'Checking', amount: 6200, color: DEFAULT_COLORS.assets }, { id: crypto.randomUUID(), name: 'Brokerage', amount: 14500, color: DEFAULT_COLORS.assets }],
  liabilities: [{ id: crypto.randomUUID(), name: 'Student Loan', amount: 11800, color: DEFAULT_COLORS.liabilities }],
  income: [{ id: crypto.randomUUID(), name: 'Take-home Pay', amount: 4200, color: DEFAULT_COLORS.income }],
  expenses: [{ id: crypto.randomUUID(), name: 'Rent + Utilities', amount: 1700, color: DEFAULT_COLORS.expenses }, { id: crypto.randomUUID(), name: 'Food + Transit', amount: 800, color: DEFAULT_COLORS.expenses }],
  goals: [{ id: crypto.randomUUID(), name: 'Emergency Fund', amount: 12000, targetYear: new Date().getFullYear() + 2, color: DEFAULT_COLORS.goals }]
};

function mc({ start, annual, years, runs, mean, vol }) {
  const randn = () => {
    let u = 0, v = 0;
    while (!u) u = Math.random();
    while (!v) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const paths = Array.from({ length: runs }, () => {
    const path = [start];
    let value = start;
    for (let y = 1; y <= years; y++) {
      value = Math.max(0, value * (1 + mean + vol * randn()) + annual);
      path.push(value);
    }
    return path;
  });

  return Array.from({ length: years + 1 }, (_, y) => {
    const values = paths.map((p) => p[y]).sort((a, b) => a - b);
    return { year: new Date().getFullYear() + y, conservative: values[Math.floor(runs * 0.1)], expected: values[Math.floor(runs * 0.5)], optimistic: values[Math.floor(runs * 0.9)] };
  });
}

function CategorySection({ title, items, setItems, defaultColor, goalMode = false }) {
  const add = () => setItems([...items, { id: crypto.randomUUID(), name: 'New Category', amount: 0, color: defaultColor, ...(goalMode ? { targetYear: new Date().getFullYear() + 1 } : {}) }]);
  const patch = (id, key, value) => setItems(items.map((x) => x.id === id ? { ...x, [key]: key === 'name' || key === 'color' ? value : Number(value) } : x));
  return <section className='card'><div className='row'><h3>{title}</h3><button onClick={add}>+ Add</button></div>{items.map((i) => <div className='item' key={i.id}><input value={i.name} onChange={(e) => patch(i.id, 'name', e.target.value)} /><input type='number' value={i.amount} onChange={(e) => patch(i.id, 'amount', e.target.value)} />{goalMode && <input type='number' value={i.targetYear} onChange={(e) => patch(i.id, 'targetYear', e.target.value)} />}<input type='color' value={i.color || defaultColor} onChange={(e) => patch(i.id, 'color', e.target.value)} /><button onClick={() => setItems(items.filter((x) => x.id !== i.id))}>Delete</button></div>)}</section>;
}

export default function App() {
  const saved = localStorage.getItem('fs_v2_data');
  const initial = saved ? JSON.parse(saved) : sample;
  const [tab, setTab] = useState('forecast');
  const [assets, setAssets] = useState(initial.assets);
  const [liabilities, setLiabilities] = useState(initial.liabilities);
  const [income, setIncome] = useState(initial.income);
  const [expenses, setExpenses] = useState(initial.expenses);
  const [goals, setGoals] = useState(initial.goals || sample.goals);
  const [scenario, setScenario] = useState('base');
  const [years, setYears] = useState(15);

  const netWorth = sum(assets) - sum(liabilities);
  const monthlySavings = sum(income) - sum(expenses);
  const projection = useMemo(() => mc({ start: netWorth, annual: monthlySavings * 12, years, runs: 2000, ...scenarios[scenario] }), [netWorth, monthlySavings, years, scenario]);
  const last = projection.at(-1);

  localStorage.setItem('fs_v2_data', JSON.stringify({ assets, liabilities, income, expenses, goals }));

  const tabs = ['forecast', 'cash flow', 'balance sheet', 'goals'];

  return <main>
    <header className='hero'><h1>Financial Snapshot V2</h1><p>Simple personal-finance planning with Monte Carlo forecasting.</p></header>

    <nav className='tabs'>{tabs.map((t) => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}</nav>

    <section className='kpis card'>
      <div><h4>Net Worth</h4><strong>{money(netWorth)}</strong></div>
      <div><h4>Monthly Savings</h4><strong>{money(monthlySavings)}</strong></div>
      <div><h4>Expected {last.year}</h4><strong>{money(last.expected)}</strong></div>
    </section>

    {tab === 'forecast' && <>
      <section className='card'>
        <div className='row'><h3>Forecast Controls</h3></div>
        <label>Scenario <select value={scenario} onChange={(e) => setScenario(e.target.value)}>{Object.keys(scenarios).map((s) => <option key={s}>{s}</option>)}</select></label>
        <label>Years <input type='range' min='5' max='30' value={years} onChange={(e) => setYears(Number(e.target.value))} /> {years}</label>
        <p className='explain'>Expected is median (p50). Optimistic and conservative are p90 and p10 outcomes from 2,000 simulations.</p>
      </section>
      <section className='card'><ResponsiveContainer width='100%' height={320}><LineChart data={projection}><CartesianGrid strokeDasharray='4 4' stroke='#3a4d6f66' /><XAxis dataKey='year' /><YAxis tickFormatter={money} /><Tooltip formatter={(v) => money(v)} /><Legend /><Line dataKey='optimistic' stroke='#22c55e' dot={false} /><Line dataKey='expected' stroke='#7c3aed' strokeWidth={3} dot={false} /><Line dataKey='conservative' stroke='#f97316' dot={false} /></LineChart></ResponsiveContainer></section>
    </>}

    {tab === 'cash flow' && <div className='grid'><CategorySection title='Monthly Income' items={income} setItems={setIncome} defaultColor={DEFAULT_COLORS.income} /><CategorySection title='Monthly Expenses' items={expenses} setItems={setExpenses} defaultColor={DEFAULT_COLORS.expenses} /></div>}
    {tab === 'balance sheet' && <div className='grid'><CategorySection title='Assets' items={assets} setItems={setAssets} defaultColor={DEFAULT_COLORS.assets} /><CategorySection title='Liabilities' items={liabilities} setItems={setLiabilities} defaultColor={DEFAULT_COLORS.liabilities} /></div>}
    {tab === 'goals' && <section><CategorySection title='Goals (amount + target year)' items={goals} setItems={setGoals} defaultColor={DEFAULT_COLORS.goals} goalMode /><section className='card'><h3>Goal Progress</h3>{goals.map((g) => <p key={g.id}><strong>{g.name}</strong>: {money(netWorth)} / {money(g.amount)} by {g.targetYear}</p>)}</section></section>}
  </main>;
}
