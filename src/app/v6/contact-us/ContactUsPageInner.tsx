"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Phone, Mail, MapPin, Clock, CheckCircle2 } from "lucide-react";
import { pushFormSubmit } from "@/lib/tracking";
import { useSpamGuard } from "@/lib/spam-client";
import { HoneypotInput } from "@/components/v6/honeypot-input";
import { GclidField, MsclkidField, UtmFields } from "@/components/v6/gclid-field";
import { DynamicCallLink, DynamicPhoneText } from "@/components/v6/dynamic-phone";
import { TrustBadges } from "@/components/v6/trust-badges";
import { OfficeMap } from "@/components/v6/office-map";
import { submitEnquiry } from "@/lib/publishos";
import { MarketingOptIn } from "@/components/v6/marketing-opt-in";

const TURNSTILE_SITE_KEY = "0x4AAAAAADKI5BaseSCYFE9P";

export default function V1ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [error, setError] = useState("");
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const turnstileRef = useRef<HTMLDivElement>(null);
  const spam = useSpamGuard();

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstileLoad";
    script.async = true;
    (window as unknown as Record<string, unknown>).onTurnstileLoad = () => {
      if (turnstileRef.current && (window as unknown as Record<string, { render: Function }>).turnstile) {
        (window as unknown as Record<string, { render: Function }>).turnstile.render(turnstileRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          callback: (token: string) => setTurnstileToken(token),
        });
      }
    };
    document.head.appendChild(script);
    return () => { script.remove(); };
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="bg-brand-navy py-12 lg:py-16">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8">
          <p className="text-xs font-semibold text-brand-gold uppercase tracking-[0.15em] mb-3">Contact Us</p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-[1.1] tracking-tight max-w-3xl">Get in Touch</h1>
          <p className="mt-4 text-base sm:text-lg text-white/60 max-w-2xl leading-relaxed">
            Book a free consultation to discuss your case. We offer phone, video, and in-person appointments.
          </p>
        </div>
      </section>

      <TrustBadges />

      {/* Form + Details */}
      <section className="py-10 lg:py-14">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
            {/* Form */}
            <div className="lg:col-span-3">
              <form
                onSubmit={async (e) => { e.preventDefault(); setError(""); if (!turnstileToken) { setError("Please complete the security check."); return; } pushFormSubmit({ email, phone }); const ok = await submitEnquiry({ source: 'contact-us', name, email, phone, service, case: message }, spam.payload(), turnstileToken, { marketingOptIn }); if (!ok) { setError("Sorry — something went wrong sending your message and it wasn't saved. Please try again, or call us and we'll help straight away."); return; } window.location.href = '/thank-you/'; }}
                className="bg-white rounded-2xl ring-1 ring-slate-200 p-6 sm:p-8 lg:p-10 space-y-5"
              >
                <div className="space-y-1.5 pb-2 border-b border-slate-100 -mx-6 sm:-mx-8 lg:-mx-10 px-6 sm:px-8 lg:px-10">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Book Your Free Consultation</h2>
                  <p className="text-sm text-slate-500 leading-relaxed">Tell us briefly about your case and a qualified solicitor will call you back within the hour. No call centres, no obligation.</p>
                </div>
                {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</p>}
                <HoneypotInput value={spam.honeypot} onChange={spam.setHoneypot} />
                <GclidField />
                <MsclkidField />
                <UtmFields />
                <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" required className="rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" required className="rounded-xl" />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="07xxx xxxxxx" className="rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="service">Service Required</Label>
                    <select id="service" value={service} onChange={e => setService(e.target.value)} className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <option value="">Select a service</option>
                      <option value="immigration">Immigration</option>
                      <option value="housing">Housing</option>
                      <option value="citizenship">Citizenship</option>
                      <option value="personal-injury">Personal Injury</option>
                      <option value="other">Other</option>
                      <option value="existing-client">Existing Client</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Your Message</Label>
                  <Textarea id="message" value={message} onChange={e => setMessage(e.target.value)} placeholder="Tell us about your case..." rows={5} required className="rounded-xl" />
                </div>
                <div ref={turnstileRef} />
                <MarketingOptIn checked={marketingOptIn} onChange={setMarketingOptIn} />
                <Button type="submit" className="w-full bg-brand-red hover:bg-brand-red-dark text-white rounded-xl h-12 text-base">
                  Send Message
                </Button>
                <p className="text-xs text-slate-400 text-center">We aim to respond within 24 hours. Your information is kept confidential.</p>
              </form>
            </div>

            {/* Contact Details */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-brand-navy rounded-2xl p-6 sm:p-8">
                <h3 className="text-lg font-bold text-white mb-5">Contact Details</h3>
                <div className="space-y-4">
                  <DynamicCallLink className="flex items-center gap-3 text-white/70 hover:text-brand-gold transition-colors text-sm">
                    <Phone className="h-5 w-5 shrink-0" />
                    <DynamicPhoneText />
                  </DynamicCallLink>
                  <a href="mailto:info@abrahamssolicitors.co.uk" className="flex items-center gap-3 text-white/70 hover:text-brand-gold transition-colors text-sm">
                    <Mail className="h-5 w-5 shrink-0" />info@abrahamssolicitors.co.uk
                  </a>
                  <div className="flex items-center gap-3 text-white/70 text-sm">
                    <Clock className="h-5 w-5 shrink-0" />Mon &ndash; Fri: 9:00am &ndash; 5:00pm
                  </div>
                </div>
              </div>

              {[
                { city: "Bradford", address: "Unit 20, Listerhills Science Park, Campus Road, Bradford BD7 1HR", phone: "0333 339 6004", tag: "Registered office" },
                { city: "London", address: "Unit 2c, 9-15 Elthorne Road, Archway, London N19 4AJ", phone: "0203 355 9823", tag: "Meetings by appointment only" },
              ].map((office) => (
                <div key={office.city} className="bg-white rounded-2xl ring-1 ring-slate-200 overflow-hidden">
                  <div className="p-6">
                    <p className="text-xs font-semibold text-brand-gold uppercase tracking-[0.15em] mb-3 flex items-center gap-2">
                      {office.city} Office{office.city === "London" && <sup className="text-brand-gold">*</sup>}
                      {office.tag && <span className="text-[10px] font-semibold bg-brand-red/10 text-brand-red px-2 py-0.5 rounded normal-case tracking-normal">{office.tag}</span>}
                    </p>
                    <div className="flex items-start gap-3 mb-2">
                      <MapPin className="h-5 w-5 text-brand-gold/60 shrink-0 mt-0.5" />
                      <p className="text-sm text-brand-navy">{office.address}</p>
                    </div>
                    {office.city === "London" ? (
                      <DynamicCallLink className="flex items-center gap-3 text-sm text-brand-navy hover:text-brand-red transition-colors">
                        <Phone className="h-5 w-5 text-brand-gold/60 shrink-0" />
                        <DynamicPhoneText />
                      </DynamicCallLink>
                    ) : (
                      <a href={`tel:${office.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 text-sm text-brand-navy hover:text-brand-red transition-colors">
                        <Phone className="h-5 w-5 text-brand-gold/60 shrink-0" />
                        {office.phone}
                      </a>
                    )}
                    {office.city === "London" && <p className="text-xs text-slate-400 italic mt-2">*Strictly by appointment only</p>}
                  </div>
                  <OfficeMap city={office.city} address={office.address} className="rounded-none border-0 border-t border-slate-100" />
                </div>
              ))}

              <div className="bg-white rounded-2xl ring-1 ring-slate-200 p-6">
                <h3 className="font-semibold text-brand-navy mb-3">Free Consultation</h3>
                <div className="space-y-2">
                  {["No obligation assessment", "Phone, video, or in-person", "Confidential and professional"].map((item) => (
                    <div key={item} className="flex items-center gap-2 text-sm text-slate-500">
                      <CheckCircle2 className="h-4 w-4 text-brand-gold shrink-0" />{item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
