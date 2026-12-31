import { useEffect, useState } from "react";
import {
  MdPeople,
  MdFemale,
  MdMale,
  MdCreditCard,
  MdCurrencyRupee,
  MdCameraAlt,
  MdFingerprint,
} from "react-icons/md";

import StatCard from "../../components/ui/StatCard";
import PageHeader from "../../components/common/PageHeader";
import SearchBar from "../../components/ui/SearchBar";
import QuickActions from "./QuickActions";
import RecentActivity from "./RecentActivity";
import axiosInstance from "../../api/axios";

const formatLakhs = (amount) => `₹${(amount / 100000).toFixed(1)}L`;
const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsRes, activityRes] = await Promise.all([
          axiosInstance.get("/dashboard/stats"),
          axiosInstance.get("/dashboard/recent-activity"),
        ]);
        setStats(statsRes.data.data);
        setActivities(activityRes.data.data);
      } catch (err) {
        console.error("Failed to load dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  // Debounced search
  useEffect(() => {
    if (!search.trim()) {
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await axiosInstance.get("/dashboard/search", {
          params: { q: search },
        });
        setSearchResults(res.data.data);
      } catch (err) {
        console.error("Search failed:", err);
        setSearchResults(null);
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearch(value);
    if (!value.trim()) {
      setSearchResults(null);
      setSearching(false);
    } else {
      setSearching(true);
    }
  };

  if (loading) {
    return <p className="p-5 text-sm text-gray-400">Loading dashboard...</p>;
  }

  return (
    <>
      <PageHeader title="Dashboard" description="Welcome back" />

      {/* Search bar hidden per client request — keep code for potential future re-enable */}
      {false && (
        <div className="relative mb-5">
          <SearchBar value={search} onChange={handleSearchChange} />

          {search.trim() && (
            <div className="absolute z-10 mt-2 w-full rounded-xl border bg-white p-3 shadow-lg">
              {searching && (
                <p className="text-sm text-gray-400">Searching...</p>
              )}

              {!searching && searchResults && (
                <>
                  {searchResults.users?.length === 0 &&
                    searchResults.complaints?.length === 0 && (
                      <p className="text-sm text-gray-400">No results found</p>
                    )}

                  {searchResults.users?.length > 0 && (
                    <div className="mb-2">
                      <p className="mb-1 text-xs font-semibold text-gray-400">
                        Users
                      </p>
                      {searchResults.users.map((u) => (
                        <div
                          key={u._id}
                          className="rounded-lg p-2 text-sm hover:bg-gray-50"
                        >
                          {u.email || u.mobile}
                        </div>
                      ))}
                    </div>
                  )}

                  {searchResults.complaints?.length > 0 && (
                    <div>
                      <p className="mb-1 text-xs font-semibold text-gray-400">
                        Complaints
                      </p>
                      {searchResults.complaints.map((c) => (
                        <div
                          key={c._id}
                          className="rounded-lg p-2 text-sm hover:bg-gray-50"
                        >
                          {c.description}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      <h3 className="mb-3 mt-5 text-lg font-semibold">Overview</h3>
      <div className="grid gap-18 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <StatCard
          title="Total Users"
          value={stats?.totalUsers?.toLocaleString() || 0}
          icon={MdPeople}
          color="blue"
        />
        <StatCard
          title="Total Brides"
          value={stats?.totalBrides || 0}
          icon={MdFemale}
          color="green"
        />
        <StatCard
          title="Total Grooms"
          value={stats?.totalGrooms || 0}
          icon={MdMale}
          color="orange"
        />
        <StatCard
          title="Active Memberships"
          value={stats?.activeMemberships || 0}
          icon={MdCreditCard}
          color="green"
        />
        <StatCard
          title="Subscription Revenue"
          value={formatLakhs(stats?.subscriptionRevenue || 0)}
          icon={MdCurrencyRupee}
          color="purple"
        />
        <StatCard
          title="Photo Verification Attempts"
          value={stats?.photoVerificationAttempts?.toLocaleString() || 0}
          icon={MdCameraAlt}
          color="blue"
        />
        <StatCard
          title="Aadhaar Verification Attempts"
          value={stats?.aadhaarVerificationAttempts?.toLocaleString() || 0}
          icon={MdFingerprint}
          color="purple"
        />
      </div>

      <QuickActions />
      <RecentActivity activities={activities} />
    </>
  );
};

export default Dashboard;
