
import React, {useEffect, useMemo, useState} from 'react'
import {LayoutDashboard, Package, ShoppingCart, BrainCircuit, Bell, Search, Plus, ArrowDownToLine, ArrowUpFromLine, TrendingUp, Boxes, IndianRupee, RefreshCw, Trash2, X} from 'lucide-react'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid} from 'recharts'
import {api} from './api'

const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(n||0))
const initialForm = {name:'',sku:'',category:'',quantity:0,reorderLevel:5,unitPrice:0}

export default function App(){
  const [page,setPage]=useState('Dashboard')
  const [dashboard,setDashboard]=useState(null),[products,setProducts]=useState([]),[sales,setSales]=useState([])
  const [query,setQuery]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState('')
  const [modal,setModal]=useState(''),[form,setForm]=useState(initialForm),[editing,setEditing]=useState(null)
  const [sale,setSale]=useState({productId:'',quantity:1}),[stock,setStock]=useState({productId:'',quantity:1,type:'IN'})
  const [forecastId,setForecastId]=useState(''),[days,setDays]=useState(7),[forecast,setForecast]=useState(null),[busy,setBusy]=useState(false)

  async function load(){
    try {
      const [d,p,s]=await Promise.all([api.dashboard(),api.products(),api.sales()])
      setDashboard(d);setProducts(p);setSales(s);setError('')
    } catch(e){
      setError(`${e.message}. Check that MySQL and the Java backend are running.`)
    }
  }

  useEffect(()=>{load()},[])
  useEffect(()=>{
    const t=setTimeout(async()=>{
      try{setProducts(await api.products(query))}
      catch(e){setError(e.message)}
    },250)
    return()=>clearTimeout(t)
  },[query])

  const chartData=useMemo(()=>sales.slice(0,7).reverse().map(s=>({
    day:new Date(s.soldAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short'}),
    sales:Number(s.totalAmount)
  })),[sales])

  function openAdd(){setEditing(null);setForm(initialForm);setModal('product')}
  function openEdit(p){setEditing(p.id);setForm({...p});setModal('product')}

  async function saveProduct(e){
    e.preventDefault();setBusy(true)
    try{
      const data={...form,quantity:Number(form.quantity),reorderLevel:Number(form.reorderLevel),unitPrice:Number(form.unitPrice)}
      editing?await api.updateProduct(editing,data):await api.createProduct(data)
      setModal('');setNotice(editing?'Product updated':'Product added');await load()
    }catch(e){setError(e.message)}
    finally{setBusy(false)}
  }

  async function removeProduct(id){
    if(!confirm('Delete this product?'))return
    try{await api.deleteProduct(id);await load();setNotice('Product deleted')}
    catch(e){setError(e.message)}
  }

  async function submitSale(e){
    e.preventDefault()
    try{
      await api.createSale({productId:Number(sale.productId),quantity:Number(sale.quantity)})
      setModal('');await load();setNotice('Sale recorded and stock updated')
    }catch(e){setError(e.message)}
  }

  async function submitStock(e){
    e.preventDefault()
    try{
      await api.adjustStock(Number(stock.productId),Number(stock.quantity),stock.type)
      setModal('');await load();setNotice('Stock updated')
    }catch(e){setError(e.message)}
  }

  async function runForecast(e){
    e.preventDefault()
    try{setBusy(true);setForecast(await api.forecast(forecastId,days));setError('')}
    catch(e){setError(e.message)}
    finally{setBusy(false)}
  }

  const nav=[['Dashboard',LayoutDashboard],['Products',Package],['Sales',ShoppingCart],['Forecast',BrainCircuit]]

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark"><Boxes size={22}/></div>
        <div><b>IntelliStock</b><small>INVENTORY INTELLIGENCE</small></div>
      </div>
      <div className="nav-label">WORKSPACE</div>
      {nav.map(([label,Icon])=><button key={label} className={`nav-item ${page===label?'active':''}`} onClick={()=>setPage(label)}><Icon size={18}/>{label}</button>)}
      <div className="sidebar-bottom"><div className="status-dot"/> <span>System workspace</span><small>v1.0.0</small></div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div><div className="eyebrow">INVENTORY MANAGEMENT</div><h1>{page}</h1></div>
        <div className="top-actions">
          <span className="today">{new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</span>
          <button className="icon-button" title="Refresh" onClick={load}><RefreshCw size={17}/></button>
          <div className="avatar">A</div>
        </div>
      </header>

      {error&&<div className="alert error"><span>{error}</span><button onClick={()=>setError('')}><X size={16}/></button></div>}
      {notice&&<div className="alert success">{notice}<button onClick={()=>setNotice('')}><X size={16}/></button></div>}

      {page==='Dashboard'&&<Dashboard dashboard={dashboard} products={products} chartData={chartData} setPage={setPage}/>}

      {page==='Products'&&<section className="panel">
        <div className="section-head">
          <div><h2>Product inventory</h2><p>Manage your catalogue and stock levels.</p></div>
          <button className="primary" onClick={openAdd}><Plus size={17}/> Add product</button>
        </div>
        <div className="toolbar">
          <div className="search"><Search size={17}/><input placeholder="Search by product or SKU..." value={query} onChange={e=>setQuery(e.target.value)}/></div>
          <button className="secondary" onClick={()=>setModal('stock')}><ArrowDownToLine size={16}/> Adjust stock</button>
        </div>
        <ProductTable products={products} edit={openEdit} remove={removeProduct}/>
      </section>}

      {page==='Sales'&&<section className="panel">
        <div className="section-head">
          <div><h2>Sales transactions</h2><p>Record sales and review recent activity.</p></div>
          <button className="primary" onClick={()=>setModal('sale')}><Plus size={17}/> Record sale</button>
        </div>
        <div className="table-wrap"><table><thead><tr><th>PRODUCT</th><th>QUANTITY</th><th>AMOUNT</th><th>DATE</th></tr></thead>
          <tbody>
            {sales.map(s=><tr key={s.id}>
              <td><b>{s.product?.name}</b><small className="subcell">{s.product?.sku}</small></td>
              <td>{s.quantity}</td><td className="amount">{money(s.totalAmount)}</td><td>{new Date(s.soldAt).toLocaleString()}</td>
            </tr>)}
            {sales.length===0&&<Empty cols={4}/>}
          </tbody>
        </table></div>
      </section>}

      {page==='Forecast'&&<section className="forecast-grid">
        <div className="panel forecast-form">
          <div className="section-head">
            <div><h2>Demand forecasting</h2><p>Estimate near-term product demand.</p></div>
            <div className="ai-icon"><BrainCircuit/></div>
          </div>
          <form onSubmit={runForecast}>
            <label>Choose product
              <select required value={forecastId} onChange={e=>setForecastId(e.target.value)}>
                <option value="">Select a product</option>
                {products.map(p=><option value={p.id} key={p.id}>{p.name} ({p.sku})</option>)}
              </select>
            </label>
            <label>Forecast horizon
              <select value={days} onChange={e=>setDays(Number(e.target.value))}>
                <option value={7}>Next 7 days</option><option value={14}>Next 14 days</option><option value={30}>Next 30 days</option>
              </select>
            </label>
            <button className="primary full" disabled={busy||!forecastId}>{busy?'Generating...':'Generate forecast'} <TrendingUp size={17}/></button>
          </form>
          <p className="hint">Predictions are generated by the Python AI service using a 7-day moving-average baseline.</p>
        </div>
        <div className="panel forecast-result">
          <h2>Forecast results</h2>
          {forecast?<>
            <div className="forecast-method"><span>MODEL</span><b>{forecast.method}</b></div>
            <div className="forecast-number">{forecast.averageDailyDemand??'—'} <small>units / day</small></div>
            <p className="muted">{forecast.note}</p>
            <div className="prediction-list">{forecast.predictions?.map(x=><div key={x.date}><span>{x.date}</span><b>{x.predictedDemand} units</b></div>)}</div>
          </>:<div className="empty-state"><BrainCircuit size={35}/><b>Your forecast will appear here</b><span>Select a product and generate a prediction.</span></div>}
        </div>
      </section>}

      <footer>IntelliStock <span>Built with React · Spring Boot · Python · MySQL</span></footer>
    </main>

    {modal&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setModal('')}>
      <div className="modal">
        <div className="modal-head">
          <h2>{modal==='product'?(editing?'Edit product':'Add new product'):modal==='sale'?'Record a sale':'Adjust stock'}</h2>
          <button className="icon-button" onClick={()=>setModal('')}><X/></button>
        </div>
        {modal==='product'&&<form onSubmit={saveProduct} className="form-grid">
          {[['Product name','name','text'],['SKU','sku','text'],['Category','category','text'],['Quantity','quantity','number'],['Reorder level','reorderLevel','number'],['Unit price (₹)','unitPrice','number']].map(([label,key,type])=>
            <label key={key}>{label}<input required={key!=='category'} type={type} min={type==='number'?0:undefined} step={key==='unitPrice'?'0.01':1} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/></label>
          )}
          <button className="primary full span-two" disabled={busy}>{editing?'Save changes':'Create product'}</button>
        </form>}
        {modal==='sale'&&<form onSubmit={submitSale} className="stack-form">
          <label>Product
            <select required value={sale.productId} onChange={e=>setSale({...sale,productId:e.target.value})}>
              <option value="">Choose product</option>{products.map(p=><option key={p.id} value={p.id}>{p.name} · {p.quantity} in stock</option>)}
            </select>
          </label>
          <label>Quantity<input type="number" min="1" required value={sale.quantity} onChange={e=>setSale({...sale,quantity:e.target.value})}/></label>
          <button className="primary full">Save sale</button>
        </form>}
        {modal==='stock'&&<form onSubmit={submitStock} className="stack-form">
          <label>Product
            <select required value={stock.productId} onChange={e=>setStock({...stock,productId:e.target.value})}>
              <option value="">Choose product</option>{products.map(p=><option key={p.id} value={p.id}>{p.name} · {p.quantity} in stock</option>)}
            </select>
          </label>
          <label>Transaction type<select value={stock.type} onChange={e=>setStock({...stock,type:e.target.value})}><option value="IN">Stock in</option><option value="OUT">Stock out</option></select></label>
          <label>Quantity<input type="number" min="1" required value={stock.quantity} onChange={e=>setStock({...stock,quantity:e.target.value})}/></label>
          <button className="primary full">Update stock</button>
        </form>}
      </div>
    </div>}
  </div>
}

function Dashboard({dashboard:d,products,chartData,setPage}){
  const stats=[
    ['Total products',d?.totalProducts??'—',Package,'#eaf2ff'],
    ['Units in stock',d?.totalUnits??'—',Boxes,'#eaf2ff'],
    ['Inventory value',money(d?.inventoryValue),IndianRupee,'#eff6ff'],
    ['Low-stock alerts',d?.lowStockCount??'—',Bell,'#e8f0ff']
  ]

  return <>
    <div className="welcome">
      <div><span className="welcome-kicker">OVERVIEW</span><h2>Stock Overview</h2><p>Monitor inventory health and make smarter replenishment decisions.</p></div>
      <button className="secondary" onClick={()=>setPage('Products')}>View inventory <ArrowUpFromLine size={16}/></button>
    </div>
    <div className="stats-grid">
      {stats.map(([label,value,Icon,bg])=><div className="stat-card" key={label}>
        <div className="stat-top"><span>{label}</span><div style={{background:bg}}><Icon size={18}/></div></div>
        <strong>{value}</strong>
        <small>{label==='Low-stock alerts'?'Products at or below reorder level':label==='Inventory value'?'Current stock valuation':'Across all categories'}</small>
      </div>)}
    </div>
    <div className="content-grid">
      <div className="panel chart-panel">
        <div className="section-head"><div><h2>Recent sales</h2><p>Latest recorded transactions</p></div><span className="tag">LAST 7 RECORDS</span></div>
        {chartData.length?<ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7edf6"/><XAxis dataKey="day" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip formatter={v=>money(v)}/><Bar dataKey="sales" fill="#2563eb" radius={[6,6,0,0]}/></BarChart>
        </ResponsiveContainer>:<div className="empty-state compact">No sales yet. Record a sale to populate this chart.</div>}
      </div>
      <div className="panel low-panel">
        <div className="section-head"><div><h2>Low stock</h2><p>Products needing attention</p></div><span className="alert-count">{d?.lowStockCount??0}</span></div>
        {(d?.lowStockProducts||[]).slice(0,5).map(p=><div className="low-row" key={p.id}>
          <div className="product-avatar">{p.name?.slice(0,1)}</div><div className="low-name"><b>{p.name}</b><small>{p.sku}</small></div><span className="stock-pill">{p.quantity} left</span>
        </div>)}
        {!d?.lowStockProducts?.length&&<div className="empty-state compact">All products are above reorder level.</div>}
      </div>
    </div>
    <div className="panel table-panel">
      <div className="section-head"><div><h2>Product snapshot</h2><p>Your current catalogue</p></div><button className="text-button" onClick={()=>setPage('Products')}>View all products →</button></div>
      <ProductTable products={products.slice(0,5)}/>
    </div>
  </>
}

function ProductTable({products,edit,remove}){
  return <div className="table-wrap"><table>
    <thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>SKU</th><th>STOCK</th><th>UNIT PRICE</th>{edit&&<th>ACTIONS</th>}</tr></thead>
    <tbody>
      {products.map(p=><tr key={p.id}>
        <td><div className="product-cell"><div className="product-avatar">{p.name?.slice(0,1)}</div><b>{p.name}</b></div></td>
        <td>{p.category||'—'}</td><td className="sku">{p.sku}</td>
        <td><span className={`stock-pill ${p.quantity<=p.reorderLevel?'warning':''}`}>{p.quantity} units</span></td>
        <td className="amount">{money(p.unitPrice)}</td>
        {edit&&<td><button className="mini-action" onClick={()=>edit(p)}>Edit</button><button className="mini-action danger" onClick={()=>remove(p.id)}><Trash2 size={14}/></button></td>}
      </tr>)}
      {products.length===0&&<Empty cols={edit?6:5}/>}
    </tbody>
  </table></div>
}

function Empty({cols}){return <tr><td colSpan={cols} className="empty-cell">No records found.</td></tr>}
