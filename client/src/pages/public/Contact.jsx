import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FiMail, FiPhone, FiMapPin, FiClock, FiSend } from 'react-icons/fi';
import { useToast } from '../../context/ToastContext';
import { PageHero, Reveal } from '../../components/PublicUI';

const infoCards = [
  { icon: FiMapPin, title: 'Workshop Address', lines: ['VSMP Head Office, Connaught Place', 'New Delhi 110001, India'] },
  { icon: FiPhone, title: 'Phone', lines: ['+91 98100 00001', 'Mon–Sat, 9:00 AM – 7:00 PM'] },
  { icon: FiMail, title: 'Email', lines: ['support@vsmp.com', 'bookings@vsmp.com'] },
  { icon: FiClock, title: 'Working Hours', lines: ['Mon–Sat: 9:00 AM – 7:00 PM', 'Sunday: Closed'] },
];

const Contact = () => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const toast = useToast();
  const [sent, setSent] = useState(false);

  const onSubmit = () => {
    setSent(true);
    reset();
    toast.success('Thanks for reaching out! Our team will get back to you shortly.');
  };

  return (
    <>
      <PageHero
        tag="CONTACT US"
        title="We're here to help"
        subtitle="Questions about a service or the portal? Reach out — we reply within one business day."
        image="/images/mechanic-work.jpg"
      />

      {/* Contact — dark band */}
      <section className="relative bg-slate-900 py-20 overflow-hidden">
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative max-w-6xl mx-auto px-4 lg:px-6">
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-5 content-start">
              {infoCards.map((c, i) => (
                <Reveal key={c.title} delay={i * 100}>
                  <div className="dark-card p-5 flex gap-4 hover:bg-white/10 hover:-translate-y-1 transition-all duration-300 group">
                    <span className="h-12 w-12 shrink-0 rounded-xl bg-blue-500/15 text-cyan-300 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-blue-600 group-hover:to-cyan-500 group-hover:text-white transition-all duration-300">
                      <c.icon size={20} />
                    </span>
                    <div>
                      <p className="font-bold text-white">{c.title}</p>
                      {c.lines.map((l) => <p key={l} className="text-sm text-slate-400">{l}</p>)}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={150}>
              <form onSubmit={handleSubmit(onSubmit)} className="dark-card p-7 space-y-4 h-full shadow-2xl shadow-blue-900/20">
                <h2 className="font-extrabold text-xl text-white">Send us a message</h2>
                <div>
                  <label className="label !text-slate-400">Name</label>
                  <input className="input-dark" placeholder="Your name" {...register('name', { required: 'Name is required' })} />
                  {errors.name && <p className="err">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="label !text-slate-400">Email</label>
                  <input className="input-dark" placeholder="you@example.com" {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
                  {errors.email && <p className="err">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="label !text-slate-400">Message</label>
                  <textarea rows={5} className="input-dark" placeholder="How can we help?" {...register('message', { required: 'Message is required' })} />
                  {errors.message && <p className="err">{errors.message.message}</p>}
                </div>
                <button className="btn-primary w-full !py-3 shadow-lg shadow-blue-600/25"><FiSend size={16} /> Send Message</button>
                {sent && <p className="text-sm text-emerald-400 text-center font-semibold">Message received — we'll reply within one business day.</p>}
              </form>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;
