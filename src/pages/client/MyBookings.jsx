import { useEffect, useState } from "react";
import api from "../../api/axios";

import {
  StatCard,
  DataTable,
  SearchFilterBar,
  Pagination,
  Badge,
  Card,
  PageHeader
} from "../../components/admin/Admincomponents";

const PAGE_SIZE = 6;

const statusVariant = {
  pending: "warning",
  confirmed: "success",
  cancelled: "danger"
};

const StatusCell = ({ status }) => (
  <Badge variant={statusVariant[status] || "warning"}>
    {status}
  </Badge>
);

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState("flights");

  /* =========================
     FETCH
  ========================= */
  const fetchBookings = async () => {
    try {
      const res = await api.get("/my-bookings");
      setBookings(res.data.data); // IMPORTANT selon ton JSON
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  /* =========================
     FILTER
  ========================= */
  const filtered = bookings.filter((b) => {
    const q = search.toLowerCase();

    return (
      b.flight?.arrival_city?.toLowerCase().includes(q) ||
      b.flight?.departure_city?.toLowerCase().includes(q) ||
      b.hotel?.city?.toLowerCase().includes(q) ||
      b.hotel?.name?.toLowerCase().includes(q) ||
      b.bus?.arrival_city?.toLowerCase().includes(q) ||
      b.package?.title?.toLowerCase().includes(q)
    );
  });

  /* =========================
     SPLIT TYPES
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
    { label: "Total", value: bookings.length, color: "amber", icon: "📦" },
    { label: "Pending", value: bookings.filter(b => b.status === "pending").length, color: "yellow", icon: "⏳" },
    { label: "Confirmed", value: bookings.filter(b => b.status === "confirmed").length, color: "green", icon: "✔" },
    { label: "Cancelled", value: bookings.filter(b => b.status === "cancelled").length, color: "red", icon: "❌" }
  ];

  /* =========================
     COLUMNS
  ========================= */

  const flightColumns = [
    { key: "flight", label: "Vol", render: (_, r) => r.flight?.airline },
    { key: "route", label: "Trajet", render: (_, r) => `${r.flight?.departure_city} → ${r.flight?.arrival_city}` },
    { key: "seats", label: "Places", render: (_, r) => r.seats },
    { key: "price", label: "Prix", render: (_, r) => `${Number(r.total_price).toLocaleString()} DA` },
    { key: "status", label: "Status", render: (_, r) => <StatusCell status={r.status} /> }
  ];

  const hotelColumns = [
    { key: "hotel", label: "Hotel", render: (_, r) => r.hotel?.name },
    { key: "city", label: "Ville", render: (_, r) => r.hotel?.city },
    { key: "duration", label: "Séjour", render: (_, r) => `${r.start_date} → ${r.end_date}` },
    { key: "price", label: "Prix", render: (_, r) => `${Number(r.total_price).toLocaleString()} DA` },
    { key: "status", label: "Status", render: (_, r) => <StatusCell status={r.status} /> }
  ];

  const busColumns = [
    { key: "bus", label: "Bus", render: (_, r) => r.bus?.company },
    { key: "route", label: "Trajet", render: (_, r) => `${r.bus?.departure_city} → ${r.bus?.arrival_city}` },
    { key: "price", label: "Prix", render: (_, r) => `${Number(r.total_price).toLocaleString()} DA` },
    { key: "status", label: "Status", render: (_, r) => <StatusCell status={r.status} /> }
  ];

  const packageColumns = [
    { key: "title", label: "Package", render: (_, r) => r.package?.title },
    { key: "includes", label: "Inclus", render: (_, r) => `${r.package?.has_flight ? "✈️" : ""} ${r.package?.has_transport ? "🚌" : ""}` },
    { key: "price", label: "Prix", render: (_, r) => `${Number(r.total_price).toLocaleString()} DA` },
    { key: "status", label: "Status", render: (_, r) => <StatusCell status={r.status} /> }
  ];

  const columnsMap = {
    flights: flightColumns,
    hotels: hotelColumns,
    buses: busColumns,
    packages: packageColumns
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <PageHeader
        title="Mes Réservations"
        subtitle="Toutes vos réservations en un seul endroit"
      />

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <StatCard
            key={s.label}
            label={s.label}
            value={s.value}
            color={s.color}
            icon={s.icon}
          />
        ))}
      </div>

      {/* TABS */}
      <div className="flex gap-2 flex-wrap">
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

      {/* TABLE */}
      <Card className="p-5">

        <SearchFilterBar
          search={search}
          onSearch={setSearch}
          placeholder="Search your bookings..."
        />

        <DataTable
          columns={columnsMap[tab]}
          data={paginated}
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