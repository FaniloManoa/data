import { useState } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import toast from "react-hot-toast"

export default function NewTask() {
    const navigate = useNavigate()
    const [saving, setSaving] = useState(false)

    const [formData, setFormData] = useState({
        title: "",
        occurrence: "Journalière",
        description: "",
        sql_code: ""
    })

    const predefinedRecurrences = ["Journalière", "Hebdomadaire", "Mensuelle", "Ponctuelle"]
    const [isCustomRecurrence, setIsCustomRecurrence] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        const loadingToast = toast.loading("Création du nouveau workflow...")
        try {
            await axios.post("http://localhost:8000/tasks/", formData)
            toast.success("Tâche créée avec succès !", { id: loadingToast })
            navigate("/")
        } catch (error) {
            console.error("Error creating task:", error)
            toast.error("Erreur lors de la création de la tâche.", { id: loadingToast })
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 sm:p-8">
            {/* Background Decor */}
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-900/10 blur-[120px]"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-900/10 blur-[120px]"></div>
            </div>

            <div className="w-full max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex justify-between items-center mb-8 ml-2">
                    <button
                        onClick={() => navigate("/")}
                        className="group flex items-center gap-2 text-slate-500 hover:text-slate-50 transition-colors font-bold"
                    >
                        <div className="p-2 rounded-xl bg-slate-800 shadow-sm border border-slate-700 group-hover:bg-slate-700 transition-all">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </div>
                        Retour au Dashboard
                    </button>
                </div>

                <div className="glass-card rounded-[40px] p-8 md:p-12 relative overflow-hidden">
                    <div className="relative z-10 space-y-6 mb-10">
                        <div className="flex items-center gap-4 mb-2">
                            <h1 className="text-3xl font-black text-slate-50 tracking-tightest leading-none">
                                Nouvelle <span className="text-gradient">Tâche</span>
                            </h1>
                        </div>
                        <p className="text-slate-300 font-semibold">Configurez votre nouveau workflow d'extraction.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom de la tâche</label>
                            <input
                                type="text"
                                placeholder="ex: Extraction des ventes mensuelles"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full px-6 py-4 bg-slate-900/50 border-2 border-transparent rounded-[24px] text-slate-50 font-bold placeholder-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 focus:bg-slate-900 transition-all shadow-inner"
                                required
                            />
                        </div>

                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Récurrence</label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {predefinedRecurrences.map((type) => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => {
                                            setFormData({ ...formData, occurrence: type });
                                            setIsCustomRecurrence(false);
                                        }}
                                        className={`px-4 py-3 rounded-2xl text-[10px] font-black transition-all active:scale-95 ${formData.occurrence === type && !isCustomRecurrence
                                            ? "bg-blue-600 text-white shadow-xl shadow-blue-500/20"
                                            : "bg-slate-800/40 text-slate-400 hover:bg-slate-800"
                                            }`}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setIsCustomRecurrence(true);
                                    setFormData({ ...formData, occurrence: "" });
                                }}
                                className={`w-full py-4 rounded-2xl text-[10px] font-black transition-all border-2 border-dashed active:scale-95 ${isCustomRecurrence
                                    ? "border-blue-500 bg-blue-900/10 text-blue-400"
                                    : "border-slate-800 text-slate-500 hover:border-slate-700 hover:bg-slate-800/40"
                                    }`}
                            >
                                + Personnalisée
                            </button>

                            {isCustomRecurrence && (
                                <div className="animate-in fade-in zoom-in-95 duration-300">
                                    <input
                                        type="text"
                                        placeholder="Toutes les 2 heures..."
                                        value={formData.occurrence}
                                        onChange={(e) => setFormData({ ...formData, occurrence: e.target.value })}
                                        className="w-full px-6 py-4 bg-blue-900/10 border-2 border-blue-500/20 rounded-[20px] text-blue-300 font-black placeholder-blue-300 focus:outline-none focus:border-blue-500 transition-all shadow-inner"
                                        required
                                    />
                                </div>
                            )}
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Objectif (optionnelle)</label>
                            <textarea
                                rows={3}
                                placeholder="Décrivez l'objectif de cette extraction..."
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full px-6 py-4 bg-slate-900/50 border-2 border-transparent rounded-[24px] text-slate-50 font-semibold placeholder-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 focus:bg-slate-900 transition-all resize-none shadow-inner"
                            />
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Requête SQL</label>
                            <textarea
                                rows={6}
                                placeholder="SELECT * FROM dashboard_data..."
                                value={formData.sql_code}
                                onChange={(e) => setFormData({ ...formData, sql_code: e.target.value })}
                                className="w-full px-6 py-4 bg-black/40 text-blue-400 border-2 border-transparent rounded-[24px] font-mono text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all resize-none shadow-2xl shadow-black/20"
                                required
                            />
                        </div>

                        <div className="pt-6">
                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full px-8 py-5 bg-white text-slate-900 rounded-[24px] font-black text-xl shadow-3xl active:scale-[0.98] disabled:opacity-50 transition-all hover:bg-slate-100"
                            >
                                {saving ? "Création en cours..." : "Créer la tâche"}
                            </button>
                        </div>
                    </form>

                    {/* Decorative Background Image in Card */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-900/10 rounded-full -mr-32 -mt-32 blur-[80px]"></div>
                </div>
            </div>
        </div>
    )
}
