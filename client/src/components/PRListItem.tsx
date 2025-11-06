import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronRight, GitPullRequest, MessageSquare, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface PullRequest {
  title: string;
  author: {
    name: string;
    avatar?: string;
  };
  status: "merged" | "open" | "draft";
  openedAt: string;
  mergedAt?: string;
  timeToComplete?: string;
  reviewCount: number;
  filesChanged: number;
  commits?: Array<{
    message: string;
    date: string;
  }>;
}

interface PRListItemProps {
  pr: PullRequest;
}

const statusConfig = {
  merged: { label: "Merged", variant: "default" as const, color: "text-chart-2" },
  open: { label: "Open", variant: "default" as const, color: "text-chart-1" },
  draft: { label: "Draft", variant: "secondary" as const, color: "text-muted-foreground" },
};

export default function PRListItem({ pr }: PRListItemProps) {
  const [expanded, setExpanded] = useState(false);
  const status = statusConfig[pr.status];

  return (
    <Card data-testid={`card-pr-${pr.title.toLowerCase().replace(/\s/g, '-').slice(0, 20)}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <GitPullRequest className={`h-5 w-5 mt-0.5 shrink-0 ${status.color}`} />
            <div className="flex-1 min-w-0">
              <h3 className="font-medium leading-tight mb-2">{pr.title}</h3>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <Avatar className="h-5 w-5">
                    <AvatarImage src={pr.author.avatar} />
                    <AvatarFallback className="text-xs">
                      {pr.author.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm text-muted-foreground">{pr.author.name}</span>
                </div>
                <Badge variant={status.variant} className="text-xs">
                  {status.label}
                </Badge>
                <span className="text-xs text-muted-foreground font-mono">
                  Opened {pr.openedAt}
                </span>
                {pr.mergedAt && (
                  <span className="text-xs text-muted-foreground font-mono">
                    • Merged {pr.mergedAt}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {pr.timeToComplete && (
              <div className="text-right">
                <div className="text-sm font-semibold">{pr.timeToComplete}</div>
                <div className="text-xs text-muted-foreground">to complete</div>
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setExpanded(!expanded);
                console.log('PR expanded:', !expanded);
              }}
              data-testid="button-expand-pr"
            >
              {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pb-4">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <MessageSquare className="h-3 w-3" />
            <span>{pr.reviewCount} reviews</span>
          </div>
          <div className="flex items-center gap-1">
            <FileText className="h-3 w-3" />
            <span>{pr.filesChanged} files</span>
          </div>
        </div>
        {expanded && pr.commits && (
          <div className="mt-4 space-y-2 border-t pt-4">
            <h4 className="text-sm font-medium">Commit Timeline</h4>
            {pr.commits.map((commit, idx) => (
              <div key={idx} className="flex gap-3 text-sm">
                <span className="text-muted-foreground font-mono text-xs">{commit.date}</span>
                <span className="text-foreground">{commit.message}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
