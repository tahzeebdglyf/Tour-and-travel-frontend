import { useState } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Headphones,
  Hotel,
  MapPin,
  Menu,
  Plane,
  Search,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react'

const travelTypes = [
  { label: 'Flights', icon: Plane },
  { label: 'Hotels', icon: Hotel },
  { label: 'Holidays', icon: MapPin },
]

const destinations = [
  {
    name: 'Bali',
    country: 'Indonesia',
    price: '₹32,999',
    image:
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Swiss Alps',
    country: 'Switzerland',
    price: '₹68,499',
    image:
      'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Jaipur',
    country: 'India',
    price: '₹12,499',
    image:
      'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=85',
  },
]

function Landing() {
  const [activeType, setActiveType] = useState('Holidays')
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="relative z-20 border-b border-white/10 bg-slate-950 text-white">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight" aria-label="Safar home">
            <span className="grid size-9 place-items-center rounded-xl bg-orange-500">
              <Plane size={19} />
            </span>
            safar<span className="text-orange-400">.</span>
          </a>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-300 md:flex" aria-label="Main navigation">
            <a className="transition hover:text-white" href="#destinations">Destinations</a>
            <a className="transition hover:text-white" href="#why-safar">Why Safar</a>
            <a className="transition hover:text-white" href="#footer">Contact</a>
          </nav>

          <a
            href="#destinations"
            className="hidden rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-orange-100 md:inline-flex"
          >
            Plan your trip
          </a>
          <button
            type="button"
            className="rounded-lg p-2 text-white md:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {menuOpen && (
          <nav className="absolute inset-x-0 top-full flex flex-col gap-1 border-t border-white/10 bg-slate-950 px-5 py-3 text-sm text-slate-200 md:hidden" aria-label="Mobile navigation">
            <a className="rounded-lg px-3 py-2 hover:bg-white/10" href="#destinations" onClick={() => setMenuOpen(false)}>Destinations</a>
            <a className="rounded-lg px-3 py-2 hover:bg-white/10" href="#why-safar" onClick={() => setMenuOpen(false)}>Why Safar</a>
            <a className="rounded-lg px-3 py-2 hover:bg-white/10" href="#footer" onClick={() => setMenuOpen(false)}>Contact</a>
          </nav>
        )}
      </header>

      <main>
        <section className="relative isolate min-h-[650px] overflow-hidden bg-slate-950">
          <div
            className="absolute inset-0 -z-10 bg-cover bg-center"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(2, 6, 23, .82) 0%, rgba(2, 6, 23, .52) 48%, rgba(2, 6, 23, .2) 100%), url('https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=2000&q=90')",
            }}
          />
          <div className="mx-auto flex max-w-7xl flex-col px-5 pb-20 pt-20 sm:px-8 sm:pt-28">
            <div className="max-w-3xl text-white">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] backdrop-blur">
                <Star size={14} className="fill-amber-300 text-amber-300" />
                Your next great story starts here
              </p>
              <h1 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
                The world is closer than <span className="text-orange-400">you think.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-200 sm:text-lg">
                Find your kind of getaway. Discover new places, make unforgettable memories, and let us take care of the details.
              </p>
            </div>

            <div className="mt-12 w-full max-w-5xl rounded-2xl bg-white p-3 shadow-2xl shadow-slate-950/30 sm:p-5">
              <div className="mb-4 flex gap-2 overflow-x-auto border-b border-slate-100 pb-3">
                {travelTypes.map(({ label, icon: Icon }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setActiveType(label)}
                    aria-pressed={activeType === label}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                      activeType === label
                        ? 'bg-orange-50 text-orange-600'
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon size={17} />
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_auto]">
                <label className="flex min-h-14 items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-orange-400">
                  <MapPin size={19} className="shrink-0 text-orange-500" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400">Where to?</span>
                    <input className="w-full bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400" placeholder="Choose a destination" />
                  </span>
                </label>
                <label className="flex min-h-14 items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-orange-400">
                  <CalendarDays size={19} className="shrink-0 text-orange-500" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400">When?</span>
                    <input className="w-full bg-transparent text-sm font-medium text-slate-800 outline-none" type="date" aria-label="Travel date" />
                  </span>
                </label>
                <label className="flex min-h-14 items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-orange-400">
                  <Users size={19} className="shrink-0 text-orange-500" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400">Travelers</span>
                    <select className="w-full bg-transparent text-sm font-medium text-slate-800 outline-none" defaultValue="2 travelers" aria-label="Number of travelers">
                      <option>1 traveler</option>
                      <option>2 travelers</option>
                      <option>3 travelers</option>
                      <option>4+ travelers</option>
                    </select>
                  </span>
                </label>
                <a
                  href="#destinations"
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 font-semibold text-white transition hover:bg-orange-600"
                >
                  <Search size={18} />
                  Explore
                </a>
              </div>
            </div>
            <p className="mt-5 text-sm text-white/80">Popular: Bali · Dubai · Switzerland · Goa</p>
          </div>
        </section>

        <section id="destinations" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-sm font-bold uppercase tracking-[0.16em] text-orange-600">Made for your bucket list</p>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Places worth the journey</h2>
            </div>
            <a href="#footer" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 transition hover:text-orange-600">
              See all destinations <ArrowRight size={17} />
            </a>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {destinations.map((destination) => (
              <article key={destination.name} className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-xl">
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={destination.image}
                    alt={`${destination.name}, ${destination.country}`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-800">
                    From {destination.price}
                  </span>
                </div>
                <div className="flex items-center justify-between p-5">
                  <div>
                    <h3 className="text-xl font-bold">{destination.name}</h3>
                    <p className="mt-1 text-sm text-slate-500">{destination.country}</p>
                  </div>
                  <a href="#footer" aria-label={`Explore ${destination.name}`} className="grid size-10 place-items-center rounded-full bg-orange-50 text-orange-600 transition hover:bg-orange-500 hover:text-white">
                    <ArrowRight size={18} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="why-safar" className="bg-orange-50">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-[1fr_2fr] md:items-center">
            <div>
              <p className="mb-2 text-sm font-bold uppercase tracking-[0.16em] text-orange-600">Travel easy</p>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Good trips. No guesswork.</h2>
              <p className="mt-4 leading-7 text-slate-600">From the first idea to the journey home, we make planning feel as good as going.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-white p-5">
                <span className="mb-4 grid size-11 place-items-center rounded-xl bg-orange-100 text-orange-600"><ShieldCheck size={22} /></span>
                <h3 className="font-bold">Trusted choices</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">Thoughtfully selected stays and experiences for peace of mind.</p>
              </div>
              <div className="rounded-2xl bg-white p-5">
                <span className="mb-4 grid size-11 place-items-center rounded-xl bg-orange-100 text-orange-600"><Headphones size={22} /></span>
                <h3 className="font-bold">Here to help</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">Friendly support whenever you need a hand along the way.</p>
              </div>
              <div className="rounded-2xl bg-white p-5">
                <span className="mb-4 grid size-11 place-items-center rounded-xl bg-orange-100 text-orange-600"><Star size={22} /></span>
                <h3 className="font-bold">Made for you</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">Flexible ideas to help make every trip feel like your own.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer id="footer" className="bg-slate-950 text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <a href="/" className="flex items-center gap-2 text-lg font-bold text-white" aria-label="Safar home">
            <Plane size={18} className="text-orange-400" />
            safar<span className="text-orange-400">.</span>
          </a>
          <p className="text-sm">Go further. Feel more. Travel with Safar.</p>
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} Safar. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default Landing
