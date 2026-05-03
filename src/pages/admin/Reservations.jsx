import { useEffect, useState } from "react";
import api from "../../api/axios";
import {
  StatCard,
  DataTable,
  SearchFilterBar,
  Pagination,
  Badge,
  Card,
  PageHeader,
  Select
} from "../../components/admin/Admincomponents";

const PAGE_SIZE = 5;

const statusVariant = {
  pending: "warning",
  confirmed: "success",
  cancelled: "danger"
};

/* =========================
   STATUS COMPONENT
========================= */
const StatusCell = ({ row, handleStatus }) => (
  <div className="flex items-center gap-2">
    <Badge variant={statusVariant[row.status] || "warning"}>
      {row.status}
    </Badge>

    <Select
      value={row.status}
      onChange={(e) => handleStatus(row.id, e.target.value)}
    >
      <option value="pending">Pending</option>
      <option value="confirmed">Confirmed</option>
      <option value="cancelled">Cancelled</option>
    </Select>
  </div>
);

export default function Reservations() {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState("flights");

  /* =========================
     FETCH BOOKINGS
  ========================= */
  const fetchBookings = async () => {
    try {
      const res = await api.get("/bookings");
      setBookings(res.data);
    } catch (err) {
      console.error(err.response?.data);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  /* =========================
     STATUS UPDATE
  ========================= */
  const handleStatus = async (id, status) => {
    try {
    await api.put(`/bookings/${id}/status`, { status });
      fetchBookings();
    } catch (err) {
      console.error(err.response?.data);
    }
  };

  /* =========================
     DELETE
  ========================= */
  const handleDelete = async (row) => {
    if (!confirm("Supprimer booking ?")) return;

    try {
      await api.delete(`/bookings/${row.id}`);
      fetchBookings();
    } catch (err) {
      console.error(err.response?.data);
    }
  };

  /* =========================
     FILTER SEARCH
  ========================= */
  const filtered = bookings.filter((b) => {
    const q = search.toLowerCase();

    return (
      b.user?.name?.toLowerCase().includes(q) ||
      b.user?.email?.toLowerCase().includes(q) ||
      b.flight?.arrival_city?.toLowerCase().includes(q) ||
      b.hotel?.city?.toLowerCase().includes(q) ||
      b.bus?.arrival_city?.toLowerCase().includes(q) ||
      b.package?.title?.toLowerCase().includes(q)
    );
  });

  /* =========================
     SPLIT DATA
  ========================= */
  const flights = filtered.filter(b => b.flight_id);
  const hotels = filtered.filter(b => b.hotel_id);
  const buses = filtered.filter(b => b.bus_id);
  const packages = filtered.filter(b => b.package_id);

  const currentData = {
    flights,
    hotels,
    buses,
    packages
  }[tab];

  const paginated = currentData.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  /* =========================
     STATS
  ========================= */
  const stats = [
    { label: "Total", value: bookings.length, color: "amber", icon: "📊" },
    { label: "Pending", value: bookings.filter(b => b.status === "pending").length, color: "yellow", icon: "⏳" },
    { label: "Confirmed", value: bookings.filter(b => b.status === "confirmed").length, color: "green", icon: "✔" },
    { label: "Cancelled", value: bookings.filter(b => b.status === "cancelled").length, color: "red", icon: "❌" }
  ];

  /* =========================
     COLUMNS BY TAB
  ========================= */

  const flightColumns = [
    { key: "client", label: "Client", render: (_, r) => r.user?.name },
    { key: "phone", label: "Tel", render: (_, r) => r.user?.phone },
    { key: "email", label: "Email", render: (_, r) => r.user?.email },

    { key: "vol", label: "Vol", render: (_, r) => r.flight?.airline },
    { key: "depart", label: "Départ", render: (_, r) => r.flight?.departure_city },
    { key: "arrival", label: "Arrivé", render: (_, r) => r.flight?.arrival_city },

    { key: "seats", label: "Places", render: (_, r) => r.seats },

    {
      key: "total",
      label: "Prix Total",
      render: (_, r) => `${Number(r.total_price).toLocaleString()} DA`
    },

    {
      key: "status",
      label: "Status",
      render: (_, r) => <StatusCell row={r} handleStatus={handleStatus} />
    }
  ];

  const hotelColumns = [
    { key: "client", label: "Client", render: (_, r) => r.user?.name },
    { key: "phone", label: "Tel", render: (_, r) => r.user?.phone },
    { key: "email", label: "Email", render: (_, r) => r.user?.email },

    { key: "hotel", label: "Hotel", render: (_, r) => r.hotel?.name },
    { key: "city", label: "Ville", render: (_, r) => r.hotel?.city },

    {
      key: "duration",
      label: "Durée",
      render: (_, r) => {
        if (!r.start_date || !r.end_date) return "-";
        return `${r.start_date} → ${r.end_date}`;
      }
    },

    { key: "total", label: "Prix Total", render: (_, r) => `${Number(r.total_price).toLocaleString()} DA` },

    {
      key: "status",
      label: "Status",
      render: (_, r) => <StatusCell row={r} handleStatus={handleStatus} />
    }
  ];

  const busColumns = [
    { key: "client", label: "Client", render: (_, r) => r.user?.name },
    { key: "phone", label: "Tel", render: (_, r) => r.user?.phone },
    { key: "email", label: "Email", render: (_, r) => r.user?.email },

    { key: "bus", label: "Bus", render: (_, r) => r.bus?.company },
    { key: "trajet", label: "Trajet", render: (_, r) => `${r.bus?.departure_city} → ${r.bus?.arrival_city}` },

    { key: "date", label: "Date", render: (_, r) => r.bus?.departure_time },

    { key: "total", label: "Prix", render: (_, r) => `${Number(r.total_price).toLocaleString()} DA` },

    {
      key: "status",
      label: "Status",
      render: (_, r) => <StatusCell row={r} handleStatus={handleStatus} />
    }
  ];

  const packageColumns = [
    { key: "client", label: "Client", render: (_, r) => r.user?.name },
    { key: "phone", label: "Tel", render: (_, r) => r.user?.phone },
    { key: "email", label: "Email", render: (_, r) => r.user?.email },

    { key: "voyage", label: "Voyage", render: (_, r) => r.package?.title },
    { key: "hotel", label: "Hotel", render: (_, r) => r.package?.hotel?.name || "-" },

    {
      key: "includes",
      label: "Inclus",
      render: (_, r) =>
        `${r.package?.has_flight ? "✈️" : ""} ${r.package?.has_transport ? "🚌" : ""}`
    },

    { key: "price", label: "Prix", render: (_, r) => `${Number(r.total_price).toLocaleString()} DA` },

    {
      key: "status",
      label: "Status",
      render: (_, r) => <StatusCell row={r} handleStatus={handleStatus} />
    }
  ];

  const columnsMap = {
    flights: flightColumns,
    hotels: hotelColumns,
    buses: busColumns,
    packages: packageColumns
  };

  return (
    <div className="space-y-6">

      <PageHeader
        title="Réservations"
        subtitle="Gestion complète des réservations"
      />

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} color={s.color} icon={s.icon} />
        ))}
      </div>

      {/* TABS */}
      <div className="flex gap-2">
        {["flights", "hotels", "buses", "packages"].map(t => (
          <button
            key={t}
            onClick={() => { setTab(t); setPage(1); }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold
              ${tab === t ? "bg-amber-400 text-black" : "bg-gray-100"}
            `}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      <Card className="p-5">

        <SearchFilterBar
          search={search}
          onSearch={setSearch}
          placeholder="Search reservations..."
        />

        <DataTable
          columns={columnsMap[tab]}
          data={paginated}
          onDelete={handleDelete}
        />

        <Pagination
          page={page}
          total={currentData.length}
          pageSize={PAGE_SIZE}
          onChange={setPage}
        />

      </Card>
    </div>
  );
}