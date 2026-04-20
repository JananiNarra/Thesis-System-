export default function StatusBadge({ status }) {
  const colors = {
    DRAFT: "bg-gray-500",
    SUBMITTED: "bg-blue-500",
    UNDER_REVIEW: "bg-yellow-500",
    APPROVED: "bg-green-600",
    REJECTED: "bg-red-500",
  };

  return (
    <span className={`text-white px-3 py-1 rounded ${colors[status]}`}>
      {status}
    </span>
  );
}