import { useEffect, useState } from "react";
import api from "../../api/axios";
import {
  StatCard, DataTable, SearchFilterBar, Pagination,
  Badge, Card, PageHeader, Modal, FormField, Input, Select
} from "../../components/admin/Admincomponents";

const PAGE_SIZE = 5;

const EMPTY = {
  id: null,
  title: "",
  description: "",
  destination: "",
  duration: "",
  hotel_id: "",
  has_flight: false,
  has_transport: false,
  price: "",
  start_date: "",
  end_date: "",
  status: "actif",
  images: []
};

const statusVariant = {
  actif: "success",
  complet: "warning",
  inactif: "default"
};

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const fetchPackages = async () => {
    const res = await api.get("/packages");
    setPackages(res.data);
  };

  const fetchRelations = async () => {
    const h = await api.get("/hotels");
    setHotels(h.data);
  };

  useEffect(() => {
    fetchPackages();
    fetchRelations();
  }, []);

  const stats = [
    {
      label: "Packages",
      value: packages.length,
      color: "amber",
      icon: <PackageIcon />
    },
    {
      label: "Active",
      value: packages.filter(p => p.status === "actif").length,
      color: "green",
      icon: <CheckIcon />
    },
    {
      label: "Inactive",
      value: packages.filter(p => p.status === "inactif").length,
      color: "red",
      icon: <CancelIcon />
    }
  ];

  const getDuration = (start, end) => {
    if (!start || !end) return "-";
    return Math.ceil((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24)) + " j";
  };

  const filtered = packages.filter((p) =>
    !search || p.title?.toLowerCase().includes(search.toLowerCase())
  );

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => {
    setForm(EMPTY);
    setModal("create");
  };

  const openEdit = (row) => {
    setForm({ ...row, images: [] });
    setModal("edit");
  };

const handleSave = async (e) => {
  e.preventDefault();

  try {
    const formData = new FormData();

    formData.append("title", form.title || "");
    formData.append("description", form.description || "");
    formData.append("destination", form.destination || "");
    formData.append("duration", form.duration || "");

    if (form.hotel_id) {
      formData.append("hotel_id", form.hotel_id);
    }

    formData.append("has_flight", form.has_flight ? 1 : 0);
    formData.append("has_transport", form.has_transport ? 1 : 0);
    formData.append("price", Number(form.price || 0));
    formData.append("start_date", form.start_date || "");
    formData.append("end_date", form.end_date || "");
    formData.append("status", form.status || "actif");

    // ✅ Fix: append chaque image correctement
    if (form.images?.length > 0) {
      form.images.forEach((img) => {
        if (img instanceof File) {
          formData.append("images[]", img);  // ✅ pas de 3ème argument
        }
      });
    }

    const config = {
      headers: {
        "Content-Type": "multipart/form-data",  // ✅ laisser axios gérer le boundary
      }
    };

    if (modal === "create") {
      await api.post("/packages", formData, config);
    } else {
      await api.post(`/packages/${form.id}?_method=PUT`, formData, config);
    }

    setModal(null);
    fetchPackages();

  } catch (err) {
    console.log("🔥 BACKEND ERROR:", err.response?.data?.errors || err.response?.data || err);
  }
};

  const handleDelete = async (row) => {
    if (!confirm("Supprimer ?")) return;
    await api.delete(`/packages/${row.id}`);
    fetchPackages();
  };

  const columns = [
    {
      key: "images",
      label: "Images",
      render: (_, row) => (
        <div className="flex gap-1">
          {row.images?.slice(0, 3).map((img, i) => (
            <img
              key={i}
              src={`http://localhost:8000/storage/${img.path}`}
              className="w-10 h-10 rounded object-cover"
            />
          ))}
        </div>
      )
    },
    { key: "title", label: "Voyage", render: (v) => <b>{v}</b> },
    {
      key: "hotel",
      label: "Hotel",
      render: (_, row) => row.hotel?.name || "-"
    },
    {
      key: "destination",
      label: "Destination",
      render: (v) => v || "-"
    },
    {
      key: "duration",
      label: "Durée",
      render: (_, row) =>
        row.duration || getDuration(row.start_date, row.end_date)
    },
    {
      key: "included",
      label: "Inclus",
      render: (_, row) => (
        <div>
          {row.has_flight && "✈️ "}
          {row.has_transport && "🚌"}
        </div>
      )
    },
    {
      key: "price",
      label: "Prix",
      render: (v) => `${Number(v).toLocaleString()} DA`
    },
    {
      key: "status",
      label: "Statut",
      render: (v) => <Badge variant={statusVariant[v]}>{v}</Badge>
    }
  ];

  return (
    <div className="space-y-6">

      <PageHeader
        title="Packages"
        subtitle="Gestion voyages"
        action={<button onClick={openCreate} className="bg-amber-400 px-3 py-2 rounded">+ Nouveau</button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map(s => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      <Card className="p-5">

        <SearchFilterBar
          search={search}
          onSearch={setSearch}
          placeholder="Search..."
        />

        <DataTable
          columns={columns}
          data={paginated}
          onEdit={openEdit}
          onDelete={handleDelete}
        />

        <Pagination
          page={page}
          total={filtered.length}
          pageSize={PAGE_SIZE}
          onChange={setPage}
        />

      </Card>

      <Modal isOpen={!!modal} onClose={() => setModal(null)}>

        <form onSubmit={handleSave} className="space-y-4">

          <FormField label="Titre">
            <Input value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </FormField>

          <FormField label="Description">
            <textarea
              className="w-full border p-2 rounded"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </FormField>

          <FormField label="Hotel">
            <Select value={form.hotel_id}
              onChange={(e) => setForm({ ...form, hotel_id: e.target.value })}
            >
              <option value="" disabled>Choisir hotel</option>
              {hotels.map(h => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </Select>
          </FormField>

          <FormField label="Destination">
            <Input
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
            />
          </FormField>

          <FormField label="Durée (ex: 5 jours)">
            <Input
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
            />
          </FormField>

          <label>
            <input
              type="checkbox"
              checked={form.has_flight}
              onChange={(e) => setForm({ ...form, has_flight: e.target.checked })}
            /> Billet avion
          </label>

          <label>
            <input
              type="checkbox"
              checked={form.has_transport}
              onChange={(e) => setForm({ ...form, has_transport: e.target.checked })}
            /> Transport
          </label>

          <Input type="date"
            value={form.start_date}
            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
          />

          <Input type="date"
            value={form.end_date}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
          />

          <Input type="number"
            placeholder="Prix"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />

          <Select value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="actif">Actif</option>
            <option value="complet">Complet</option>
            <option value="inactif">Inactif</option>
          </Select>

          <input type="file" multiple
            onChange={(e) => {
              const files = Array.from(e.target.files || []);
              setForm((prev) => ({ ...prev, images: files }));
            }}
          />

          {/* ✅ Fix: preview uniquement pour les File objects */}
          {form.images?.length > 0 && (
            <div className="flex gap-2">
              {form.images.map((img, i) =>
                img instanceof File ? (
                  <img key={i}
                    src={URL.createObjectURL(img)}
                    className="w-14 h-14 rounded object-cover"
                  />
                ) : null
              )}
            </div>
          )}

          <button className="bg-amber-400 px-4 py-2 rounded">
            Save
          </button>

        </form>

      </Modal>

    </div>
  );
}

const PackageIcon = () => <span>📦</span>;
const CheckIcon = () => <span>✔</span>;
const CancelIcon = () => <span>❌</span>;