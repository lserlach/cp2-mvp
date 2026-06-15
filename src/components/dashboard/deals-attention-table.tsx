import Link from "next/link";
import type { Deal } from "@/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DealStatusBadge, ProposalStatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/format";

export function DealsAttentionTable({ deals }: { deals: Deal[] }) {
  return (
    <div className="app-panel overflow-hidden">
      <div className="app-panel-header">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">Сделки, требующие внимания</h3>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Сделка</TableHead>
            <TableHead>Статус AmoCRM</TableHead>
            <TableHead>Последнее сообщение</TableHead>
            <TableHead>Следующий шаг</TableHead>
            <TableHead>Срок задачи</TableHead>
            <TableHead>Статус КП</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {deals.map((deal) => (
            <TableRow key={deal.id} className="hover:bg-[var(--accent-light)]/70">
              <TableCell>
                <Link
                  href={`/deals/${deal.id}`}
                  className="font-medium text-[var(--accent-blue)] hover:underline"
                >
                  {deal.projectName}
                </Link>
                <p className="text-xs text-[var(--text-secondary)]">{deal.clientName}</p>
              </TableCell>
              <TableCell><DealStatusBadge status={deal.status} /></TableCell>
              <TableCell className="max-w-[200px] truncate text-sm text-[var(--text-secondary)]">
                {deal.lastMessagePreview}
              </TableCell>
              <TableCell className="text-sm">{deal.nextStep}</TableCell>
              <TableCell className="text-sm">{deal.nextTaskDue ? formatDate(deal.nextTaskDue) : "—"}</TableCell>
              <TableCell className="text-sm">
                {deal.proposalStatus ? <ProposalStatusBadge status={deal.proposalStatus} /> : "—"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
