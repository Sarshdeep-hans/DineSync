// Spinner shown while data is loading
const Loader = ({ text = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-12 text-slate-500">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
    <p className="mt-3 text-sm">{text}</p>
  </div>
);

export default Loader;
