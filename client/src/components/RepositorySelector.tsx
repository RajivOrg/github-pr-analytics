import { useState } from "react";
import { Check, ChevronsUpDown, Folder } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useQuery } from "@tanstack/react-query";
import { fetchRepositories, type Repository } from "@/lib/api";

interface RepositorySelectorProps {
  value?: Repository;
  onSelect?: (repo: Repository) => void;
}

export default function RepositorySelector({ value, onSelect }: RepositorySelectorProps) {
  const [open, setOpen] = useState(false);
  
  const { data: repositories = [], isLoading } = useQuery({
    queryKey: ["/api/repositories"],
    queryFn: fetchRepositories,
  });

  const handleSelect = (repo: Repository) => {
    setOpen(false);
    onSelect?.(repo);
    console.log('Repository selected:', repo);
  };

  const displayValue = value 
    ? `${value.owner}/${value.name}` 
    : repositories.length > 0 
      ? "Select repository..." 
      : "Loading...";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          role="combobox"
          aria-expanded={open}
          className="justify-between font-mono text-sm"
          data-testid="button-repository-selector"
          disabled={isLoading || repositories.length === 0}
        >
          <div className="flex items-center gap-2">
            <Folder className="h-4 w-4" />
            {displayValue}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0">
        <Command>
          <CommandInput placeholder="Search repositories..." />
          <CommandList>
            <CommandEmpty>No repository found.</CommandEmpty>
            <CommandGroup>
              {repositories.map((repo) => (
                <CommandItem
                  key={repo.fullName}
                  value={repo.fullName}
                  onSelect={() => handleSelect(repo)}
                  data-testid={`item-repo-${repo.name}`}
                >
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      value?.fullName === repo.fullName ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <span className="font-mono text-sm">{repo.owner}/{repo.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
