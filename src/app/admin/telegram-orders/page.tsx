"use client"
import {useState} from 'react'

type Form={customer:string;username:string;description:string;quantity:string;price:string;method:string;payment:string}
const blank:Form={customer:'',username:'',description:'',quantity:'1',price:'',method:'UPI',payment:'paid'}
const money=(n:number)=>'INR '+n.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})
const escapeHtml=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]||c))
export default function TelegramReceiptGenerator(){
 const [form,setForm]=useState<Form>(blank)
 const [error,setError]=useState('')
 const input='mt-1 w-full rounded-lg border bg-background p-3'
 function generate(e:React.FormEvent){
  e.preventDefault();setError('')
  const qty=Number(form.quantity),price=Number(form.price)
  if(!form.customer.trim()||!form.description.trim()||!Number.isSafeInteger(qty)||qty<1||qty>10000||!Number.isFinite(price)||price<0||price>9999999999){setError('Please enter valid receipt details.');return}
  const win=window.open('','_blank')
  if(!win){setError('Allow pop-ups to generate and save your PDF.');return}
  const now=new Date()
  const stamp=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true}).format(now)+' IST'
  const receiptId='TG-'+now.getTime().toString(36).toUpperCase()
  const paid=form.payment==='paid'
  const html=`<!doctype html><html><head><meta charset="utf-8"><title>${receiptId}</title><style>
  @page{size:A4;margin:18mm}*{box-sizing:border-box}body{font:14px Arial,Helvetica,sans-serif;color:#172033;margin:0;background:#fff}header{background:#102a35;color:#fff;padding:32px 28px;border-bottom:5px solid #14b8a6}header h1{font-size:24px;margin:0 0 8px}header p{margin:0;color:#b8d9df}.content{padding:28px}.meta{display:flex;justify-content:space-between;gap:20px;margin-bottom:30px}.muted{font-size:11px;text-transform:uppercase;color:#64748b;letter-spacing:1px}.value{font-weight:700;font-size:16px;margin-top:6px;overflow-wrap:anywhere}table{width:100%;border-collapse:collapse}th{text-align:left;background:#e6f6f4;padding:13px}td{padding:15px 13px;border-bottom:1px solid #e2e8f0;overflow-wrap:anywhere}.right{text-align:right}.total{margin:28px 0 0 auto;max-width:300px;background:#0d9488;color:#fff;padding:20px;text-align:right}.total b{display:block;font-size:22px;margin-top:6px}.status{font-weight:bold;color:${paid?'#047857':'#b45309'}}.footer{border-top:1px solid #cbd5e1;margin-top:65px;padding-top:18px;color:#64748b;font-size:11px}.timestamp{position:fixed;bottom:8mm;right:18mm;color:#64748b;font-size:9px}button{margin:20px 28px;padding:12px 20px;background:#0f766e;color:white;border:0;border-radius:8px;cursor:pointer}@media print{button{display:none}.timestamp{position:fixed}}
  </style></head><body><header><h1>TELEGRAM STORE</h1><p>${paid?'PAYMENT RECEIPT':'ORDER SUMMARY - PAYMENT NOT CONFIRMED'}</p></header><div class="content"><div class="meta"><div><div class="muted">Customer</div><div class="value">${escapeHtml(form.customer)}</div><p>${escapeHtml(form.username)}</p></div><div><div class="muted">Reference</div><div class="value">${receiptId}</div><p class="status">${paid?'PAID':'PENDING'}</p></div></div><table><thead><tr><th>Product / Service</th><th>Qty</th><th class="right">Unit price</th><th class="right">Amount</th></tr></thead><tbody><tr><td>${escapeHtml(form.description)}</td><td>${qty}</td><td class="right">${money(price)}</td><td class="right">${money(qty*price)}</td></tr></tbody></table><div class="total">TOTAL<b>${money(qty*price)}</b></div><p>Payment method: ${escapeHtml(form.method)}</p><div class="footer">${paid?'Payment received. Thank you for your order.':'This is not proof of payment.'}<p>Not a GST tax invoice.</p></div></div><div class="timestamp">Generated on: ${stamp}</div><button onclick="window.print()">Print / Save as PDF</button></body></html>`
  win.document.open();win.document.write(html);win.document.close()
 }
 return <main className="mx-auto max-w-3xl space-y-6"><div><p className="text-sm text-muted-foreground">Private workspace · No database</p><h1 className="text-3xl font-bold">Telegram Receipt Generator</h1><p className="mt-2 text-sm text-muted-foreground">Fill details, generate receipt and use Print / Save as PDF. Nothing is saved to Supabase or browser storage.</p></div><form onSubmit={generate} className="grid gap-4 rounded-xl border p-5 sm:grid-cols-2">
 <label>Customer name<input className={input} required maxLength={150} value={form.customer} onChange={e=>setForm(v=>({...v,customer:e.target.value}))}/></label>
 <label>Telegram username (optional)<input className={input} maxLength={100} placeholder="@username" value={form.username} onChange={e=>setForm(v=>({...v,username:e.target.value}))}/></label>
 <label className="sm:col-span-2">Product or service<input className={input} required maxLength={500} value={form.description} onChange={e=>setForm(v=>({...v,description:e.target.value}))}/></label>
 <label>Quantity<input className={input} type="number" min="1" max="10000" step="1" required value={form.quantity} onChange={e=>setForm(v=>({...v,quantity:e.target.value}))}/></label>
 <label>Unit price (INR)<input className={input} type="number" min="0" max="9999999999" step="0.01" required value={form.price} onChange={e=>setForm(v=>({...v,price:e.target.value}))}/></label>
 <label>Payment method<select className={input} value={form.method} onChange={e=>setForm(v=>({...v,method:e.target.value}))}>{['UPI','Cash','Bank transfer','Other'].map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Payment status<select className={input} value={form.payment} onChange={e=>setForm(v=>({...v,payment:e.target.value}))}><option value="paid">Paid</option><option value="pending">Pending</option></select></label>
 {error&&<p role="alert" className="text-red-600 sm:col-span-2">{error}</p>}
 <button className="rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white sm:col-span-2">Generate Receipt</button></form><p className="text-sm text-muted-foreground">The receipt prints its creation date and time (IST) in the bottom-right corner. Use the browser's Save as PDF option.</p></main>
}
