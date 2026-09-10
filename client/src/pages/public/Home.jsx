import { Link } from 'react-router-dom';
import {
  FiCalendar, FiSearch, FiTool, FiCheckCircle, FiTruck, FiFileText,
  FiClock, FiShield, FiSmartphone, FiStar, FiArrowRight,
} from 'react-icons/fi';
import { Reveal } from '../../components/PublicUI';

const services = [
  { icon: FiTool, name: 'General Service', desc: 'Complete periodic maintenance to keep your vehicle in top shape.' },
  { icon: FiTruck, name: 'Engine & Brake Repair', desc: 'Expert diagnosis and repair by certified mechanics.' },
  { icon: FiClock, name: 'Quick Services', desc: 'Oil change, battery replacement, car wash and more — done fast.' },
  { icon: FiFileText, name: 'Transparent Billing', desc: 'Itemized digital invoices with parts, labour and tax breakup.' },
];

const steps = [
  { icon: FiCalendar, title: 'Book Online', desc: 'Choose your vehicle, service type and preferred slot in under a minute.' },
  { icon: FiTool, title: 'We Service It', desc: 'A certified mechanic is assigned and works on your vehicle.' },
  { icon: FiSearch, title: 'Track Live', desc: 'Follow every stage — from inspection to quality check — in real time.' },
  { icon: FiCheckCircle, title: 'Pay & Collect', desc: 'Get a digital invoice, pay online and collect your vehicle.' },
];

const stats = [
  { value: '5,000+', label: 'Services Completed' },
  { value: '1,200+', label: 'Happy Customers' },
  { value: '25+', label: 'Certified Mechanics' },
  { value: '4.8★', label: 'Average Rating' },
];

const showcase = [
  {
    img: '/images/mechanic-work.jpg',
    tag: 'CERTIFIED EXPERTS',
    title: 'Skilled mechanics you can trust',
    desc: 'Every job is handled by specialists — engine, brakes, electrical, AC — with years of hands-on experience and full accountability inside the portal.',
  },
  {
    img: '/images/car-detailing.jpg',
    tag: 'CARE IN EVERY DETAIL',
    title: 'From deep detailing to major repairs',
    desc: 'Eleven service types bookable online, from a quick wash to a full inspection. Add your problem description and photos while booking.',
  },
  {
    img: '/images/workshop-wide.jpg',
    tag: 'MODERN WORKSHOP',
    title: 'A workflow built for transparency',
    desc: 'Your vehicle moves through 9 tracked stages. Every status change is time-stamped and visible to you the moment it happens.',
  },
];

const testimonials = [
  { name: 'Rahul S.', vehicle: 'Maruti Swift', text: 'Booked a general service in the morning, tracked every step on my phone, and picked up the car by evening. Superb experience!' },
  { name: 'Priya V.', vehicle: 'Honda City', text: 'The live status timeline is brilliant. No more calling the workshop every hour to ask what is happening.' },
  { name: 'Amit P.', vehicle: 'Toyota Innova', text: 'Transparent invoice with every part listed. Paid online and downloaded the PDF instantly. Highly recommended.' },
];

