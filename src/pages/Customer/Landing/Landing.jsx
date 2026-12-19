import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight, BookOpen, Globe, Headphones, Hotel, IndianRupee, Landmark,
  MapPin, Menu, MessageCircle, Plane, Search, ShieldCheck, Ship, Star, X,
} from 'lucide-react'
import AuthModal from '../../../auth/AuthModal'

const navLinks = [['Destinations', '#destinations'], ['Packages', '#packages'], ['Why Safar', '#why-safar'], ['Contact', '#enquiry']]

const destinations = [
  { name: 'Bali', country: 'Indonesia', price: '₹32,999', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85' },
  { name: 'Swiss Alps', country: 'Switzerland', price: '₹68,499', image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=900&q=85' },
  { name: 'Jaipur', country: 'India', price: '₹12,499', image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=85' },
]

const whyUs = [
  [ShieldCheck, 'Trusted choices', 'Thoughtfully selected stays and experiences for peace of mind.'],
  [Headphones, 'Here to help', 'Friendly support whenever you need a hand along the way.'],
  [Star, 'Made for you', 'Flexible ideas to help make every trip feel like your own.'],
]

const today = new Date().toLocaleDateString('en-CA')

const tabs = {
  Flights: { icon: Plane, fields: [['From'], ['To'], ['Departure', 'date'], ['Return', 'date']] },
  Hotels: { icon: Hotel, fields: [['City or hotel'], ['Check-in', 'date'], ['Check-out', 'date'], ['Rooms', 'number']] },
  Holidays: { icon: MapPin, fields: [['Destination'], ['Travel date', 'date'], ['Travelers', 'number']] },
}

function HeroSearch() {
  const [active, setActive] = useState('Holidays')

  const handleSubmit = (e) => {
    e.preventDefault()
    document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="mt-12 w-full max-w-5xl rounded-2xl bg-white p-4 text-slate-800 shadow-2xl">
      <div className="mb-4 flex gap-2 overflow-x-auto">
        {Object.entries(tabs).map(([label, { icon: Icon }]) => (
          <button key={label} type="button" onClick={() => setActive(label)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${active === label ? 'bg-orange-50 text-orange-600' : 'text-slate-500'}`}>
            <Icon size={17} /> {label}
          </button>
        ))}
      </div>
      <form key={active} onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {tabs[active].fields.map(([label, type = 'text']) => (
          <label key={label} className="rounded-xl border border-slate-200 px-4 py-2">
            <span className="block text-[11px] font-semibold uppercase text-slate-400">{label}</span>
            <input type={type} name={label} min={type === 'date' ? today : type === 'number' ? 1 : undefined}
              className="w-full bg-transparent text-sm outline-none" />
          </label>
        ))}
        <button type="submit" className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600">
          <Search size={18} /> Explore
        </button>
      </form>
    </div>
  )
}

const offers = [
  { code: 'FLY500', title: '₹500 off on flights', color: 'from-sky-500 to-blue-700' },
  { code: 'STAY15', title: '15% off on hotels', color: 'from-emerald-500 to-teal-700' },
  { code: 'TRIP2000', title: '₹2,000 off on holidays', color: 'from-orange-400 to-rose-600' },
]

function OffersSlider() {
  const [copied, setCopied] = useState('')

  const copy = (code) => navigator.clipboard?.writeText(code).then(() => setCopied(code))

  return (
    <section className="mx-auto max-w-7xl px-5 pt-14 sm:px-8">
      <h2 className="mb-5 text-2xl font-bold">Offers for you</h2>
      <div className="flex snap-x gap-4 overflow-x-auto pb-3">
        {offers.map((o) => (
          <div key={o.code} className={`w-72 shrink-0 snap-start rounded-2xl bg-gradient-to-br ${o.color} p-5 text-white sm:w-96`}>
            <p className="text-xl font-bold">{o.title}</p>
            <button type="button" onClick={() => copy(o.code)} className="mt-4 rounded-lg border border-dashed border-white px-3 py-1.5 text-sm font-semibold">
              {copied === o.code ? 'Copied!' : `Copy ${o.code}`}
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}

const packages = [
  { title: 'Goa Beach Escape', days: '3N / 4D', price: '₹12,999', includes: 'Hotel, breakfast, airport transfer' },
  { title: 'Kashmir Valley', days: '5N / 6D', price: '₹24,499', includes: 'Hotel, meals, sightseeing' },
  { title: 'Dubai Highlights', days: '4N / 5D', price: '₹49,999', includes: 'Hotel, visa, desert safari' },
]

function HolidayPackages() {
  return (
    <section id="packages" className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
      <h2 className="mb-5 text-2xl font-bold">Holiday packages</h2>
      <div className="grid gap-5 md:grid-cols-3">
        {packages.map((p) => (
          <article key={p.title} className="rounded-2xl p-5 ring-1 ring-slate-200 hover:shadow-lg">
            <p className="text-xs font-semibold text-orange-600">{p.days}</p>
            <h3 className="mt-1 text-lg font-bold">{p.title}</h3>
            <p className="mt-2 text-sm text-slate-500">{p.includes}</p>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-xl font-bold">{p.price}</p>
              <a href="#enquiry" className="rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white">Enquire</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

const services = [
  [Globe, 'Visa'], [BookOpen, 'Passport'], [IndianRupee, 'Forex'],
  [ShieldCheck, 'Insurance'], [Ship, 'Cruise'], [Landmark, 'Hajj & Umrah'],
]

function OtherServices() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-14 sm:px-8">
      <h2 className="mb-5 text-2xl font-bold">More services</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {services.map(([Icon, label]) => (
          <a key={label} href="#enquiry" className="flex flex-col items-center gap-2 rounded-2xl bg-orange-50 p-5 text-center text-sm font-semibold hover:shadow-md">
            <Icon size={24} className="text-orange-600" /> {label}
          </a>
        ))}
      </div>
    </section>
  )
}

// Sample reviews. Launch se pehle asli customer reviews lagana.
const reviews = [
  { name: 'Sample Customer 1', text: 'Booking was quick and the hotel was as described.' },
  { name: 'Sample Customer 2', text: 'Visa documents were explained clearly.' },
  { name: 'Sample Customer 3', text: 'Support helped us change our travel date.' },
]

const steps = ['Choose a service', 'Share your details', 'Confirm and travel']

const faqs = [
  ['Can I cancel a booking?', 'Cancellation depends on the service and fare rules.'],
  ['How long does a refund take?', 'It depends on the provider and payment method.'],
  ['How long does a visa take?', 'Processing time differs from country to country.'],
]

function TrustReviews() {
  return (
    <section className="mx-auto max-w-7xl space-y-12 px-5 py-14 sm:px-8">
      <div className="grid gap-4 sm:grid-cols-3">
        {steps.map((s, i) => (
          <div key={s} className="rounded-2xl bg-slate-950 p-5 text-white">
            <p className="text-2xl font-bold text-orange-400">{i + 1}</p>
            <p className="mt-2 font-semibold">{s}</p>
          </div>
        ))}
      </div>
      <div>
        <h2 className="mb-5 text-2xl font-bold">What travellers say</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {reviews.map((r) => (
            <blockquote key={r.name} className="rounded-2xl p-5 ring-1 ring-slate-200">
              <p className="text-sm text-slate-600">{r.text}</p>
              <p className="mt-3 text-sm font-bold">{r.name}</p>
            </blockquote>
          ))}
        </div>
      </div>
      <div>
        <h2 className="mb-5 text-2xl font-bold">FAQ</h2>
        {faqs.map(([q, a]) => (
          <details key={q} className="border-b border-slate-200 py-3">
            <summary className="cursor-pointer font-semibold">{q}</summary>
            <p className="mt-2 text-sm text-slate-500">{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

const WHATSAPP = '910000000000' // apna number daalo
const empty = { name: '', phone: '', destination: '' }
const fields = [['name', 'Your name'], ['phone', 'Mobile number'], ['destination', 'Destination or service']]

function EnquiryForm() {
  const [form, setForm] = useState(empty)
  const [message, setMessage] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (Object.values(form).some((v) => !v.trim())) return setMessage('Please fill all fields')
    if (!/^[6-9]\d{9}$/.test(form.phone)) return setMessage('Enter a valid 10-digit mobile number')
    console.log('Enquiry:', form) // baad me CRM API
    setForm(empty)
    setMessage('Demo: enquiry captured')
  }

  return (
    <section id="enquiry" className="bg-orange-50 px-5 py-14">
      <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-3">
        <h2 className="text-2xl font-bold">Request a call back</h2>
        {fields.map(([key, label]) => (
          <input key={key} aria-label={label} placeholder={label} value={form[key]}
            onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setMessage('') }}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-400" />
        ))}
        {message && <p className="text-sm text-slate-700">{message}</p>}
        <button type="submit" className="w-full rounded-xl bg-orange-500 py-3 font-semibold text-white">Submit</button>
      </form>

      <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-30 rounded-full bg-green-500 p-4 text-white shadow-xl">
        <MessageCircle size={24} />
      </a>
    </section>
  )
}

function Landing() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const navigate = useNavigate()

  const openAuth = () => {
    setMenuOpen(false)
    setAuthOpen(true)
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="relative z-20 border-b border-white/10 bg-slate-950 text-white">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="/" className="flex items-center gap-2 text-xl font-bold" aria-label="Safar home">
            <span className="grid size-9 place-items-center rounded-xl bg-orange-500"><Plane size={19} /></span>
            safar<span className="text-orange-400">.</span>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-300 md:flex" aria-label="Main navigation">
            {navLinks.map(([label, href]) => <a key={label} className="hover:text-white" href={href}>{label}</a>)}
          </nav>
          <button type="button" onClick={openAuth} className="hidden rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-orange-100 md:inline-flex">Plan your trip</button>
          <button type="button" className="rounded-lg p-2 md:hidden" onClick={() => setMenuOpen((o) => !o)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {menuOpen && (
          <nav className="absolute inset-x-0 top-full flex flex-col gap-1 border-t border-white/10 bg-slate-950 px-5 py-3 text-sm md:hidden" aria-label="Mobile navigation">
            {navLinks.map(([label, href]) => <a key={label} className="rounded-lg px-3 py-2 hover:bg-white/10" href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
            <button type="button" onClick={openAuth} className="mt-1 rounded-lg bg-orange-500 px-3 py-2.5 text-left font-semibold text-white">Plan your trip</button>
          </nav>
        )}
      </header>

      <main>
        <section className="relative isolate min-h-[650px] overflow-hidden bg-slate-950">
          <div className="absolute inset-0 -z-10 bg-cover bg-center" style={{ backgroundImage: "linear-gradient(90deg, rgba(2,6,23,.82) 0%, rgba(2,6,23,.52) 48%, rgba(2,6,23,.2) 100%), url('https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=2000&q=90')" }} />
          <div className="mx-auto flex max-w-7xl flex-col px-5 pb-20 pt-20 sm:px-8 sm:pt-28">
            <div className="max-w-3xl text-white">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] backdrop-blur">
                <Star size={14} className="fill-amber-300 text-amber-300" /> Your next great story starts here
              </p>
              <h1 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">The world is closer than <span className="text-orange-400">you think.</span></h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-200 sm:text-lg">Find your kind of getaway. Discover new places, make unforgettable memories, and let us take care of the details.</p>
            </div>
            <HeroSearch />
            <p className="mt-5 text-sm text-white/80">Popular: Bali · Dubai · Switzerland · Goa</p>
          </div>
        </section>

        <OffersSlider />

        <section id="destinations" className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
          <h2 className="mb-5 text-2xl font-bold">Places worth the journey</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {destinations.map((d) => (
              <article key={d.name} className="group overflow-hidden rounded-2xl ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-xl">
                <div className="relative h-64 overflow-hidden">
                  <img src={d.image} alt={`${d.name}, ${d.country}`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold">From {d.price}</span>
                </div>
                <div className="flex items-center justify-between p-5">
                  <div><h3 className="text-xl font-bold">{d.name}</h3><p className="mt-1 text-sm text-slate-500">{d.country}</p></div>
                  <a href="#enquiry" aria-label={`Enquire about ${d.name}`} className="grid size-10 place-items-center rounded-full bg-orange-50 text-orange-600 hover:bg-orange-500 hover:text-white"><ArrowRight size={18} /></a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <HolidayPackages />
        <OtherServices />

        <section id="why-safar" className="bg-orange-50">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-[1fr_2fr] md:items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Good trips. No guesswork.</h2>
              <p className="mt-4 leading-7 text-slate-600">From the first idea to the journey home, we make planning feel as good as going.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {whyUs.map(([Icon, title, text]) => (
                <div key={title} className="rounded-2xl bg-white p-5">
                  <span className="mb-4 grid size-11 place-items-center rounded-xl bg-orange-100 text-orange-600"><Icon size={22} /></span>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <TrustReviews />
        <EnquiryForm />
      </main>

      <footer className="bg-slate-950 text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <a href="/" className="flex items-center gap-2 text-lg font-bold text-white" aria-label="Safar home"><Plane size={18} className="text-orange-400" /> safar<span className="text-orange-400">.</span></a>
          <p className="text-sm">Go further. Feel more. Travel with Safar.</p>
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} Safar. All rights reserved.</p>
        </div>
      </footer>
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} onAuthenticated={(role) => navigate(role === 'admin' ? '/Admin' : '/customer/dashboard')} />}
    </div>
  )
}

export default Landing