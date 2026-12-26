"use client";
import { useState, useEffect } from "react";
import { ADDONS, money } from "./data";

export default function BookingModal({stay, onClose}){
  const [selected,setSelected] = useState([]);
  const [method,setMethod] = useState("paystack");
  const [toast,setToast] = useState("");

  useEffect(()=>{
    // Load Paystack + Flutterwave
    const p = document.createElement("script");
    p.src = "https://js.paystack.co/v1/inline.js";
    p.async = true;
    document.body.appendChild(p);
    const f = document.createElement("script");
    f.src = "https://checkout.flutterwave.com/v3.js";
    f.async = true;
    document.body.appendChild(f);
  },[]);

  const toggleAddon = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev,id]);
  };

  const addonTotal = ADDONS.filter(a=>selected.includes(a.id)).reduce((s,a)=>s+a.price,0);
  const total = stay.price + addonTotal;

  const notify = (msg) => { setToast(msg); setTimeout(()=>setToast(""),3500); };

  const handlePay = () => {
    const email = prompt("Enter your email for the receipt:");
    if(!email) return;

    const meta = {
      property: stay.name,
      addons: ADDONS.filter(a=>selected.includes(a.id)).map(a=>a.name).join(", ") || "None"
    };

    if(method === "paystack" && window.PaystackPop){
      const handler = window.PaystackPop.setup({
        key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "pk_test_xxxxxxxx",
        email,
        amount: total * 100,
        currency: "NGN",
        metadata: {custom_fields:[
          {display_name:"Property", variable_name:"property", value:meta.property},
          {display_name:"Add-ons", variable_name:"addons", value:meta.addons}
        ]},
        callback: (res) => {
          notify(`✅ Paid ${money(total)}. Ref: ${res.reference}. WhatsApp confirmation sent.`);
          const msg = encodeURIComponent(`New booking paid!\nStay: ${stay.name}\nAdd-ons: ${meta.addons}\nTotal: ${money(total)}\nRef: ${res.reference}\nEmail: ${email}`);
          window.open(`https://wa.me/2348000000000?text=${msg}`,"_blank");
          onClose();
        },
        onClose: () => notify("Payment closed.")
      });
      handler.openIframe();
    } else if(method === "flutterwave" && window.FlutterwaveCheckout){
      window.FlutterwaveCheckout({
        public_key: process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY || "FLWPUBK_TEST-xxxx-X",
        tx_ref: "shafay_"+Date.now(),
        amount: total,
        currency: "NGN",
        payment_options: "card,banktransfer,ussd",
        customer: {email, name:"Guest"},
        customizations: {title:"Shafay Properties Ltd", description:`${stay.name} + add-ons`},
        callback: (data) => {
          notify(`✅ Paid ${money(total)}. Tx: ${data.transaction_id}. WhatsApp confirmation sent.`);
          const msg = encodeURIComponent(`New booking paid!\nStay: ${stay.name}\nAdd-ons: ${meta.addons}\nTotal: ${money(total)}\nTx: ${data.tx_ref}\nEmail: ${email}`);
          window.open(`https://wa.me/2348000000000?text=${msg}`,"_blank");
          onClose();
        },
        onclose: () => notify("Payment closed.")
      });
    } else {
      notify("Payment library still loading — try again in a second.");
    }
  };

  return (
    <div className="overlay" onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(15,42,36,.82)",zIndex:80,display:"flex",alignItems:"center",justifyContent:"center",padding:20,overflow:"auto"}}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:18,padding:32,width:"min(560px,100%)",maxHeight:"94vh",overflow:"auto",position:"relative"}}>
        <button onClick={onClose} style={{position:"absolute",right:16,top:16,border:0,background:"var(--ivory-2)",borderRadius:"50%",width:34,height:34,fontSize:20,color:"var(--forest)"}}>×</button>
        <div className="eyebrow dark">BOOK YOUR STAY</div>
        <h2 style={{fontSize:24,margin:"8px 0 4px",color:"var(--forest)"}}>{stay.name}</h2>
        <p style={{fontSize:12,color:"var(--muted)",marginBottom:22}}>{stay.location} · {money(stay.price)}/night</p>

        <div className="field-row">
          <div className="field"><label>Full name</label><input placeholder="Your name" /></div>
          <div className="field"><label>Email</label><input type="email" placeholder="you@email.com" /></div>
        </div>
        <div className="field-row">
          <div className="field"><label>Check-in</label><input type="date" /></div>
          <div className="field"><label>Check-out</label><input type="date" /></div>
        </div>

        <h3 style={{fontSize:15,margin:"18px 0 10px",color:"var(--forest)"}}>Add concierge services</h3>
        {ADDONS.map(a=>(
          <label key={a.id} className={`addon-option ${selected.includes(a.id)?"selected":""}`}>
            <input type="checkbox" checked={selected.includes(a.id)} onChange={()=>toggleAddon(a.id)} />
            <div style={{flex:1}}>
              <b>{a.name}</b>
              <span>{a.unit}</span>
            </div>
            <span className="price">+{money(a.price)}</span>
          </label>
        ))}

        <div className="summary">
          <div className="summary-row"><span>Nightly rate</span><span>{money(stay.price)}</span></div>
          {ADDONS.filter(a=>selected.includes(a.id)).map(a=>(
            <div key={a.id} className="summary-row"><span>{a.name}</span><span>{money(a.price)}</span></div>
          ))}
          <div className="summary-row total"><span>Total</span><span>{money(total)}</span></div>
        </div>

        <div className="field" style={{marginTop:16}}>
          <label>Payment method</label>
          <select value={method} onChange={e=>setMethod(e.target.value)}>
            <option value="paystack">Paystack (Card, Transfer, USSD)</option>
            <option value="flutterwave">Flutterwave (Card, Bank, Mobile Money)</option>
          </select>
        </div>

        <button className="btn btn-gold" style={{width:"100%",justifyContent:"center",marginTop:8}} onClick={handlePay}>
          Pay {money(total)} securely
        </button>
        <p style={{fontSize:10,color:"var(--muted)",textAlign:"center",marginTop:12}}>🔒 256-bit SSL · No app required · Confirmation via WhatsApp</p>
        {toast && <div className="toast">{toast}</div>}
      </div>
    </div>
  );
}