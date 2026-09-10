import { fmtDateTime } from './ui';
import { FiCheck } from 'react-icons/fi';

const FLOW = ['Booked', 'Confirmed', 'Vehicle Received', 'Inspection', 'In Progress', 'Waiting for Parts', 'Quality Check', 'Ready for Delivery', 'Completed'];

/** Visual 9-stage service tracking timeline */
const ServiceTimeline = ({ booking }) => {
  const cancelled = booking.status === 'Cancelled';
  const currentIdx = FLOW.indexOf(booking.status);
  const reached = (s) => booking.statusHistory?.some((h) => h.status === s);
  const historyFor = (s) => [...(booking.statusHistory || [])].reverse().find((h) => h.status === s);

  return (
    <div>
      {cancelled && (
        <div className="rounded-lg bg-red-50 border border-red-100 px-4 py-3 mb-4 text-sm text-red-700">
          <span className="font-bold">This booking was cancelled.</span>
          {booking.cancelledReason && <span> Reason: {booking.cancelledReason}</span>}
        </div>
      )}
      <ol className="relative">
        {FLOW.map((step, i) => {
          const done = reached(step) || (!cancelled && currentIdx > i);
          const isCurrent = !cancelled && booking.status === step;
          const h = historyFor(step);
          return (
            <li key={step} className="flex gap-4 pb-6 last:pb-0 relative">
              {i < FLOW.length - 1 && (
                <span className={`absolute left-[15px] top-8 bottom-0 w-0.5 ${done && !isCurrent ? 'bg-emerald-400' : 'bg-slate-200'}`} />
              )}
              <span className={`relative z-10 h-8 w-8 shrink-0 rounded-full flex items-center justify-center text-xs font-bold border-2
                ${done && !isCurrent ? 'bg-emerald-500 border-emerald-500 text-white'
                  : isCurrent ? 'bg-blue-600 border-blue-600 text-white ring-4 ring-blue-100'
                  : 'bg-white border-slate-300 text-slate-400'}`}>
                {done && !isCurrent ? <FiCheck size={14} /> : i + 1}
              </span>
              <div className="pt-1 min-w-0">
                <p className={`text-sm font-bold ${isCurrent ? 'text-blue-700' : done ? 'text-slate-800' : 'text-slate-400'}`}>
                  {step}
                  {isCurrent && <span className="ml-2 text-[10px] bg-blue-100 text-blue-700 rounded-full px-2 py-0.5 uppercase">Current</span>}
                </p>
                {h && (
                  <>
                    {h.note && <p className="text-xs text-slate-500 mt-0.5">{h.note}</p>}
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {fmtDateTime(h.at)}{h.updatedBy?.name ? ` · by ${h.updatedBy.name}` : ''}
                    </p>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default ServiceTimeline;
