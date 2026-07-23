function CollegeHeader() {
  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/PSNA.png"
            alt="PSNA College Logo"
            className="h-12 w-12 object-contain"
          />
          <div className="leading-tight">
            <h1 className="text-base md:text-lg font-bold text-slate-800 tracking-tight">
              PSNA College of Engineering & Technology
            </h1>
            <p className="text-xs text-slate-500">
              (An Autonomous Institution) · AICTE · Anna University · NBA · NAAC A++
            </p>
            <p className="text-xs text-indigo-600 font-medium mt-0.5">
              Digital Complaint Management System
            </p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400 inline-block"></span>
          <span className="text-xs text-slate-500 font-medium">Campus Support Portal</span>
        </div>
      </div>
    </header>
  );
}

export default CollegeHeader;
