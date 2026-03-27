interface Props {
  currentWeight: number;
  otherTasksSum: number;
}

export default function WeightHint({ currentWeight, otherTasksSum }: Props) {
  const total = otherTasksSum + currentWeight;
  const remaining = 1.0 - total;

  const color =
    remaining < 0 ? '#EF4444' : remaining < 0.1 ? '#F59E0B' : '#4B5563';

  return (
    <p className="mt-1 text-xs" style={{ color }}>
      Зайнято: {total.toFixed(2)} / 1.00 — залишилось: {remaining.toFixed(2)}
    </p>
  );
}
