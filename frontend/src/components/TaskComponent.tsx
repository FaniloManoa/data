import { useNavigate } from "react-router-dom";

interface TaskRowProps {
  id: number;
  title: string;
  occurrence: string;
}

const TaskRow = ({ id, title, occurrence }: TaskRowProps) => {
  const navigate = useNavigate();

  const handleView = () => {
    navigate(`/task/${id}`);
  };

  const getIcon = () => {
    switch (occurrence) {
      case "Journalière": return (
        <div className="p-3 bg-amber-900/10 text-amber-400 rounded-2xl group-hover:bg-amber-900/20 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 5a7 7 0 100 14 7 7 0 000-14z" />
          </svg>
        </div>
      );
      case "Hebdomadaire": return (
        <div className="p-3 bg-blue-900/10 text-blue-400 rounded-2xl group-hover:bg-blue-900/20 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" />
          </svg>
        </div>
      );
      case "Mensuelle": return (
        <div className="p-3 bg-purple-900/10 text-purple-400 rounded-2xl group-hover:bg-purple-900/20 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
      );
      default: return (
        <div className="p-3 bg-emerald-900/10 text-emerald-400 rounded-2xl group-hover:bg-emerald-900/20 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
      );
    }
  };

  return (
    <div
      onClick={handleView}
      className="group relative flex items-center gap-4 p-5 bg-[var(--card-bg)] rounded-[32px] border border-[var(--card-border)] shadow-sm hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 transition-all cursor-pointer overflow-hidden active:scale-[0.98]"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/5 to-transparent -mr-8 -mt-8 rounded-full"></div>

      {getIcon()}

      <div className="flex-1 min-w-0">
        <h3 className="text-xl font-bold text-[var(--text-main)] group-hover:text-blue-500 transition-colors truncate">
          {title}
        </h3>
        <p className="text-sm font-black text-[var(--text-muted)] uppercase tracking-widest">
          {occurrence}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex flex-col items-end opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-300">
          <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest leading-none">Cliquer pour</span>
          <span className="text-xs font-bold text-[var(--text-muted)] leading-none">Voir les détails</span>
        </div>

        <div className="w-10 h-10 rounded-full bg-[var(--btn-secondary-bg)] flex items-center justify-center text-[var(--btn-secondary-text)] group-hover:bg-blue-600 group-hover:text-white transition-all transform group-hover:rotate-45">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default TaskRow;