import { Outlet, useNavigate } from "react-router-dom";

function Layout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="flex h-screen">
      <aside className="w-64 bg-gray-900 text-white flex flex-col p-4">
        <h2 className="text-xl font-bold mb-8">LifeOS</h2>
        <nav className="flex flex-col gap-2">
          <a href="/dashboard">Dashboard</a>
          <a href="/tasks">To Do List</a>
        </nav>
        <button
          onClick={handleLogout}
          className="mt-auto bg-gray-700 rounded px-3 py-2"
        >
          Log Out
        </button>
      </aside>
      <main className="flex-1 overflow-y-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
