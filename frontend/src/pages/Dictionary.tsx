import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import toast from "react-hot-toast"
import ThemeToggle from "../components/ThemeToggle"

interface SQLTable {
    id: number;
    name: string;
    description: string;
    updated_at: string;
}

export default function Dictionary() {
    const navigate = useNavigate()
    const [tables, setTables] = useState<SQLTable[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")
    const [isAddingMode, setIsAddingMode] = useState(false)
    const [newTable, setNewTable] = useState({ name: "", description: "" })
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        fetchTables()
    }, [])

    const fetchTables = async () => {
        try {
            const response = await axios.get("http://localhost:8000/tables/")
            setTables(response.data)
        } catch (error) {
            console.error("Error fetching tables:", error)
            toast.error("Échec du chargement du dictionnaire.")
        } finally {
            setLoading(false)
        }
    }

    const handleCreateTable = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        try {
            await axios.post("http://localhost:8000/tables/", newTable)
            toast.success("Table ajoutée au dictionnaire.")
            setNewTable({ name: "", description: "" })
            setIsAddingMode(false)
            fetchTables()
        } catch (error) {
            console.error("Error creating table:", error)
            toast.error("Erreur lors de l'ajout.")
        } finally {
            setSaving(false)
        }
    }

    const updateDescription = async (id: number, newDesc: string) => {
        try {
            await axios.put(`http://localhost:8000/tables/${id}`, { description: newDesc })
            setTables(tables.map(t => t.id === id ? { ...t, description: newDesc } : t))
            toast.success("Description mise à jour")
        } catch (error) {
            toast.error("Erreur de mise à jour")
        }
    }

    const filteredTables = tables.filter(t =>
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="min-h-screen flex flex-col items-center justify-start py-12 px-4 sm:px-8">
            {/* Background Decor */}
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10 opacity-40 dark:opacity-100 transition-opacity">
                <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/10 blur-[120px]"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-500/10 blur-[120px]"></div>
            </div>

            <div className="w-full max-w-5xl animate-in fade-in slide-in-from-bottom-6 duration-700">
                {/* Header Actions */}
                <div className="flex justify-between items-center mb-12 px-2">
                    <button
                        onClick={() => navigate("/")}
                        className="group flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors font-bold"
                    >
                        <div className="p-2 rounded-xl bg-[var(--card-bg)] shadow-sm border border-[var(--card-border)] group-hover:bg-[var(--btn-secondary-bg)] transition-all">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </div>
                        Retour au Dashboard
                    </button>

                    <div className="flex items-center gap-4">
                        <ThemeToggle />
                        <button
                            onClick={() => setIsAddingMode(!isAddingMode)}
                            className={`flex items-center gap-2 px-8 py-4 ${isAddingMode ? "bg-slate-800 text-white" : "bg-white text-slate-900"} rounded-[24px] font-black transition-all shadow-2xl active:scale-95`}
                        >
                            {isAddingMode ? "Annuler" : "+ Ajouter une Table"}
                        </button>
                    </div>
                </div>

                {isAddingMode && (
                    <div className="glass-card rounded-[40px] p-8 mb-12 border-2 border-blue-500/20 animate-in zoom-in-95 duration-300">
                        <form onSubmit={handleCreateTable} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest ml-1">Nom de la table</label>
                                <input
                                    type="text"
                                    placeholder="ex: users_activity"
                                    value={newTable.name}
                                    onChange={(e) => setNewTable({ ...newTable, name: e.target.value })}
                                    className="w-full px-6 py-4 bg-[var(--input-bg)] border-2 border-[var(--card-border)] rounded-[20px] text-[var(--text-main)] font-bold focus:border-blue-500/50 outline-none"
                                    required
                                />
                            </div>
                            <div className="md:col-span-1 space-y-2">
                                <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest ml-1">Définition</label>
                                <input
                                    type="text"
                                    placeholder="Contient les logs de..."
                                    value={newTable.description}
                                    onChange={(e) => setNewTable({ ...newTable, description: e.target.value })}
                                    className="w-full px-6 py-4 bg-[var(--input-bg)] border-2 border-[var(--card-border)] rounded-[20px] text-[var(--text-main)] font-semibold focus:border-blue-500/50 outline-none"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={saving}
                                className="h-[60px] bg-blue-600 text-white rounded-[20px] font-black tracking-widest text-[10px] uppercase hover:bg-blue-500 transition-all shadow-lg"
                            >
                                {saving ? "INDEXATION..." : "ENREGISTRER LA TABLE"}
                            </button>
                        </form>
                    </div>
                )}

                <div className="space-y-10">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-2">
                            <h1 className="text-4xl font-black text-[var(--text-main)] tracking-tightest">
                                Dictionnaire des <span className="text-gradient">Tables</span>
                            </h1>
                            <p className="text-[var(--text-muted)] font-bold text-sm">Référentiel technique pour vos requêtes SQL.</p>
                        </div>
                        <div className="relative group w-full max-w-md">
                            <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-[var(--text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <input
                                type="text"
                                placeholder="Chercher une table ou un mot clé..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-14 pr-6 py-5 bg-[var(--input-bg)] border-2 border-[var(--card-border)] rounded-[28px] text-[var(--text-main)] font-bold focus:border-blue-500/50 outline-none transition-all placeholder:text-[var(--text-muted)] shadow-sm"
                            />
                        </div>
                    </div>

                    {loading ? (
                        <div className="py-20 flex justify-center">
                            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : searchQuery.length === 0 ? (
                        <div className="py-32 text-center glass-card rounded-[48px] border-2 border-dashed border-[var(--card-border)] animate-in fade-in zoom-in-95 duration-700">
                            <div className="w-20 h-20 bg-blue-600/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-blue-500/20 text-blue-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-black text-[var(--text-main)] mb-2">Prêt pour l'exploration ?</h2>
                            <p className="text-[var(--text-muted)] font-bold max-w-sm mx-auto">Saisissez le nom d'une table ou un mot-clé pour explorer les définitions techniques.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-700">
                            {filteredTables.length > 0 ? (
                                filteredTables.map((table) => (
                                    <div key={table.id} className="glass-card hover-card rounded-[32px] p-8 flex flex-col group min-h-[220px]">
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="p-3 bg-blue-600/10 rounded-2xl border border-blue-500/20 text-blue-500 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                                                </svg>
                                            </div>
                                            <div className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest bg-[var(--btn-secondary-bg)] px-3 py-1 rounded-full border border-[var(--card-border)]">
                                                SQL TABLE
                                            </div>
                                        </div>
                                        <h3 className="text-xl font-black text-[var(--text-main)] mb-3 tracking-tight group-hover:text-blue-500 transition-colors">
                                            {table.name}
                                        </h3>
                                        <textarea
                                            value={table.description || ""}
                                            onChange={(e) => {
                                                const newTables = tables.map(t => t.id === table.id ? { ...t, description: e.target.value } : t)
                                                setTables(newTables)
                                            }}
                                            onBlur={(e) => updateDescription(table.id, e.target.value)}
                                            placeholder="Cliquer pour ajouter une description..."
                                            className="bg-transparent text-[var(--text-muted)] text-sm font-semibold leading-relaxed resize-none border-0 outline-none focus:ring-0 focus:text-[var(--text-main)] transition-all flex-grow p-0 scrollbar-hide"
                                            rows={3}
                                        />
                                        <div className="mt-6 flex items-center justify-between border-t border-[var(--card-border)] pt-4">
                                            <span className="text-[9px] font-black text-[var(--text-muted)] uppercase tracking-tighter">ID: #{table.id.toString().padStart(3, '0')}</span>
                                            <span className="text-[9px] font-black text-blue-600 dark:text-blue-900 uppercase">Synchronisé</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="col-span-full py-20 text-center glass-card rounded-[40px] border-dashed border-2 border-[var(--card-border)]">
                                    <p className="text-[var(--text-main)] font-black text-xl mb-2">Aucune table trouvée</p>
                                    <p className="text-[var(--text-muted)] font-bold">Essayez un autre mot-clé ou ajoutez une nouvelle table.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
