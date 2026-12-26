import Link from "next/link";

export default function ContactPage(){
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb"><Link href="/">Home</Link> / Contact</div>
          <h1>Let's talk <em>stays.</em></h1>
          <p>WhatsApp is fastest. We usually reply within an hour during business hours (WAT).</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:56}}>
            <div>
              <div className="eyebrow dark">REACH US</div>
              <h2 style={{fontSize:32,letterSpacing:"-1px",color:"var(--forest)",margin:"12px 0 28px"}}>Three ways to connect.</h2>

              {[
                {label:"WhatsApp",value:"+234 800 000 0000",href:"https://wa.me/2348000000000",desc:"Fastest reply — booking questions, concierge, host enquiries."},
                {label:"Email",value:"hello@shafayproperties.com",href:"mailto:hello@shafayproperties.com",desc:"For invoices, contracts, and longer messages."},
                {label:"Instagram",value:"@shafayproperties",href:"https://instagram.com",desc:"New listings, behind-the-scenes, and guest stories."},
              ].map(c=>(
                <a key={c.label} href={c.href} target="_blank" rel="noreferrer" style={{display:"block",padding:"20px 0",borderBottom:"1px solid var(--line)"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <b style={{fontSize:16,color:"var(--forest)"}}>{c.label}</b>
                    <span style={{color:"var(--gold)",fontSize:18}}>→</span>
                  </div>
                  <div style={{fontSize:13,color:"var(--ink)",marginTop:4}}>{c.value}</div>
                  <div style={{fontSize:12,color:"var(--muted)",marginTop:4}}>{c.desc}</div>
                </a>
              ))}
            </div>

            <div className="booking-panel">
              <h3>Send a message</h3>
              <p className="sub">We'll get back within one business day.</p>
              <div className="field"><label>Your name</label><input placeholder="Full name" /></div>
              <div className="field"><label>Email</label><input type="email" placeholder="you@email.com" /></div>
              <div className="field"><label>Subject</label>
                <select><option>Booking enquiry</option><option>Concierge service</option><option>Hosting enquiry</option><option>Other</option></select>
              </div>
              <div className="field"><label>Message</label><textarea rows={4} placeholder="How can we help?" /></div>
              <button className="btn btn-gold" style={{width:"100%",justifyContent:"center"}}>Send message</button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}