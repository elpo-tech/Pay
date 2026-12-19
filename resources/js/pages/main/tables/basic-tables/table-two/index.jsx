import { Card } from "@/components/ui/card";
import { cn } from "@/utils";
import { useTable } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import CardHeader from "./card-header";
import { recentOrdersData } from "./data";
import OrdersTable from "./orders-table";
import {
  tableTwoColumns,
  tableTwoFeatures,
  tableTwoGlobalFilterFn,
} from "./utils";
export default function TableTwo({ data = recentOrdersData, className } = {}) {
  const [orders, setOrders] = useState(data);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [rowSelection, setRowSelection] = useState({
    1: true,
  });
  const columnFilters = useMemo(
    () =>
      statusFilter !== "all" ? [{ id: "status", value: statusFilter }] : [],
    [statusFilter],
  );
  const table = useTable({
    features: tableTwoFeatures,
    data: orders,
    columns: tableTwoColumns,
    getRowId: (row) => row.id,
    state: {
      globalFilter: searchQuery,
      columnFilters,
      rowSelection,
    },
    onRowSelectionChange: setRowSelection,
    globalFilterFn: tableTwoGlobalFilterFn,
  });
  const handleRowSelect = (id) => {
    table.getRow(id)?.toggleSelected();
  };
  const handleDelete = (id) => {
    setOrders((prev) => prev.filter((order) => order.id !== id));
    setRowSelection((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };
  return (
    <Card
      className={cn(
        "w-full max-w-full min-w-0 gap-0 overflow-hidden rounded-2xl border border-gray-200 bg-white p-0 sm:p-0 dark:border-gray-800 dark:bg-white/3",
        className,
      )}
    >
      <CardHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />

      <OrdersTable
        table={table}
        onSelect={handleRowSelect}
        onDelete={handleDelete}
      />
    </Card>
  );
}
