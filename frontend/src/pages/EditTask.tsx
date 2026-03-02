import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import axios from "axios"
import toast from "react-hot-toast"
import ConfirmModal from "../components/ConfirmModal"

export default function EditTask() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

    const [formData, setFormData] = useState({
        title: "",
        occurrence: "",
        description: "",
        sql_code: ""
    })

    const predefinedRecurrences = ["Journalière", "Hebdomadaire", "Mensuelle", "Ponctuelle"]
    const [isCustomRecurrence, setIsCustomRecurrence] = useState(false)

    useEffect(() => {
        const fetchTask = async () => {
            try {
                const response = await axios.get(`http://localhost:8000/tasks/`)
                const tasks = response.data
                const task = tasks.find((t: any) => t.id === parseInt(id || ""))
                if (task) {
                    setFormData({
                        title: task.title,
                        occurrence: task.occurrence,
                        description: task.description || "",
                        sql_code: task.sql_code || ""
                    })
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

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        const loadingToast = toast.loading("Enregistrement des modifications...")
        try {
            await axios.put(`http://localhost:8000/tasks/${id}`, formData)
            toast.success("Tâche mise à jour avec succès !", { id: loadingToast })
            navigate("/")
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
        <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 transition-all duration-300">
            {/* Background Decor */}
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-900/10 blur-[120px]"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-900/10 blur-[120px]"></div>
            </div>

            <div className="w-full max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex justify-between items-center mb-8 ml-2">
                    <button
                        onClick={() => navigate(`/task/${id}`)}
                        className="group flex items-center gap-2 text-slate-500 hover:text-slate-50 transition-colors font-bold"
                    >
                        <div className="p-2 rounded-xl bg-slate-800 shadow-sm border border-slate-700 group-hover:bg-slate-700 transition-all">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </div>
                        Retour aux détails
                    </button>
                </div>

                <div className="glass-card rounded-[40px] p-8 md:p-12 relative overflow-hidden">
                    <div className="relative z-10 space-y-6 mb-10 flex justify-between items-start">
                        <div className="space-y-4">
                            <h1 className="text-3xl font-black text-slate-50 tracking-tightest leading-none">
                                Modifier la <span className="text-gradient">Tâche</span>
                            </h1>
                            <p className="text-slate-300 font-semibold">Mise à jour de votre workflow.</p>
                        </div>
                        <button
                            onClick={() => setIsDeleteModalOpen(true)}
                            className="p-4 bg-red-950/20 text-red-400 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-sm active:scale-95"
                            title="Supprimer la tâche"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </div>

                    <form onSubmit={handleSave} className="space-y-8 relative z-10">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom de la tâche</label>
                            <input
                                type="text"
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
                                <div className="animate-in fade-in zoom-in-95 duration-300 mt-4">
                                    <input
                                        type="text"
                                        value={formData.occurrence}
                                        onChange={(e) => setFormData({ ...formData, occurrence: e.target.value })}
                                        className="w-full px-6 py-4 bg-blue-900/10 border-2 border-blue-500/20 rounded-[20px] text-blue-300 font-black placeholder-blue-300 focus:outline-none focus:border-blue-500 transition-all shadow-inner"
                                        required
                                    />
                                </div>
                            )}
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Objectif</label>
                            <textarea
                                rows={3}
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full px-6 py-4 bg-slate-900/50 border-2 border-transparent rounded-[24px] text-slate-50 font-semibold placeholder-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 focus:bg-slate-900 transition-all resize-none shadow-inner"
                            />
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Requête SQL</label>
                            <textarea
                                rows={6}
                                value={formData.sql_code}
                                onChange={(e) => setFormData({ ...formData, sql_code: e.target.value })}
                                className="w-full px-6 py-4 bg-black/40 text-blue-400 border-2 border-transparent rounded-[24px] font-mono text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all resize-none shadow-2xl shadow-black/20"
                            />
                        </div>

                        <div className="pt-6">
                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full px-8 py-5 bg-white text-slate-900 rounded-[24px] font-black text-xl shadow-3xl active:scale-[0.98] disabled:opacity-50 transition-all hover:bg-slate-100"
                            >
                                {saving ? "Enregistrement..." : "Appliquer les Changements"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <ConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                title="Supprimer la tâche ?"
                message="Cette action est irréversible. Toutes les données associées à cette requête seront définitivement supprimées."
                confirmLabel="Supprimer"
                type="danger"
            />
        </div>
    )
}
