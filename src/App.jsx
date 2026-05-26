import { useState, useMemo, useRef } from 'react'

const C = {
  blue:'#1877f2', blueSoft:'#e7f0fd',
  green:'#1a9e5c', greenSoft:'#e6f7ee',
  red:'#e03e3e', redSoft:'#fdeaea',
  amber:'#d97706', amberSoft:'#fef3c7',
  purple:'#7c3aed', purpleSoft:'#ede9fe',
  teal:'#0d9488', tealSoft:'#ccfbf1',
  pink:'#db2777', pinkSoft:'#fce7f3',
  gray:'#6b7280', grayBg:'#f4f5f7',
  border:'#e2e4ea', white:'#ffffff',
  text:'#1a1a2e', textSub:'#6b7280',
}

// ── helpers ────────────────────────────────────────────────────
const fmt  = n => (isNaN(n)||!isFinite(n)) ? '0'  : Number(n.toFixed(0)).toLocaleString()
const fmtD = n => (isNaN(n)||!isFinite(n)) ? '$0' : '$'+Number(n.toFixed(0)).toLocaleString()
const fmtX = n => (isNaN(n)||!isFinite(n)) ? '0x' : n.toFixed(2)+'x'
const fmtP = n => (isNaN(n)||!isFinite(n)) ? '0%' : n.toFixed(1)+'%'

function runCalc(budget,cpm,ctr,cvr,aov,cogs,shipping,refundPct) {
  const adSpend      = budget
  const impressions  = cpm>0 ? (adSpend/cpm)*1000 : 0
  const clicks       = impressions*(ctr/100)
  const grossPurch   = clicks*(cvr/100)
  const refunds      = grossPurch*(refundPct/100)
  const purchases    = grossPurch-refunds
  const revenue      = purchases*aov
  const costOfGoods  = purchases*cogs
  const shippingCost = purchases*shipping
  const totalCost    = adSpend+costOfGoods+shippingCost
  const grossProfit  = revenue-totalCost
  const roas         = adSpend>0 ? revenue/adSpend : 0
  const netMargin    = revenue>0 ? (grossProfit/revenue)*100 : 0
  const cpa          = purchases>0 ? adSpend/purchases : 0
  const cpc          = clicks>0 ? adSpend/clicks : 0
  const margin       = aov-cogs-shipping
  const breakEvenROAS = margin>0 ? aov/margin : 0
  return { adSpend, impressions, clicks, purchases, revenue,
           costOfGoods, shippingCost, refunds, totalCost,
           grossProfit, roas, netMargin, cpa, cpc, breakEvenROAS }
}

// ── shared components ──────────────────────────────────────────
function Field({ label, value, onChange, prefix='', suffix='', hint }) {
  return (
    <div style={{ marginBottom:12 }}>
      <label style={{ display:'block', fontSize:11, fontWeight:500, color:C.textSub, marginBottom:4, textTransform:'uppercase', letterSpacing:'0.04em' }}>{label}</label>
      <div style={{ display:'flex', alignItems:'center', background:C.white, border:`1.5px solid ${C.border}`, borderRadius:8, overflow:'hidden' }}>
        {prefix && <span style={{ padding:'0 8px', fontSize:13, color:C.gray, background:'#f9fafb', borderRight:`1px solid ${C.border}` }}>{prefix}</span>}
        <input type="number" value={value} onChange={e=>onChange(parseFloat(e.target.value)||0)}
          style={{ flex:1, border:'none', outline:'none', padding:'8px 10px', fontSize:14, fontFamily:'Inter', color:C.text, background:'transparent' }} />
        {suffix && <span style={{ padding:'0 8px', fontSize:13, color:C.gray, background:'#f9fafb', borderLeft:`1px solid ${C.border}` }}>{suffix}</span>}
      </div>
      {hint && <p style={{ fontSize:10, color:C.textSub, marginTop:3 }}>{hint}</p>}
    </div>
  )
}

function Metric({ label, value, sub, accent, big }) {
  return (
    <div style={{ background:accent ? accent+'18':C.white, border:`1.5px solid ${accent ? accent+'40':C.border}`, borderRadius:10, padding:big?'16px 18px':'12px 16px' }}>
      <p style={{ fontSize:11, fontWeight:500, color:accent||C.textSub, textTransform:'uppercase', letterSpacing:'0.04em', marginBottom:4 }}>{label}</p>
      <p style={{ fontSize:big?28:20, fontWeight:600, color:accent||C.text, lineHeight:1.1 }}>{value}</p>
      {sub && <p style={{ fontSize:12, color:C.textSub, marginTop:4 }}>{sub}</p>}
    </div>
  )
}

function SectionHead({ children, icon }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:8, margin:'16px 0 10px' }}>
      <span style={{ fontSize:14 }}>{icon}</span>
      <h3 style={{ fontSize:12, fontWeight:600, color:C.textSub, textTransform:'uppercase', letterSpacing:'0.06em' }}>{children}</h3>
    </div>
  )
}

function BEGauge({ roas, breakEven }) {
  const pct = Math.min((roas/(breakEven*2))*100, 100)
  const isProfit = roas>=breakEven
  const color = roas<breakEven*0.85 ? C.red : roas<breakEven ? C.amber : C.green
  return (
    <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:10, padding:'14px 16px' }}>
      <p style={{ fontSize:11, fontWeight:500, color:C.textSub, textTransform:'uppercase', letterSpacing:'0.04em', marginBottom:8 }}>Break-even gauge</p>
      <div style={{ position:'relative', height:10, background:`linear-gradient(to right,${C.redSoft},${C.amberSoft},${C.greenSoft})`, borderRadius:5 }}>
        <div style={{ position:'absolute', left:'50%', top:-4, width:2, height:18, background:C.amber, borderRadius:1 }} />
        <div style={{ position:'absolute', left:`${Math.min(pct,98)}%`, top:-5, width:20, height:20, background:color, border:'2px solid white', borderRadius:'50%', transform:'translateX(-50%)', boxShadow:'0 1px 4px rgba(0,0,0,0.2)' }} />
      </div>
      <div style={{ display:'flex', justifyContent:'space-between', marginTop:8 }}>
        <span style={{ fontSize:11, color:C.textSub }}>Loss zone</span>
        <span style={{ fontSize:11, color:C.amber }}>Break-even: {breakEven.toFixed(2)}x</span>
        <span style={{ fontSize:11, color:C.textSub }}>Profit zone</span>
      </div>
      <div style={{ marginTop:10, padding:'8px 12px', background:isProfit?C.greenSoft:C.redSoft, borderRadius:7, textAlign:'center' }}>
        <span style={{ fontSize:13, fontWeight:600, color:isProfit?C.green:C.red }}>
          {isProfit ? `✓ Profitable — ${(roas-breakEven).toFixed(2)}x above break-even` : `✗ Below break-even by ${(breakEven-roas).toFixed(2)}x`}
        </span>
      </div>
    </div>
  )
}

const Divider = () => <hr style={{ border:'none', borderTop:`1px solid ${C.border}`, margin:'4px 0 14px' }} />

// ── LEFT INPUT PANEL ───────────────────────────────────────────
function InputPanel({ budget,setBudget,cpm,setCpm,ctr,setCtr,cvr,setCvr,aov,setAov,cogs,setCogs,shipping,setShipping,refundPct,setRefundPct }) {
  return (
    <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'18px 18px' }}>
      <h2 style={{ fontSize:14, fontWeight:600, color:C.text, marginBottom:4 }}>Campaign inputs</h2>
      <p style={{ fontSize:12, color:C.textSub, marginBottom:14 }}>Results update live as you type</p>
      <SectionHead icon="🎯">Ad spend & reach</SectionHead>
      <Field label="Daily budget"  value={budget}    onChange={setBudget}    prefix="$" hint="Total ad spend" />
      <Field label="CPM"           value={cpm}       onChange={setCpm}       prefix="$" hint="Cost per 1000 impressions" />
      <Field label="CTR"           value={ctr}       onChange={setCtr}       suffix="%" hint="Click-through rate" />
      <Field label="CVR"           value={cvr}       onChange={setCvr}       suffix="%" hint="Conversion rate" />
      <Divider />
      <SectionHead icon="🏷️">Product economics</SectionHead>
      <Field label="AOV"           value={aov}       onChange={setAov}       prefix="$" />
      <Field label="COGS"          value={cogs}      onChange={setCogs}      prefix="$" hint="Cost per unit" />
      <Field label="Shipping"      value={shipping}  onChange={setShipping}  prefix="$" />
      <Field label="Refund rate"   value={refundPct} onChange={setRefundPct} suffix="%" />
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// TAB 1: CALCULATOR
// ══════════════════════════════════════════════════════════════
function CalculatorTab({ calc, aov }) {
  return (
    <>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12, marginBottom:12 }} className="three-col">
        <Metric label="Predicted revenue" value={fmtD(calc.revenue)}     big accent={C.blue} />
        <Metric label="Net profit"         value={fmtD(calc.grossProfit)} big accent={calc.grossProfit>=0?C.green:C.red} sub={`Margin: ${fmtP(calc.netMargin)}`} />
        <Metric label="ROAS"               value={fmtX(calc.roas)}        big accent={calc.roas>=calc.breakEvenROAS?C.green:C.red} sub={`Break-even: ${fmtX(calc.breakEvenROAS)}`} />
      </div>
      <div style={{ marginBottom:12 }}><BEGauge roas={calc.roas} breakEven={calc.breakEvenROAS} /></div>
      <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:10, padding:'14px 16px', marginBottom:12 }}>
        <p style={{ fontSize:11, fontWeight:500, color:C.textSub, textTransform:'uppercase', letterSpacing:'0.04em', marginBottom:12 }}>Funnel breakdown</p>
        <div className="funnel-flow" style={{ display:'flex', alignItems:'center' }}>
          {[
            { label:'Impressions', value:fmt(calc.impressions), color:'#818cf8' },
            { label:'Clicks',      value:fmt(calc.clicks),      color:C.blue },
            { label:'Purchases',   value:fmt(calc.purchases),   color:C.green },
          ].map((s,i) => (
            <div key={i} style={{ flex:1, textAlign:'center', position:'relative' }}>
              {i>0 && <span style={{ position:'absolute', left:0, top:'50%', transform:'translateY(-50%)', color:C.border, fontSize:20 }}>›</span>}
              <div style={{ background:s.color+'18', border:`1px solid ${s.color}40`, borderRadius:8, padding:'10px 6px', margin:'0 6px' }}>
                <p style={{ fontSize:18, fontWeight:600, color:s.color }}>{s.value}</p>
                <p style={{ fontSize:11, color:C.textSub, marginTop:2 }}>{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10 }} className="three-col">
        <Metric label="Cost per purchase" value={fmtD(calc.cpa)} sub="CPA" />
        <Metric label="Cost per click"    value={'$'+(calc.cpc||0).toFixed(2)} sub="CPC" />
        <Metric label="Total cost"        value={fmtD(calc.totalCost)} accent={C.amber} sub="Ad + COGS + Ship" />
      </div>
    </>
  )
}

