import { useEffect, useState } from "react";
import api from "../../api/axios";
import {
  StatCard, DataTable, SearchFilterBar, Pagination,
  Badge, Card, PageHeader, Modal, FormField, Input, Select
} from "../../components/admin/Admincomponents";

const EMPTY = {
  id: null,
  name: "",
  city: "",
  stars: "3",
  available_rooms: "",
  price_per_night: "",
  description: "",
  status: "disponible",
  images: [],
  services: {
    wifi: false,
    parking: false,
    petit_dejeuner: false
  }
};


const statusVariant = {
  disponible: "success",
  complet: "warning",
  maintenance: "danger"
};

const Stars = ({ n }) => (
  <span className="text-amber-400 text-sm">
    {"★".repeat(Number(n))}{"☆".repeat(5 - Number(n))}
  </span>
);

export default function Hotels() {
  const [hotels, setHotels] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [preview, setPreview] = useState([]);

  const PAGE_SIZE = 5;
const BASE_URL = "http://localhost:8000";

const getImageUrl = (img) => {
  if (!img) return "https://via.placeholder.com/150";

  // si déjà full URL
  if (typeof img === "string" && img.startsWith("http")) {
    return img;
  }

  // si objet { path: "..." }
  if (typeof img === "object" && img.path) {
    return `${BASE_URL}/storage/${img.path}`;
  }

  // si string directe
  if (typeof img === "string") {
    return `${BASE_URL}/storage/${img}`;
  }

  return "https://via.placeholder.com/150";
};
const stats = [
  {
    label: "Hôtels total",
    value: hotels.length,
    color: "amber",
    icon: <HotelIcon />
  },
  {
    label: "Disponibles",
    value: hotels.filter(h => h.status === "disponible").length,
    color: "green",
    icon: <CheckIcon />
  },
  {
    label: "Complet",
    value: hotels.filter(h => h.status === "complet").length,
    color: "blue",
    icon: <FullIcon />
  },
  {
    label: "Maintenance",
    value: hotels.filter(h => h.status === "maintenance").length,
    color: "red",
    icon: <MaintenanceIcon />
  }
];
  // 🔥 LOAD DATA
  const fetchHotels = async () => {
    const res = await api.get("/hotels");
    setHotels(res.data);
  };

  useEffect(() => {
    fetchHotels();
  }, []);

  // 🔥 FILTER
  const filtered = hotels.filter((h) => {
    const q = search.toLowerCase();

    return (
      (!q ||
        h.name?.toLowerCase().includes(q) ||
        h.city?.toLowerCase().includes(q)) &&
      (!filterStatus || h.status === filterStatus)
    );
  });

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => {
    setForm(EMPTY);
    setPreview([]);
    setModal("create");
  };

  const openEdit = (row) => {
  setForm({
    id: row.id || null,
    name: row.name || "",
    city: row.city || "",
    stars: row.stars || "3",
    available_rooms: row.available_rooms || "",
    price_per_night: row.price_per_night || "",
    description: row.description || "",
    status: row.status || "disponible",
    images: [],
    services: {
      wifi: row.services?.wifi || false,
      parking: row.services?.parking || false,
      petit_dejeuner: row.services?.petit_dejeuner || false
    }
  });

  setPreview(
    row.images?.map((img) => getImageUrl(img)) || []
  );

  setModal("edit");
};

  // 🔥 SAVE
const handleSave = async (e) => {
  e.preventDefault();

  const data = new FormData();

  data.append("name", form.name);
  data.append("city", form.city);
  data.append("stars", form.stars);
  data.append("available_rooms", form.available_rooms);
  data.append("price_per_night", form.price_per_night);
  data.append("description", form.description || "");
  data.append("status", form.status);
    data.append("services", JSON.stringify(form.services));
  // 📸 IMAGES
  if (form.images.length > 0) {
   form.images.forEach((img) => {
  if (img instanceof File) {
    data.append("images[]", img, img.name);
  }
});

    if (!form.price_per_night) {
  alert("Prix par nuit obligatoire");
  return;
}
data.append("price_per_night", Number(form.price_per_night || 0));
  }

  try {
    if (modal === "create") {
  await api.post("/hotels", data);
} else {
  data.append("_method", "PUT");
  await api.post(`/hotels/${form.id}`, data);
}

    fetchHotels();
    setModal(null);
  } catch (err) {
    console.error(err.response?.data);
  }
};

  // 🔥 DELETE
  const handleDelete = async (row) => {
    if (window.confirm(`Supprimer ${row.name} ?`)) {
      await api.delete(`/hotels/${row.id}`);
      fetchHotels();
    }
  };

  // 🔥 TABLE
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
      )
    },
    { key: "name", label: "Hôtel" },
    { key: "city", label: "Ville" },
    {
      key: "stars",
      label: "Étoiles",
      render: (v) => <Stars n={v} />
    },
    { key: "available_rooms", label: "Chambres" },
    {
  key: "description",
  label: "Description",
  render: (v) => v ? v.slice(0, 50) + "..." : "-"
},
    {
      key: "price_per_night",
      label: "Prix/nuit",
      render: (v) => `${Number(v).toLocaleString("fr-DZ")} DA`
    },
    {
      key: "status",
      label: "Statut",
      render: (v) => (
        <Badge variant={statusVariant[v] || "default"}>
          {v}
        </Badge>
      )
    },
    {
  key: "services",
  label: "Services",
  render: (_, row) => {
    const s = row.services || {};

    return (
      <div className="flex flex-wrap gap-1 text-xs">
        {s.wifi && (
          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded">
            WiFi
          </span>
        )}

        {s.parking && (
          <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded">
            Parking
          </span>
        )}

        {s.petit_dejeuner && (
          <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded">
            Breakfast
          </span>
        )}

        {!s.wifi && !s.parking && !s.petit_dejeuner && (
          <span className="text-zinc-400">Aucun</span>
        )}
      </div>
    );
  }
},
    
  ];

  return (
    <div className="space-y-6">

      <PageHeader
        title="Gestion des Hôtels"
        subtitle="Gestion complète des hôtels"
        action={
          <button
            onClick={openCreate}
            className="flex items-center gap-1.5 px-3 py-2 bg-amber-400 hover:bg-amber-500 text-zinc-900 text-sm font-semibold rounded-lg"
          >
            + Nouvel hôtel
          </button>
        }
      />
<div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
  {stats.map((s) => (
    <StatCard key={s.label} {...s} />
  ))}
</div>
      <Card className="p-5">

        <SearchFilterBar
          search={search}
          onSearch={setSearch}
          placeholder="Rechercher hôtel..."
          filters={[
            {
              label: "Statut",
              value: filterStatus,
              onChange: setFilterStatus,
              options: [
                { value: "disponible", label: "Disponible" },
                { value: "complet", label: "Complet" },
                { value: "maintenance", label: "Maintenance" }
              ]
            }
          ]}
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

      {/* MODAL */}
      <Modal isOpen={!!modal} onClose={() => setModal(null)}>

        <form onSubmit={handleSave} className="space-y-4">
          {/* IMAGES */}
          <FormField label="Images">
            <Input
              type="file"
              multiple
              onChange={(e) => {
                const files = Array.from(e.target.files);
                setForm({ ...form, images: files });
                setPreview(files.map(file => URL.createObjectURL(file)));
              }}
            />
          </FormField>

          {/* INFO */}
          <FormField label="Nom">
            <Input
              value={form.name || ""}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />
          </FormField>

          <FormField label="Ville">
            <Input
              value={form.city || ""}
              onChange={(e) =>
                setForm({ ...form, city: e.target.value })
              }
            />
          </FormField>
        
           <FormField label="Description">   
            <textarea
  value={form.description || ""}
  onChange={(e) =>
    setForm({ ...form, description: e.target.value })
  }
  className="w-full border p-2 rounded"
/>
          </FormField>

          <FormField label="Étoiles">
            <Select
              value={form.stars}
              onChange={(e) =>
                setForm({ ...form, stars: e.target.value })
              }
            >
              {[1,2,3,4,5].map(n => (
                <option key={n} value={n}>{n}</option>
              ))}
            </Select>
          </FormField>

          <FormField label="Chambres">
            <Input
              type="number"
              value={form.available_rooms}
              onChange={(e) =>
                setForm({
                  ...form,
                  available_rooms: e.target.value
                })
              }
            />
          </FormField>

          {/* SERVICES */}
          <FormField label="Services">
  <div className="flex gap-4">

    <label>
      <input
        type="checkbox"
        checked={form.services.wifi}
        onChange={(e) =>
          setForm({
            ...form,
            services: {
              ...form.services,
              wifi: e.target.checked
            }
          })
        }
      />
      WiFi
    </label>

    <label>
      <input
        type="checkbox"
        checked={form.services.parking}
        onChange={(e) =>
          setForm({
            ...form,
            services: {
              ...form.services,
              parking: e.target.checked
            }
          })
        }
      />
      Parking
    </label>

    <label>
      <input
        type="checkbox"
        checked={form.services.petit_dejeuner}
        onChange={(e) =>
          setForm({
            ...form,
            services: {
              ...form.services,
              petit_dejeuner: e.target.checked
            }
          })
        }
      />
      Breakfast
    </label>

  </div>
</FormField>

          

          {/* PREVIEW */}
          {preview.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {preview.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  className="w-16 h-16 object-cover rounded"
                />
              ))}
            </div>
          )}

          <FormField label="Prix">
            <Input
              type="number"
              value={form.price_per_night}
              onChange={(e) =>
                setForm({
                  ...form,
                  price_per_night: e.target.value
                })
              }
            />
          </FormField>

          <FormField label="Statut">
            <Select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value })
              }
            >
              <option value="disponible">Disponible</option>
              <option value="complet">Complet</option>
              <option value="maintenance">Maintenance</option>
            </Select>
          </FormField>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setModal(null)}
              className="flex-1 border p-2"
            >
              Annuler
            </button>

            <button
              type="submit"
              className="flex-1 bg-amber-400 p-2 font-bold"
            >
              Sauvegarder
            </button>
          </div>

        </form>

      </Modal>

    </div>
  );
}

const HotelIcon = () => <span>🏨</span>;
const CheckIcon = () => <span>✔</span>;
const FullIcon = () => <span>🔵</span>;
const MaintenanceIcon = () => <span>⚠️</span>;