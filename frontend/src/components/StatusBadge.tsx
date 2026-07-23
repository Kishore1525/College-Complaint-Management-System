type Props = {
  status: string;
};

function StatusBadge({ status }: Props) {
  let style = "";
  let dot = "";

  if (status === "open") {
    style = "bg-red-50 text-red-700 ring-1 ring-red-200";
    dot = "bg-red-500";
  } else if (status === "in_progress") {
    style = "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
    dot = "bg-amber-500";
  } else if (status === "resolved") {
    style = "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    dot = "bg-emerald-500";
  } else {
    style = "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
    dot = "bg-slate-400";
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full ${style}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`}></span>
      {status.replace("_", " ")}
    </span>
  );
}

export default StatusBadge;
