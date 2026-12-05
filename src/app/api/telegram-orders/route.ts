import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
 const supabase = createClient()
 const {data:{user}} = await supabase.auth.getUser()
 if(!user) return NextResponse.json({error:'Unauthorized'},{status:401})
 const {data,error} = await supabase.from('telegram_orders').select('*').eq('owner_id',user.id).order('created_at',{ascending:false}).limit(200)
 return error ? NextResponse.json({error:error.message},{status:500}) : NextResponse.json(data)
}
export async function POST(request:Request) {
 const supabase = createClient()
 const {data:{user}} = await supabase.auth.getUser()
 if(!user) return NextResponse.json({error:'Unauthorized'},{status:401})
 let body:Record<string,unknown>
 try {body=await request.json()} catch {return NextResponse.json({error:'Invalid JSON'},{status:400})}
 const customer_name=String(body.customer_name||'').trim()
 const telegram_username=String(body.telegram_username||'').trim()
 const item_description=String(body.item_description||'').trim()
 const quantity=Number(body.quantity),unit_price=Number(body.unit_price)
 if(!customer_name||customer_name.length>150||telegram_username.length>100||!item_description||item_description.length>500||!Number.isSafeInteger(quantity)||quantity<1||quantity>10000||!Number.isFinite(unit_price)||unit_price<0||unit_price>9999999999) return NextResponse.json({error:'Invalid order details'},{status:400})
 const payment_method=String(body.payment_method||'UPI')
 if(!['UPI','Cash','Bank transfer','Other'].includes(payment_method)) return NextResponse.json({error:'Invalid payment method'},{status:400})
 const {data,error}=await supabase.from('telegram_orders').insert({owner_id:user.id,customer_name,telegram_username,item_description,quantity,unit_price,payment_method,payment_status:'pending',order_status:'pending'}).select('*').single()
 return error?NextResponse.json({error:error.message},{status:500}):NextResponse.json(data,{status:201})
}
export async function PATCH(request:Request) {
 const supabase=createClient()
 const {data:{user}}=await supabase.auth.getUser()
 if(!user) return NextResponse.json({error:'Unauthorized'},{status:401})
 let body:Record<string,unknown>
 try{body=await request.json()}catch{return NextResponse.json({error:'Invalid JSON'},{status:400})}
 const id=Number(body.id),payment_status=String(body.payment_status||''),order_status=String(body.order_status||'')
 if(!Number.isSafeInteger(id)||id<1||!['pending','paid','refunded'].includes(payment_status)||!['pending','completed','cancelled'].includes(order_status))return NextResponse.json({error:'Invalid status'},{status:400})
 const {data,error}=await supabase.from('telegram_orders').update({payment_status,order_status}).eq('id',id).eq('owner_id',user.id).select('*').single()
 return error?NextResponse.json({error:error.message},{status:500}):NextResponse.json(data)
}
