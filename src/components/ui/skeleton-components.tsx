import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SkeletonCardProps {
  className?: string;
  lines?: number;
  showHeader?: boolean;
  showAvatar?: boolean;
  showBadge?: boolean;
}

export const SkeletonCard = ({ 
  className, 
  lines = 3, 
  showHeader = true, 
  showAvatar = false,
  showBadge = false 
}: SkeletonCardProps) => {
  return (
    <Card className={cn("overflow-hidden", className)}>
      {showHeader && (
        <CardHeader className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {showAvatar && (
                <Skeleton className="h-10 w-10 rounded-full skeleton-shimmer" />
              )}
              <div className="space-y-2">
                <Skeleton className="h-5 w-32 skeleton-shimmer" />
                <Skeleton className="h-3 w-24 skeleton-shimmer" />
              </div>
            </div>
            {showBadge && (
              <Skeleton className="h-6 w-16 rounded-full skeleton-shimmer" />
            )}
          </div>
        </CardHeader>
      )}
      <CardContent className="space-y-3">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton 
            key={i} 
            className={cn(
              "h-4 skeleton-shimmer",
              i === lines - 1 ? "w-3/4" : "w-full"
            )}
            style={{ animationDelay: `${i * 0.1}s` }}
          />
        ))}
      </CardContent>
    </Card>
  );
};

interface SkeletonListItemProps {
  className?: string;
  showIcon?: boolean;
  showActions?: boolean;
}

export const SkeletonListItem = ({ 
  className, 
  showIcon = true, 
  showActions = true 
}: SkeletonListItemProps) => {
  return (
    <div className={cn(
      "flex items-center justify-between p-4 bg-muted/30 rounded-lg",
      className
    )}>
      <div className="flex items-center gap-3 flex-1">
        {showIcon && (
          <Skeleton className="h-10 w-10 rounded-lg skeleton-shimmer" />
        )}
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-1/3 skeleton-shimmer" />
          <Skeleton className="h-3 w-1/2 skeleton-shimmer" style={{ animationDelay: '0.1s' }} />
          <Skeleton className="h-3 w-1/4 skeleton-shimmer" style={{ animationDelay: '0.2s' }} />
        </div>
      </div>
      {showActions && (
        <div className="flex gap-2">
          <Skeleton className="h-8 w-8 rounded-md skeleton-shimmer" />
          <Skeleton className="h-8 w-8 rounded-md skeleton-shimmer" style={{ animationDelay: '0.1s' }} />
        </div>
      )}
    </div>
  );
};

interface SkeletonListProps {
  count?: number;
  showIcon?: boolean;
  showActions?: boolean;
  className?: string;
}

export const SkeletonList = ({ 
  count = 3, 
  showIcon = true, 
  showActions = true,
  className 
}: SkeletonListProps) => {
  return (
    <div className={cn("space-y-3", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonListItem 
          key={i} 
          showIcon={showIcon} 
          showActions={showActions}
        />
      ))}
    </div>
  );
};

export const SkeletonHealthProfile = () => {
  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-32 skeleton-shimmer" />
          <Skeleton className="h-4 w-40 skeleton-shimmer" />
        </div>
        <Skeleton className="h-4 w-64 skeleton-shimmer" />
      </CardHeader>
      <CardContent className="space-y-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="border rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded-full skeleton-shimmer" />
                <Skeleton className="h-6 w-24 rounded-full skeleton-shimmer" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-24 skeleton-shimmer" />
                <Skeleton className="h-8 w-8 rounded-md skeleton-shimmer" />
              </div>
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-20 skeleton-shimmer" />
              <Skeleton className="h-3 w-full skeleton-shimmer" />
              <Skeleton className="h-3 w-3/4 skeleton-shimmer" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-16 skeleton-shimmer" />
              <Skeleton className="h-3 w-full skeleton-shimmer" />
              <Skeleton className="h-3 w-5/6 skeleton-shimmer" />
              <Skeleton className="h-3 w-2/3 skeleton-shimmer" />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export const SkeletonMedicationList = () => {
  return (
    <Card className="card-shadow">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-5 rounded skeleton-shimmer" />
            <Skeleton className="h-6 w-48 skeleton-shimmer" />
          </div>
          <Skeleton className="h-9 w-36 rounded-md skeleton-shimmer" />
        </div>
        <Skeleton className="h-4 w-64 skeleton-shimmer mt-2" />
      </CardHeader>
      <CardContent>
        <SkeletonList count={3} showIcon={false} showActions={true} />
      </CardContent>
    </Card>
  );
};

export const SkeletonNotificationItem = () => {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/20">
      <Skeleton className="h-8 w-8 rounded-full skeleton-shimmer flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4 skeleton-shimmer" />
        <Skeleton className="h-3 w-full skeleton-shimmer" />
        <Skeleton className="h-3 w-1/3 skeleton-shimmer" />
      </div>
    </div>
  );
};

export const SkeletonNotificationList = ({ count = 3 }: { count?: number }) => {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonNotificationItem key={i} />
      ))}
    </div>
  );
};

export const SkeletonAppointmentCard = () => {
  return (
    <div className="p-4 border rounded-lg space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Skeleton className="h-10 w-10 rounded-full skeleton-shimmer" />
          <div className="space-y-1">
            <Skeleton className="h-4 w-32 skeleton-shimmer" />
            <Skeleton className="h-3 w-24 skeleton-shimmer" />
          </div>
        </div>
        <Skeleton className="h-6 w-20 rounded-full skeleton-shimmer" />
      </div>
      <div className="flex items-center gap-4">
        <Skeleton className="h-4 w-28 skeleton-shimmer" />
        <Skeleton className="h-4 w-20 skeleton-shimmer" />
      </div>
    </div>
  );
};

export const SkeletonServiceCard = () => {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="h-32 w-full skeleton-shimmer" />
      <CardContent className="p-4 space-y-2">
        <Skeleton className="h-5 w-3/4 skeleton-shimmer" />
        <Skeleton className="h-3 w-full skeleton-shimmer" />
        <Skeleton className="h-3 w-2/3 skeleton-shimmer" />
      </CardContent>
    </Card>
  );
};

export const SkeletonGrid = ({ 
  count = 4, 
  columns = 2 
}: { 
  count?: number; 
  columns?: 2 | 3 | 4;
}) => {
  const gridClasses = {
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
  };

  return (
    <div className={cn("grid gap-4", gridClasses[columns])}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonServiceCard key={i} />
      ))}
    </div>
  );
};
