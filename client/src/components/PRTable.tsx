import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface TeamMember {
  name: string;
  avatar?: string;
  prsOpened: number;
  avgTimeToReview: string;
  avgCompletionTime: string;
  linesChanged: number;
}

interface PRTableProps {
  data: TeamMember[];
}

type SortField = keyof TeamMember;

export default function PRTable({ data }: PRTableProps) {
  const [sortField, setSortField] = useState<SortField>("prsOpened");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
    console.log(`Sorting by ${field} ${sortDirection === "asc" ? "desc" : "asc"}`);
  };

  const sortedData = [...data].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    
    if (typeof aVal === "number" && typeof bVal === "number") {
      return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
    }
    
    return 0;
  });

  return (
    <div className="rounded-md border" data-testid="table-pr-performance">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Team Member</TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSort("prsOpened")}
                className="h-8 px-2"
                data-testid="button-sort-prs"
              >
                PRs Opened
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
            <TableHead>Avg Time to Review</TableHead>
            <TableHead>Avg Completion Time</TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSort("linesChanged")}
                className="h-8 px-2"
                data-testid="button-sort-lines"
              >
                Lines Changed
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedData.map((member, index) => (
            <TableRow key={index} data-testid={`row-team-member-${index}`}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={member.avatar} />
                    <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{member.name}</span>
                </div>
              </TableCell>
              <TableCell className="font-semibold">{member.prsOpened}</TableCell>
              <TableCell className="text-muted-foreground">{member.avgTimeToReview}</TableCell>
              <TableCell className="text-muted-foreground">{member.avgCompletionTime}</TableCell>
              <TableCell className="font-mono text-sm">{member.linesChanged.toLocaleString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
