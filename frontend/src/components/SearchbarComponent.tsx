import { useState, useEffect } from "react"

interface SearchBarProps {
  onSearch: (query: string) => void
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState("")

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query)
    }, 300)
    return () => clearTimeout(timer)
  }, [query, onSearch])

  return (
    <div className="relative flex items-center group w-full">
      <div className="absolute left-4 flex items-center pointer-events-none">
        <svg
          className="h-4 w-4 text-slate-500 group-focus-within:text-blue-500 transition-colors"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Rechercher ..."
        className="w-full bg-slate-900/50 text-slate-200 text-xs font-bold pl-12 pr-4 py-3.5 rounded-2xl border border-white/5 focus:border-blue-500/50 focus:bg-slate-900 outline-none transition-all placeholder:text-slate-600"
      />
    </div>
  )
}