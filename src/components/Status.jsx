export default function Status({ value }) {
  if (!value) return null;
  return <span className={`status status-${value.toLowerCase().replace(/ /g, '-')}`}>{value}</span>;
}
