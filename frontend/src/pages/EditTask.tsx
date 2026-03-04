import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import axios from "axios"
import toast from "react-hot-toast"
import ConfirmModal from "../components/ConfirmModal"

interface SubTaskForm {
    title: string;
    sql_query: string;
}

export default function EditTask() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [taskType, setTaskType] = useState<"simple" | "steps">("simple")

    const [formData, setFormData] = useState({
        title: "",
        occurrence: "",
        description: "",
        sql_code: ""
    })

    const [subTasks, setSubTasks] = useState<SubTaskForm[]>([
        { title: "Étape 1", sql_query: "" }
    ])

    const predefinedRecurrences = ["Journalière", "Hebdomadaire", "Mensuelle", "Ponctuelle"]
    const [isCustomRecurrence, setIsCustomRecurrence] = useState(false)

    useEffect(() => {
        const fetchTask = async () => {
            try {
                const response = await axios.get(`http://localhost:8000/tasks/${id}`)
                const task = response.data
                if (task) {
                    setFormData({
                        title: task.title,
                        occurrence: task.occurrence,
                        description: task.description || "",
                        sql_code: task.sql_code || ""
                    })

                    if (task.subtasks && task.subtasks.length > 0) {
                        setTaskType("steps")
                        setSubTasks(task.subtasks.map((st: any) => ({
                            title: st.title,
                            sql_query: st.sql_query
                        })))
                    } else {
                        setTaskType("simple")
                    }

                    if (!predefinedRecurrences.includes(task.occurrence)) {
                        setIsCustomRecurrence(true)
                    }
                }
            } catch (error) {
                console.error("Error fetching task:", error)
                toast.error("Impossible de charger la tâche.")
            } finally {
                setLoading(false)
            }
        }
        fetchTask()
    }, [id])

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

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        const loadingToast = toast.loading("Enregistrement des modifications...")
        try {
            const payload = {
                ...formData,
                sql_code: taskType === "simple" ? formData.sql_code : null,
                subtasks: taskType === "steps" ? subTasks.map((st, index) => ({ ...st, order: index })) : []
            }
            await axios.put(`http://localhost:8000/tasks/${id}`, payload)
            toast.success("Tâche mise à jour avec succès !", { id: loadingToast })
            navigate(`/task/${id}`)
        } catch (error) {
            console.error("Error updating task:", error)
            toast.error("Erreur lors de la mise à jour.", { id: loadingToast })
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async () => {
        const loadingToast = toast.loading("Suppression en cours...")
        try {
            await axios.delete(`http://localhost:8000/tasks/${id}`)
            toast.success("Tâche supprimée définitivement.", { id: loadingToast })
            navigate("/")
        } catch (error) {
            console.error("Error deleting task:", error)
            toast.error("Erreur lors de la suppression.", { id: loadingToast })
        }
    }

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    )

    return (
        <div className="min-h-screen flex items-center justify-center p-4 sm:p-8">
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-900/10 blur-[120px]"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-900/10 blur-[120px]"></div>
            </div>

            <div className="w-full max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex justify-between items-center mb-8 ml-2">
                    <button
                        onClick={() => navigate(`/task/${id}`)}
                        className="group flex items-center gap-2 text-slate-500 hover:text-slate-50 transition-colors font-bold "
                    >
                        <div className="p-2 rounded-xl bg-slate-800 shadow-sm border border-slate-700 group-hover:bg-slate-700 transition-all">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </div>
                        Retour aux détails
                    </button>
                </div>

                <div className="glass-card rounded-[48px] p-8 md:p-12 relative overflow-hidden">
                    <div className="relative z-10 space-y-4 mb-10 flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-black text-[var(--text-main)] tracking-tightest leading-none mb-2">
                                Modifier la <span className="text-gradient">Tâche</span>
                            </h1>
                            <p className="text-slate-400 font-semibold text-sm">Ajustez votre workflow d'extraction.</p>
                        </div>
                        <div className="flex items-center gap-4">
                            {/* Type Toggle Switch */}
                            <div className="flex p-1 bg-slate-900/80 rounded-[20px] border border-white/5">
                                <button
                                    type="button"
                                    onClick={() => setTaskType("simple")}
                                    className={`px-4 py-1.5 rounded-xl text-[9px] font-black transition-all ${taskType === "simple" ? "bg-white text-slate-900" : "text-slate-500 hover:text-slate-300"}`}
                                >
                                    SIMPLE
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setTaskType("steps")}
                                    className={`px-4 py-1.5 rounded-xl text-[9px] font-black transition-all ${taskType === "steps" ? "bg-blue-600 text-white" : "text-slate-500 hover:text-slate-300"}`}
                                >
                                    ÉTAPES
                                </button>
                            </div>

                            <button
                                onClick={() => setIsDeleteModalOpen(true)}
                                className="p-3 bg-red-950/20 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm active:scale-95 border border-red-500/20"
                                title="Supprimer la tâche"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    <form onSubmit={handleSave} className="space-y-8 relative z-10">
                        {/* Parent Data */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Nom du workflow</label>
                                    <input
                                        type="text"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full px-6 py-4 bg-slate-900/50 border-2 border-transparent rounded-[24px] text-slate-50 font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 focus:bg-slate-900 transition-all shadow-inner"
                                        required
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Objectif</label>
                                    <textarea
                                        rows={3}
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full px-6 py-4 bg-slate-900/50 border-2 border-transparent rounded-[24px] text-slate-50 font-semibold focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 focus:bg-slate-900 transition-all resize-none shadow-inner"
                                    />
                                </div>
                            </div>
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Récurrence</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {predefinedRecurrences.map((type) => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => {
                                                setFormData({ ...formData, occurrence: type });
                                                setIsCustomRecurrence(false);
                                            }}
                                            className={`px-4 py-3 rounded-2xl text-[10px] font-black transition-all ${formData.occurrence === type && !isCustomRecurrence ? "bg-blue-600 text-white shadow-xl" : "bg-slate-800/40 text-slate-400 hover:bg-slate-800"}`}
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
                                    className={`w-full py-3 rounded-2xl text-[10px] font-black transition-all border-2 border-dashed ${isCustomRecurrence ? "border-blue-500 bg-blue-900/10 text-blue-400" : "border-slate-800 text-slate-500 hover:border-slate-700"}`}
                                >
                                    + Autre cadence
                                </button>
                                {isCustomRecurrence && (
                                    <input
                                        type="text"
                                        value={formData.occurrence}
                                        onChange={(e) => setFormData({ ...formData, occurrence: e.target.value })}
                                        className="w-full px-6 py-4 bg-blue-900/10 border-2 border-blue-500/20 rounded-[20px] text-blue-300 font-bold focus:outline-none focus:border-blue-500 transition-all shadow-inner mt-4"
                                        required
                                    />
                                )}
                            </div>
                        </div>

                        {/* SQL Section */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <span className="w-1.5 h-6 rounded-full bg-blue-600"></span>
                                <h2 className="text-xl font-black text-slate-50 tracking-tight">
                                    {taskType === "simple" ? "Éditeur SQL Unique" : "Séquence d'Extraction"}
                                </h2>
                            </div>

                            {taskType === "simple" ? (
                                <textarea
                                    rows={8}
                                    value={formData.sql_code}
                                    onChange={(e) => setFormData({ ...formData, sql_code: e.target.value })}
                                    className="w-full px-6 py-4 bg-black/40 text-blue-400 border-2 border-transparent rounded-[24px] font-mono text-sm focus:outline-none focus:border-blue-500 transition-all shadow-2xl shadow-black/20"
                                    required
                                />
                            ) : (
                                <div className="space-y-6">
                                    {subTasks.map((st, index) => (
                                        <div key={index} className="p-6 bg-slate-900/40 rounded-[32px] border border-white/5 space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-blue-600 text-white text-[10px] font-black">
                                                        {index + 1}
                                                    </span>
                                                    <input
                                                        type="text"
                                                        value={st.title}
                                                        onChange={(e) => updateSubTask(index, "title", e.target.value)}
                                                        className="bg-transparent text-slate-50 font-black text-sm outline-none border-b border-transparent focus:border-blue-500/50 py-1"
                                                    />
                                                </div>
                                                {subTasks.length > 1 && (
                                                    <button type="button" onClick={() => removeSubTask(index)} className="p-2 text-slate-600 hover:text-rose-400">
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                        </svg>
                                                    </button>
                                                )}
                                            </div>
                                            <textarea
                                                rows={4}
                                                value={st.sql_query}
                                                onChange={(e) => updateSubTask(index, "sql_query", e.target.value)}
                                                className="w-full px-6 py-4 bg-black/60 text-blue-400 border border-white/5 rounded-[20px] font-mono text-xs focus:outline-none focus:border-blue-500/50 resize-none"
                                                required
                                            />
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={addSubTask}
                                        className="w-full py-4 rounded-[32px] border-2 border-dashed border-slate-800 text-slate-500 font-black text-[9px] hover:border-blue-500/50 hover:text-blue-400 transition-all"
                                    >
                                        + AJOUTER UNE ÉTAPE
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="pt-6">
                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full px-8 py-5 bg-white text-slate-900 rounded-[32px] font-black text-xl shadow-3xl active:scale-[0.98] disabled:opacity-50 transition-all hover:bg-slate-100"
                            >
                                {saving ? "Sauvegarde..." : "Appliquer les Modifications"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <ConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                title="Supprimer définitivement ?"
                message="Vous allez supprimer ce workflow et toutes ses étapes associées. Cette action est irréversible."
                confirmLabel="Supprimer"
                type="danger"
            />
        </div>
    )
}
