import { Link } from 'react-router-dom';
import { FiTool, FiDroplet, FiSettings, FiDisc, FiBatteryCharging, FiWind, FiCircle, FiCrosshair, FiCloudDrizzle, FiSearch, FiEdit3, FiArrowRight } from 'react-icons/fi';
import { PageHero, Reveal } from '../../components/PublicUI';

const services = [
  { icon: FiTool, name: 'General Service', desc: 'Scheduled maintenance: oil, filters, fluids, brakes and a multi-point health check.' },
  { icon: FiDroplet, name: 'Oil Change', desc: 'Quick engine oil and filter replacement with grade recommendations for your vehicle.' },
  { icon: FiSettings, name: 'Engine Repair', desc: 'Diagnosis and repair of engine issues — overheating, noise, misfires and more.' },
  { icon: FiDisc, name: 'Brake Service', desc: 'Pads, discs, fluid bleeding and full braking system inspection.' },
  { icon: FiBatteryCharging, name: 'Battery Replacement', desc: 'Battery health testing and replacement with warranty-backed units.' },
  { icon: FiWind, name: 'AC Repair', desc: 'Gas top-up, compressor repair, cooling coil and blower service.' },
  { icon: FiCircle, name: 'Tyre Service', desc: 'Puncture repair, rotation, balancing and new tyre fitment.' },
  { icon: FiCrosshair, name: 'Wheel Alignment', desc: 'Computerized alignment to fix pulling, uneven wear and steering issues.' },
  { icon: FiCloudDrizzle, name: 'Car Wash', desc: 'Exterior wash, interior vacuuming, polishing and deep detailing.' },
  { icon: FiSearch, name: 'Full Inspection', desc: 'Comprehensive pre-purchase or pre-trip inspection with a detailed report.' },
  { icon: FiEdit3, name: 'Custom Service', desc: "Something specific? Describe the problem and our mechanics will handle it." },
];

const Services = () => (
  <>
    <PageHero
      tag="OUR SERVICES"
      title="Every service your vehicle needs"
      subtitle="Bookable online, tracked through a 9-stage workflow, and billed with a transparent itemized invoice."
      image="/images/car-detailing.jpg"
    />

    {/* Service cards — dark band */}
    <section className="relative bg-slate-900 py-20 overflow-hidden">
      <div className="absolute top-1/4 -left-24 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl" />
      <div className="absolute bottom-1/4 -right-24 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-4 lg:px-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((s, i) => (
            <Reveal key={s.name} delay={(i % 3) * 100}>
              <div className="dark-card p-7 h-full hover:bg-white/10 hover:-translate-y-1.5 transition-all duration-300 group">
                <span className="h-12 w-12 rounded-xl bg-blue-500/15 text-cyan-300 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-blue-600 group-hover:to-cyan-500 group-hover:text-white transition-all duration-300">
                  <s.icon size={22} />
                </span>
                <h3 className="font-bold mt-4 text-white">{s.name}</h3>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    {/* CTA band */}
    <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 py-16">
      <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="relative max-w-4xl mx-auto px-4 lg:px-6 text-center">
        <Reveal>
          <h2 className="text-3xl font-extrabold text-white">Not sure what your car needs?</h2>
          <p className="text-blue-100 mt-3 max-w-xl mx-auto">Book a Full Inspection and our mechanics will diagnose it — you'll get a detailed report with a transparent estimate before any work begins.</p>
          <Link to="/register" className="btn !px-8 !py-3.5 !text-base bg-white text-blue-700 hover:bg-blue-50 mt-7 shadow-xl">
            Book a Service Now <FiArrowRight />
          </Link>
        </Reveal>
      </div>
    </section>
  </>
);

export default Services;
