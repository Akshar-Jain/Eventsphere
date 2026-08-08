import React from 'react';
import { Calendar, Clock, MapPin, Ticket, X, Download, ShieldCheck, Printer } from 'lucide-react';

export default function TicketView({ registration, userName, onClose }) {
  if (!registration) return null;

  const event = registration.events || registration.event || {};
  const formattedDate = event.event_date
    ? new Date(event.event_date).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Date TBD';

  const passCode = registration.id
    ? registration.id.substring(0, 8).toUpperCase()
    : 'PASS-' + Math.floor(1000 + Math.random() * 9000);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative animate-fade-in my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800/80 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Pass Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Official Digital Entry Ticket Pass</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white">Event Pass Card</h2>
          <p className="text-xs text-slate-400">Present this pass at entry for validation</p>
        </div>

        {/* Visual Pass Card (Printable Target) */}
        <div id="printable-ticket" className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 border border-indigo-500/30 space-y-6 shadow-xl relative overflow-hidden">
          {/* Background Glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Event Title & Pass Code */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-indigo-500/20">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-indigo-300 font-semibold">
                {event.category || 'Event Pass'}
              </span>
              <h3 className="text-xl font-bold text-white leading-tight mt-0.5">{event.title}</h3>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 font-mono block">PASS CODE</span>
              <span className="font-mono font-bold text-sm text-indigo-300 bg-slate-950 px-2.5 py-1 rounded-lg border border-indigo-500/30">
                {passCode}
              </span>
            </div>
          </div>

          {/* Attendee Info */}
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div>
              <p className="text-[10px] uppercase font-semibold text-slate-400">Attendee Name</p>
              <p className="font-bold text-white mt-0.5 truncate">{userName || 'Registered Guest'}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-semibold text-slate-400">Tickets Booked</p>
              <p className="font-bold text-indigo-300 mt-0.5">
                {registration.quantity || 1} {(registration.quantity || 1) === 1 ? 'Ticket' : 'Tickets'}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-semibold text-slate-400">Status</p>
              <p className="font-bold text-emerald-400 mt-0.5 capitalize">{registration.status || 'Confirmed'}</p>
            </div>
          </div>

          {/* Event Details */}
          <div className="space-y-2 pt-2 border-t border-indigo-500/20 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>{formattedDate}</span>
              {event.event_time && (
                <>
                  <span className="text-slate-600">•</span>
                  <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>{event.event_time}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="truncate">{event.location}</span>
            </div>
          </div>

          {/* Simulated QR Code Verification Pattern */}
          <div className="pt-4 border-t border-dashed border-indigo-500/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white p-1 rounded-lg flex items-center justify-center">
                {/* SVG QR Code Simulation */}
                <div className="w-full h-full bg-slate-950 rounded-sm grid grid-cols-3 gap-0.5 p-1">
                  <div className="bg-white rounded-xs" />
                  <div className="bg-slate-950" />
                  <div className="bg-white rounded-xs" />
                  <div className="bg-slate-950" />
                  <div className="bg-white" />
                  <div className="bg-slate-950" />
                  <div className="bg-white rounded-xs" />
                  <div className="bg-slate-950" />
                  <div className="bg-white rounded-xs" />
                </div>
              </div>
              <div className="text-[10px] text-slate-400">
                <p className="font-semibold text-slate-300">Scan at Entry Gate</p>
                <p>EventSphere Validated</p>
              </div>
            </div>

            <Ticket className="w-8 h-8 text-indigo-400/40" />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/20"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save Pass</span>
          </button>
        </div>
      </div>
    </div>
  );
}
