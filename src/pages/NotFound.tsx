import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen bg-surface flex flex-col items-center justify-center px-6 gap-5 text-center">
      <span className="text-6xl font-black text-brand-600">404</span>
      <div className="flex flex-col gap-1">
        <h1 className="text-lg font-bold text-gray-900">Page not found</h1>
        <p className="text-xs text-gray-500">This route doesn't exist yet.</p>
      </div>
      <button
        type="button"
        onClick={() => navigate("/")}
        className="px-6 py-3 rounded-full bg-ink text-white text-sm font-semibold
           hover:bg-black
          active:scale-[0.97] transition-all duration-150"
      >
        Go home
      </button>
    </main>
  );
};

export default NotFound;
