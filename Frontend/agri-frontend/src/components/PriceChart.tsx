import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import type { Price } from "../services/api";
export default function PriceChart({ prices }: { prices: Price[] }) {
  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <BarChart
          data={prices.map((p) => ({
            ...p,
            label: `${p.commodity} / ${p.market}`,
          }))}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" tick={{ fontSize: 10 }} />
          <YAxis unit=" ₹" />
          <Tooltip />
          <Legend />
          <Bar dataKey="min_price" name="Minimum" fill="#a8c69a" />
          <Bar dataKey="modal_price" name="Modal" fill="#28764b" />
          <Bar dataKey="max_price" name="Maximum" fill="#d5a64b" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
