import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  filterFns,
  globalFilteringFeature,
  rowSelectionFeature,
  tableFeatures,
} from "@tanstack/react-table";
export const tableTwoFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSelectionFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns,
});
export const columnHelper = createColumnHelper();
export const tableTwoGlobalFilterFn = (row, _columnId, filterValue) => {
  const query =
    typeof filterValue === "string" ? filterValue.trim().toLowerCase() : "";
  if (!query) return true;
  const { dealId, user, productName } = row.original;
  return (
    dealId.toLowerCase().includes(query) ||
    user.name.toLowerCase().includes(query) ||
    user.email.toLowerCase().includes(query) ||
    productName.toLowerCase().includes(query)
  );
};
export const tableTwoColumns = columnHelper.columns([
  columnHelper.accessor("dealId", { id: "dealId" }),
  columnHelper.accessor((row) => `${row.user.name} ${row.user.email}`, {
    id: "customer",
  }),
  columnHelper.accessor("productName", { id: "productName" }),
  columnHelper.accessor("dealValue", { id: "dealValue" }),
  columnHelper.accessor("closeDate", { id: "closeDate" }),
  columnHelper.accessor("status", { id: "status", filterFn: "equals" }),
]);
export const statusBadgeConfig = {
  complete: { label: "Complete", color: "success" },
  pending: { label: "Pending", color: "warning" },
  cancel: { label: "Cancel", color: "error" },
};
