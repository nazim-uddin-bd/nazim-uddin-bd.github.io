import Missing from './Missing.jsx';

export default function Status({ value }) {
  if (!value) return <Missing>confirm status</Missing>;
  return <span className={`status status-${value.toLowerCase().replace(/ /g, '-')}`}>{value}</span>;
}
