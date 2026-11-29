export default function StatCard({
  title,
  value,
  detail,
}: {
  title: string;
  value: string;
  detail: string;
}) {
  return (
    <article>
      <small>{title}</small>
      <h2>{value}</h2>
      <p className="muted">{detail}</p>
    </article>
  );
}
