import { Link } from 'react-router-dom';
import { FiUsers, FiTool, FiShield, FiTrendingUp, FiCheck, FiArrowRight } from 'react-icons/fi';
import { PageHero, Reveal } from '../../components/PublicUI';

const roles = [
  { icon: FiUsers, title: 'For Customers', desc: 'Manage multiple vehicles, book services, track live progress, and pay itemized invoices online.' },
  { icon: FiTool, title: 'For Mechanics', desc: 'A focused job queue with vehicle details, problem descriptions, parts tracking and progress updates.' },
  { icon: FiShield, title: 'For Administrators', desc: 'Full visibility — assign mechanics, manage bookings, monitor revenue and keep customers informed.' },
];

const features = [
  '9-stage live service tracking',
  'Unique booking IDs & full status history',
  'Automatic cost calculation with tax',
  'PDF invoices & online payments',
  'In-app notifications at every step',
  'Role-based secure access',
];

const About = () => (
  <>
    <PageHero
      tag="ABOUT VSMP"
      title="Vehicle care, reimagined digitally"
      subtitle="The Vehicle Service Management Portal digitizes the entire servicing lifecycle — connecting customers, mechanics and workshop administrators in one place."
      image="/images/hero-car.jpg"
    />

    {/* Role cards — dark band */}
    <section className="relative bg-slate-900 py-20 overflow-hidden">
      <div className="absolute top-0 right-1/4 h-64 w-64 rounded-full bg-blue-600/10 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-4 lg:px-6">
        <Reveal>
          <p className="text-xs font-bold tracking-[0.2em] text-cyan-400 text-center">THREE ROLES, ONE PORTAL</p>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-center text-white mt-3">One portal, three experiences</h2>
          <p className="text-slate-400 text-center mt-3 max-w-2xl mx-auto">Every role gets a dedicated, secure workspace designed for its job.</p>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          {roles.map((c, i) => (
            <Reveal key={c.title} delay={i * 120}>
              <div className="dark-card p-7 h-full hover:bg-white/10 hover:-translate-y-1.5 transition-all duration-300 group">
                <span className="h-12 w-12 rounded-xl bg-blue-500/15 text-cyan-300 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-blue-600 group-hover:to-cyan-500 group-hover:text-white transition-all duration-300">
                  <c.icon size={22} />
                </span>
                <h3 className="font-bold mt-4 text-white">{c.title}</h3>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">{c.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    {/* Mission — darkest band with image */}
    <section className="bg-slate-950 py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <Reveal>
          <div className="img-card shadow-2xl shadow-blue-900/30 border border-white/10">
            <img src="/images/mechanic-work.jpg" alt="Mechanic at work" className="w-full h-72 lg:h-96 object-cover" loading="lazy" />
          </div>
        </Reveal>
        <Reveal delay={150}>
          <p className="text-xs font-bold tracking-[0.2em] text-cyan-400 flex items-center gap-2"><FiTrendingUp /> OUR MISSION</p>
          <h2 className="text-2xl lg:text-3xl font-extrabold mt-3 text-white">Replacing phone calls and paper job cards with total transparency</h2>
          <p className="text-slate-400 mt-4 leading-relaxed">
            Traditional workshops run on guesswork. VSMP replaces that with a transparent digital workflow:
            every booking gets a unique ID, every status change is recorded with a timestamp, every rupee
            on the invoice is itemized. The result — faster turnarounds, informed customers and efficient workshops.
          </p>
          <Link to="/services" className="inline-flex items-center gap-2 text-blue-400 font-semibold mt-6 hover:gap-3.5 transition-all">
            See our services <FiArrowRight />
          </Link>
        </Reveal>
      </div>
    </section>

    {/* Feature checklist — blue gradient band */}
    <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 py-20">
      <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
      <div className="relative max-w-5xl mx-auto px-4 lg:px-6">
        <Reveal>
          <p className="text-xs font-bold tracking-[0.2em] text-cyan-300 text-center">WHAT YOU GET</p>
          <h2 className="text-3xl font-extrabold text-center text-white mt-3">Everything, tracked and transparent</h2>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
          {features.map((f, i) => (
            <Reveal key={f} delay={i * 80}>
              <div className="flex items-center gap-3 rounded-xl bg-white/10 border border-white/15 backdrop-blur px-5 py-4 hover:bg-white/15 transition-colors">
                <span className="h-7 w-7 shrink-0 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 text-white flex items-center justify-center">
                  <FiCheck size={14} />
                </span>
                <span className="text-sm font-semibold text-white">{f}</span>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={200}>
          <div className="text-center mt-12">
            <Link to="/register" className="btn !px-8 !py-3.5 !text-base bg-white text-blue-700 hover:bg-blue-50 shadow-xl">
              Get Started Free <FiArrowRight />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  </>
);

export default About;
