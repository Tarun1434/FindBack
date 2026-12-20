const LoadingState = ({ label = 'Loading items...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3" role="status">
      <div className="w-9 h-9 border-3 border-slate-200 border-t-blue-900 rounded-full animate-spin" />
      <p className="text-sm text-slate-600">{label}</p>
    </div>
  );
};

export default LoadingState;
