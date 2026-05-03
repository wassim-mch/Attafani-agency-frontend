/* ───────────────────────────────────────
   Shared UI components for Admin pages
   ─────────────────────────────────────── */

// ─── StatCard ───────────────────────────
export function StatCard({ label, value, sub, icon, color = "amber" }) {
  const colors = {
    amber:  { bg: "bg-amber-50",  icon: "bg-amber-100 text-amber-600",  val: "text-amber-600" },
    blue:   { bg: "bg-blue-50",   icon: "bg-blue-100 text-blue-600",    val: "text-blue-600" },
    green:  { bg: "bg-emerald-50",icon: "bg-emerald-100 text-emerald-600", val: "text-emerald-600" },
    red:    { bg: "bg-red-50",    icon: "bg-red-100 text-red-600",      val: "text-red-600" },
    purple: { bg: "bg-purple-50", icon: "bg-purple-100 text-purple-600",val: "text-purple-600" },
  };
  const c = colors[color] || colors.amber;

  return (
    <div className={`${c.bg} rounded-xl p-4 flex items-start gap-3 border border-black/5`}>
      <div className={`${c.icon} p-2.5 rounded-lg flex-shrink-0`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-zinc-500 font-medium truncate">{label}</p>
        <p className={`text-2xl font-bold ${c.val} leading-tight`}>{value}</p>
        {sub && <p className="text-xs text-zinc-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Badge ──────────────────────────────
export function Badge({ children, variant = "default" }) {
  const variants = {
    default:  "bg-zinc-100 text-zinc-700",
    success:  "bg-emerald-100 text-emerald-700",
    warning:  "bg-amber-100 text-amber-700",
    danger:   "bg-red-100 text-red-700",
    info:     "bg-blue-100 text-blue-700",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${variants[variant] || variants.default}`}>
      {children}
    </span>
  );
}

// ─── SearchFilterBar ─────────────────────
export function SearchFilterBar({ search, onSearch, filters = [], placeholder = "Rechercher..." }) {
  return (
    <div className="flex flex-col sm:flex-row gap-2">
      <div className="relative flex-1">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
          width="16" height="16" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
        </svg>
        <input
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-9 pr-4 py-2 text-sm border border-zinc-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition-all"
        />
      </div>
      {filters.map(({ label, value, onChange, options }) => (
        <select
          key={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="px-3 py-2 text-sm border border-zinc-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 text-zinc-700 cursor-pointer"
        >
          <option value="">{label}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      ))}
    </div>
  );
}

// ─── DataTable ───────────────────────────
export function DataTable({ columns, data, onEdit, onDelete, emptyMessage = "Aucun résultat trouvé." }) {
  if (!data.length) {
    return (
      <div className="text-center py-16 text-zinc-400">
        <svg className="mx-auto mb-3 text-zinc-300" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <p className="text-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm min-w-[600px]">
        <thead>
          <tr className="border-b border-zinc-100">
            {columns.map((col) => (
              <th
                key={col.key}
                className="text-left text-xs font-semibold text-zinc-400 uppercase tracking-wider py-3 px-4 first:pl-0 last:pr-0"
              >
                {col.label}
              </th>
            ))}
            {(onEdit || onDelete) && (
              <th className="text-right text-xs font-semibold text-zinc-400 uppercase tracking-wider py-3 px-4 last:pr-0">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-50">
          {data.map((row, i) => (
            <tr key={row.id ?? i} className="hover:bg-zinc-50/80 transition-colors group">
              {columns.map((col) => (
                <td key={col.key} className="py-3 px-4 first:pl-0 last:pr-0 text-zinc-700">
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
              {(onEdit || onDelete) && (
                <td className="py-3 px-4 last:pr-0">
                  <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {onEdit && (
                      <button
                        onClick={() => onEdit(row)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="Modifier"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={() => onDelete(row)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Supprimer"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                          <path d="M10 11v6M14 11v6"/>
                          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                        </svg>
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Pagination ──────────────────────────
export function Pagination({ page, total, pageSize, onChange }) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
      <p className="text-xs text-zinc-400">
        {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} sur {total} entrées
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page === 1}
          className="px-2.5 py-1.5 text-xs rounded-lg border border-zinc-200 disabled:opacity-40 hover:bg-zinc-50 transition-colors"
        >
          ←
        </button>
        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
          const p = i + 1;
          return (
            <button
              key={p}
              onClick={() => onChange(p)}
              className={`px-2.5 py-1.5 text-xs rounded-lg border transition-colors ${
                p === page
                  ? "bg-amber-400 border-amber-400 text-zinc-900 font-medium"
                  : "border-zinc-200 hover:bg-zinc-50"
              }`}
            >
              {p}
            </button>
          );
        })}
        <button
          onClick={() => onChange(page + 1)}
          disabled={page === totalPages}
          className="px-2.5 py-1.5 text-xs rounded-lg border border-zinc-200 disabled:opacity-40 hover:bg-zinc-50 transition-colors"
        >
          →
        </button>
      </div>
    </div>
  );
}

// ─── Modal ───────────────────────────────
export function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100">
          <h3 className="text-base font-semibold text-zinc-800">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="px-6 py-4">{children}</div>
      </div>
    </div>
  );
}

// ─── FormField ───────────────────────────
export function FormField({ label, error, children }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-zinc-600">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function Input({ className = "", ...props }) {
  return (
    <input
      className={`w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition-all ${className}`}
      {...props}
    />
  );
}

export function Select({ className = "", children, ...props }) {
  return (
    <select
      className={`w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition-all bg-white text-zinc-700 ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

// ─── PageHeader ──────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-800">{title}</h2>
        {subtitle && <p className="text-sm text-zinc-400 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

// ─── Card ────────────────────────────────
export function Card({ children, className = "" }) {
  return (
    <div className={`bg-white rounded-xl border border-zinc-100 shadow-sm ${className}`}>
      {children}
    </div>
  );
}