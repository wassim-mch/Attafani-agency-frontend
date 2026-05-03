import { useEffect, useState } from "react";
import api from "../../api/axios";
import {
  StatCard, DataTable, SearchFilterBar, Pagination,
  Badge, Card, PageHeader, Modal, FormField, Input, Select
} from "../../components/admin/Admincomponents";

const PAGE_SIZE = 5;

// ─── BADGES ───────────────────────────
const statusBadge = (status) => {
  const map = { actif: "success", inactif: "default", banni: "danger" };
  return <Badge variant={map[status] || "default"}>{status || "actif"}</Badge>;
};

const roleBadge = (role) => {
  const map = { admin: "info", agent: "warning", user: "default" };
  return <Badge variant={map[role] || "default"}>{role}</Badge>;
};

// ─── COLUMNS ───────────────────────────
const columns = [
  {
    key: "name",
    label: "Utilisateur",
    render: (val, row) => (
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-xs font-bold text-amber-700">
          {val?.split(" ").map((n) => n[0]).join("").slice(0, 2)}
        </div>
        <div>
          <p className="font-medium text-zinc-800 text-sm">{val}</p>
          <p className="text-xs text-zinc-400">{row.email}</p>
        </div>
      </div>
    ),
  },

  { key: "role", label: "Rôle", render: (v) => roleBadge(v) },

  {
    key: "phone",
    label: "Téléphone",
    render: (v) => v || "-"
  },

  {
    key: "birth_date",
    label: "Date naissance",
    render: (v) =>
      v ? new Date(v).toLocaleDateString("fr-FR") : "-"
  },

  {
    key: "status",
    label: "Statut",
    render: (_, row) => statusBadge(row.status || "actif")
  },

  {
    key: "created_at",
    label: "Inscrit le",
    render: (v) => new Date(v).toLocaleDateString("fr-FR")
  }
];

export default function Dashboard() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});

  const [search, setSearch] = useState("");
  const [filterRole, setRole] = useState("");
  const [filterStatus, setStatus] = useState("");

  const [page, setPage] = useState(1);
  const [editUser, setEditUser] = useState(null);

  // ─── FETCH API ───────────────────────────
  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await api.get("/dashboard/stats");
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // ─── FILTER ───────────────────────────
  const filtered = users.filter((u) => {
    const q = search.toLowerCase();

    const matchQ =
      !q ||
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q);

    const matchR =
  !filterRole ||
  u.role === filterRole ||
  (filterRole === "client" && u.role === "user");
    const matchS = !filterStatus || (u.status || "actif") === filterStatus;

    return matchQ && matchR && matchS;
  });

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // ─── DELETE ───────────────────────────
  const handleDelete = async (row) => {
    if (!confirm(`Supprimer ${row.name} ?`)) return;

    try {
      await api.delete(`/users/${row.id}`);
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  // ─── SAVE ───────────────────────────
  const handleSave = async (e) => {
    e.preventDefault();

    try {
      if (editUser.id) {
        await api.put(`/users/${editUser.id}`, editUser);
      } else {
        await api.post(`/users`, editUser);
      }

      setEditUser(null);
      fetchUsers();
    } catch (err) {
      console.error(err.response?.data);
    }
  };

  // ─── STATS API ───────────────────────────
  const statsCards = [
    {
      label: "Utilisateurs totaux",
      value: stats.users_total || 0,
      color: "amber",
      icon: "👤"
    },
    {
      label: "Utilisateurs actifs",
      value: stats.users_active || 0,
      color: "green",
      icon: "🟢"
    },
    {
      label: "Réservations",
      value: stats.bookings_total || 0,
      color: "blue",
      icon: "📊"
    },
    {
      label: "Revenu total",
      value: `${Number(stats.revenue_total || 0).toLocaleString()} DA`,
      color: "purple",
      icon: "💰"
    }
  ];

  return (
    <div className="space-y-6">

      <PageHeader
        title="Tableau de bord"
        subtitle="Vue d'ensemble et gestion des utilisateurs"
      />

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statsCards.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      <Card className="p-5">

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-zinc-800">
            Gestion des utilisateurs
          </h3>

          <button
            onClick={() =>
              setEditUser({
                name: "",
                email: "",
                password: "",
                role: "user",
                status: "actif"
              })
            }
            className="px-3 py-1.5 bg-amber-400 hover:bg-amber-500 text-zinc-900 text-xs font-semibold rounded-lg"
          >
            + Ajouter
          </button>
        </div>

        <SearchFilterBar
          search={search}
          onSearch={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Rechercher utilisateur..."
          filters={[
            {
              label: "Rôle",
              value: filterRole,
              onChange: (v) => setRole(v),
              options: [
                { value: "admin", label: "Admin" },
                { value: "user", label: "Client" }
              ]
            },
            {
              label: "Statut",
              value: filterStatus,
              onChange: (v) => setStatus(v),
              options: [
                { value: "actif", label: "Actif" },
                { value: "inactif", label: "Inactif" },
                { value: "banni", label: "Banni" }
              ]
            }
          ]}
        />

        <div className="mt-4">
          <DataTable
            columns={columns}
            data={paginated}
            onEdit={setEditUser}
            onDelete={handleDelete}
          />

          <Pagination
            page={page}
            total={filtered.length}
            pageSize={PAGE_SIZE}
            onChange={setPage}
          />
        </div>
      </Card>

      {/* MODAL */}
      <Modal
        isOpen={!!editUser}
        onClose={() => setEditUser(null)}
        title="Utilisateur"
      >
        {editUser && (
          <form onSubmit={handleSave} className="space-y-4">

            <FormField label="Nom">
              <Input
                value={editUser.name}
                onChange={(e) =>
                  setEditUser({ ...editUser, name: e.target.value })
                }
              />
            </FormField>

            <FormField label="Email">
              <Input
                value={editUser.email}
                onChange={(e) =>
                  setEditUser({ ...editUser, email: e.target.value })
                }
              />
            </FormField>
            <FormField label="Téléphone">
  <Input
    value={editUser.phone || ""}
    onChange={(e) =>
      setEditUser({ ...editUser, phone: e.target.value })
    }
  />
</FormField>

<FormField label="Date de naissance">
  <Input
    type="date"
    value={editUser.birth_date || ""}
    onChange={(e) =>
      setEditUser({ ...editUser, birth_date: e.target.value })
    }
  />
</FormField>

            <FormField label="Password">
              <Input
                type="password"
                value={editUser.password || ""}
                onChange={(e) =>
                  setEditUser({ ...editUser, password: e.target.value })
                }
              />
            </FormField>

            <FormField label="Role">
              <Select
                value={editUser.role}
                onChange={(e) =>
                  setEditUser({ ...editUser, role: e.target.value })
                }
              >
                <option value="user">Client</option>
                <option value="admin">Admin</option>
              </Select>
            </FormField>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditUser(null)}
                className="flex-1 border rounded-lg py-2"
              >
                Annuler
              </button>

              <button
                type="submit"
                className="flex-1 bg-amber-400 rounded-lg py-2"
              >
                Enregistrer
              </button>
            </div>

          </form>
        )}
      </Modal>

    </div>
  );
}