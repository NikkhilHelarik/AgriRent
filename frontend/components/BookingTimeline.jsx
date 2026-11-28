const STEPS = [
  ["PENDING", "Requested", "fa-paper-plane"],
  ["APPROVED", "Approved", "fa-thumbs-up"],
  ["CONFIRMED", "Paid", "fa-credit-card"],
  ["ACTIVE", "In use", "fa-tractor"],
  ["COMPLETED", "Returned", "fa-flag-checkered"],
];

export default function BookingTimeline({ status }) {
  if (status === "REJECTED" || status === "CANCELLED") {
    return (
      <p className="flex items-center gap-2 text-sm text-rose-200">
        <i className="fa-solid fa-circle-xmark" />
        {status === "REJECTED" ? "The owner could not accept this request." : "This booking was cancelled."}
      </p>
    );
  }
  const idx = STEPS.findIndex(([s]) => s === status);
  return (
    <ol className="flex items-center">
      {STEPS.map(([s, label, icon], i) => (
        <li key={s} className={`flex items-center ${i < STEPS.length - 1 ? "flex-1" : ""}`}>
          <div className="flex flex-col items-center gap-1.5">
            <span className={`grid h-9 w-9 place-items-center rounded-full border text-xs transition ${i <= idx ? "border-lime-300 bg-lime-300 text-emerald-950 shadow-glow" : "border-white/25 bg-white/10 text-emerald-100/60"}`}>
              <i className={`fa-solid ${i < idx ? "fa-check" : icon}`} />
            </span>
            <span className={`text-[11px] font-medium ${i <= idx ? "text-lime-200" : "text-emerald-100/50"}`}>{label}</span>
          </div>
          {i < STEPS.length - 1 && <div className={`mx-1 mb-5 h-0.5 flex-1 rounded ${i < idx ? "bg-lime-300" : "bg-white/15"}`} />}
        </li>
      ))}
    </ol>
  );
}
