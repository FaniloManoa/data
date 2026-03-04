import { useState } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import toast from "react-hot-toast"

interface SubTaskForm {
    title: string;
    sql_query: string;
}

export default function NewTask() {
    const navigate = useNavigate()
    const [saving, setSaving] = useState(false)
    const [taskType, setTaskType] = useState<"simple" | "steps">("simple")

    const [formData, setFormData] = useState({
        title: "",
        occurrence: "Journalière",
        description: "",
        concerned_person: "",
        sql_code: ""
    })

    const [subTasks, setSubTasks] = useState<SubTaskForm[]>([
        { title: "Étape 1", sql_query: "" }
    ])

    const predefinedRecurrences = ["Journalière", "Hebdomadaire", "Mensuelle", "Ponctuelle"]
    const [isCustomRecurrence, setIsCustomRecurrence] = useState(false)

    const addSubTask = () => {
        setSubTasks([...subTasks, { title: `Étape ${subTasks.length + 1}`, sql_query: "" }])
    }

    const removeSubTask = (index: number) => {
        if (subTasks.length > 1) {
            setSubTasks(subTasks.filter((_, i) => i !== index))
        }
    }

    const updateSubTask = (index: number, field: keyof SubTaskForm, value: string) => {
        const newSubTasks = [...subTasks]
        newSubTasks[index][field] = value
        setSubTasks(newSubTasks)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        const loadingToast = toast.loading("Création du nouveau workflow...")

        try {
            const payload = {
                ...formData,
                sql_code: taskType === "simple" ? formData.sql_code : null,
                subtasks: taskType === "steps" ? subTasks.map((st, index) => ({ ...st, order: index })) : []
            }

            await axios.post("http://localhost:8000/tasks/", payload)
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

            <div className="w-full max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex justify-between items-center mb-8 ml-2">
                    <button
                        onClick={() => navigate("/")}
                        className="group flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors font-bold"
                    >
                        <div className="p-2 rounded-xl bg-[var(--card-bg)] shadow-sm border border-[var(--card-border)] group-hover:bg-[var(--card-hover)] transition-all">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </div>
                        Retour au Dashboard
                    </button>
                </div>

                <div className="glass-card rounded-[48px] p-8 md:p-12 relative overflow-hidden">
                    <div className="relative z-10 space-y-4 mb-10">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black text-[var(--text-main)] tracking-tightest leading-none mb-2">
                                    Nouvelle <span className="text-gradient">Tâche</span>
                                </h1>
                                <p className="text-[var(--text-muted)] font-semibold text-sm tracking-tight">Configurez votre nouveau workflow d'extraction.</p>
                            </div>

                            {/* Type Toggle Switch */}
                            <div className="flex p-1 bg-[var(--card-bg)] rounded-[20px] border border-[var(--card-border)] self-start">
                                <button
                                    type="button"
                                    onClick={() => setTaskType("simple")}
                                    className={`px-6 py-2 rounded-2xl text-[10px] font-black transition-all ${taskType === "simple" ? "bg-white text-[var(--text-main)] shadow-xl" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"}`}
                                >
                                    SIMPLE
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setTaskType("steps")}
                                    className={`px-6 py-2 rounded-2xl text-[10px] font-black transition-all ${taskType === "steps" ? "bg-blue-600 text-white shadow-xl" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"}`}
                                >
                                    À ÉTAPES
                                </button>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                        {/* Header Section */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest ml-1">Nom de la tâche</label>
                                    <input
                                        type="text"
                                        placeholder="ex: Clôture Mensuelle"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full px-6 py-4 bg-slate-900/50 border-2 border-transparent rounded-[24px] text-[var(--text-main)] font-bold placeholder-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 focus:bg-slate-900 transition-all shadow-inner"
                                        required
                                    />
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest ml-1">Objectif (optionnelle)</label>
                                    <textarea
                                        rows={3}
                                        placeholder="Description du flux..."
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full px-6 py-4 bg-slate-900/50 border-2 border-transparent rounded-[24px] text-[var(--text-main)] font-semibold placeholder-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 focus:bg-slate-900 transition-all resize-none shadow-inner"
                                    />
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest ml-1">Récurrence</label>
                                    <div className="grid grid-cols-2 gap-2">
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
                                                    : "bg-[var(--card-bg)] text-[var(--text-muted)] hover:bg-[var(--card-hover)]"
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
                                        className={`w-full py-3 rounded-2xl text-[10px] font-black transition-all border-2 border-dashed active:scale-95 ${isCustomRecurrence
                                            ? "border-blue-500 bg-blue-900/10 text-blue-400"
                                            : "border-[var(--card-border)] text-[var(--text-muted)] hover:border-[var(--card-hover)] hover:bg-[var(--card-hover)]"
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
                                                className="w-full px-6 py-4 bg-[var(--card-bg)] border-2 border-[var(--card-border)] rounded-[20px] text-[var(--text-main)] font-black placeholder-[var(--text-muted)] focus:outline-none focus:border-blue-500 transition-all shadow-inner"
                                                required
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* SQL Content Area */}
                        <div className="space-y-6 animate-in fade-in duration-500">
                            <div className="flex items-center gap-4">
                                <span className="w-1.5 h-6 rounded-full bg-blue-600"></span>
                                <h2 className="text-xl font-black text-[var(--text-main)] tracking-tight">
                                    {taskType === "simple" ? "Code SQL Unique" : "Séquence d'Extraction"}
                                </h2>
                            </div>

                            {taskType === "simple" ? (
                                <div className="space-y-3">
                                    <textarea
                                        rows={8}
                                        placeholder="SELECT * FROM table..."
                                        value={formData.sql_code}
                                        onChange={(e) => setFormData({ ...formData, sql_code: e.target.value })}
                                        className="w-full px-6 py-4 bg-[var(--card-bg)] border-2 border-[var(--card-border)] rounded-[24px] font-mono text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all resize-none shadow-2xl shadow-black/20"
                                        required
                                    />
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {subTasks.map((st, index) => (
                                        <div key={index} className="p-6 bg-[var(--card-bg)] rounded-[32px] border border-[var(--card-border)] space-y-4 relative group/step animate-in slide-in-from-left-4 duration-300" style={{ animationDelay: `${index * 50}ms` }}>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-blue-600 text-white text-[10px] font-black">
                                                        {index + 1}
                                                    </span>
                                                    <input
                                                        type="text"
                                                        value={st.title}
                                                        onChange={(e) => updateSubTask(index, "title", e.target.value)}
                                                        placeholder="Nom de l'étape"
                                                        className="bg-transparent text-[var(--text-main)] font-black text-sm outline-none border-b border-transparent focus:border-blue-500/50 transition-all py-1"
                                                    />
                                                </div>
                                                {subTasks.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeSubTask(index)}
                                                        className="p-2 text-[var(--text-muted)] hover:text-rose-400 transition-colors"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l1.293 1.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                        </svg>
                                                    </button>
                                                )}
                                            </div>
                                            <textarea
                                                rows={4}
                                                placeholder="SELECT ... pour cette étape"
                                                value={st.sql_query}
                                                onChange={(e) => updateSubTask(index, "sql_query", e.target.value)}
                                                className="w-full px-6 py-4 bg-[var(--card-bg)] border-2 border-[var(--card-border)] rounded-[20px] font-mono text-xs focus:outline-none focus:border-blue-500/50 transition-all resize-none shadow-inner text-[var(--text-main)]"
                                                required
                                            />
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={addSubTask}
                                        className="w-full py-6 rounded-[32px] border-2 border-dashed border-[var(--card-border)] text-[var(--text-muted)] font-black text-[10px] uppercase tracking-widest hover:border-blue-500/50 hover:bg-blue-900/5 hover:text-blue-400 transition-all active:scale-95"
                                    >
                                        + Ajouter une étape
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="pt-6">
                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full px-8 py-6 bg-white text-[var(--text-main)] rounded-[32px] font-black text-xl shadow-3xl active:scale-[0.98] disabled:opacity-50 transition-all hover:bg-[var(--card-bg)] hover:text-[var(--text-main)] flex items-center justify-center gap-3"
                            >
                                {saving ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-[var(--text-main)] border-t-transparent rounded-full animate-spin"></div>
                                        Indexation en cours...
                                    </>
                                ) : (
                                    <>
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                                        </svg>
                                        Créer le Flow
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                    {/* Glassy Orbs */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-900/10 rounded-full -mr-32 -mt-32 blur-[80px]"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-900/10 rounded-full -ml-32 -mb-32 blur-[80px]"></div>
                </div>
            </div>
        </div>
    )
}
