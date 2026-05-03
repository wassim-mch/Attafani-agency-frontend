import { useState, useEffect } from "react";
import api from "../../api/axios";
import {
  StatCard, DataTable, SearchFilterBar, Pagination,
  Badge, Card, PageHeader, Modal, FormField, Input, Select
} from "../../components/admin/Admincomponents";

const EMPTY = {
  id: null,
  company: "",
  departure_city: "",
  arrival_city: "",
  date: "",
  heure: "",
  available_seats: "",
  price: "",
  status: "actif",
  description: "",
  images: [],
};

const statusVariant = {
  actif: "success",
  complet: "warning",
  annulé: "danger",
};

const PAGE_SIZE = 5;

export default function Buses() {
  const [buses, setBuses] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    fetchBuses();
  }, []);

  const fetchBuses = async () => {
    try {
      const res = await api.get("/buses");
      setBuses(res.data);
    } catch (err) {
      console.log("GET ERROR:", err.response?.data || err.message);
    }
  };

  const filtered = buses.filter((b) => {
    const q = search.toLowerCase();

    return (
      (!q ||
        b.departure_city?.toLowerCase().includes(q) ||
        b.arrival_city?.toLowerCase().includes(q) ||
        b.company?.toLowerCase().includes(q)) &&
      (!filterStatus || b.status === filterStatus)
    );
  });

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => {
    setForm(EMPTY);
    setModal("create");
  };

  const openEdit = (row) => {
    const [date, heure] = row.departure_time?.split(" ") || ["", ""];
    setForm({ ...row, date, heure });
    setModal("edit");
  };

  // ✅ SAVE FIXED
  const handleSave = async (e) => {
    e.preventDefault();

    const formData = new FormData();

    formData.append("company", form.company);
    formData.append("departure_city", form.departure_city);
    formData.append("arrival_city", form.arrival_city);
    formData.append("departure_time", `${form.date}T${form.heure}`);
    formData.append("price", form.price);
    formData.append("available_seats", form.available_seats);
    formData.append("status", form.status);
    formData.append("description", form.description || "");

    // images
    if (form.images && form.images.length > 0) {
      Array.from(form.images).forEach((img) => {
        formData.append("images[]", img);
      });
    }

    try {
      if (modal === "create") {
    await api.post("/buses", formData);
    } else {
    formData.append("_method", "PUT"); // ✅ IMPORTANT
    await api.post(`/buses/${form.id}`, formData);
    }

      await fetchBuses();
      setModal(null);
      setForm(EMPTY);
    } catch (err) {
      console.log("SAVE ERROR:", err.response?.data || err.message);
    }
  };

  const handleDelete = async (row) => {
    if (window.confirm(`Supprimer le bus ${row.company} ?`)) {
      await api.delete(`/buses/${row.id}`);
      fetchBuses();
    }
  };

  const stats = [
    { label: "Bus totaux", value: buses.length, color: "amber", icon: <BusIcon /> },
    { label: "Actifs", value: buses.filter(b => b.status === "actif").length, color: "green", icon: <CheckIcon /> },
    { label: "Complets", value: buses.filter(b => b.status === "complet").length, color: "blue", icon: <FullIcon /> },
    { label: "Annulés", value: buses.filter(b => b.status === "annulé").length, color: "red", icon: <CancelIcon /> },
  ];

  const columns = [
    {
  key: "images",
  label: "Images",
  render: (_, row) => (
    <div className="flex gap-1">
          {row.images?.slice(0, 3).map((img) => (
            <img
              key={img.id}
              src={`http://localhost:8000/storage/${img.path}`}
              className="w-10 h-10 object-cover rounded"
            />
          ))}
        </div>
  ),
},
    {
      key: "company",
      label: "Bus",
      render: (v) => <span className="font-semibold">{v}</span>,
    },
    {
      key: "trajet",
      label: "Trajet",
      render: (_, row) => (
        <div className="flex gap-2 text-sm">
          <span>{row.departure_city}</span>
          <span>→</span>
          <span>{row.arrival_city}</span>
        </div>
      ),
    },
    {
      key: "date",
      label: "Date",
      render: (_, row) => row.departure_time,
    },
    {
      key: "places",
      label: "Places",
      render: (_, row) => row.available_seats,
    },
    {
      key: "prix",
      label: "Prix",
      render: (_, row) => `${Number(row.price || 0).toLocaleString()} DA`,
    },
    {
      key: "status",
      label: "Statut",
      render: (v) => (
        <Badge variant={statusVariant[v] || "default"}>
          {v}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">

      <PageHeader
        title="Gestion des Bus"
        subtitle="Voyages touristiques"
        action={
          <button onClick={openCreate} className="px-3 py-2 bg-amber-400 rounded-lg">
            + Nouveau bus
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      <Card className="p-5">
        <SearchFilterBar
          search={search}
          onSearch={setSearch}
          placeholder="Rechercher..."
          filters={[
            {
              label: "Statut",
              value: filterStatus,
              onChange: setFilterStatus,
              options: [
                { value: "actif", label: "Actif" },
                { value: "complet", label: "Complet" },
                { value: "annulé", label: "Annulé" },
              ],
            },
          ]}
        />

        <DataTable
          columns={columns}
          data={paginated}
          onEdit={openEdit}
          onDelete={handleDelete}
          emptyMessage="Aucun bus"
        />

        <Pagination
          page={page}
          total={filtered.length}
          pageSize={PAGE_SIZE}
          onChange={setPage}
        />
      </Card>

      <Modal
        isOpen={!!modal}
        onClose={() => setModal(null)}
        title={modal === "create" ? "Nouveau bus" : "Modifier bus"}
      >
        <form onSubmit={handleSave} className="space-y-4">

          <FormField label="Compagnie">
            <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          </FormField>

          <FormField label="Départ">
            <Input value={form.departure_city} onChange={(e) => setForm({ ...form, departure_city: e.target.value })} />
          </FormField>

          <FormField label="Arrivée">
            <Input value={form.arrival_city} onChange={(e) => setForm({ ...form, arrival_city: e.target.value })} />
          </FormField>

          <FormField label="Date">
            <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </FormField>

          <FormField label="Heure">
            <Input type="time" value={form.heure} onChange={(e) => setForm({ ...form, heure: e.target.value })} />
          </FormField>

          <FormField label="Images">
            <Input
              type="file"
              multiple
              onChange={(e) =>
                setForm({ ...form, images: e.target.files })
              }
            />
          </FormField>

          <FormField label="Places">
            <Input type="number" value={form.available_seats} onChange={(e) => setForm({ ...form, available_seats: e.target.value })} />
          </FormField>

          <FormField label="Prix">
            <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </FormField>

          <FormField label="Description">
            <textarea
              className="w-full border rounded p-2"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </FormField>

          <FormField label="Statut">
            <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="actif">Actif</option>
              <option value="complet">Complet</option>
              <option value="annulé">Annulé</option>
            </Select>
          </FormField>

          <div className="flex gap-2">
            <button type="button" onClick={() => setModal(null)} className="flex-1 border rounded p-2">
              Annuler
            </button>
            <button type="submit" className="flex-1 bg-amber-400 rounded p-2 font-semibold">
              Enregistrer
            </button>
          </div>

        </form>
      </Modal>

    </div>
  );
}

/* ICONS */
const BusIcon = () => <span>🚌</span>;
const CheckIcon = () => <span>✔</span>;
const FullIcon = () => <span>🔵</span>;
const CancelIcon = () => <span>❌</span>;