const Home = () => (
  <>
    {/* ============ HERO ============ */}
    <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-slate-950">
      <div className="absolute inset-0">
        <img src="/images/hero-car.jpg" alt="Modern vehicle service workshop"
          className="w-full h-full object-cover hero-zoom opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/75 to-slate-900/20" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-950 to-transparent" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 lg:px-6 py-24 w-full">
        <div className="max-w-2xl">
          <span className="anim-fadeUp inline-flex items-center gap-2 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-bold px-4 py-1.5 backdrop-blur">
            <FiTool size={13} /> VEHICLE SERVICE MANAGEMENT PORTAL
          </span>
          <h1 className="anim-fadeUp anim-delay-1 mt-6 text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] text-white">
            Your car deserves <br />
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">expert hands.</span>
          </h1>
          <p className="anim-fadeUp anim-delay-2 mt-6 text-slate-300 text-lg max-w-xl">
            Book services online, watch your vehicle move through every workshop stage in real time,
            and pay transparent digital invoices — all from one portal.
          </p>
          <div className="anim-fadeUp anim-delay-3 mt-9 flex flex-wrap gap-4">
            <Link to="/register" className="btn !px-7 !py-3.5 !text-base bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30">
              Book a Service <FiArrowRight />
            </Link>
            <Link to="/services" className="btn !px-7 !py-3.5 !text-base bg-white/10 text-white border border-white/20 hover:bg-white/20 backdrop-blur">
              Explore Services
            </Link>
          </div>

          {/* Stats strip */}
          <div className="anim-fadeUp anim-delay-4 mt-14 grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-white/10 pt-8">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-2xl sm:text-3xl font-extrabold text-white">{s.value}</p>
                <p className="text-xs text-slate-400 font-medium mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>

    {/* ============ SERVICES ============ */}
    <section className="relative bg-slate-900 py-20 overflow-hidden">
      <div className="absolute top-0 left-1/3 h-64 w-64 rounded-full bg-blue-600/10 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-4 lg:px-6">
        <Reveal>
          <p className="text-xs font-bold tracking-[0.2em] text-cyan-400 text-center">WHAT WE DO</p>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-center text-white mt-3">Everything your vehicle needs</h2>
          <p className="text-slate-400 text-center mt-3 max-w-2xl mx-auto">
            From routine maintenance to major repairs, VSMP connects you to certified mechanics with full visibility.
          </p>
        </Reveal>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          {services.map((s, i) => (
            <Reveal key={s.name} delay={i * 100}>
              <div className="dark-card p-6 h-full hover:bg-white/10 hover:-translate-y-1.5 transition-all duration-300 group">
                <span className="h-12 w-12 rounded-xl bg-blue-500/15 text-cyan-300 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-blue-600 group-hover:to-cyan-500 group-hover:text-white transition-all duration-300">
                  <s.icon size={22} />
                </span>
                <h3 className="font-bold mt-4 text-white">{s.name}</h3>
                <p className="text-sm text-slate-400 mt-2">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    {/* ============ SHOWCASE (image rows) ============ */}
    <section className="bg-slate-950 py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 space-y-20">
        {showcase.map((row, i) => (
          <div key={row.title} className={`grid lg:grid-cols-2 gap-10 lg:gap-16 items-center ${i % 2 ? 'lg:[direction:rtl]' : ''}`}>
            <Reveal className="lg:[direction:ltr]">
              <div className="img-card shadow-2xl shadow-blue-900/30 border border-white/10">
                <img src={row.img} alt={row.title} className="w-full h-72 lg:h-96 object-cover" loading="lazy" />
              </div>
            </Reveal>
            <Reveal delay={150} className="lg:[direction:ltr]">
              <p className="text-xs font-bold tracking-[0.2em] text-cyan-400">{row.tag}</p>
              <h3 className="text-2xl lg:text-3xl font-extrabold mt-3 text-white">{row.title}</h3>
              <p className="text-slate-400 mt-4 leading-relaxed">{row.desc}</p>
              <Link to="/services" className="inline-flex items-center gap-2 text-blue-400 font-semibold mt-6 hover:gap-3.5 transition-all">
                Learn more <FiArrowRight />
              </Link>
            </Reveal>
          </div>
        ))}
      </div>
    </section>

    {/* ============ HOW IT WORKS ============ */}
    <section className="relative bg-slate-900 py-20 overflow-hidden">
      <div className="absolute bottom-0 right-1/4 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-4 lg:px-6">
        <Reveal>
          <p className="text-xs font-bold tracking-[0.2em] text-cyan-400 text-center">SIMPLE PROCESS</p>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-center text-white mt-3">How it works</h2>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 120}>
              <div className="dark-card p-6 text-center h-full hover:bg-white/10 transition-colors duration-300">
                <span className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-blue-600/25">
                  <s.icon size={24} />
                </span>
                <p className="text-xs font-bold text-cyan-400 mt-5 tracking-widest">STEP {i + 1}</p>
                <h3 className="font-bold mt-1 text-white">{s.title}</h3>
                <p className="text-sm text-slate-400 mt-2">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    {/* ============ BENEFITS ============ */}
    <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 py-20">
      <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-4 lg:px-6">
        <Reveal>
          <p className="text-xs font-bold tracking-[0.2em] text-cyan-300 text-center">WHY CHOOSE VSMP</p>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-center text-white mt-3">Built around your peace of mind</h2>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {[
            { icon: FiShield, title: 'Trusted & Secure', desc: 'Role-based access, secure logins and full service history stored safely.' },
            { icon: FiSmartphone, title: 'Track Anywhere', desc: 'A responsive portal that works on desktop, tablet and mobile.' },
            { icon: FiFileText, title: 'Zero Surprise Bills', desc: 'Estimates upfront, itemized invoices at the end. Download as PDF anytime.' },
          ].map((b, i) => (
            <Reveal key={b.title} delay={i * 120}>
              <div className="h-full rounded-2xl bg-white/10 border border-white/15 backdrop-blur p-7 hover:bg-white/15 hover:-translate-y-1.5 transition-all duration-300">
                <span className="h-12 w-12 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 text-white flex items-center justify-center shadow-lg shadow-cyan-500/25">
                  <b.icon size={22} />
                </span>
                <h3 className="font-bold text-white mt-5">{b.title}</h3>
                <p className="text-sm text-blue-100/80 mt-2 leading-relaxed">{b.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    {/* ============ TESTIMONIALS ============ */}
    <section className="bg-slate-950 py-20">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <Reveal>
          <p className="text-xs font-bold tracking-[0.2em] text-cyan-400 text-center">TESTIMONIALS</p>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-center text-white mt-3">What customers say</h2>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 120}>
              <div className="dark-card p-6 h-full hover:bg-white/10 transition-colors duration-300">
                <div className="flex gap-1 text-amber-400">{[...Array(5)].map((_, j) => <FiStar key={j} fill="currentColor" size={15} />)}</div>
                <p className="text-sm text-slate-300 mt-3 leading-relaxed">“{t.text}”</p>
                <div className="flex items-center gap-3 mt-5">
                  <span className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center text-sm font-bold">
                    {t.name.charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.vehicle}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    {/* ============ CTA ============ */}
    <section className="bg-slate-900 py-20">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <Reveal>
          <div className="relative rounded-3xl overflow-hidden text-white text-center shadow-2xl shadow-blue-900/30 border border-white/10">
            <img src="/images/workshop-wide.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-900/90 to-slate-900/85" />
            <div className="relative p-12 lg:p-16">
              <h2 className="text-3xl lg:text-4xl font-extrabold">Ready to give your vehicle the care it deserves?</h2>
              <p className="mt-4 text-blue-100 max-w-xl mx-auto">Create a free account, add your vehicles and book your first service in minutes.</p>
              <Link to="/register" className="btn !px-9 !py-3.5 !text-base bg-white text-blue-700 hover:bg-blue-50 mt-8 shadow-xl">
                Create Free Account <FiArrowRight />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  </>
);

export default Home;
