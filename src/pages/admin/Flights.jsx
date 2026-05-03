import { useState, useEffect } from "react";
import api from "../../api/axios";

import {
  StatCard, DataTable, SearchFilterBar, Pagination,
  Badge, Card, PageHeader, Modal, FormField, Input
} from "../../components/admin/Admincomponents";

const PAGE_SIZE = 5;

const EMPTY = {
  id: null,
  numero: "",
  depart: "",
  arrivee: "",
  date_depart: "",
  heure_depart: "",
  date_arrivee: "",
  heure_arrivee: "",
  places: "",
  prix: "",
  statut: "actif"
};

const statusVariant = {
  actif: "success",
  complet: "warning",
  annulé: "danger"
};

export default function Flights() {
  const [flights, setFlights] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);

  // 🔥 errors
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  // 🔥 FORMAT BACKEND
 const formatFlights = (data) => {
  return data.map((f) => ({
    id: f.id,
    numero: f.airline,
    depart: f.departure_city,
    arrivee: f.arrival_city,

    date_depart: f.departure_time?.split(" ")[0] || "",
    heure_depart: f.departure_time?.split(" ")[1]?.slice(0,5) || "",

    date_arrivee: f.arrival_time?.split(" ")[0] || "",
    heure_arrivee: f.arrival_time?.split(" ")[1]?.slice(0,5) || "",

    places: f.available_seats,
    prix: f.price,
    statut: f.status,
  }));
};

  const fetchFlights = async () => {
    try {
      const res = await api.get("/flights");
      setFlights(formatFlights(res.data));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    (async () => {
      await fetchFlights();
      setLoading(false);
    })();
  }, []);

  // 🔥 OPEN CREATE
  const openCreate = () => {
    setForm(EMPTY);
    setModal("create");
    setError("");
    setSuccess("");
    setFieldErrors({});
  };

  // 🔥 OPEN EDIT
 const openEdit = (row) => {
  setForm({
    ...EMPTY,
    ...row
  });
  setModal("edit");
  setError("");
  setSuccess("");
  setFieldErrors({});
};

  // 🔥 VALIDATION EDIT DETECTION
  const isModified = () => {
    const original = flights.find(f => f.id === form.id);
    if (!original) return true;

    return JSON.stringify(original) !== JSON.stringify(form);
  };


  
  // 🔥 SAVE
  const handleSave = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setFieldErrors({});

    let errors = {};

    // 🔥 validation champs
    if (!form.numero) errors.numero = "N° vol requis";
    if (!form.depart) errors.depart = "Départ requis";
    if (!form.arrivee) errors.arrivee = "Arrivée requise";
    if (!form.places) errors.places = "Places requises";
    if (!form.prix) errors.prix = "Prix requis";

    if (modal === "edit") {
      if (!form.date_depart) errors.date_depart = "Date départ requise";
      if (!form.heure_depart) errors.heure_depart = "Heure départ requise";
      if (!form.date_arrivee) errors.date_arrivee = "Date arrivée requise";
      if (!form.heure_arrivee) errors.heure_arrivee = "Heure arrivée requise";

      if (!isModified()) {
        setError("Aucune modification détectée");
        return;
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    try {
     const payload = {
      airline: form.numero,
      departure_city: form.depart,
      arrival_city: form.arrivee,
      price: form.prix,
      available_seats: form.places,
      status: form.statut,
      departure_time: `${form.date_depart}T${form.heure_depart}:00`,
      arrival_time: `${form.date_arrivee}T${form.heure_arrivee}:00`,
    };

      if (form.date && form.heure) {
        payload.departure_time = `${form.date}T${form.heure}:00`;
        payload.arrival_time = `${form.date}T${form.heure}:00`;
      }

      if (modal === "create") {
        await api.post("/flights", payload);
        setSuccess("Vol créé avec succès");
      } else {
        await api.put(`/flights/${form.id}`, payload);
        setSuccess("Vol modifié avec succès");
      }

      fetchFlights();
      setModal(null);

    } catch (err) {
      setError(err.response?.data?.message || "Erreur serveur");
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Supprimer ${row.numero} ?`)) return;

    try {
      await api.delete(`/flights/${row.id}`);
      fetchFlights();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <p className="text-center">Chargement...</p>;

  const filtered = flights.filter((f) => {
    const q = search.toLowerCase();
    return (
      (!q ||
        f.numero.toLowerCase().includes(q) ||
        f.depart.toLowerCase().includes(q) ||
        f.arrivee.toLowerCase().includes(q)) &&
      (!filterStatus || f.statut === filterStatus)
    );
  });

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const stats = [
    { label: "Total", value: flights.length, color: "amber" },
    { label: "Actifs", value: flights.filter(f => f.statut === "actif").length, color: "green" },
    { label: "Complets", value: flights.filter(f => f.statut === "complet").length, color: "blue" },
    { label: "Annulés", value: flights.filter(f => f.statut === "annulé").length, color: "red" },
  ];

  return (
    <div className="space-y-6">

      <PageHeader
        title="Gestion des Vols"
        subtitle="Créer et modifier les vols"
        action={
          <button onClick={openCreate}
            className="px-3 py-2 bg-amber-400 rounded font-semibold">
            + Nouveau vol
          </button>
        }
      />

      <div className="grid grid-cols-4 gap-3">
        {stats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      <Card className="p-5">

        <SearchFilterBar
          search={search}
          onSearch={setSearch}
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

        {error && <p className="text-red-500 text-sm">{error}</p>}
        {success && <p className="text-green-600 text-sm">{success}</p>}

        <DataTable
          columns={[
            { key: "numero", label: "Vol" },
            { key: "depart", label: "Départ" },
            { key: "arrivee", label: "Arrivée" },
            {
              key: "date_depart",
              label: "Départ",
              render: (_, row) => `${row.date_depart} ${row.heure_depart}`
            },
            {
              key: "date_arrivee",
              label: "Arrivée",
              render: (_, row) => `${row.date_arrivee} ${row.heure_arrivee}`
            },
            { key: "places", label: "Places" },
            { key: "prix", label: "Prix" },
            {
              key: "statut",
              label: "Statut",
              render: (v) => <Badge variant={statusVariant[v]}>{v}</Badge>
            }
          ]}
          data={paginated}
          onEdit={openEdit}
          onDelete={handleDelete}
        />

        <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />

      </Card>

      {/* MODAL */}
      <Modal isOpen={!!modal} onClose={() => setModal(null)} title="Vol">

        <form onSubmit={handleSave} className="space-y-4">

          <FormField label="N° Vol">
            <Input value={form.numero || ""} onChange={(e) => setForm({ ...form, numero: e.target.value })} />
            {fieldErrors.numero && <p className="text-red-500 text-xs">{fieldErrors.numero}</p>}
          </FormField>

          <FormField label="Départ">
            <Input value={form.depart || ""} onChange={(e) => setForm({ ...form, depart: e.target.value })} />
            {fieldErrors.depart && <p className="text-red-500 text-xs">{fieldErrors.depart}</p>}
          </FormField>

          <FormField label="Arrivée">
            <Input value={form.arrivee || ""} onChange={(e) => setForm({ ...form, arrivee: e.target.value })} />
            {fieldErrors.arrivee && <p className="text-red-500 text-xs">{fieldErrors.arrivee}</p>}
          </FormField>

          <FormField label="Date départ">
          <Input type="date"
            value={form.date_depart || ""}
            onChange={(e) => setForm({ ...form, date_depart: e.target.value })}
          />
        </FormField>

          <FormField label="Heure départ">
            <Input type="time"
              value={form.heure_depart || ""}
              onChange={(e) => setForm({ ...form, heure_depart: e.target.value })}
            />
          </FormField>

          <FormField label="Date arrivée">
            <Input type="date"
              value={form.date_arrivee || ""}
              onChange={(e) => setForm({ ...form, date_arrivee: e.target.value })}
            />
          </FormField>

          <FormField label="Heure arrivée">
            <Input type="time"
              value={form.heure_arrivee || ""}
              onChange={(e) => setForm({ ...form, heure_arrivee: e.target.value })}
            />
          </FormField>

          <FormField label="Places">
            <Input type="number" value={form.places || ""} onChange={(e) => setForm({ ...form, places: e.target.value })} />
            {fieldErrors.places && <p className="text-red-500 text-xs">{fieldErrors.places}</p>}
          </FormField>

          <FormField label="Prix">
            <Input type="number" value={form.prix || ""} onChange={(e) => setForm({ ...form, prix: e.target.value })} />
            {fieldErrors.prix && <p className="text-red-500 text-xs">{fieldErrors.prix}</p>}
          </FormField>

          {modal === "edit" && (
            <select
              className="w-full border rounded px-3 py-2"
              value={form.statut || ""}
              onChange={(e) => setForm({ ...form, statut: e.target.value })}
            >
              <option value="actif">Actif</option>
              <option value="complet">Complet</option>
              <option value="annulé">Annulé</option>
            </select>
          )}

          <button className="w-full bg-amber-400 py-2 rounded font-bold">
            Enregistrer
          </button>

        </form>

      </Modal>

    </div>
  );
}