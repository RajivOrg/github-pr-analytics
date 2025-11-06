import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";

interface DateRangeFilterProps {
  onRangeChange?: (range: { from: Date; to: Date }) => void;
}

export default function DateRangeFilter({ onRangeChange }: DateRangeFilterProps) {
  const [selectedRange, setSelectedRange] = useState<string>("Last 30 days");
  const [customDate, setCustomDate] = useState<Date>();
  const [open, setOpen] = useState(false);

  const presets = ["Last 7 days", "Last 30 days", "Last 90 days"];

  const handlePresetClick = (preset: string) => {
    setSelectedRange(preset);
    setOpen(false);
    console.log('Date range changed to:', preset);
  };

  return (
    <div className="flex items-center gap-2">
      <Calendar className="h-4 w-4 text-muted-foreground" />
      <div className="flex gap-2">
        {presets.map((preset) => (
          <Button
            key={preset}
            variant={selectedRange === preset ? "secondary" : "ghost"}
            size="sm"
            onClick={() => handlePresetClick(preset)}
            data-testid={`button-daterange-${preset.toLowerCase().replace(/\s/g, '-')}`}
          >
            {preset}
          </Button>
        ))}
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" data-testid="button-custom-date">
              Custom
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <CalendarComponent
              mode="single"
              selected={customDate}
              onSelect={(date) => {
                setCustomDate(date);
                if (date) {
                  setSelectedRange(format(date, "MMM dd, yyyy"));
                  console.log('Custom date selected:', date);
                }
                setOpen(false);
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
