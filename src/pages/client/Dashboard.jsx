import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

import {
  StatCard,
  Card,
  PageHeader,
  DataTable,
  Badge
} from "../../components/admin/Admincomponents";

export default function DashboardClient() {
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // ─── FETCH ───────────────────────────
  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await api.get("/my-bookings");

      const data = Array.isArray(res.data)
        ? res.data
        : res.data.data;

      setBookings(data || []);
    } catch (err) {
      console.error(err);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  // ─── STATS ───────────────────────────
  const total = bookings.length;
  const confirmed = bookings.filter(b => b.status === "confirmed").length;
  const pending = bookings.filter(b => b.status === "pending").length;
  const cancelled = bookings.filter(b => b.status === "cancelled").length;

  const totalSpent = bookings.reduce(
    (acc, b) => acc + (b.total_price || 0),
    0
  );

  const statsCards = [
    {
      label: "Mes réservations",
      value: total,
      color: "amber",
      icon: "📦"
    },
    {
      label: "Confirmées",
      value: confirmed,
      color: "green",
      icon: "✅"
    },
    {
      label: "En attente",
      value: pending,
      color: "yellow",
      icon: "⏳"
    },
    {
    label: "Annulées",
    value: cancelled,
    color: "red",
    icon: "❌"
    }
  ];

  // ─── BADGE STATUS ───────────────────────────
  const statusBadge = (status) => {
    const map = {
      confirmed: "success",
      pending: "warning",
      cancelled: "danger"
    };

    return (
      <Badge variant={map[status] || "default"}>
        {status}
      </Badge>
    );
  };

  // ─── TABLE ───────────────────────────
  const columns = [
    {
      key: "id",
      label: "Réservation",
      render: (v) => `#${v}`
    },
    {
      key: "start_date",
      label: "Date début"
    },
    {
      key: "end_date",
      label: "Date fin",
      render: (v) => v || "-"
    },
    {
      key: "total_price",
      label: "Prix",
      render: (v) => `${v} DA`
    },
    {
      key: "status",
      label: "Statut",
      render: (v) => statusBadge(v)
    }
  ];

  if (loading) {
    return <div className="p-6 text-sm text-zinc-500">Chargement...</div>;
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <PageHeader
        title={`Bonjour ${user?.name} 👋`}
        subtitle="Voici un résumé de vos réservations"
      />

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statsCards.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* TABLE */}
      <Card className="p-5">

        <h3 className="text-sm font-semibold text-zinc-800 mb-4">
          Mes réservations récentes
        </h3>

        <DataTable
          columns={columns}
          data={bookings.slice(0, 5)}
        />

      </Card>

    </div>
  );
}