import { useAlgorithmStore } from "../../store/useAlgorithmStore";

export function AlgorithmPicker() {
  const { availableNames, selectedName, setSelected } = useAlgorithmStore();

  return (
    <select
      className="algorithm-picker"
      value={selectedName ?? ""}
      onChange={(e) => setSelected(e.target.value)}
    >
      <option value="" disabled>Select algorithm</option>
      {availableNames.map((name) => (
        <option key={name} value={name}>{name}</option>
      ))}
    </select>
  );
}