import { CheckCircle, XCircle, AlertCircle, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StatusType = "success" | "error" | "warning" | "pending";

interface StatusBadgeProps {
  status: StatusType;
  text?: string;
  className?: string;
}

export function StatusBadge({ status, text, className }: StatusBadgeProps) {
  const statusConfig = {
    success: {
      icon: <CheckCircle className="h-3.5 w-3.5 mr-1" />,
      variant: "success",
      defaultText: "Success",
      color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    },
    error: {
      icon: <XCircle className="h-3.5 w-3.5 mr-1" />,
      variant: "destructive",
      defaultText: "Error",
      color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    },
    warning: {
      icon: <AlertCircle className="h-3.5 w-3.5 mr-1" />,
      variant: "warning",
      defaultText: "Warning",
      color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
    },
    pending: {
      icon: <Clock className="h-3.5 w-3.5 mr-1" />,
      variant: "outline",
      defaultText: "Pending",
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
    },
  };

  const config = statusConfig[status];

  return (
    <Badge
      className={cn(
        "flex items-center px-2 py-0.5 text-xs font-medium", 
        config.color, 
        className
      )}
    >
      {config.icon}
      {text || config.defaultText}
    </Badge>
  );
}