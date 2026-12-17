import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import API from "../../services/api";
import DashboardLayout from "../../components/DashboardLayout";

import Card from "../../components/ui/Card";
import PageHeader from "../../components/ui/PageHeader";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import { useToast } from "../../components/ui/Toast";

import { FaTrash, FaUsers } from "react-icons/fa";

const roleTone = {
  admin: "danger",
  staff: "sky",
  student: "success",
};

const ManageUsers = () => {
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState(null);

  const [filters, setFilters] = useState({
    search: "",
    role: "",
    page: 1,
    limit: 8,
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const res = await API.get("/admin/users", { params: filters });

      setUsers(res.data.users);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
      toast("Could not load users", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const handleFilterChange = (event) => {
    setFilters({
      ...filters,
      [event.target.name]: event.target.value,
      page: 1,
    });
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    try {
      await API.delete(`/admin/user/${pendingDelete._id}`);

      toast(`Deleted ${pendingDelete.name}`);
      setPendingDelete(null);

      fetchUsers();
    } catch {
      toast("Delete failed", "error");
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / filters.limit));

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl">
        <PageHeader
          title="Manage Users"
          subtitle="Search, filter and remove platform accounts."
          actions={
            <Link to="/admin/dashboard">
              <Button variant="secondary">+ Create user</Button>
            </Link>
          }
        />

        {/* FILTERS */}

        <Card className="mb-8 p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              name="search"
              placeholder="Search by name or email..."
              value={filters.search}
              onChange={handleFilterChange}
            />

            <Select
              name="role"
              value={filters.role}
              onChange={handleFilterChange}
            >
              <option value="">All Roles</option>
              <option value="student">Student</option>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </Select>
          </div>
        </Card>

        {/* USER LIST */}

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-sky/60 px-6 py-4 dark:border-slate-800">
            <h2 className="font-semibold">Users</h2>

            <span className="text-sm text-slate-500 dark:text-slate-400">
              {total} total
            </span>
          </div>

          {loading ? (
            <div className="space-y-4 p-6">
              {[0, 1, 2, 3, 4].map((key) => (
                <div key={key} className="flex items-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-40" />
                    <Skeleton className="h-3 w-56" />
                  </div>
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              ))}
            </div>
          ) : users.length === 0 ? (
            <EmptyState
              icon={<FaUsers />}
              title="No users found"
              message="Try a different search or role filter."
            />
          ) : (
            users.map((user) => (
              <motion.div
                key={user._id}
                whileHover={{ backgroundColor: "#f8fafc" }}
                className="flex items-center justify-between gap-4 border-b border-sky/40 px-6 py-4 last:border-0 dark:border-slate-800/60"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky/50 text-sm font-bold text-navy dark:bg-slate-800 dark:text-sky">
                    {(user.name || "?").charAt(0).toUpperCase()}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate font-semibold">{user.name}</p>
                    <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <Badge tone={roleTone[user.role] || "neutral"}>
                    {user.role}
                  </Badge>

                  <button
                    onClick={() => setPendingDelete(user)}
                    className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                    aria-label={`Delete ${user.name}`}
                  >
                    <FaTrash />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </Card>

        {/* PAGINATION */}

        <div className="mt-6 flex items-center justify-center gap-4">
          <Button
            variant="secondary"
            size="sm"
            disabled={filters.page === 1}
            onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
          >
            ← Prev
          </Button>

          <span className="text-sm text-slate-500 dark:text-slate-400">
            Page {filters.page} of {totalPages}
          </span>

          <Button
            variant="secondary"
            size="sm"
            disabled={filters.page >= totalPages}
            onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
          >
            Next →
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete user?"
        message={
          pendingDelete
            ? `This will permanently delete ${pendingDelete.name} (${pendingDelete.email}).`
            : ""
        }
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </DashboardLayout>
  );
};

export default ManageUsers;