// ══════════════════════════════════════════════════════════════
// TAB 2: COST BREAKDOWN
// ══════════════════════════════════════════════════════════════
function BreakdownTab({ calc, aov }) {
  return (
    <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:20 }}>
      <h2 style={{ fontSize:16, fontWeight:600, marginBottom:16 }}>Where every dollar goes</h2>
      {[
        { label:'Revenue',         value:calc.revenue,         color:C.blue  },
        { label:'— Ad spend',      value:-calc.adSpend,        color:C.red   },
        { label:'— Cost of goods', value:-calc.costOfGoods,    color:C.red   },
        { label:'— Shipping',      value:-calc.shippingCost,   color:C.red   },
        { label:'— Refund losses', value:-(calc.refunds*aov),  color:C.amber },
      ].map((row,i) => {
        const pct = calc.revenue>0 ? Math.abs((row.value/calc.revenue)*100) : 0
        return (
          <div key={i} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:10 }}>
            <div style={{ width:140, fontSize:13, color:C.text, flexShrink:0 }}>{row.label}</div>
            <div style={{ flex:1, height:20, background:'#f1f3f5', borderRadius:4, overflow:'hidden' }}>
              <div style={{ width:`${Math.min(pct,100)}%`, height:'100%', background:row.color, borderRadius:4, opacity:0.8 }} />
            </div>
            <div style={{ width:90, textAlign:'right', fontSize:13, fontWeight:500, color:row.value>=0?C.green:C.red }}>
              {row.value>=0 ? fmtD(row.value) : '-'+fmtD(Math.abs(row.value))}
            </div>
          </div>
        )
      })}
      <div style={{ borderTop:`2px solid ${C.border}`, marginTop:16, paddingTop:16, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <span style={{ fontSize:15, fontWeight:600 }}>Net profit</span>
        <span style={{ fontSize:22, fontWeight:600, color:calc.grossProfit>=0?C.green:C.red }}>{fmtD(calc.grossProfit)}</span>
      </div>
      <div style={{ marginTop:8, padding:'10px 14px', background:calc.grossProfit>=0?C.greenSoft:C.redSoft, borderRadius:8, fontSize:13, color:calc.grossProfit>=0?C.green:C.red, fontWeight:500 }}>
        {calc.grossProfit>=0 ? `✓ You keep ${fmtP(calc.netMargin)} of every dollar in revenue.` : `✗ You lose ${fmtD(Math.abs(calc.grossProfit))} on this campaign. Increase price, lower COGS, or improve CVR.`}
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// TAB 3: TIPS
// ══════════════════════════════════════════════════════════════
function TipsTab({ calc, ctr, cvr, refundPct, aov }) {
  return (
    <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:20 }}>
      <h2 style={{ fontSize:16, fontWeight:600, marginBottom:4 }}>Optimization tips for your numbers</h2>
      <p style={{ fontSize:13, color:C.textSub, marginBottom:18 }}>Based on what you entered, here's what to fix first:</p>
      {[
        { show:calc.roas<calc.breakEvenROAS, icon:'🔴', title:'Your ROAS is below break-even', tip:`You need ${fmtX(calc.breakEvenROAS)} ROAS to profit but you're at ${fmtX(calc.roas)}. Either raise AOV (upsells/bundles), lower COGS (negotiate suppliers), or improve your landing page CVR.` },
        { show:ctr<1, icon:'🟡', title:'CTR is low (below 1%)', tip:`Your CTR is ${fmtP(ctr)}. Test new creative — UGC videos typically get 2–4% CTR vs static images at 0.5–1%. A 2x CTR improvement doubles your purchases without spending more.` },
        { show:cvr<2, icon:'🟡', title:'Conversion rate needs work', tip:`${fmtP(cvr)} CVR means most clicks don't buy. Check: page load speed, trust signals (reviews, guarantee), mobile layout, and CTA button placement. Industry average is 2–4%.` },
        { show:refundPct>8, icon:'🟠', title:'Refund rate is eating into profit', tip:`${fmtP(refundPct)} returns = ${fmtD(calc.refunds*aov)} lost. Improve product descriptions so customers know exactly what they're getting.` },
        { show:calc.cpa>aov*0.4, icon:'⚠️', title:'CPA is too high vs AOV', tip:`Your cost per purchase is ${fmtD(calc.cpa)} against a ${fmtD(aov)} AOV. Ideally CPA should be under 30% of AOV. Try lookalike audiences and narrow targeting.` },
        { show:true, icon:'✅', title:'Your break-even ROAS target', tip:`With your product margins, you need ${fmtX(calc.breakEvenROAS)} ROAS minimum. Set this as your campaign target in Meta Ads Manager. Any ROAS above this = profit.` },
      ].filter(t=>t.show).slice(0,5).map((t,i) => (
        <div key={i} style={{ display:'flex', gap:12, padding:'12px 14px', background:C.grayBg, borderRadius:8, marginBottom:10 }}>
          <span style={{ fontSize:18, flexShrink:0 }}>{t.icon}</span>
          <div>
            <p style={{ fontSize:13, fontWeight:600, marginBottom:4 }}>{t.title}</p>
            <p style={{ fontSize:13, color:C.textSub, lineHeight:1.6 }}>{t.tip}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// TAB 4: SCENARIO A VS B
// ══════════════════════════════════════════════════════════════
function ScenarioTab() {
  const def = { budget:1000, cpm:12, ctr:1.5, cvr:2.5, aov:60, cogs:20, shipping:5, refundPct:5 }
  const [a,setA] = useState({...def})
  const [b,setB] = useState({...def, ctr:2.5, cvr:3.5, aov:75})
  const ca = useMemo(()=>runCalc(a.budget,a.cpm,a.ctr,a.cvr,a.aov,a.cogs,a.shipping,a.refundPct),[a])
  const cb = useMemo(()=>runCalc(b.budget,b.cpm,b.ctr,b.cvr,b.aov,b.cogs,b.shipping,b.refundPct),[b])
  const aWins = ca.grossProfit>=cb.grossProfit
  const diff  = Math.abs(ca.grossProfit-cb.grossProfit)
  const winner = ca.grossProfit===cb.grossProfit ? 'tie' : aWins ? 'A' : 'B'
  const sf = (k,v,w) => w==='a' ? setA(p=>({...p,[k]:v})) : setB(p=>({...p,[k]:v}))

  const Col = ({ label, vals, calc, color, which }) => (
    <div style={{ flex:1, minWidth:0 }}>
      <div style={{ background:color+'22', border:`2px solid ${color}`, borderRadius:12, padding:'14px 14px 10px', marginBottom:10 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
          <span style={{ fontSize:15, fontWeight:600, color }}>{label}</span>
          {winner===which && <span style={{ background:color, color:'#fff', fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20 }}>🏆 Winner</span>}
        </div>
        <SectionHead icon="🎯">Ad spend & reach</SectionHead>
        <Field label="Budget"   value={vals.budget}    onChange={v=>sf('budget',v,which)}    prefix="$" />
        <Field label="CPM"      value={vals.cpm}       onChange={v=>sf('cpm',v,which)}       prefix="$" />
        <Field label="CTR"      value={vals.ctr}       onChange={v=>sf('ctr',v,which)}       suffix="%" />
        <Field label="CVR"      value={vals.cvr}       onChange={v=>sf('cvr',v,which)}       suffix="%" />
        <Divider />
        <SectionHead icon="🏷️">Product</SectionHead>
        <Field label="AOV"      value={vals.aov}       onChange={v=>sf('aov',v,which)}       prefix="$" />
        <Field label="COGS"     value={vals.cogs}      onChange={v=>sf('cogs',v,which)}      prefix="$" />
        <Field label="Shipping" value={vals.shipping}  onChange={v=>sf('shipping',v,which)}  prefix="$" />
        <Field label="Refunds"  value={vals.refundPct} onChange={v=>sf('refundPct',v,which)} suffix="%" />
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
          <Metric label="Revenue"    value={fmtD(calc.revenue)}     accent={color} />
          <Metric label="Net profit" value={fmtD(calc.grossProfit)} accent={calc.grossProfit>=0?C.green:C.red} />
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
          <Metric label="ROAS"      value={fmtX(calc.roas)} accent={calc.roas>=calc.breakEvenROAS?C.green:C.red} />
          <Metric label="Purchases" value={fmt(calc.purchases)} />
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
          <Metric label="CPA" value={fmtD(calc.cpa)} />
          <Metric label="Margin" value={fmtP(calc.netMargin)} />
        </div>
      </div>
    </div>
  )

  return (
    <div>
      <div style={{ background:winner==='tie'?C.amberSoft:C.greenSoft, border:`1.5px solid ${winner==='tie'?C.amber+'50':C.green+'50'}`, borderRadius:12, padding:'14px 18px', marginBottom:16, display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
        <div>
          <p style={{ fontSize:14, fontWeight:600, color:winner==='tie'?C.amber:C.green, marginBottom:2 }}>
            {winner==='tie' ? '🤝 Both scenarios are equal' : `🏆 Scenario ${winner} wins by ${fmtD(diff)} more profit`}
          </p>
          <p style={{ fontSize:12, color:C.textSub }}>A: {fmtD(ca.grossProfit)} · B: {fmtD(cb.grossProfit)} · Difference: {fmtD(diff)}</p>
        </div>
        <div style={{ display:'flex', gap:16 }}>
          <div style={{ textAlign:'center' }}><p style={{ fontSize:11, color:C.textSub }}>A revenue</p><p style={{ fontSize:16, fontWeight:600, color:C.purple }}>{fmtD(ca.revenue)}</p></div>
          <div style={{ textAlign:'center' }}><p style={{ fontSize:11, color:C.textSub }}>B revenue</p><p style={{ fontSize:16, fontWeight:600, color:C.teal }}>{fmtD(cb.revenue)}</p></div>
        </div>
      </div>
      <div style={{ display:'flex', gap:14 }} className="scenario-cols">
        <Col label="Scenario A" vals={a} calc={ca} color={C.purple} which="a" />
        <Col label="Scenario B" vals={b} calc={cb} color={C.teal}   which="b" />
      </div>
      <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'16px 18px', marginTop:14 }}>
        <p style={{ fontSize:13, fontWeight:600, marginBottom:12 }}>Side-by-side comparison</p>
        {[
          { label:'Budget',     a:fmtD(a.budget),       b:fmtD(b.budget)       },
          { label:'Revenue',    a:fmtD(ca.revenue),     b:fmtD(cb.revenue)     },
          { label:'Net profit', a:fmtD(ca.grossProfit), b:fmtD(cb.grossProfit), hl:true },
          { label:'ROAS',       a:fmtX(ca.roas),        b:fmtX(cb.roas)        },
          { label:'Purchases',  a:fmt(ca.purchases),    b:fmt(cb.purchases)    },
          { label:'CPA',        a:fmtD(ca.cpa),         b:fmtD(cb.cpa)         },
          { label:'Net margin', a:fmtP(ca.netMargin),   b:fmtP(cb.netMargin)   },
        ].map((row,i) => (
          <div key={i} style={{ display:'flex', alignItems:'center', padding:'7px 6px', borderBottom:i<6?`0.5px solid ${C.border}`:'none', background:row.hl?C.grayBg:'transparent', borderRadius:4 }}>
            <span style={{ flex:1, fontSize:13, color:C.textSub }}>{row.label}</span>
            <span style={{ width:110, textAlign:'center', fontSize:13, fontWeight:row.hl?600:400, color:row.hl?(ca.grossProfit>=cb.grossProfit?C.purple:C.gray):C.text }}>{row.a}</span>
            <span style={{ width:110, textAlign:'center', fontSize:13, fontWeight:row.hl?600:400, color:row.hl?(cb.grossProfit>=ca.grossProfit?C.teal:C.gray):C.text }}>{row.b}</span>
          </div>
        ))}
        <div style={{ display:'flex', marginTop:6 }}>
          <span style={{ flex:1 }}></span>
          <span style={{ width:110, textAlign:'center', fontSize:11, fontWeight:600, color:C.purple }}>SCENARIO A</span>
          <span style={{ width:110, textAlign:'center', fontSize:11, fontWeight:600, color:C.teal }}>SCENARIO B</span>
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// TAB 5: REVERSE PLANNER
// ══════════════════════════════════════════════════════════════
function ReversePlannerTab() {
  const [goal,setGoal]=useState(10000)
  const [cpm,setCpm]=useState(12)
  const [ctr,setCtr]=useState(1.5)
  const [cvr,setCvr]=useState(2.5)
  const [aov,setAov]=useState(60)
  const [cogs,setCogs]=useState(20)
  const [shipping,setShipping]=useState(5)
  const [refundPct,setRefundPct]=useState(5)
  const [period,setPeriod]=useState(30)

  const plan = useMemo(()=>{
    const margin        = aov-cogs-shipping
    const breakEvenROAS = margin>0 ? aov/margin : 0
    const netPerOrder   = margin-(aov*refundPct/100)
    const ordersNeeded  = netPerOrder>0 ? goal/netPerOrder : 0
    const grossOrders   = ordersNeeded/(1-refundPct/100)
    const clicksNeeded  = cvr>0 ? grossOrders/(cvr/100) : 0
    const impNeeded     = ctr>0 ? clicksNeeded/(ctr/100) : 0
    const budgetNeeded  = cpm>0 ? (impNeeded/1000)*cpm : 0
    const dailyBudget   = budgetNeeded/period
    const totalRevenue  = grossOrders*(1-refundPct/100)*aov
    const roas          = budgetNeeded>0 ? totalRevenue/budgetNeeded : 0
    const cpa           = ordersNeeded>0 ? budgetNeeded/ordersNeeded : 0
    return { ordersNeeded:Math.ceil(ordersNeeded), clicksNeeded:Math.ceil(clicksNeeded),
             impNeeded:Math.ceil(impNeeded), budgetNeeded, dailyBudget, totalRevenue,
             roas, cpa, breakEvenROAS, netPerOrder }
  },[goal,cpm,ctr,cvr,aov,cogs,shipping,refundPct,period])

  const isPossible = plan.netPerOrder>0

  return (
    <div style={{ display:'grid', gridTemplateColumns:'300px 1fr', gap:16, alignItems:'start' }} className="reverse-grid">
      <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'16px 16px' }}>
        <h2 style={{ fontSize:14, fontWeight:600, color:C.text, marginBottom:4 }}>Your goal</h2>
        <p style={{ fontSize:12, color:C.textSub, marginBottom:14 }}>We'll tell you exactly what it takes</p>
        <Field label="Revenue goal" value={goal} onChange={setGoal} prefix="$" hint="How much revenue do you want?" />
        <div style={{ marginBottom:12 }}>
          <label style={{ display:'block', fontSize:11, fontWeight:500, color:C.textSub, marginBottom:4, textTransform:'uppercase', letterSpacing:'0.04em' }}>Time period</label>
          <div style={{ display:'flex', gap:6 }}>
            {[7,14,30,90].map(d=>(
              <button key={d} onClick={()=>setPeriod(d)} style={{ flex:1, padding:'7px 4px', fontSize:12, fontWeight:500, border:`1.5px solid ${period===d?C.blue:C.border}`, borderRadius:7, background:period===d?C.blue:C.white, color:period===d?C.white:C.textSub, cursor:'pointer', fontFamily:'Inter' }}>{d}d</button>
            ))}
          </div>
        </div>
        <Divider />
        <SectionHead icon="📡">Ad metrics</SectionHead>
        <Field label="CPM" value={cpm} onChange={setCpm} prefix="$" />
        <Field label="CTR" value={ctr} onChange={setCtr} suffix="%" />
        <Field label="CVR" value={cvr} onChange={setCvr} suffix="%" />
        <Divider />
        <SectionHead icon="🏷️">Product</SectionHead>
        <Field label="AOV"      value={aov}       onChange={setAov}       prefix="$" />
        <Field label="COGS"     value={cogs}      onChange={setCogs}      prefix="$" />
        <Field label="Shipping" value={shipping}  onChange={setShipping}  prefix="$" />
        <Field label="Refunds"  value={refundPct} onChange={setRefundPct} suffix="%" />
      </div>
      <div>
        {!isPossible ? (
          <div style={{ background:C.redSoft, border:`1.5px solid ${C.red}40`, borderRadius:12, padding:'20px', textAlign:'center' }}>
            <p style={{ fontSize:20 }}>⚠️</p>
            <p style={{ fontSize:14, fontWeight:600, color:C.red, marginBottom:6 }}>Goal not achievable with these margins</p>
            <p style={{ fontSize:13, color:C.textSub }}>Net profit per order is negative. Increase AOV or lower COGS/shipping first.</p>
          </div>
        ) : (
          <>
            <div style={{ background:C.blue, borderRadius:12, padding:'20px 22px', marginBottom:12 }}>
              <p style={{ fontSize:12, color:'rgba(255,255,255,0.7)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:6 }}>To make {fmtD(goal)} in {period} days you need</p>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div style={{ background:'rgba(255,255,255,0.15)', borderRadius:10, padding:'14px 16px' }}>
                  <p style={{ fontSize:11, color:'rgba(255,255,255,0.7)', marginBottom:4 }}>TOTAL AD BUDGET</p>
                  <p style={{ fontSize:32, fontWeight:600, color:'#fff' }}>{fmtD(plan.budgetNeeded)}</p>
                  <p style={{ fontSize:12, color:'rgba(255,255,255,0.7)', marginTop:4 }}>{fmtD(plan.dailyBudget)}/day</p>
                </div>
                <div style={{ background:'rgba(255,255,255,0.15)', borderRadius:10, padding:'14px 16px' }}>
                  <p style={{ fontSize:11, color:'rgba(255,255,255,0.7)', marginBottom:4 }}>PURCHASES NEEDED</p>
                  <p style={{ fontSize:32, fontWeight:600, color:'#fff' }}>{fmt(plan.ordersNeeded)}</p>
                  <p style={{ fontSize:12, color:'rgba(255,255,255,0.7)', marginTop:4 }}>{Math.ceil(plan.ordersNeeded/period)}/day</p>
                </div>
              </div>
            </div>
            <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'16px 18px', marginBottom:12 }}>
              <p style={{ fontSize:13, fontWeight:600, marginBottom:12 }}>Funnel you need to build</p>
              <div style={{ display:'flex', alignItems:'center', gap:0, marginBottom:14 }}>
                {[
                  { label:'Impressions needed', value:fmt(plan.impNeeded), color:'#818cf8', sub:`@ $${plan.dailyBudget.toFixed(0)}/day` },
                  { label:'Clicks needed',       value:fmt(plan.clicksNeeded), color:C.blue, sub:`@ ${ctr}% CTR` },
                  { label:'Purchases needed',    value:fmt(plan.ordersNeeded), color:C.green, sub:`@ ${cvr}% CVR` },
                ].map((s,i)=>(
                  <div key={i} style={{ flex:1, textAlign:'center', position:'relative' }}>
                    {i>0 && <span style={{ position:'absolute', left:0, top:'40%', color:C.border, fontSize:20 }}>›</span>}
                    <div style={{ background:s.color+'15', border:`1px solid ${s.color}40`, borderRadius:8, padding:'10px 4px', margin:'0 5px' }}>
                      <p style={{ fontSize:16, fontWeight:600, color:s.color }}>{s.value}</p>
                      <p style={{ fontSize:10, color:C.textSub, marginTop:2 }}>{s.label}</p>
                      <p style={{ fontSize:10, color:s.color, marginTop:2 }}>{s.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8 }}>
                <Metric label="Required ROAS"   value={fmtX(plan.roas)} accent={plan.roas>=plan.breakEvenROAS?C.green:C.red} />
                <Metric label="Break-even ROAS" value={fmtX(plan.breakEvenROAS)} />
                <Metric label="Cost per order"  value={fmtD(plan.cpa)} accent={C.amber} />
              </div>
            </div>
            <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'16px 18px' }}>
              <p style={{ fontSize:13, fontWeight:600, marginBottom:12 }}>How to reduce your required budget</p>
              {[
                { label:`Improve CVR → ${(cvr*1.5).toFixed(1)}%`, saving:plan.budgetNeeded*0.33, pct:33, icon:'🎯', tip:'Better landing page, stronger CTA' },
                { label:`Raise AOV → ${fmtD(aov*1.2)}`,           saving:plan.budgetNeeded*0.17, pct:17, icon:'💰', tip:'Add upsells, bundles' },
                { label:`Improve CTR → ${(ctr*1.5).toFixed(1)}%`, saving:plan.budgetNeeded*0.33, pct:33, icon:'🎨', tip:'Test UGC video vs static image' },
                { label:`Lower CPM → ${fmtD(cpm*0.8)}`,           saving:plan.budgetNeeded*0.20, pct:20, icon:'📉', tip:'Broaden audience, test placements' },
              ].map((row,i)=>(
                <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'9px 0', borderBottom:i<3?`0.5px solid ${C.border}`:'none' }}>
                  <span style={{ fontSize:18, flexShrink:0 }}>{row.icon}</span>
                  <div style={{ flex:1 }}>
                    <p style={{ fontSize:12, fontWeight:500, color:C.text }}>{row.label}</p>
                    <p style={{ fontSize:11, color:C.textSub }}>{row.tip}</p>
                  </div>
                  <div style={{ textAlign:'right', flexShrink:0 }}>
                    <p style={{ fontSize:13, fontWeight:600, color:C.green }}>-{row.pct}% budget</p>
                    <p style={{ fontSize:11, color:C.textSub }}>save ~{fmtD(row.saving)}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// TAB 6: CREATIVE FATIGUE PREDICTOR (IMPROVED)
// ══════════════════════════════════════════════════════════════
const CAMPAIGN_TYPES = {
  retargeting: {
    label: '🎯 Retargeting',
    desc: 'Website visitors, cart abandoners',
    audienceSize: 15000,
    dailyBudget: 150,
    cpm: 18,
    targetFreq: 3,
    warning: 'Retargeting audiences are small — ads burn out FAST. Most die in under 2 weeks.',
  },
  lookalike: {
    label: '👥 Lookalike',
    desc: '1–5% LAL of your customers',
    audienceSize: 150000,
    dailyBudget: 300,
    cpm: 14,
    targetFreq: 3,
    warning: 'Lookalike audiences are medium-sized. Typical fatigue in 3–6 weeks at normal spend.',
  },
  broad: {
    label: '🌍 Broad / Interest',
    desc: 'Wide interest or no targeting',
    audienceSize: 2000000,
    dailyBudget: 500,
    cpm: 10,
    targetFreq: 4,
    warning: 'Broad audiences are large. Fatigue is slower but you still need fresh creative every 4–6 weeks.',
  },
  prospecting: {
    label: '🔍 Interest targeting',
    desc: 'Specific interest groups',
    audienceSize: 400000,
    dailyBudget: 200,
    cpm: 12,
    targetFreq: 3,
    warning: 'Interest audiences vary a lot. Watch frequency in Ads Manager weekly.',
  },
}

function FatigueTab() {
  const [campaignType, setCampaignType] = useState('retargeting')
  const ct = CAMPAIGN_TYPES[campaignType]

  const [audienceSize, setAudienceSize] = useState(ct.audienceSize)
  const [dailyBudget,  setDailyBudget]  = useState(ct.dailyBudget)
  const [cpm,          setCpm]          = useState(ct.cpm)
  const [targetFreq,   setTargetFreq]   = useState(ct.targetFreq)

  // when campaign type changes, update all defaults
  const selectType = (type) => {
    const t = CAMPAIGN_TYPES[type]
    setCampaignType(type)
    setAudienceSize(t.audienceSize)
    setDailyBudget(t.dailyBudget)
    setCpm(t.cpm)
    setTargetFreq(t.targetFreq)
  }

  const result = useMemo(()=>{
    const dailyImpressions  = dailyBudget>0&&cpm>0 ? (dailyBudget/cpm)*1000 : 0
    const dailyReach        = audienceSize>0 ? Math.min(dailyImpressions, audienceSize*0.8) : 0
    const daysToFreq        = dailyImpressions>0 ? Math.ceil((audienceSize*targetFreq)/dailyImpressions) : 0
    const daysTo2x          = dailyImpressions>0 ? Math.ceil((audienceSize*2)/dailyImpressions) : 0
    const daysTo1x          = dailyImpressions>0 ? Math.ceil(audienceSize/dailyImpressions) : 0
    const totalSpendAtDeath = dailyBudget*daysToFreq
    const today             = new Date()
    const deathDate         = new Date(today.getTime()+daysToFreq*24*60*60*1000)
    const warnDate          = new Date(today.getTime()+Math.max(0,daysToFreq-7)*24*60*60*1000)
    const pctAudience       = audienceSize>0 ? Math.min((dailyReach/audienceSize)*100,100) : 0
    return { dailyImpressions, dailyReach, daysToFreq, daysTo2x, daysTo1x,
             totalSpendAtDeath, deathDate, warnDate, pctAudience }
  },[audienceSize,dailyBudget,cpm,targetFreq])

  const urgency      = result.daysToFreq<=7 ? 'critical' : result.daysToFreq<=21 ? 'warning' : 'safe'
  const urgencyColor = urgency==='critical' ? C.red : urgency==='warning' ? C.amber : C.green
  const urgencyLabel = urgency==='critical' ? '🔴 CRITICAL — refresh creative NOW' : urgency==='warning' ? '🟡 WARNING — prepare new creative soon' : '🟢 SAFE — you have time'

  return (
    <div>
      {/* What is this explanation */}
      <div style={{ background:C.blueSoft, border:`1px solid ${C.blue}30`, borderRadius:12, padding:'12px 18px', marginBottom:14, display:'flex', gap:12, alignItems:'flex-start' }}>
        <span style={{ fontSize:20, flexShrink:0 }}>💡</span>
        <div>
          <p style={{ fontSize:13, fontWeight:600, color:C.blue, marginBottom:3 }}>What is creative fatigue?</p>
          <p style={{ fontSize:12, color:C.text, lineHeight:1.6 }}>When the same people see your ad too many times, they stop clicking. This is called <strong>ad fatigue</strong>. Your ROAS silently drops and most advertisers blame the algorithm — but it's actually frequency. This tool tells you the <strong>exact date your ad will stop working</strong> so you can prepare new creative before it dies.</p>
        </div>
      </div>

      {/* Campaign type selector */}
      <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'16px 18px', marginBottom:12 }}>
        <p style={{ fontSize:13, fontWeight:600, marginBottom:10 }}>Step 1 — What type of campaign are you running?</p>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8 }}>
          {Object.entries(CAMPAIGN_TYPES).map(([key,val])=>(
            <button key={key} onClick={()=>selectType(key)} style={{
              padding:'10px 10px', border:`2px solid ${campaignType===key?C.blue:C.border}`,
              borderRadius:10, background:campaignType===key?C.blueSoft:C.white,
              cursor:'pointer', fontFamily:'Inter', textAlign:'left',
              transition:'all 0.15s'
            }}>
              <p style={{ fontSize:13, fontWeight:600, color:campaignType===key?C.blue:C.text, marginBottom:2 }}>{val.label}</p>
              <p style={{ fontSize:11, color:C.textSub, lineHeight:1.4 }}>{val.desc}</p>
            </button>
          ))}
        </div>
        <div style={{ marginTop:10, padding:'8px 12px', background:C.amberSoft, borderRadius:8 }}>
          <p style={{ fontSize:12, color:C.amber, fontWeight:500 }}>⚠️ {CAMPAIGN_TYPES[campaignType].warning}</p>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'260px 1fr', gap:14, alignItems:'start' }} className="fatigue-grid">
        {/* Left inputs */}
        <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'16px 16px' }}>
          <p style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:4 }}>Step 2 — Your numbers</p>
          <p style={{ fontSize:11, color:C.textSub, marginBottom:14 }}>Pre-filled for {CAMPAIGN_TYPES[campaignType].label}. Adjust to match your campaign.</p>

          <Field label="Audience size"   value={audienceSize} onChange={setAudienceSize} hint="People in your target audience" />
          <Field label="Daily ad budget" value={dailyBudget}  onChange={setDailyBudget}  prefix="$" hint="How much you spend per day" />
          <Field label="CPM"             value={cpm}          onChange={setCpm}           prefix="$" hint="Your cost per 1000 impressions" />

          <div style={{ marginBottom:12 }}>
            <label style={{ display:'block', fontSize:11, fontWeight:500, color:C.textSub, marginBottom:6, textTransform:'uppercase', letterSpacing:'0.04em' }}>Frequency kill point</label>
            <div style={{ display:'flex', gap:6 }}>
              {[2,3,4,5].map(f=>(
                <button key={f} onClick={()=>setTargetFreq(f)} style={{ flex:1, padding:'7px 4px', fontSize:12, fontWeight:500, border:`1.5px solid ${targetFreq===f?C.blue:C.border}`, borderRadius:7, background:targetFreq===f?C.blue:C.white, color:targetFreq===f?C.white:C.textSub, cursor:'pointer', fontFamily:'Inter' }}>{f}x</button>
              ))}
            </div>
            <p style={{ fontSize:10, color:C.textSub, marginTop:4 }}>How many times can someone see your ad before they ignore it? Most campaigns: 3x.</p>
          </div>

          {/* Quick math explanation */}
          <div style={{ background:C.grayBg, borderRadius:8, padding:'10px 12px', fontSize:11, color:C.textSub, lineHeight:1.7 }}>
            <strong style={{ color:C.text, display:'block', marginBottom:4 }}>How it calculates:</strong>
            Daily impressions = ${dailyBudget} ÷ ${cpm} CPM × 1000 = <strong style={{ color:C.blue }}>{fmt((dailyBudget/cpm)*1000)}</strong><br/>
            Total needed = {fmt(audienceSize)} people × {targetFreq}x = <strong style={{ color:C.blue }}>{fmt(audienceSize*targetFreq)}</strong> impressions<br/>
            Days = {fmt(audienceSize*targetFreq)} ÷ {fmt((dailyBudget/cpm)*1000)} = <strong style={{ color:urgencyColor }}>{result.daysToFreq} days</strong>
          </div>
        </div>

        {/* Right results */}
        <div>
          {/* Status badge */}
          <div style={{ padding:'10px 16px', background:urgencyColor+'20', border:`1.5px solid ${urgencyColor}50`, borderRadius:10, marginBottom:12, fontSize:13, fontWeight:600, color:urgencyColor }}>
            {urgencyLabel}
          </div>

          {/* Big prediction */}
          <div style={{ background:urgencyColor, borderRadius:12, padding:'20px 22px', marginBottom:12 }}>
            <p style={{ fontSize:12, color:'rgba(255,255,255,0.8)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:10 }}>
              Your {CAMPAIGN_TYPES[campaignType].label} creative will stop working in
            </p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
              <div style={{ background:'rgba(255,255,255,0.18)', borderRadius:10, padding:'14px 16px' }}>
                <p style={{ fontSize:11, color:'rgba(255,255,255,0.75)', marginBottom:4 }}>DAYS REMAINING</p>
                <p style={{ fontSize:42, fontWeight:600, color:'#fff', lineHeight:1 }}>{result.daysToFreq}</p>
                <p style={{ fontSize:12, color:'rgba(255,255,255,0.75)', marginTop:4 }}>days from today</p>
              </div>
              <div style={{ background:'rgba(255,255,255,0.18)', borderRadius:10, padding:'14px 16px' }}>
                <p style={{ fontSize:11, color:'rgba(255,255,255,0.75)', marginBottom:4 }}>CREATIVE DEATH DATE</p>
                <p style={{ fontSize:22, fontWeight:600, color:'#fff', lineHeight:1.3 }}>{result.deathDate.toLocaleDateString('en-US',{month:'long',day:'numeric'})}</p>
                <p style={{ fontSize:12, color:'rgba(255,255,255,0.75)', marginTop:4 }}>Launch new creative before this</p>
              </div>
              <div style={{ background:'rgba(255,255,255,0.18)', borderRadius:10, padding:'14px 16px' }}>
                <p style={{ fontSize:11, color:'rgba(255,255,255,0.75)', marginBottom:4 }}>WASTED SPEND IF YOU MISS IT</p>
                <p style={{ fontSize:22, fontWeight:600, color:'#fff' }}>{fmtD(dailyBudget*14)}</p>
                <p style={{ fontSize:12, color:'rgba(255,255,255,0.75)', marginTop:4 }}>~2 weeks of dead ad spend</p>
              </div>
            </div>
          </div>

          {/* Frequency timeline */}
          <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'16px 18px', marginBottom:12 }}>
            <p style={{ fontSize:13, fontWeight:600, marginBottom:6 }}>Frequency timeline — what happens to your campaign</p>
            <p style={{ fontSize:12, color:C.textSub, marginBottom:14 }}>As frequency rises, CTR drops and your ROAS collapses. Here's the timeline:</p>
            <div style={{ position:'relative', height:12, background:'#f1f3f5', borderRadius:6, overflow:'visible', marginBottom:52 }}>
              <div style={{ height:'100%', borderRadius:6, background:`linear-gradient(to right, ${C.green}, ${C.amber}, ${C.red})`, width:'100%', opacity:0.35 }} />
              {[
                { day:result.daysTo1x,   label:'Everyone sees it once', sublabel:'CTR still strong', color:C.green },
                { day:result.daysTo2x,   label:'2x frequency',          sublabel:'CTR starts dropping', color:C.amber },
                { day:result.daysToFreq, label:`${targetFreq}x — AD DIES`, sublabel:'ROAS collapses',  color:C.red },
              ].map((m,i)=>{
                const pct = Math.min((m.day/(result.daysToFreq*1.05))*100, 96)
                // stagger vertical offset to prevent overlap
                const topOffset = i===1 && Math.abs(result.daysTo2x - result.daysTo1x) < result.daysToFreq*0.15 ? 36 : 16
                return (
                  <div key={i} style={{ position:'absolute', left:`${pct}%`, top:-2 }}>
                    <div style={{ width:2, height:16, background:m.color }} />
                    <div style={{ marginTop:topOffset, transform:'translateX(-40%)', textAlign:'left', minWidth:90 }}>
                      <p style={{ fontSize:10, fontWeight:600, color:m.color, whiteSpace:'nowrap' }}>Day {m.day}</p>
                      <p style={{ fontSize:10, color:C.text, whiteSpace:'nowrap' }}>{m.label}</p>
                      <p style={{ fontSize:10, color:C.textSub, whiteSpace:'nowrap' }}>{m.sublabel}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Stats + action */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, marginBottom:12 }}>
            <Metric label="Daily impressions" value={fmt(result.dailyImpressions)} sub={`$${dailyBudget}/day ÷ $${cpm} CPM`} />
            <Metric label="Daily reach" value={fmt(result.dailyReach)} sub={`${result.pctAudience.toFixed(1)}% of your audience`} />
            <Metric label="Prepare new creative by" value={result.warnDate.toLocaleDateString('en-US',{month:'short',day:'numeric'})} accent={C.amber} sub="7 days before death date" />
          </div>

          {/* Action checklist */}
          <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'16px 18px' }}>
            <p style={{ fontSize:13, fontWeight:600, marginBottom:12 }}>Your action plan</p>
            {[
              { icon:'📅', title:`Mark ${result.warnDate.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})} in your calendar`, sub:`This is your creative refresh deadline — 7 days before your ad stops performing. Set a reminder NOW.`, urgent: urgency!=='safe' },
              { icon:'🎨', title:'Brief 2–3 new creatives today', sub:`Different hook, same offer. Options: UGC video (best), new static image, testimonial screenshot, or "problem-solution" format.`, urgent: false },
              { icon:'📊', title:`Watch frequency in Ads Manager daily`, sub:`Go to Ads Manager → Columns → Customize → add Frequency. When it hits ${(targetFreq*0.75).toFixed(1)}x, your CTR will start dropping. That's your signal to switch.`, urgent: false },
              { icon:'👥', title:result.pctAudience<10 ? 'Your audience reach per day is healthy' : 'Consider expanding your audience', sub:result.pctAudience<10 ? `You reach ${result.pctAudience.toFixed(1)}% daily — fatigue will be slow. You have time.` : `You reach ${result.pctAudience.toFixed(1)}% of your audience daily — that's high. Expand targeting or increase audience size to slow burnout.`, urgent: result.pctAudience>15 },
            ].map((row,i)=>(
              <div key={i} style={{ display:'flex', gap:12, padding:'10px 0', borderBottom:i<3?`0.5px solid ${C.border}`:'none' }}>
                <span style={{ fontSize:18, flexShrink:0 }}>{row.icon}</span>
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:12, fontWeight:500, color:row.urgent?C.red:C.text }}>{row.title}</p>
                  <p style={{ fontSize:11, color:C.textSub, lineHeight:1.5, marginTop:2 }}>{row.sub}</p>
                </div>
                {row.urgent && <span style={{ fontSize:10, fontWeight:600, color:C.red, background:C.redSoft, padding:'2px 8px', borderRadius:20, flexShrink:0, alignSelf:'flex-start' }}>URGENT</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// TAB 7: SENSITIVITY TABLE (NEW)
// ══════════════════════════════════════════════════════════════
function SensitivityTab({ budget, cpm, ctr, cvr, aov, cogs, shipping, refundPct }) {
  const base = runCalc(budget,cpm,ctr,cvr,aov,cogs,shipping,refundPct)
  const deltas = [-50,-30,-20,-10,0,10,20,30,50]

  const scenarios = [
    { label:'CTR change', key:'ctr', base:ctr, calc:(d)=>runCalc(budget,cpm,ctr*(1+d/100),cvr,aov,cogs,shipping,refundPct) },
    { label:'CVR change', key:'cvr', base:cvr, calc:(d)=>runCalc(budget,cpm,ctr,cvr*(1+d/100),aov,cogs,shipping,refundPct) },
    { label:'AOV change', key:'aov', base:aov, calc:(d)=>runCalc(budget,cpm,ctr,cvr,aov*(1+d/100),cogs,shipping,refundPct) },
    { label:'CPM change', key:'cpm', base:cpm, calc:(d)=>runCalc(budget,cpm*(1+d/100),ctr,cvr,aov,cogs,shipping,refundPct) },
    { label:'Budget change', key:'budget', base:budget, calc:(d)=>runCalc(budget*(1+d/100),cpm,ctr,cvr,aov,cogs,shipping,refundPct) },
  ]

  const cellBg = (profit) => {
    if(profit > base.grossProfit*1.2) return C.green+'30'
    if(profit > base.grossProfit*1.0) return C.green+'15'
    if(profit > 0) return C.amberSoft
    return C.redSoft
  }
  const cellColor = (profit) => {
    if(profit > 0) return C.text
    return C.red
  }

  return (
    <div>
      <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'16px 18px', marginBottom:12 }}>
        <h2 style={{ fontSize:15, fontWeight:600, marginBottom:4 }}>Sensitivity analysis</h2>
        <p style={{ fontSize:13, color:C.textSub, marginBottom:16 }}>How does your net profit change if each variable moves? Base profit: <strong style={{ color:base.grossProfit>=0?C.green:C.red }}>{fmtD(base.grossProfit)}</strong></p>

        <div style={{ overflowX:'auto' }} className="sensitivity-scroll">
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
            <thead>
              <tr>
                <th style={{ textAlign:'left', padding:'8px 10px', fontWeight:600, fontSize:11, color:C.textSub, textTransform:'uppercase', letterSpacing:'0.04em', borderBottom:`2px solid ${C.border}` }}>Variable</th>
                {deltas.map(d=>(
                  <th key={d} style={{ textAlign:'center', padding:'8px 6px', fontWeight:600, fontSize:11, color:d<0?C.red:d>0?C.green:C.blue, borderBottom:`2px solid ${C.border}`, minWidth:70 }}>
                    {d===0 ? 'BASE' : `${d>0?'+':''}${d}%`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {scenarios.map((s,si)=>(
                <tr key={si}>
                  <td style={{ padding:'8px 10px', fontWeight:500, color:C.text, fontSize:12, borderBottom:`0.5px solid ${C.border}`, whiteSpace:'nowrap' }}>{s.label}</td>
                  {deltas.map(d=>{
                    const r = s.calc(d)
                    const isBase = d===0
                    return (
                      <td key={d} style={{ textAlign:'center', padding:'7px 6px', borderBottom:`0.5px solid ${C.border}`, background:isBase?C.blueSoft:cellBg(r.grossProfit), fontWeight:isBase?600:400, color:isBase?C.blue:cellColor(r.grossProfit), borderRadius:isBase?4:0 }}>
                        {fmtD(r.grossProfit)}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display:'flex', gap:12, marginTop:14, flexWrap:'wrap' }}>
          <div style={{ display:'flex', alignItems:'center', gap:6 }}><div style={{ width:14, height:14, borderRadius:3, background:C.green+'30' }}/><span style={{ fontSize:11, color:C.textSub }}>Big profit gain (&gt;20% above base)</span></div>
          <div style={{ display:'flex', alignItems:'center', gap:6 }}><div style={{ width:14, height:14, borderRadius:3, background:C.green+'15' }}/><span style={{ fontSize:11, color:C.textSub }}>Profit gain</span></div>
          <div style={{ display:'flex', alignItems:'center', gap:6 }}><div style={{ width:14, height:14, borderRadius:3, background:C.amberSoft }}/><span style={{ fontSize:11, color:C.textSub }}>Still profitable</span></div>
          <div style={{ display:'flex', alignItems:'center', gap:6 }}><div style={{ width:14, height:14, borderRadius:3, background:C.redSoft }}/><span style={{ fontSize:11, color:C.textSub }}>Loss</span></div>
          <div style={{ display:'flex', alignItems:'center', gap:6 }}><div style={{ width:14, height:14, borderRadius:3, background:C.blueSoft }}/><span style={{ fontSize:11, color:C.textSub }}>Base (current)</span></div>
        </div>
      </div>

      {/* Insight cards */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
        {[
          { title:'Most impactful lever', content: (() => {
            const impacts = scenarios.map(s=>({ label:s.label, gain:s.calc(20).grossProfit-base.grossProfit }))
            const best = impacts.reduce((a,b)=>a.gain>b.gain?a:b)
            return `A 20% improvement in ${best.label.toLowerCase().replace(' change','')} adds ${fmtD(best.gain)} to your profit. This is your biggest lever.`
          })(), icon:'🚀', color:C.green },
          { title:'Biggest risk', content: (() => {
            const impacts = scenarios.map(s=>({ label:s.label, loss:base.grossProfit-s.calc(-20).grossProfit }))
            const worst = impacts.reduce((a,b)=>a.loss>b.loss?a:b)
            return `A 20% drop in ${worst.label.toLowerCase().replace(' change','')} would cost you ${fmtD(worst.loss)} in profit. Watch this metric closely.`
          })(), icon:'⚠️', color:C.red },
        ].map((c,i)=>(
          <div key={i} style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:10, padding:'14px 16px' }}>
            <p style={{ fontSize:13, fontWeight:600, color:c.color, marginBottom:6 }}>{c.icon} {c.title}</p>
            <p style={{ fontSize:13, color:C.textSub, lineHeight:1.6 }}>{c.content}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// TAB 8: CAMPAIGN HEALTH SCORE (NEW)
// ══════════════════════════════════════════════════════════════
function HealthScoreTab({ calc, ctr, cvr, refundPct, aov, cogs, budget }) {
  const scores = useMemo(()=>{
    const roasScore   = calc.breakEvenROAS>0 ? Math.min((calc.roas/calc.breakEvenROAS)*40, 40) : 0
    const ctrScore    = Math.min((ctr/3)*20, 20)
    const cvrScore    = Math.min((cvr/4)*20, 20)
    const cpaScore    = calc.cpa>0 && aov>0 ? Math.max(0, Math.min(((aov-calc.cpa)/aov)*10, 10)) : 0
    const refundScore = Math.max(0, (1-refundPct/20)*10)
    const total       = Math.round(roasScore+ctrScore+cvrScore+cpaScore+refundScore)
    return {
      total,
      items:[
        { label:'ROAS vs break-even', score:Math.round(roasScore), max:40, detail:`${fmtX(calc.roas)} vs ${fmtX(calc.breakEvenROAS)} needed`, color:roasScore>=30?C.green:roasScore>=20?C.amber:C.red },
        { label:'Click-through rate', score:Math.round(ctrScore), max:20, detail:`${fmtP(ctr)} — industry avg 1.2%`, color:ctrScore>=15?C.green:ctrScore>=10?C.amber:C.red },
        { label:'Conversion rate',    score:Math.round(cvrScore), max:20, detail:`${fmtP(cvr)} — industry avg 2%`, color:cvrScore>=15?C.green:cvrScore>=10?C.amber:C.red },
        { label:'CPA efficiency',     score:Math.round(cpaScore), max:10, detail:`${fmtD(calc.cpa)} CPA vs ${fmtD(aov)} AOV`, color:cpaScore>=8?C.green:cpaScore>=5?C.amber:C.red },
        { label:'Refund rate',        score:Math.round(refundScore), max:10, detail:`${fmtP(refundPct)} returns`, color:refundScore>=8?C.green:refundScore>=5?C.amber:C.red },
      ]
    }
  },[calc,ctr,cvr,refundPct,aov,cogs,budget])

  const grade = scores.total>=80 ? { label:'Excellent', color:C.green, emoji:'🏆' }
              : scores.total>=60 ? { label:'Good',      color:C.teal,  emoji:'✅' }
              : scores.total>=40 ? { label:'Fair',      color:C.amber, emoji:'⚠️' }
              :                    { label:'Poor',      color:C.red,   emoji:'🔴' }

  const radius = 70, circ = 2*Math.PI*radius
  const dashOffset = circ*(1-scores.total/100)

  return (
    <div>
      <div className="health-flex" style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'24px 24px', marginBottom:12, display:'flex', gap:30, alignItems:'center', flexWrap:'wrap' }}>
        {/* Circle score */}
        <div style={{ textAlign:'center', flexShrink:0 }}>
          <svg width="170" height="170" viewBox="0 0 170 170">
            <circle cx="85" cy="85" r={radius} fill="none" stroke="#f1f3f5" strokeWidth="12" />
            <circle cx="85" cy="85" r={radius} fill="none" stroke={grade.color} strokeWidth="12"
              strokeDasharray={circ} strokeDashoffset={dashOffset}
              strokeLinecap="round" transform="rotate(-90 85 85)" />
            <text x="85" y="78" textAnchor="middle" fontSize="38" fontWeight="600" fill={grade.color} fontFamily="Inter">{scores.total}</text>
            <text x="85" y="98" textAnchor="middle" fontSize="13" fill={C.textSub} fontFamily="Inter">/100</text>
            <text x="85" y="116" textAnchor="middle" fontSize="14" fill={grade.color} fontFamily="Inter" fontWeight="500">{grade.emoji} {grade.label}</text>
          </svg>
        </div>

        {/* Score breakdown bars */}
        <div style={{ flex:1, minWidth:240 }}>
          <p style={{ fontSize:14, fontWeight:600, color:C.text, marginBottom:14 }}>Score breakdown</p>
          {scores.items.map((item,i)=>(
            <div key={i} style={{ marginBottom:12 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                <span style={{ fontSize:12, fontWeight:500, color:C.text }}>{item.label}</span>
                <span style={{ fontSize:12, fontWeight:600, color:item.color }}>{item.score}/{item.max}</span>
              </div>
              <div style={{ height:8, background:'#f1f3f5', borderRadius:4, overflow:'hidden' }}>
                <div style={{ width:`${(item.score/item.max)*100}%`, height:'100%', background:item.color, borderRadius:4, transition:'width 0.5s' }} />
              </div>
              <p style={{ fontSize:10, color:C.textSub, marginTop:2 }}>{item.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* What your score means */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
        <div style={{ background:grade.color+'18', border:`1.5px solid ${grade.color}40`, borderRadius:12, padding:'14px 16px' }}>
          <p style={{ fontSize:13, fontWeight:600, color:grade.color, marginBottom:8 }}>{grade.emoji} Your campaign is {grade.label.toLowerCase()}</p>
          <p style={{ fontSize:13, color:C.textSub, lineHeight:1.6 }}>
            {scores.total>=80 && "Your campaign metrics are strong across the board. Scale budget carefully and monitor for creative fatigue."}
            {scores.total>=60 && scores.total<80 && "Solid foundation with room to improve. Focus on the lowest-scoring metrics first for biggest gains."}
            {scores.total>=40 && scores.total<60 && "Several metrics need attention. Improve CTR with better creative and CVR with landing page optimization."}
            {scores.total<40  && "Campaign needs significant work before scaling. Start with ROAS — you may be losing money on every sale."}
          </p>
        </div>
        <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'14px 16px' }}>
          <p style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:8 }}>🎯 Top priority to raise your score</p>
          {scores.items.filter(s=>s.score<s.max*0.7).slice(0,3).map((item,i)=>(
            <div key={i} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
              <div style={{ width:6, height:6, borderRadius:'50%', background:item.color, flexShrink:0 }} />
              <p style={{ fontSize:12, color:C.textSub }}><strong style={{ color:C.text }}>{item.label}</strong> — {item.score}/{item.max} pts</p>
            </div>
          ))}
          {scores.items.filter(s=>s.score<s.max*0.7).length===0 && <p style={{ fontSize:12, color:C.green }}>✓ All metrics are performing well!</p>}
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// TAB 9: FIX MY CAMPAIGN (NEW)
// ══════════════════════════════════════════════════════════════
function FixTab({ calc, budget, cpm, ctr, cvr, aov, cogs, shipping, refundPct }) {
  const isLosing = calc.grossProfit < 0
  const margin = aov - cogs - shipping

  const fixes = useMemo(()=>{
    const targetProfit = Math.abs(calc.grossProfit) + 1
    const results = []

    // Fix 1: Raise AOV
    if(margin>0) {
      let neededAov = aov
      for(let v=aov; v<=aov*3; v+=0.5) {
        const r = runCalc(budget,cpm,ctr,cvr,v,cogs,shipping,refundPct)
        if(r.grossProfit>=0) { neededAov=v; break; }
      }
      const diff = neededAov-aov
      results.push({ lever:'Raise AOV', current:fmtD(aov), needed:fmtD(neededAov), change:`+${fmtD(diff)} per order`, impact:'Add upsells, bundles, or free shipping at threshold to increase average order value.', easy:diff<aov*0.2, icon:'💰' })
    }

    // Fix 2: Improve CVR
    let neededCvr = cvr
    for(let v=cvr; v<=20; v+=0.1) {
      const r = runCalc(budget,cpm,ctr,v,aov,cogs,shipping,refundPct)
      if(r.grossProfit>=0) { neededCvr=parseFloat(v.toFixed(1)); break; }
    }
    results.push({ lever:'Improve CVR', current:fmtP(cvr), needed:fmtP(neededCvr), change:`+${fmtP(neededCvr-cvr)} conversion rate`, impact:'Improve landing page speed, add reviews, clearer CTA, and trust badges. Test checkout flow.', easy:(neededCvr-cvr)<1, icon:'🎯' })

    // Fix 3: Reduce CPM
    let neededCpm = cpm
    for(let v=cpm; v>=0.5; v-=0.5) {
      const r = runCalc(budget,v,ctr,cvr,aov,cogs,shipping,refundPct)
      if(r.grossProfit>=0) { neededCpm=parseFloat(v.toFixed(1)); break; }
    }
    if(neededCpm<cpm) {
      results.push({ lever:'Lower CPM', current:fmtD(cpm), needed:fmtD(neededCpm), change:`-${fmtD(cpm-neededCpm)} per 1000 impressions`, impact:'Broaden audience targeting, test Reels placement, or shift budget to off-peak hours.', easy:(cpm-neededCpm)<cpm*0.2, icon:'📉' })
    }

    // Fix 4: Improve CTR
    let neededCtr = ctr
    for(let v=ctr; v<=15; v+=0.1) {
      const r = runCalc(budget,cpm,v,cvr,aov,cogs,shipping,refundPct)
      if(r.grossProfit>=0) { neededCtr=parseFloat(v.toFixed(1)); break; }
    }
    results.push({ lever:'Improve CTR', current:fmtP(ctr), needed:fmtP(neededCtr), change:`+${fmtP(neededCtr-ctr)} click rate`, impact:'Test UGC video creative, stronger hook in first 3 seconds, and more specific ad copy.', easy:(neededCtr-ctr)<1, icon:'🎨' })

    // Fix 5: Reduce COGS
    let neededCogs = cogs
    for(let v=cogs; v>=0; v-=0.5) {
      const r = runCalc(budget,cpm,ctr,cvr,aov,v,shipping,refundPct)
      if(r.grossProfit>=0) { neededCogs=parseFloat(v.toFixed(1)); break; }
    }
    if(neededCogs<cogs) {
      results.push({ lever:'Reduce COGS', current:fmtD(cogs), needed:fmtD(neededCogs), change:`-${fmtD(cogs-neededCogs)} per unit`, impact:'Renegotiate with supplier, increase order quantity for bulk discount, or find alternative manufacturer.', easy:(cogs-neededCogs)<cogs*0.15, icon:'🏭' })
    }

    return results.sort((a,b)=>a.easy===b.easy?0:a.easy?-1:1)
  },[calc,budget,cpm,ctr,cvr,aov,cogs,shipping,refundPct])

  return (
    <div>
      {/* Status banner */}
      <div style={{ background:isLosing?C.redSoft:C.greenSoft, border:`1.5px solid ${isLosing?C.red+'40':C.green+'40'}`, borderRadius:12, padding:'16px 20px', marginBottom:16, display:'flex', alignItems:'center', gap:16 }}>
        <span style={{ fontSize:28 }}>{isLosing?'🔴':'✅'}</span>
        <div>
          <p style={{ fontSize:15, fontWeight:600, color:isLosing?C.red:C.green, marginBottom:2 }}>
            {isLosing ? `You're losing ${fmtD(Math.abs(calc.grossProfit))} on this campaign` : `Campaign is profitable — ${fmtD(calc.grossProfit)} net profit`}
          </p>
          <p style={{ fontSize:13, color:C.textSub }}>
            {isLosing ? `Here are the exact changes needed to break even and start profiting. Easiest fixes first.` : `Here's how to increase your profit further. Each lever shows the incremental gain.`}
          </p>
        </div>
      </div>

      {/* Fix cards */}
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {fixes.map((fix,i)=>(
          <div key={i} style={{ background:C.white, border:`1.5px solid ${fix.easy?C.green+'60':C.border}`, borderRadius:12, padding:'16px 18px', display:'flex', gap:14, alignItems:'flex-start' }}>
            <div style={{ flexShrink:0, textAlign:'center' }}>
              <div style={{ fontSize:24, marginBottom:4 }}>{fix.icon}</div>
              <div style={{ fontSize:11, fontWeight:600, color:fix.easy?C.green:C.amber, background:fix.easy?C.greenSoft:C.amberSoft, padding:'2px 8px', borderRadius:20, whiteSpace:'nowrap' }}>
                {fix.easy?'✓ Easy':'Harder'}
              </div>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8, flexWrap:'wrap' }}>
                <p style={{ fontSize:14, fontWeight:600, color:C.text }}>{fix.lever}</p>
                <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                  <span style={{ fontSize:12, color:C.red, background:C.redSoft, padding:'2px 8px', borderRadius:20 }}>Now: {fix.current}</span>
                  <span style={{ fontSize:14, color:C.textSub }}>→</span>
                  <span style={{ fontSize:12, color:C.green, background:C.greenSoft, padding:'2px 8px', borderRadius:20 }}>Need: {fix.needed}</span>
                  <span style={{ fontSize:12, color:C.blue, background:C.blueSoft, padding:'2px 8px', borderRadius:20 }}>{fix.change}</span>
                </div>
              </div>
              <p style={{ fontSize:13, color:C.textSub, lineHeight:1.6 }}>{fix.impact}</p>
            </div>
            <div style={{ textAlign:'right', flexShrink:0 }}>
              <p style={{ fontSize:11, color:C.textSub, marginBottom:4 }}>If you fix this</p>
              <p style={{ fontSize:14, fontWeight:600, color:C.green }}>Break-even</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background:C.grayBg, border:`0.5px solid ${C.border}`, borderRadius:10, padding:'12px 16px', marginTop:12 }}>
        <p style={{ fontSize:12, color:C.textSub, lineHeight:1.6 }}>
          💡 <strong>Pro tip:</strong> You don't need to fix everything. Start with the easiest lever — usually CTR or CVR. A 1% improvement in CVR can turn a losing campaign profitable without touching your bids or budget.
        </p>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// TAB 10: MONTHLY PROJECTOR (NEW)
// ══════════════════════════════════════════════════════════════
function MonthlyTab({ calc, budget }) {
  const [days, setDays] = useState(30)
  const [growthRate, setGrowthRate] = useState(0)

  const projection = useMemo(()=>{
    const weeks = []
    let cumulativeProfit = 0
    let cumulativeRevenue = 0
    let cumulativeSpend = 0

    for(let w=1; w<=Math.ceil(days/7); w++) {
      const multiplier = 1 + (growthRate/100) * (w-1) / 4
      const wDays = Math.min(7, days-(w-1)*7)
      const wRevenue = calc.revenue * multiplier * (wDays/1)
      const wProfit  = calc.grossProfit * multiplier * (wDays/1)
      const wSpend   = calc.adSpend * multiplier * (wDays/1)
      cumulativeProfit  += wProfit
      cumulativeRevenue += wRevenue
      cumulativeSpend   += wSpend
      weeks.push({ week:w, revenue:wRevenue, profit:wProfit, spend:wSpend, cumProfit:cumulativeProfit, days:wDays })
    }

    const totalRevenue = calc.revenue * days
    const totalProfit  = calc.grossProfit * days
    const totalSpend   = calc.adSpend * days
    const totalPurchases = calc.purchases * days
    const roiPct = totalSpend>0 ? (totalProfit/totalSpend)*100 : 0
    const breakEvenDay = calc.grossProfit>0 ? 1 : 0

    return { weeks, totalRevenue, totalProfit, totalSpend, totalPurchases, roiPct }
  },[calc, days, growthRate])

  const maxProfit = Math.max(...projection.weeks.map(w=>Math.abs(w.cumProfit)), 1)

  return (
    <div>
      {/* Controls */}
      <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'16px 18px', marginBottom:12 }}>
        <div style={{ display:'flex', gap:20, alignItems:'center', flexWrap:'wrap' }}>
          <div>
            <p style={{ fontSize:11, fontWeight:500, color:C.textSub, textTransform:'uppercase', letterSpacing:'0.04em', marginBottom:6 }}>Projection period</p>
            <div style={{ display:'flex', gap:6 }}>
              {[7,14,30,60,90].map(d=>(
                <button key={d} onClick={()=>setDays(d)} style={{ padding:'6px 12px', fontSize:12, fontWeight:500, border:`1.5px solid ${days===d?C.blue:C.border}`, borderRadius:7, background:days===d?C.blue:C.white, color:days===d?C.white:C.textSub, cursor:'pointer', fontFamily:'Inter' }}>{d}d</button>
              ))}
            </div>
          </div>
          <div style={{ flex:1, minWidth:160 }}>
            <p style={{ fontSize:11, fontWeight:500, color:C.textSub, textTransform:'uppercase', letterSpacing:'0.04em', marginBottom:6 }}>Weekly growth rate: {growthRate>0?'+':''}{growthRate}%</p>
            <input type="range" min="-20" max="50" value={growthRate} onChange={e=>setGrowthRate(parseInt(e.target.value))} style={{ width:'100%' }} />
          </div>
        </div>
      </div>

      {/* Big totals */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:12 }} className="monthly-4col">
        <Metric label={`${days}-day revenue`}   value={fmtD(projection.totalRevenue)}   big accent={C.blue} />
        <Metric label={`${days}-day profit`}     value={fmtD(projection.totalProfit)}    big accent={projection.totalProfit>=0?C.green:C.red} sub={`${fmtP(projection.roiPct)} ROI on ad spend`} />
        <Metric label={`${days}-day ad spend`}   value={fmtD(projection.totalSpend)}     accent={C.amber} />
        <Metric label={`${days}-day purchases`}  value={fmt(projection.totalPurchases)} />
      </div>

      {/* Weekly bar chart */}
      <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'16px 18px', marginBottom:12 }}>
        <p style={{ fontSize:13, fontWeight:600, marginBottom:14 }}>Cumulative profit by week</p>
        <div style={{ display:'flex', gap:8, alignItems:'flex-end', height:180, paddingBottom:4 }}>
          {projection.weeks.map((w,i)=>{
            const isPositive = w.cumProfit >= 0
            const barH = Math.max(Math.round((Math.abs(w.cumProfit)/maxProfit)*130), 12)
            return (
              <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'flex-end', gap:6 }}>
                <p style={{ fontSize:10, fontWeight:600, color:isPositive?C.green:C.red, textAlign:'center' }}>{fmtD(w.cumProfit)}</p>
                <div style={{ width:'100%', height:barH, background:isPositive?C.green:C.red, borderRadius:'6px 6px 0 0', opacity:0.85, transition:'height 0.4s' }} />
                <p style={{ fontSize:11, color:C.textSub, fontWeight:500 }}>W{w.week}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Weekly table */}
      <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:12, padding:'16px 18px' }}>
        <p style={{ fontSize:13, fontWeight:600, marginBottom:12 }}>Week by week</p>
        <div className="table-wrap">
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
          <thead>
            <tr style={{ borderBottom:`2px solid ${C.border}` }}>
              {['Week','Revenue','Ad spend','Net profit','Cumulative profit'].map(h=>(
                <th key={h} style={{ textAlign:'left', padding:'6px 10px', fontSize:11, fontWeight:600, color:C.textSub, textTransform:'uppercase', letterSpacing:'0.04em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {projection.weeks.map((w,i)=>(
              <tr key={i} style={{ borderBottom:`0.5px solid ${C.border}` }}>
                <td style={{ padding:'8px 10px', fontWeight:500 }}>Week {w.week}</td>
                <td style={{ padding:'8px 10px', color:C.blue }}>{fmtD(w.revenue)}</td>
                <td style={{ padding:'8px 10px', color:C.amber }}>{fmtD(w.spend)}</td>
                <td style={{ padding:'8px 10px', fontWeight:500, color:w.profit>=0?C.green:C.red }}>{fmtD(w.profit)}</td>
                <td style={{ padding:'8px 10px', fontWeight:600, color:w.cumProfit>=0?C.green:C.red }}>{fmtD(w.cumProfit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════════
export default function App() {
  const [budget,    setBudget]    = useState(1000)
  const [cpm,       setCpm]       = useState(12)
  const [ctr,       setCtr]       = useState(1.5)
  const [cvr,       setCvr]       = useState(2.5)
  const [aov,       setAov]       = useState(60)
  const [cogs,      setCogs]      = useState(20)
  const [shipping,  setShipping]  = useState(5)
  const [refundPct, setRefundPct] = useState(5)
  const [tab,       setTab]       = useState('calculator')

  const calc = useMemo(()=>runCalc(budget,cpm,ctr,cvr,aov,cogs,shipping,refundPct),
    [budget,cpm,ctr,cvr,aov,cogs,shipping,refundPct])

  const TABS = [
    { id:'calculator', label:'📈 Calculator' },
    { id:'breakdown',  label:'💰 Breakdown'  },
    { id:'tips',       label:'💡 Tips'        },
    { id:'scenario',   label:'⚖️ A vs B'      },
    { id:'reverse',    label:'🎯 Reverse'     },
    { id:'fatigue',    label:'🔥 Fatigue'     },
    { id:'sensitivity',label:'📊 Sensitivity' },
    { id:'health',     label:'🏥 Health Score'},
    { id:'fix',        label:'🔧 Fix Campaign'},
    { id:'monthly',    label:'📅 Monthly'     },
  ]

  const tabStyle = (id) => ({
    padding:'8px 14px', fontSize:12, fontWeight:500, fontFamily:'Inter',
    background: tab===id ? C.blue : 'transparent',
    color: tab===id ? C.white : C.textSub,
    border:'none', borderRadius:7, cursor:'pointer', whiteSpace:'nowrap', flexShrink:0,
  })

  const needsLeftPanel = ['calculator','breakdown','tips'].includes(tab)
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  return (
    <div style={{ minHeight:'100vh', background:C.grayBg, paddingBottom:60 }}>

      {/* Header */}
      <div style={{ background:C.blue, padding:'14px 16px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:32, height:32, background:'rgba(255,255,255,0.2)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>📊</div>
          <div>
            <h1 style={{ fontSize:15, fontWeight:600, color:C.white, lineHeight:1.2 }}>Meta Ads Profit Calculator</h1>
            <p style={{ fontSize:10, color:'rgba(255,255,255,0.75)' }}>Know your real profit before spending a cent</p>
          </div>
        </div>
        <span style={{ background:'rgba(255,255,255,0.15)', color:C.white, fontSize:10, fontWeight:600, padding:'3px 8px', borderRadius:20, flexShrink:0 }}>FREE</span>
      </div>

      {/* Tab bar - scrollable on mobile */}
      <div style={{ background:C.white, borderBottom:`1px solid ${C.border}`, padding:'6px 10px', display:'flex', gap:2, overflowX:'auto', WebkitOverflowScrolling:'touch', scrollbarWidth:'none' }}>
        {TABS.map(t=>(
          <button key={t.id} style={tabStyle(t.id)} onClick={()=>setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {/* Content */}
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'14px 12px' }}>

        {needsLeftPanel ? (
          <div style={{ display:'grid', gridTemplateColumns:'minmax(0,290px) 1fr', gap:16, alignItems:'start' }}
            className="main-grid">
            <style>{`
              @media (max-width: 767px) {
                .main-grid { grid-template-columns: 1fr !important; }
                .three-col { grid-template-columns: 1fr 1fr !important; }
                .four-col { grid-template-columns: 1fr 1fr !important; }
                .funnel-row { flex-direction: column !important; }
                .scenario-cols { flex-direction: column !important; }
                .reverse-grid { grid-template-columns: 1fr !important; }
                .fatigue-grid { grid-template-columns: 1fr !important; }
                .health-flex { flex-direction: column !important; }
                .fix-row { flex-direction: column !important; }
                .fix-badges { flex-wrap: wrap !important; }
                .monthly-4col { grid-template-columns: 1fr 1fr !important; }
                .sensitivity-scroll { overflow-x: auto !important; }
                .scenario-grid { grid-template-columns: 1fr 1fr !important; }
              }
            `}</style>
            <InputPanel budget={budget} setBudget={setBudget} cpm={cpm} setCpm={setCpm}
              ctr={ctr} setCtr={setCtr} cvr={cvr} setCvr={setCvr}
              aov={aov} setAov={setAov} cogs={cogs} setCogs={setCogs}
              shipping={shipping} setShipping={setShipping}
              refundPct={refundPct} setRefundPct={setRefundPct} />
            <div>
              {tab==='calculator' && <CalculatorTab calc={calc} aov={aov} />}
              {tab==='breakdown'  && <BreakdownTab  calc={calc} aov={aov} />}
              {tab==='tips'       && <TipsTab calc={calc} ctr={ctr} cvr={cvr} refundPct={refundPct} aov={aov} />}
            </div>
          </div>
        ) : (
          <>
            <style>{`
              @media (max-width: 767px) {
                .main-grid { grid-template-columns: 1fr !important; }
                .three-col { grid-template-columns: 1fr 1fr !important; }
                .four-col { grid-template-columns: 1fr 1fr !important; }
                .funnel-row { flex-direction: column !important; }
                .scenario-cols { flex-direction: column !important; }
                .reverse-grid { grid-template-columns: 1fr !important; }
                .fatigue-grid { grid-template-columns: 1fr !important; }
                .health-flex { flex-direction: column !important; }
                .fix-row { flex-direction: column !important; }
                .fix-badges { flex-wrap: wrap !important; }
                .monthly-4col { grid-template-columns: 1fr 1fr !important; }
                .sensitivity-scroll { overflow-x: auto !important; }
                .scenario-grid { grid-template-columns: 1fr 1fr !important; }
              }
            `}</style>
            {tab==='scenario'    && <ScenarioTab />}
            {tab==='reverse'     && <ReversePlannerTab />}
            {tab==='fatigue'     && <FatigueTab />}
            {tab==='sensitivity' && <SensitivityTab budget={budget} cpm={cpm} ctr={ctr} cvr={cvr} aov={aov} cogs={cogs} shipping={shipping} refundPct={refundPct} />}
            {tab==='health'      && <HealthScoreTab calc={calc} ctr={ctr} cvr={cvr} refundPct={refundPct} aov={aov} cogs={cogs} budget={budget} />}
            {tab==='fix'         && <FixTab calc={calc} budget={budget} cpm={cpm} ctr={ctr} cvr={cvr} aov={aov} cogs={cogs} shipping={shipping} refundPct={refundPct} />}
            {tab==='monthly'     && <MonthlyTab calc={calc} budget={budget} />}
          </>
        )}
      </div>

      <div style={{ textAlign:'center', padding:'16px 20px 0', fontSize:12, color:C.textSub }}>
        Built for Meta Ads marketers, freelancers & Shopify brands · <strong>Free forever</strong> · Pro version coming soon
      </div>
    </div>
  )
}
