import { useState, useEffect, useMemo } from "react"
import SearchBar from "../components/SearchbarComponent"
import TaskRow from "../components/TaskComponent"
import { Link } from "react-router-dom"
import axios from "axios"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import ThemeToggle from "../components/ThemeToggle";

interface Task {
    id: number;
    title: string;
    occurrence: string;
    description: string;
    updated_at?: string;
}

const COLORS = ['#3b82f6', '#6366f1', '#8b5cf6', '#d946ef', '#f43f5e', '#f97316'];

function Home() {
    const [filter, setFilter] = useState<string>("Toutes")
    const [searchQuery, setSearchQuery] = useState<string>("")
    const [tasks, setTasks] = useState<Task[]>([])
    const [loading, setLoading] = useState<boolean>(true)

    // Pagination state
    const [currentPage, setCurrentPage] = useState<number>(1)
    const tasksPerPage = 5

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const response = await axios.get("http://localhost:8000/tasks/")
                setTasks(response.data)
            } catch (error) {
                console.error("Error fetching tasks:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchTasks()
    }, [])

    const filteredTasks = tasks.filter(task => {
        const matchesFilter = filter === "Toutes" || task.occurrence === filter
        const matchesSearch =
            task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()))
        return matchesFilter && matchesSearch
    })

    // Prepare data for the pie chart
    const chartData = useMemo(() => {
        const counts: Record<string, number> = {};
        tasks.forEach(task => {
            const key = task.occurrence || "Autre";
            counts[key] = (counts[key] || 0) + 1;
        });
        return Object.keys(counts).map(name => ({
            name,
            value: counts[name]
        }));
    }, [tasks]);

    // Format last updated date
    const lastGlobalUpdate = useMemo(() => {
        if (tasks.length === 0) return "--:--";
        const latest = tasks.reduce((prev, current) => {
            const prevDate = prev.updated_at ? new Date(prev.updated_at).getTime() : 0;
            const currentDate = current.updated_at ? new Date(current.updated_at).getTime() : 0;
            return currentDate > prevDate ? current : prev;
        }, tasks[0]);

        if (!latest.updated_at) return "Aujourd'hui";
        return new Date(latest.updated_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    }, [tasks]);

    // Reset to page 1 when filter or search changes
    useEffect(() => {
        setCurrentPage(1)
    }, [filter, searchQuery])

    const indexOfLastTask = currentPage * tasksPerPage
    const indexOfFirstTask = indexOfLastTask - tasksPerPage
    const currentTasks = filteredTasks.slice(indexOfFirstTask, indexOfLastTask)
    const totalPages = Math.ceil(filteredTasks.length / tasksPerPage)

    const filters = [
        {
            label: "Toutes", value: "Toutes", icon: (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                </svg>
            )
        },
        {
            label: "Journalière", value: "Journalière", icon: (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 5a7 7 0 100 14 7 7 0 000-14z" />
                </svg>
            )
        },
        {
            label: "Hebdo", value: "Hebdomadaire", icon: (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" />
                </svg>
            )
        },
        {
            label: "Mensuelle", value: "Mensuelle", icon: (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            )
        },
        {
            label: "Ponctuelle", value: "Ponctuelle", icon: (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            )
        }
    ]

    return (
        <div className="min-h-screen flex flex-col items-center">
            {/* Background Decorative Elements */}
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10 opacity-40 dark:opacity-100 transition-opacity">
                <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/10 blur-[120px]"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-500/10 blur-[120px]"></div>
            </div>

            <div className="w-full max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-16">
                    <div className="space-y-4">
                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 text-[10px] font-black tracking-widest uppercase">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                                Workstation d'extraction
                            </div>
                            <h1 className="text-4xl md:text-5xl font-black text-[var(--text-main)] tracking-tightest leading-none">
                                Query<span className="text-gradient">Flow</span>
                            </h1>
                        </div>
                        <p className="text-[var(--text-muted)] font-semibold max-w-md ml-1 text-lg">
                            Pilotez vos extractions avec intelligence.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <ThemeToggle />
                        <Link
                            to="/dictionary"
                            className="flex items-center gap-3 px-8 py-4 bg-[var(--card-bg)] text-blue-600 dark:text-blue-400 rounded-3xl hover:bg-[var(--btn-secondary-bg)] transition-all font-black border border-[var(--card-border)] shadow-xl active:scale-95"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18 18.247 18.477 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                            Dictionnaire
                        </Link>
                        <Link
                            to="/task/new"
                            className="group flex items-center gap-3 px-8 py-4 bg-white text-slate-900 rounded-3xl hover:bg-slate-100 transition-all font-black shadow-2xl active:scale-95 border-b-4 border-slate-200"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                            Nouvelle Tâche
                        </Link>
                    </div>
                </div>

                {/* ANALYTICS & SEARCH - REVERTED TO SPACIOUS VERSION BUT KEPT TEXTS */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
                    {/* Analytics Card */}
                    <div className="lg:col-span-8 glass-card rounded-[48px] p-10 relative overflow-hidden group border-white/5 dark:border-white/5 shadow-2xl shadow-blue-900/10 transition-all">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-transparent opacity-50"></div>

                        <div className="flex flex-col md:flex-row items-center gap-12">
                            {/* Donut Chart */}
                            <div className="w-full md:w-[45%] h-[260px] relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={chartData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={75}
                                            outerRadius={100}
                                            paddingAngle={6}
                                            dataKey="value"
                                            stroke="none"
                                            animationDuration={1800}
                                        >
                                            {chartData.map((_entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'var(--card-bg)',
                                                borderColor: 'var(--card-border)',
                                                borderRadius: '20px',
                                                backdropFilter: 'blur(15px)',
                                                padding: '12px 16px'
                                            }}
                                            itemStyle={{ color: 'var(--text-main)', fontWeight: 'bold' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
                                    <span className="text-4xl font-black text-[var(--text-main)] tracking-tighter">{tasks.length}</span>
                                    <span className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest mt-1">Total</span>
                                </div>
                            </div>

                            {/* Metrics Area */}
                            <div className="w-full md:w-[55%] space-y-8">
                                <div className="space-y-2">
                                    <p className="text-[11px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest flex items-center gap-2">
                                        <span className="w-4 h-[2px] bg-blue-500"></span>
                                        Analytiques de Flux
                                    </p>
                                    <h3 className="text-3xl font-black text-[var(--text-main)] leading-tight">Répartition des Exécutions</h3>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div className="p-6 bg-[var(--btn-secondary-bg)]/40 rounded-[32px] border border-[var(--card-border)] hover:bg-[var(--btn-secondary-bg)] transition-all">
                                        <p className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest mb-2">Dernière Action</p>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <p className="text-xl font-black text-[var(--text-main)] tracking-tight">{lastGlobalUpdate}</p>
                                        </div>
                                    </div>
                                    <div className="p-6 bg-[var(--btn-secondary-bg)]/40 rounded-[32px] border border-[var(--card-border)] hover:bg-[var(--btn-secondary-bg)] transition-all">
                                        <p className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest mb-2">Volume Actif</p>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                    <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
                                                </svg>
                                            </div>
                                            <p className="text-xl font-black text-[var(--text-main)] tracking-tight">{filteredTasks.length}<span className="text-sm text-[var(--text-muted)] font-bold">/{tasks.length}</span></p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Search Area Card - REVERTED TO PREVIOUS MINIMALIST STYLE BUT KEPT NEW TEXTS */}
                    <div className="lg:col-span-4 glass-card rounded-[48px] p-10 flex flex-col justify-center border-[var(--card-border)] relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/5 blur-3xl rounded-full"></div>

                        <div className="relative z-10 space-y-8">
                            <div className="space-y-2">
                                <div className="w-14 h-14 rounded-3xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white shadow-xl shadow-indigo-500/20 mb-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                                <h3 className="text-2xl font-black text-[var(--text-main)] tracking-tight">Recherche</h3>
                                <p className="text-[11px] font-black text-[var(--text-muted)] uppercase tracking-widest leading-none">Localiser un flux</p>
                            </div>

                            <SearchBar onSearch={(query) => {
                                setSearchQuery(query);
                                if (query.length > 0) setFilter("Toutes");
                            }} />
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-3 mb-12 overflow-x-auto pb-4 scrollbar-hide">
                    {filters.map((f) => (
                        <button
                            key={f.value}
                            onClick={() => setFilter(f.value)}
                            className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-black transition-all whitespace-nowrap active:scale-95 border-b-2 ${filter === f.value
                                ? "bg-[var(--card-bg)] text-blue-500 border-blue-500 shadow-2xl scale-105"
                                : "bg-[var(--card-bg)]/40 text-[var(--text-muted)] border-transparent hover:text-[var(--text-main)]"
                                }`}
                        >
                            {f.icon}
                            {f.label}
                        </button>
                    ))}
                </div>

                <div className="space-y-8 mb-24">
                    <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-4">
                            <div className="w-1.5 h-8 rounded-full bg-blue-600"></div>
                            <h2 className="text-2xl font-black text-[var(--text-main)] tracking-tight">Flux d'extractions</h2>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5">
                        {loading ? (
                            <div className="text-center p-20 glass-card rounded-[48px]">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                                <p className="text-[var(--text-muted)] font-bold">Synchronisation...</p>
                            </div>
                        ) : (
                            <>
                                {currentTasks.map((task) => (
                                    <TaskRow
                                        key={task.id}
                                        id={task.id}
                                        title={task.title}
                                        occurrence={task.occurrence}
                                    />
                                ))}

                                {filteredTasks.length === 0 && (
                                    <div className="p-24 glass-card rounded-[48px] border-2 border-dashed border-[var(--card-border)] text-center">
                                        <p className="text-xl font-black text-[var(--text-main)]">Aucun résultat</p>
                                        <p className="text-[var(--text-muted)] font-bold">Ajustez votre recherche intelligente.</p>
                                    </div>
                                )}

                                {totalPages > 1 && (
                                    <div className="flex justify-center items-center gap-4 mt-16 pb-12">
                                        <button
                                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                            disabled={currentPage === 1}
                                            className="w-14 h-14 rounded-2xl bg-[var(--card-bg)] text-[var(--text-muted)] hover:bg-blue-600 hover:text-white disabled:opacity-20 flex items-center justify-center transition-all border border-[var(--card-border)] shadow-sm"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </button>

                                        <div className="flex gap-2 p-2 glass-card rounded-2xl border border-[var(--card-border)]">
                                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                                <button
                                                    key={page}
                                                    onClick={() => setCurrentPage(page)}
                                                    className={`w-12 h-12 rounded-xl text-sm font-black transition-all ${currentPage === page
                                                        ? "bg-blue-600 text-white shadow-2xl"
                                                        : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                                                        }`}
                                                >
                                                    {page}
                                                </button>
                                            ))}
                                        </div>

                                        <button
                                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                            disabled={currentPage === totalPages}
                                            className="w-14 h-14 rounded-2xl bg-[var(--card-bg)] text-[var(--text-muted)] hover:bg-blue-600 hover:text-white disabled:opacity-20 flex items-center justify-center transition-all border border-[var(--card-border)] shadow-sm"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Home;
