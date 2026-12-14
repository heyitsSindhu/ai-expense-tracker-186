import React from "react";
import { useEffect, useMemo, useState } from "react";
import {
  Wallet, Plus, Trash2, Download, Sparkles, TrendingUp,
  ReceiptText, Tags, CalendarDays, X, Pencil, Search
} from "lucide-react";
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";

const DEFAULT_CATEGORIES = [
  { id: "food", name: "Food", color: "#7c9cf5" },
  { id: "transport", name: "Transport", color: "#4d70d8" },
  { id: "bills", name: "Bills", color: "#263575" },
  { id: "shopping", name: "Shopping", color: "#a5b9f5" },
  { id: "entertainment", name: "Entertainment", color: "#8c78d8" },
  { id: "other", name: "Other", color: "#68738f" }
];

const money = (amount) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 2
}).format(Number(amount || 0));

const today = () => new Date().toISOString().slice(0, 10);

function suggestCategory(note, categories) {
  const text = note.toLowerCase();
  const rules = {
    food: ["food", "lunch", "dinner", "breakfast", "coffee", "tea", "restaurant", "grocery", "swiggy", "zomato"],
    transport: ["bus", "cab", "uber", "ola", "metro", "petrol", "fuel", "auto", "train"],
    bills: ["bill", "electricity", "water", "rent", "internet", "recharge", "wifi"],
    shopping: ["shirt", "dress", "shoes", "shopping", "amazon", "flipkart", "makeup"],
    entertainment: ["movie", "cinema", "netflix", "concert", "game", "outing"]
  };
  for (const [id, words] of Object.entries(rules)) {
    if (words.some((word) => text.includes(word)) && categories.some((c) => c.id === id)) return id;
  }
  return categories.find((c) => c.id === "other")?.id || categories[0]?.id || "";
}

