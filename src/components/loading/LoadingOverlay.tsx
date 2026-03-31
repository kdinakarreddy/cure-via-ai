import { CompactLoader } from './CompactLoader';

interface LoadingOverlayProps {
  message?: string;
  submessage?: string;
  fullScreen?: boolean;
}

export const LoadingOverlay = ({ 
  message, 
  submessage,
  fullScreen = false 
}: LoadingOverlayProps) => {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
        <CompactLoader message={message} submessage={submessage} />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-8">
      <CompactLoader message={message} submessage={submessage} />
    </div>
  );
};
