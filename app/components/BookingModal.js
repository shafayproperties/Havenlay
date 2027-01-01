"use client";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { whatsappLink } from "@/lib/whatsapp";
import { ADDONS, money } from "./data";

const PAYSTACK_KEY = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
const FLUTTERWAVE_KEY = process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY;

export default function BookingModal({stay, onClose, initial = {}}){
  const [selected,setSelected] = useState(initial.addons || []);
  const [method,setMethod] = useState(PAYSTACK_KEY || !FLUTTERWAVE_KEY ? "paystack" : "flutterwave");
  const [toast,setToast] = useState("");
  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [checkIn,setCheckIn] = useState(initial.checkIn || "");
  const [checkOut,setCheckOut] = useState(initial.checkOut || "");
  const [paidLink,setPaidLink] = useState("");

  const canPay = Boolean(method === "paystack" ? PAYSTACK_KEY : FLUTTERWAVE_KEY);
  const today = new Date().toISOString().slice(0,10);

  useEffect(()=>{
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const sources = [
      PAYSTACK_KEY && "https://js.paystack.co/v1/inline.js",
      FLUTTERWAVE_KEY && "https://checkout.flutterwave.com/v3.js",
    ].filter(Boolean);
    sources.forEach(src => {
      if (document.querySelector(`script[src="${src}"]`)) return;
      const tag = document.createElement("script");
      tag.src = src;
      tag.async = true;
      document.body.appendChild(tag);
    });
    return () => { document.body.style.overflow = prev; };
  },[]);

  const toggleAddon = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev,id]);
  };

  const nights = checkIn && checkOut ? Math.max(0, Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000)) : 0;
  const days = Math.max(nights, 1);
  const addonLines = ADDONS.filter(a=>selected.includes(a.id)).map(a => ({
    ...a, cost: a.price * (/day|night/i.test(a.unit) ? days : 1),
  }));
  const total = stay.price * days + addonLines.reduce((s,a)=>s+a.cost,0);

  const notify = (msg) => { setToast(msg); setTimeout(()=>setToast(""),3500); };

  const details = () => [
    `Stay: ${stay.name} (${stay.location})`,
    `Check-in: ${checkIn}`,
    `Check-out: ${checkOut}`,
    `Add-ons: ${addonLines.map(a=>a.name).join(", ") || "None"}`,
    `Total: ${money(total)}`,
    `Name: ${name}`,
    `Email: ${email}`,
  ].join("\n");

  const paid = (ref) => setPaidLink(whatsappLink(
    `Hello Havenlay,\n\nI have just made a payment. Please confirm my booking.\n\n${details()}\nPayment reference: ${ref}`
  ));

  const handlePay = () => {
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email)) return notify("Enter your name and a valid email.");
    if (!nights) return notify("Choose your check-in and check-out dates.");

    if (!canPay) {
      // Online payment is not set up yet, so send the request on WhatsApp
      window.open(whatsappLink(
        `Hello Havenlay,\n\nI'd like to book this stay. Please confirm availability and tell me how to pay.\n\n${details()}`
      ), "_blank", "noopener,noreferrer");
      return;
    }

    if(method === "paystack" && window.PaystackPop){
      window.PaystackPop.setup({
        key: PAYSTACK_KEY,
        email,
        amount: total * 100,
        currency: "NGN",
        metadata: {custom_fields:[
          {display_name:"Property", variable_name:"property", value:stay.name},
          {display_name:"Dates", variable_name:"dates", value:`${checkIn} to ${checkOut}`}
        ]},
        callback: (res) => paid(res.reference),
        onClose: () => notify("Payment closed.")
      }).openIframe();
    } else if(method === "flutterwave" && window.FlutterwaveCheckout){
      window.FlutterwaveCheckout({
        public_key: FLUTTERWAVE_KEY,
        tx_ref: "havenlay_"+Date.now(),
        amount: total,
        currency: "NGN",
        payment_options: "card,banktransfer,ussd",
        customer: {email, name},
        customizations: {title:"Havenlay", description:`${stay.name} booking`},
        callback: (data) => {
          if (["successful","completed"].includes(data.status)) paid(data.tx_ref);
          else notify("Payment was not completed.");
        },
        onclose: () => {}
      });
    } else {
      notify("Payment library still loading — try again in a second.");
    }
  };

  return createPortal(
    <div className="overlay" onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(15,42,36,.82)",zIndex:80,color:"var(--ink)",display:"flex",alignItems:"center",justifyContent:"center",padding:20,overflow:"auto"}}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:18,padding:32,width:"min(560px,100%)",maxHeight:"94vh",overflow:"auto",position:"relative"}}>
        <button onClick={onClose} style={{position:"absolute",right:16,top:16,border:0,background:"var(--ivory-2)",borderRadius:"50%",width:34,height:34,fontSize:20,color:"var(--forest)"}}>×</button>
        <div className="eyebrow dark">BOOK YOUR STAY</div>
        <h2 style={{fontSize:24,margin:"8px 0 4px",color:"var(--forest)"}}>{stay.name}</h2>
        <p style={{fontSize:12,color:"var(--muted)",marginBottom:22}}>{stay.location} · {money(stay.price)}/night</p>

        <div className="field-row">
          <div className="field"><label>Full name</label><input placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} /></div>
          <div className="field"><label>Email</label><input type="email" placeholder="you@email.com" value={email} onChange={e=>setEmail(e.target.value)} /></div>
        </div>
        <div className="field-row">
          <div className="field"><label>Check-in</label><input type="date" min={today} value={checkIn} onChange={e=>setCheckIn(e.target.value)} /></div>
          <div className="field"><label>Check-out</label><input type="date" min={checkIn || today} value={checkOut} onChange={e=>setCheckOut(e.target.value)} /></div>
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
          <div className="summary-row"><span>{money(stay.price)} × {days} {days === 1 ? "night" : "nights"}</span><span>{money(stay.price * days)}</span></div>
          {addonLines.map(a=>(
            <div key={a.id} className="summary-row"><span>{a.name}</span><span>{money(a.cost)}</span></div>
          ))}
          <div className="summary-row total"><span>Total</span><span>{money(total)}</span></div>
        </div>

        {(PAYSTACK_KEY || FLUTTERWAVE_KEY) && (
        <div className="field" style={{marginTop:16}}>
          <label>Payment method</label>
          <select value={method} onChange={e=>setMethod(e.target.value)}>
            <option value="paystack">Paystack (Card, Transfer, USSD)</option>
            <option value="flutterwave">Flutterwave (Card, Bank, Mobile Money)</option>
          </select>
        </div>
        )}

        {paidLink ? (
          <a href={paidLink} target="_blank" rel="noreferrer" className="btn btn-gold" style={{width:"100%",justifyContent:"center",marginTop:8}}>
            Payment received. Send details on WhatsApp
          </a>
        ) : (
          <button className="btn btn-gold" style={{width:"100%",justifyContent:"center",marginTop:8}} onClick={handlePay}>
            {canPay ? `Pay ${money(total)} securely` : "Send booking request on WhatsApp"}
          </button>
        )}
        <p style={{fontSize:10,color:"var(--muted)",textAlign:"center",marginTop:12}}>No app required · Havenlay confirms your booking on WhatsApp</p>
        {toast && <div className="toast">{toast}</div>}
      </div>
    </div>,
    document.body
  );
}