function App() {
  const [categories, setCategories] = useState(() => {
    try { return JSON.parse(localStorage.getItem("expense-categories")) || DEFAULT_CATEGORIES; }
    catch { return DEFAULT_CATEGORIES; }
  });
  const [expenses, setExpenses] = useState(() => {
    try { return JSON.parse(localStorage.getItem("expenses")) || []; }
    catch { return []; }
  });
  const [showForm, setShowForm] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState(today().slice(0, 7));
  const [form, setForm] = useState({ amount: "", category: "", date: today(), note: "" });
  const [newCategory, setNewCategory] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => localStorage.setItem("expenses", JSON.stringify(expenses)), [expenses]);
  useEffect(() => localStorage.setItem("expense-categories", JSON.stringify(categories)), [categories]);

  const selectedExpenses = useMemo(
    () => expenses.filter((e) => e.date.startsWith(month)),
    [expenses, month]
  );
  const total = selectedExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const lastMonth = useMemo(() => {
    const [y, m] = month.split("-").map(Number);
    const d = new Date(y, m - 2, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    return expenses.filter((e) => e.date.startsWith(key)).reduce((s, e) => s + Number(e.amount), 0);
  }, [expenses, month]);
  const change = lastMonth === 0 ? null : ((total - lastMonth) / lastMonth) * 100;

  const categoryData = categories.map((c) => ({
    name: c.name,
    value: selectedExpenses.filter((e) => e.category === c.id).reduce((s, e) => s + Number(e.amount), 0),
    color: c.color
  })).filter((c) => c.value > 0);

  const trendData = useMemo(() => {
    const [year, mon] = month.split("-").map(Number);
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(year, mon - 1 - (5 - i), 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return {
        month: d.toLocaleString("en-IN", { month: "short" }),
        total: expenses.filter((e) => e.date.startsWith(key)).reduce((s, e) => s + Number(e.amount), 0)
      };
    });
  }, [expenses, month]);

  const visibleExpenses = [...expenses]
    .filter((e) => `${e.note} ${e.categoryName}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));

  function openForm() {
    setForm({ amount: "", category: categories[0]?.id || "", date: today(), note: "" });
    setShowForm(true);
  }

  function submitExpense(event) {
    event.preventDefault();
    if (!(Number(form.amount) > 0)) return setNotice("Enter an amount greater than zero.");
    if (!form.category) return setNotice("Please choose a category.");
    if (form.note.length > 120) return setNotice("Note must be 120 characters or fewer.");
    const category = categories.find((c) => c.id === form.category);
    setExpenses((old) => [{
      id: crypto.randomUUID(), amount: Number(form.amount), category: form.category,
      categoryName: category?.name || "Other", date: form.date, note: form.note.trim()
    }, ...old]);
    setShowForm(false);
    setNotice("Expense saved successfully.");
  }

  function deleteExpense(id) {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      setExpenses((old) => old.filter((e) => e.id !== id));
    }
  }

  function addCategory(event) {
    event.preventDefault();
    const name = newCategory.trim();
    if (!name) return;
    if (categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      setNotice("That category already exists."); return;
    }
    setCategories((old) => [...old, {
      id: `custom-${crypto.randomUUID()}`, name, color: "#647bd4"
    }]);
    setNewCategory("");
  }

  function deleteCategory(id) {
    if (expenses.some((e) => e.category === id)) {
      setNotice("This category is being used. Delete or recategorize those expenses first.");
      return;
    }
    setCategories((old) => old.filter((c) => c.id !== id));
  }

  function exportCSV() {
    const headers = ["Date", "Amount (INR)", "Category", "Note"];
    const rows = expenses.map((e) => [e.date, e.amount, e.categoryName, e.note]);
    const csv = [headers, ...rows].map((row) =>
      row.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")
    ).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "expense-tracker.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  const categoryName = (id) => categories.find((c) => c.id === id)?.name || "Other";

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-icon"><Wallet size={21}/></span> SpendWise <small>AI</small></a>
        <nav><a href="#dashboard">Dashboard</a><a href="#expenses">Expenses</a><button className="nav-link" onClick={() => setShowCategories(true)}>Categories</button></nav>
        <button className="primary small" onClick={openForm}><Plus size={17}/> Add Expense</button>
      </header>

      <main className="container" id="dashboard">
        <section className="welcome">
          <div><p className="eyebrow">YOUR MONEY, MADE CLEAR</p><h1>Track smarter.<br/><span>Spend better.</span></h1>
            <p className="sub">A simple view of where your money goes, every month.</p></div>
          <div className="welcome-art"><div className="art-circle"><Wallet size={54}/></div><div className="art-note">Small steps.<br/><b>Better savings.</b></div></div>
        </section>

        <div className="section-head"><div><p className="eyebrow">OVERVIEW</p><h2>Monthly snapshot</h2></div>
          <label className="month-picker"><CalendarDays size={17}/><input type="month" value={month} onChange={(e) => setMonth(e.target.value)}/></label>
        </div>

        <section className="stats">
          <article className="stat-card main-stat"><div className="stat-icon"><Wallet/></div><p>Total spent</p><h2>{money(total)}</h2><small>{new Date(month + "-01").toLocaleString("en-IN", { month: "long", year: "numeric" })}</small></article>
          <article className="stat-card"><div className="stat-icon pale"><ReceiptText/></div><p>Transactions</p><h2>{selectedExpenses.length}</h2><small>Recorded expenses</small></article>
          <article className="stat-card"><div className="stat-icon pale"><TrendingUp/></div><p>Compared to last month</p><h2 className={change > 0 ? "negative" : "positive"}>{change === null ? "—" : `${change > 0 ? "+" : ""}${change.toFixed(1)}%`}</h2><small>{lastMonth ? "Change in spending" : "No previous-month data"}</small></article>
        </section>

        <section className="analytics">
          <article className="panel"><div className="panel-heading"><div><p className="eyebrow">SPENDING PATTERN</p><h3>Category breakdown</h3></div><span className="soft-icon"><Tags size={18}/></span></div>
            {categoryData.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height={230}><PieChart><Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3}>{categoryData.map((entry, i) => <Cell key={i} fill={entry.color}/>)}</Pie><Tooltip formatter={(v) => money(v)}/></PieChart></ResponsiveContainer>
              <div className="legend">{categoryData.map((c) => <div key={c.name}><span style={{background:c.color}}/>{c.name}<b>{money(c.value)}</b></div>)}</div></div> : <div className="empty-chart">No expenses for this month yet.</div>}
          </article>
          <article className="panel"><div className="panel-heading"><div><p className="eyebrow">LAST SIX MONTHS</p><h3>Spending trend</h3></div><span className="soft-icon"><TrendingUp size={18}/></span></div>
            <ResponsiveContainer width="100%" height={260}><BarChart data={trendData} margin={{top:10,right:8,left:0,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f8"/><XAxis dataKey="month" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false} width={48}/><Tooltip formatter={(v) => money(v)}/><Bar dataKey="total" fill="#4d70d8" radius={[7,7,0,0]}/></BarChart></ResponsiveContainer>
          </article>
        </section>

        <section className="panel expenses-panel" id="expenses"><div className="panel-heading"><div><p className="eyebrow">YOUR RECORDS</p><h3>Recent expenses</h3></div><div className="table-actions"><label className="search"><Search size={16}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search expenses"/></label><button className="outline" onClick={exportCSV}><Download size={16}/> Export CSV</button></div></div>
          {visibleExpenses.length ? <div className="table-scroll"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>
            {visibleExpenses.map((e) => <tr key={e.id}><td>{new Date(e.date + "T00:00:00").toLocaleDateString("en-IN")}</td><td className="description">{e.note || "—"}</td><td><span className="tag" style={{background:(categories.find(c=>c.id===e.category)?.color || "#68738f")+"20", color:categories.find(c=>c.id===e.category)?.color || "#68738f"}}>{categoryName(e.category)}</span></td><td className="amount">{money(e.amount)}</td><td><button className="icon-button danger" title="Delete expense" onClick={() => deleteExpense(e.id)}><Trash2 size={16}/></button></td></tr>)}
          </tbody></table></div> : <div className="empty"><div className="empty-icon"><ReceiptText/></div><h3>No expenses found</h3><p>Add your first expense to see your records and analytics here.</p><button className="primary" onClick={openForm}><Plus size={17}/> Add your first expense</button></div>}
        </section>

        <p className="footer-note"><Sparkles size={14}/> Smart category suggestions run on your device. Your records stay in this browser.</p>
      </main>

      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")}><X size={15}/></button></div>}

      {showForm && <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && setShowForm(false)}><section className="modal"><div className="modal-head"><div><p className="eyebrow">NEW TRANSACTION</p><h2>Add an expense</h2></div><button className="icon-button" onClick={() => setShowForm(false)}><X/></button></div>
        <form onSubmit={submitExpense}><label>Amount (₹)<input autoFocus type="number" min="0.01" step="0.01" required placeholder="e.g. 450" value={form.amount} onChange={(e)=>setForm({...form,amount:e.target.value})}/></label>
          <label>Category<select required value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})}>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label>Date<input type="date" required value={form.date} onChange={(e)=>setForm({...form,date:e.target.value})}/></label>
          <label>Note <span className="muted">(optional, max 120 characters)</span><input maxLength="120" placeholder="e.g. Lunch with friends" value={form.note} onChange={(e)=>setForm({...form,note:e.target.value})}/></label>
          <button type="button" className="suggest" onClick={()=>{const id=suggestCategory(form.note,categories);setForm({...form,category:id});setNotice("Suggested category: "+categoryName(id));}}><Sparkles size={16}/> Suggest category with AI assistance</button>
          <div className="modal-actions"><button type="button" className="outline" onClick={()=>setShowForm(false)}>Cancel</button><button className="primary" type="submit">Save expense</button></div>
        </form></section></div>}

      {showCategories && <div className="overlay" onMouseDown={(e)=>e.target===e.currentTarget&&setShowCategories(false)}><section className="modal"><div className="modal-head"><div><p className="eyebrow">ORGANIZE</p><h2>Manage categories</h2></div><button className="icon-button" onClick={()=>setShowCategories(false)}><X/></button></div>
        <form className="add-category" onSubmit={addCategory}><input value={newCategory} onChange={(e)=>setNewCategory(e.target.value)} placeholder="New category name" maxLength="30"/><button className="primary" type="submit"><Plus size={16}/> Add</button></form>
        <div className="category-list">{categories.map(c=><div className="category-row" key={c.id}><span className="category-dot" style={{background:c.color}}/>{c.name}<small>{expenses.filter(e=>e.category===c.id).length} expenses</small><button className="icon-button danger" onClick={()=>deleteCategory(c.id)} title="Delete category"><Trash2 size={16}/></button></div>)}</div>
        <p className="hint">Categories currently used by expenses cannot be deleted.</p></section></div>}
    </div>
  );
}

export default App;