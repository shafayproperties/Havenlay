import Link from "next/link";

export default function AboutPage(){
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb"><Link href="/">Home</Link> / About</div>
          <h1>We host <em>differently.</em></h1>
          <p>Shafay Properties Ltd is a Lagos-based shortlet and concierge company built for guests who value discretion, security, and genuine hospitality.</p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{maxWidth:800}}>
          <div className="eyebrow dark">OUR STORY</div>
          <h2 style={{fontSize:38,letterSpacing:"-1.4px",color:"var(--forest)",margin:"12px 0 24px"}}>Built for the <em className="serif" style={{color:"var(--gold)"}}>considered traveller.</em></h2>
          <p style={{fontSize:15,color:"var(--muted)",lineHeight:1.9,marginBottom:18}}>We started Shafay because finding a trustworthy shortlet in Lagos shouldn't feel like a gamble. Every property we list is photographed in person, verified for ownership, and inspected for the basics that matter — power, security, water, connectivity.</p>
          <p style={{fontSize:15,color:"var(--muted)",lineHeight:1.9,marginBottom:18}}>But we didn't stop at the property. Our guests — often executives, families, and returning diaspora — told us the same thing: the stay is only half the experience. The airport, the food, the security — that's where the real friction is.</p>
          <p style={{fontSize:15,color:"var(--muted)",lineHeight:1.9}}>So we built a concierge layer. Airport pickup. Private chefs. Executive security. All arranged by us, coordinated with your host, and paid for securely through Paystack or Flutterwave.</p>

          <div style={{marginTop:56,padding:32,background:"var(--forest)",borderRadius:16,color:"#fff"}}>
            <div className="serif" style={{fontSize:24,marginBottom:14}}>Our promise</div>
            <p style={{fontSize:14,color:"#C9D4CF",lineHeight:1.8,margin:0}}>Every listing verified. Every payment secure. Every add-on coordinated with the host. No surprises — just a stay that feels handled.</p>
          </div>
        </div>
      </section>
    </main>
  );
}