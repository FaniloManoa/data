import { useState, useEffect } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import axios from "axios"
import toast from "react-hot-toast"

export default function Task() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [task, setTask] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const response = await axios.get("http://localhost:8000/tasks/")
        const foundTask = response.data.find((t: any) => t.id === parseInt(id || ""))
        setTask(foundTask)
      } catch (error) {
        console.error("Error fetching task:", error)
        toast.error("Échec du chargement de la tâche.")
      } finally {
        setLoading(false)
      }
    }
    fetchTask()
  }, [id])

  const handleCopy = async () => {
    if (!task || !task.sql_code) return
    try {
      await navigator.clipboard.writeText(task.sql_code)
      setCopied(true)
      toast.success("Requête SQL copiée !")
      setTimeout(() => setCopied(false), 2000)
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

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 transition-all duration-300">
      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-blue-900/10 blur-[100px]"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-indigo-900/10 blur-[120px]"></div>
      </div>

      <div className="w-full max-w-5xl animate-in fade-in slide-in-from-bottom-6 duration-700">
        {/* Header Actions */}
        <div className="flex justify-between items-center mb-10 px-2">
          <button
            onClick={() => navigate("/")}
            className="group flex items-center gap-2 text-slate-500 hover:text-slate-50 transition-colors font-bold"
          >
            <div className="p-2 rounded-xl bg-slate-800 shadow-sm border border-slate-700 group-hover:bg-slate-700 transition-all">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
            Workspace / Détails
          </button>

          <div className="flex items-center gap-3">
            <Link
              to={`/task/edit/${id}`}
              className="flex items-center gap-2 px-6 py-3 bg-white text-slate-900 rounded-2xl font-black hover:bg-slate-100 transition-all shadow-2xl active:scale-95"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
              Modifier
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            <div className="glass-card rounded-[40px] p-8 md:p-12 relative overflow-hidden">
              <div className="relative z-10 space-y-6">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600/10 text-blue-400 text-[10px] font-black tracking-widest uppercase">
                    DATABASE WORKFLOW
                  </div>
                  <h1 className="text-4xl md:text-5xl font-black text-slate-50 tracking-tight leading-tight">
                    {task.title}
                  </h1>
                </div>

                <div className="h-px bg-gradient-to-r from-slate-800 to-transparent w-full"></div>

                <div className="space-y-4">
                  <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Description du Workflow</h3>
                  <p className="text-slate-200 font-semibold leading-relaxed text-lg whitespace-pre-wrap">
                    {task.description || "Aucune description fournie pour cette tâche."}
                  </p>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-900/10 rounded-full -mr-32 -mt-32 blur-[80px]"></div>
            </div>

            {/* SQL Code Block - SCROLLABLE */}
            <div className="bg-black/40 rounded-[40px] p-8 md:p-10 shadow-3xl shadow-black/20 relative overflow-hidden group border border-white/5 flex flex-col">
              <div className="flex justify-between items-center mb-8 relative z-10">
                <h3 className="text-sm font-black text-blue-400 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></span>
                  Requête SQL associée
                </h3>
                <button
                  onClick={handleCopy}
                  className={`p-3 rounded-xl transition-all flex items-center gap-2 text-xs font-bold ${copied ? "bg-emerald-500 text-white" : "bg-white/5 text-slate-400 hover:bg-white/10"
                    }`}
                >
                  {copied ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Copié !
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Copier
                    </>
                  )}
                </button>
              </div>

              <div
                className={`relative z-10 bg-black/40 rounded-3xl border border-white/5 overflow-hidden flex flex-col h-[500px]`}
              >
                <div className="flex-grow overflow-y-auto custom-scrollbar p-6 lg:p-8">
                  <pre className="font-mono text-base md:text-lg text-emerald-400 leading-relaxed whitespace-pre-wrap break-all">
                    {task.sql_code || "-- Aucun code SQL défini"}
                  </pre>
                </div>

                {/* Visual Accent for code block */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl rounded-full pointer-events-none"></div>
              </div>

              <div className="absolute bottom-0 left-0 w-full h-1.5 bg-blue-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-700 origin-left"></div>
            </div>
          </div>

          {/* Sidebar Details */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-card rounded-[32px] p-8 space-y-8 sticky top-8">
              <div className="space-y-4">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Cadence d'exécution</span>
                <div className="flex flex-col gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-xl shadow-blue-900/30">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-2xl font-black text-slate-50">{task.occurrence}</p>
                    <p className="text-[10px] font-black text-blue-400 tracking-widest mt-1">STATUS: ACTIF</p>
                  </div>
                </div>
              </div>

              <div className="h-px bg-slate-800 w-full"></div>

              <div className="space-y-2">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Identifiant Unique</span>
                <p className="font-mono text-xs font-black text-slate-200 bg-slate-800/80 px-3 py-2 rounded-lg inline-block border border-slate-700 w-full text-center">
                  TSK-{task.id?.toString().padStart(4, '0')}
                </p>
              </div>

              <div className="pt-4">
                <div className="p-4 rounded-2xl bg-blue-600/10 border border-blue-500/20">
                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Dernière Mise à jour</p>
                  <p className="text-sm font-bold text-slate-300">
                    {task.updated_at ? formatUpdateDate(task.updated_at) : "En attente..."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
