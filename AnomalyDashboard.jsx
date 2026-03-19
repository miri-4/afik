import React, { useState, useEffect } from "react";

// ---------------------------------------------------------------------------
// Mock API helpers
// ---------------------------------------------------------------------------

/** Simulates fetching the list of anomalous devices from the backend. */
async function fetchAnomalousDevices() {
  // In production this would be:
  //   const res = await fetch("/api/devices/anomalies");
  //   return res.json();
  return new Promise((resolve) =>
    setTimeout(
      () =>
        resolve([
          {
            deviceId: "DEV-001",
            avg24h: 18.4,
            avgHistorical: 12.1,
            pctAbove: 52.1,
            temperature: 87.3,
          },
          {
            deviceId: "DEV-047",
            avg24h: 15.9,
            avgHistorical: 11.2,
            pctAbove: 42.0,
            temperature: 74.1,
          },
          {
            deviceId: "DEV-112",
            avg24h: 14.3,
            avgHistorical: 11.8,
            pctAbove: 21.2,
            temperature: 62.5,
          },
        ]),
      600
    )
  );
}

/** Simulates sending device data to an AI service and receiving a text insight. */
async function fetchAIInsight(device) {
  // In production this would call your AI backend, e.g.:
  //   const res = await fetch("/api/ai/insights", {
  //     method: "POST",
  //     headers: { "Content-Type": "application/json" },
  //     body: JSON.stringify(device),
  //   });
  //   return res.json();
  const insights = {
    "DEV-001":
      "שילוב של טמפרטורה גבוהה במיוחד (87.3°C) וזרם חריג ב-52% מעל הממוצע ההיסטורי " +
      "מצביע בסבירות גבוהה על כשל במערכת הקירור. מומלץ לבצע בדיקת מאוורר ובדיקת " +
      "רצועת הסיכה התרמית באופן מיידי.",
    "DEV-047":
      "עלייה הדרגתית בזרם (42% מעל הממוצע) עם טמפרטורה מוגברת עשויה להעיד על " +
      "התנגדות פנימית גוברת — סימן אפשרי להזדקנות מתנד הכח. יש לתזמן החלפה " +
      "מונעת בתוך 30 יום.",
    "DEV-112":
      "חריגה מתונה (21%) בזרם ללא עלייה חריגה בטמפרטורה. ייתכן שינוי בפרופיל " +
      "השימוש (עומס גבוה יותר). מומלץ לבדוק את לוח הזמנים של התהליכים המחוברים " +
      "למכשיר לפני המשך בירור.",
  };

  return new Promise((resolve) =>
    setTimeout(
      () =>
        resolve({
          insight: insights[device.deviceId] ?? "אין מידע זמין עבור מכשיר זה.",
        }),
      1200
    )
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function DeviceCard({ device, onGenerateInsight }) {
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      const result = await onGenerateInsight(device);
      setInsight(result.insight);
    } finally {
      setLoading(false);
    }
  };

  const severityColor =
    device.pctAbove >= 40
      ? "#e53e3e" // red — high
      : device.pctAbove >= 25
      ? "#dd6b20" // orange — medium
      : "#d69e2e"; // yellow — low

  return (
    <div style={styles.card}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ margin: 0, fontSize: "1.1rem" }}>{device.deviceId}</h3>
        <span
          style={{
            ...styles.badge,
            background: severityColor,
          }}
        >
          +{device.pctAbove.toFixed(1)}%
        </span>
      </div>

      {/* Metrics */}
      <div style={styles.metricsRow}>
        <Metric label="ממוצע 24h" value={`${device.avg24h.toFixed(2)} A`} />
        <Metric label="ממוצע היסטורי" value={`${device.avgHistorical.toFixed(2)} A`} />
        <Metric label="טמפרטורה" value={`${device.temperature.toFixed(1)} °C`} />
      </div>

      {/* AI Insight */}
      {insight && (
        <div style={styles.insightBox}>
          <strong>AI Insight:</strong>
          <p style={{ margin: "6px 0 0", lineHeight: 1.6 }}>{insight}</p>
        </div>
      )}

      <button
        style={{ ...styles.button, opacity: loading ? 0.65 : 1 }}
        onClick={handleClick}
        disabled={loading}
      >
        {loading ? "מנתח..." : "Generate AI Insights"}
      </button>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div style={styles.metric}>
      <span style={styles.metricLabel}>{label}</span>
      <span style={styles.metricValue}>{value}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Dashboard
// ---------------------------------------------------------------------------

export default function AnomalyDashboard() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnomalousDevices()
      .then(setDevices)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={styles.container} dir="rtl">
      <h1 style={styles.title}>לוח מכשירים חריגים</h1>
      <p style={styles.subtitle}>
        מכשירים שבהם ממוצע הזרם ב-24 השעות האחרונות גבוה ב-20% לפחות מהממוצע ההיסטורי
      </p>

      {loading && <p style={styles.statusMsg}>טוען נתונים...</p>}
      {error && <p style={{ ...styles.statusMsg, color: "#e53e3e" }}>שגיאה: {error}</p>}
      {!loading && !error && devices.length === 0 && (
        <p style={styles.statusMsg}>לא נמצאו חריגות בתקופה זו.</p>
      )}

      <div style={styles.grid}>
        {devices.map((device) => (
          <DeviceCard
            key={device.deviceId}
            device={device}
            onGenerateInsight={fetchAIInsight}
          />
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Inline styles
// ---------------------------------------------------------------------------

const styles = {
  container: {
    fontFamily: "'Segoe UI', Arial, sans-serif",
    maxWidth: 960,
    margin: "0 auto",
    padding: "24px 16px",
    background: "#f7fafc",
    minHeight: "100vh",
  },
  title: {
    fontSize: "1.8rem",
    fontWeight: 700,
    color: "#2d3748",
    marginBottom: 4,
  },
  subtitle: {
    color: "#718096",
    marginBottom: 28,
    fontSize: "0.95rem",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: 20,
  },
  card: {
    background: "#fff",
    borderRadius: 10,
    padding: 20,
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  badge: {
    color: "#fff",
    padding: "2px 10px",
    borderRadius: 12,
    fontSize: "0.82rem",
    fontWeight: 700,
  },
  metricsRow: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap",
  },
  metric: {
    display: "flex",
    flexDirection: "column",
    background: "#edf2f7",
    borderRadius: 6,
    padding: "6px 12px",
    flex: "1 1 80px",
  },
  metricLabel: {
    fontSize: "0.72rem",
    color: "#718096",
    marginBottom: 2,
  },
  metricValue: {
    fontSize: "0.95rem",
    fontWeight: 600,
    color: "#2d3748",
  },
  insightBox: {
    background: "#ebf8ff",
    border: "1px solid #bee3f8",
    borderRadius: 8,
    padding: "10px 14px",
    fontSize: "0.9rem",
    color: "#2c5282",
    lineHeight: 1.5,
  },
  button: {
    marginTop: "auto",
    background: "#3182ce",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "10px 0",
    fontSize: "0.95rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s",
  },
  statusMsg: {
    textAlign: "center",
    color: "#718096",
    fontSize: "1rem",
    marginTop: 40,
  },
};
