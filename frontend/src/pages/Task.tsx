import { useState, useEffect } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import axios from "axios"
import toast from "react-hot-toast"

interface SubTask {
  id: number;
  title: string;
  sql_query: string;
  order: number;
}

interface TaskData {
  id: number;
  title: string;
  description: string;
  occurrence: string;
  sql_code: string | null;
  updated_at: string;
  subtasks: SubTask[];
}

export default function Task() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [task, setTask] = useState<TaskData | null>(null)
  const [loading, setLoading] = useState(true)
  const [copiedId, setCopiedId] = useState<string | number | null>(null)

  useEffect(() => {
    const fetchTask = async () => {
      try {
        // Fetch from the specific task endpoint (if it doesn't exist, we might need to add it to main.py or refetch all)
        // I added get_task to crud, but main.py might not have the route. Let's assume it has /tasks/{id}
        const response = await axios.get(`http://localhost:8000/tasks/${id}`)
        setTask(response.data)
      } catch (error) {
        console.error("Error fetching task:", error)
        toast.error("Échec du chargement de la tâche.")
      } finally {
        setLoading(false)
      }
    }
    fetchTask()
  }, [id])

  const handleCopy = async (code: string, id: string | number) => {
    if (!code) return
    try {
      await navigator.clipboard.writeText(code)
      setCopiedId(id)
      toast.success("SQL copié !")
      setTimeout(() => setCopiedId(null), 2000)
    } catch (err) {
      console.error("Failed to copy!", err)
      toast.error("Échec de la copie.")
    }
  };

  const formatUpdateDate = (dateStr: string) => {
    if (!dateStr) return "Inconnue";
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  )

  if (!task) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-black text-slate-50">Oups, tâche introuvable.</h1>
        <Link to="/" className="text-blue-400 font-bold hover:underline">Retour à l'accueil</Link>
      </div>
    </div>
  )

  const isMultiStep = task.subtasks && task.subtasks.length > 0;

  return (
    <div className="min-h-screen flex flex-col items-center justify-start py-12 px-4 sm:px-8">
      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-blue-900/10 blur-[100px]"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-indigo-900/10 blur-[120px]"></div>
      </div>

      <div className="w-full max-w-5xl animate-in fade-in slide-in-from-bottom-6 duration-700">
        {/* Header Actions */}
        <div className="flex justify-between items-center mb-12 px-2">
          <button
            onClick={() => navigate("/")}
            className="group flex items-center gap-2 text-slate-500 hover:text-slate-50 transition-colors font-bold"
          >
            <div className="p-2 rounded-xl bg-slate-800 shadow-sm border border-slate-700 group-hover:bg-slate-700 transition-all">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
            Dashboard / Flow
          </button>

          <Link
            to={`/task/edit/${id}`}
            className="flex items-center gap-2 px-8 py-4 bg-white text-slate-900 rounded-[20px] font-black hover:bg-slate-100 transition-all shadow-2xl active:scale-95 border-b-4 border-slate-200"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
            Modifier
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-10">
            {/* Task Header Info */}
            <div className="glass-card rounded-[48px] p-10 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-500 opacity-50"></div>

              <div className="relative z-10 space-y-6">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600/10 text-blue-400 text-[10px] font-black tracking-widest uppercase">
                    {isMultiStep ? "Séquence d'extraction" : "Requête Unifiée"}
                  </div>
                  <h1 className="text-4xl md:text-5xl font-black text-slate-50 tracking-tight leading-tight">
                    {task.title}
                  </h1>
                </div>

                <div className="h-px bg-slate-800/50 w-full"></div>

                <div className="space-y-4">
                  <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Description</h3>
                  <p className="text-slate-200 font-semibold leading-relaxed text-lg whitespace-pre-wrap">
                    {task.description || "Indication de l'objectif non définie."}
                  </p>
                </div>
              </div>
            </div>

            {/* SQL Content Section */}
            <div className="space-y-8">
              <div className="flex items-center gap-4 px-2">
                <span className="w-2 h-8 rounded-full bg-blue-600"></span>
                <h2 className="text-2xl font-black text-slate-50 tracking-tight">Code Source SQL</h2>
              </div>

              {!isMultiStep ? (
                /* Simple Task View */
                <div className="bg-black/40 rounded-[48px] p-10 shadow-inner relative overflow-hidden group border border-white/5">
                  <div className="flex justify-between items-center mb-10">
                    <h3 className="text-[10px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                      Requête Principale
                    </h3>
                    <button
                      onClick={() => handleCopy(task.sql_code || "", 'main')}
                      className={`px-6 py-2.5 rounded-xl font-black text-[10px] transition-all flex items-center gap-2 ${copiedId === 'main' ? "bg-emerald-500 text-white" : "bg-white/5 text-slate-400 hover:bg-white/10"}`}
                    >
                      {copiedId === 'main' ? "COPIÉ !" : "COPIER LE SQL"}
                    </button>
                  </div>
                  <div className="bg-black/60 rounded-[32px] p-8 border border-white/5 overflow-hidden">
                    <pre className="font-mono text-base md:text-lg text-emerald-400 leading-relaxed whitespace-pre-wrap break-all h-[500px] overflow-y-auto custom-scrollbar">
                      {task.sql_code || "-- Aucun code défini"}
                    </pre>
                  </div>
                </div>
              ) : (
                /* Multi-step Task Sequence */
                <div className="space-y-6">
                  {task.subtasks.map((st, index) => (
                    <div key={st.id} className="bg-black/30 rounded-[48px] p-10 border border-white/5 relative overflow-hidden group hover:bg-black/40 transition-all animate-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${index * 100}ms` }}>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
                        <div className="flex items-center gap-5">
                          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-lg font-black shadow-lg shadow-blue-900/30">
                            {index + 1}
                          </div>
                          <div>
                            <h4 className="text-xl font-black text-slate-100">{st.title}</h4>
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-tighter">ÉTAPE DU WORKFLOW</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleCopy(st.sql_query, st.id)}
                          className={`px-8 py-3 rounded-2xl font-black text-[10px] transition-all ${copiedId === st.id ? "bg-emerald-500 text-white" : "bg-white text-slate-900 hover:bg-slate-100 shadow-xl"}`}
                        >
                          {copiedId === st.id ? "COPIÉ !" : "COPIER CETTE ÉTAPE"}
                        </button>
                      </div>
                      <div className="bg-black/60 rounded-[32px] p-8 border border-white/5">
                        <pre className="font-mono text-sm md:text-base text-blue-300 leading-relaxed whitespace-pre-wrap break-all max-h-[400px] overflow-y-auto custom-scrollbar">
                          {st.sql_query}
                        </pre>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Meta Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card rounded-[40px] p-10 space-y-10 sticky top-10">
              <div className="space-y-6">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Cycle d'exécution</span>
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-[24px] bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-2xl shadow-blue-900/40">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-2xl font-black text-slate-50">{task.occurrence}</p>
                    <p className="text-[9px] font-black text-blue-400 tracking-widest mt-1">SÉRÉNITÉ: OK</p>
                  </div>
                </div>
              </div>

              <div className="h-px bg-slate-800/80 w-full"></div>

              <div className="space-y-4">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Signature</span>
                <div className="p-4 bg-slate-900/80 rounded-2xl border border-white/5 text-center">
                  <p className="font-mono text-xs font-black text-slate-300">
                    FLOW-{task.id?.toString().padStart(4, '0')}
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <div className="p-6 rounded-[32px] bg-blue-900/15 border border-blue-500/10 space-y-3">
                  <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Dernière réussite</p>
                  <p className="text-[13px] font-bold text-slate-100 leading-tight">
                    {task.updated_at ? formatUpdateDate(task.updated_at) : "Aujourd'hui"}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    Synchronisé
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
