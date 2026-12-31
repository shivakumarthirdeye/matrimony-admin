import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  MdAdd,
  MdCreditCard,
  MdEdit,
  MdGroups,
  MdOutlineDeleteForever,
} from "react-icons/md";
import { FiDownload, FiRefreshCw } from "react-icons/fi";

import axiosInstance from "../../api/axios";
import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import StatCard from "../../components/ui/StatCard";
import Pagination from "../../components/ui/Pagination";
import SearchInput from "../../components/ui/SearchInput";
import {
  createMembershipPlan,
  deleteMembershipPlan,
  exportMembershipPlans,
  getMembershipPlans,
  getMembershipBenefitCatalog,
  setMembershipPlanStatus,
  updateMembershipPlan,
} from "./membershipService";
import MembershipPlanExportModal from "./MembershipPlanExportModal";

const emptyForm = {
  planName: "",
  durationValue: "",
  durationUnit: "MONTHS",
  price: "",
  label: "",
  accessLimit: "",
  rank: "",
  benefits: {},
  isActive: true,
};

const durationLabels = {
  DAYS: "Days",
  MONTHS: "Months",
  YEARS: "Years",
};
const QUICK_FILTER_INITIALS = { isActive: "", durationUnit: "" };
const cleanParams = (params = {}) => Object.fromEntries(Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined));
const FilterSelect = ({ label, name, value, onChange, options = [] }) => (
  <label className="min-w-0">
    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</span>
    <select name={name} value={value} onChange={onChange} className="h-9 w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100">
      <option value="">All</option>
      {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </label>
);

const formatNumber = (value) => Number(value || 0).toLocaleString("en-IN");
const formatPrice = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
const GST_RATE = 18;
const getGstBreakup = (amount) => {
  const taxableAmount = Number(amount || 0);
  const taxAmount = Math.round(((taxableAmount * GST_RATE) / 100) * 100) / 100;
  return {
    taxableAmount,
    taxAmount,
    totalAmount: Math.round((taxableAmount + taxAmount) * 100) / 100,
  };
};

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

// Kept in sync with the mobile app's plan color theme
// (MatrimonyApp/src/screens/plans/PlansScreen.tsx -> planTheme).
const planTheme = (planName = "") => {
  const n = planName.toLowerCase();
  if (n.includes("gold")) return "#C99700";
  if (n.includes("silver")) return "#B4B4B4";
  if (n.includes("bronze")) return "#CD7F32";
  if (n.includes("platinum")) return "#3A4A5A";
  if (n.includes("diamond")) return "#2b6cb0";
  if (n.includes("star")) return "#D97706";
  return "#7A5CA6";
};

const MembershipPlans = () => {
  const [plans, setPlans] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [mode, setMode] = useState("list");
  const [editingPlan, setEditingPlan] = useState(null);
  const [deletePlan, setDeletePlan] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [sort, setSort] = useState({ sortBy: "rank", sortOrder: "asc" });
  const [benefitCatalog, setBenefitCatalog] = useState([]);
  const [quickFilters, setQuickFilters] = useState(QUICK_FILTER_INITIALS);
  const [exporting, setExporting] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  const fetchPlans = useCallback(async () => {
    const res = await getMembershipPlans({
      page: pagination.page,
      limit: pagination.limit,
      search: search.trim(),
      ...sort,
      ...cleanParams(quickFilters),
    });
    const payload = res?.data?.data || {};
    setPlans(payload.items || []);
    setPagination((current) => ({ ...current, ...(payload.pagination || {}) }));
  }, [pagination.page, pagination.limit, search, sort, quickFilters]);

  useEffect(() => {
    const loadMembershipPage = async () => {
      try {
        setLoading(true);
        const [statsRes, benefitsRes] = await Promise.all([
          axiosInstance.get("/dashboard/stats").catch(() => null),
          getMembershipBenefitCatalog(),
        ]);

        setStats(statsRes?.data?.data || null);
        setBenefitCatalog(benefitsRes?.data?.data?.benefits || []);
      } catch (error) {
        toast.error(getErrorMessage(error, "Failed to load membership plans"));
      } finally {
        setLoading(false);
      }
    };

    loadMembershipPage();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchPlans().catch((error) => toast.error(getErrorMessage(error, "Failed to load membership plans")));
    }, search ? 350 : 0);
    return () => window.clearTimeout(timer);
  }, [fetchPlans, search]);

  const startCreate = () => {
    setEditingPlan(null);
    setForm({
      ...emptyForm,
      benefits: Object.fromEntries(benefitCatalog.map(({ key }) => [key, true])),
      rank: pagination.total + 1,
    });
    setMode("create");
  };

  const startEdit = (plan) => {
    setEditingPlan(plan);
    setForm({
      ...emptyForm,
      price: plan.price ?? "",
      rank: plan.displayOrder ?? plan.rank ?? "",
      isActive: plan.isActive ?? true,
    });
    setMode("edit");
  };

  const resetForm = () => {
    setMode("list");
    setEditingPlan(null);
    setForm({
      ...emptyForm,
      benefits: {},
    });
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const validateForm = () => {
    if (editingPlan) {
      if (form.price === "" || Number(form.price) <= 0) return "Plan price must be greater than zero";
      if (!Number.isInteger(Number(form.rank)) || Number(form.rank) <= 0) return "Display order must be a positive whole number";
      return "";
    }
    if (!form.planName.trim()) return "Plan name is required";
    if (Number(form.durationValue) <= 0) return "Plan duration is required";
    if (form.price === "" || Number(form.price) <= 0) return "Plan price must be greater than zero";
    if (Number(form.accessLimit) <= 0) return "Profile unlocks are required";
    if (Number(form.rank) <= 0) return "Display order is required";
    return "";
  };

  const buildPayload = () => editingPlan ? { price: Number(form.price), displayOrder: Number(form.rank) } : ({
    planName: form.planName.trim(),
    duration: {
      value: Number(form.durationValue),
      unit: form.durationUnit,
    },
    price: Number(form.price),
    currency: "INR",
    label: form.label.trim(),
    accessLimit: Number(form.accessLimit),
    rank: Number(form.rank),
    benefits: form.benefits,
    isActive: form.isActive,
  });

  const handleBenefitChange = (event) => {
    const { name, checked } = event.target;
    setForm((current) => ({
      ...current,
      benefits: { ...current.benefits, [name]: checked },
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    try {
      setSaving(true);
      const payload = buildPayload();

      if (editingPlan?._id) {
        await updateMembershipPlan(editingPlan._id, payload);
        if (Boolean(form.isActive) !== Boolean(editingPlan.isActive)) {
          await setMembershipPlanStatus(editingPlan._id, form.isActive);
        }
        toast.success("Membership plan updated successfully");
      } else {
        await createMembershipPlan(payload);
        toast.success("Membership plan created successfully");
      }

      await fetchPlans();
      resetForm();
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to save membership plan"));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletePlan?._id) return;

    try {
      setDeleteLoading(true);
      await deleteMembershipPlan(deletePlan._id);
      toast.success("Membership plan deleted successfully");
      setDeletePlan(null);
      await fetchPlans();
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to delete membership plan"));
    } finally {
      setDeleteLoading(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setQuickFilters(QUICK_FILTER_INITIALS);
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const handleExport = async (filters) => {
    try {
      setExporting(true);
      const { blob, filename } = await exportMembershipPlans(cleanParams(filters));
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setShowExportModal(false);
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to export membership plans"));
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <p className="p-5 text-sm text-gray-400">Loading membership plans...</p>;
  }

  const showForm = mode === "create" || mode === "edit";

  return (
    <>
      <PageHeader
        title="Membership Management"
        description="Manage membership plans"
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Active Users"
          value={formatNumber(stats?.totalUsers)}
          icon={MdGroups}
          color="blue"
        />
        <StatCard
          title="Total Membership Users"
          value={formatNumber(stats?.activeMemberships)}
          icon={MdCreditCard}
          color="green"
        />
      </div>

      <div className="mt-10 flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-900">
          {showForm
            ? mode === "edit"
              ? "Edit Existing plan"
              : "Create New plan"
            : "Membership Plans"}
        </h2>

        {!showForm && (
          <Button onClick={startCreate} className="gap-2 px-5 py-3">
            <MdAdd size={20} />
            Create New Plan
          </Button>
        )}
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="mt-5 rounded-xl border bg-white p-6 shadow-sm"
        >
          {mode === "edit" ? (
            <p className="mb-5 text-sm text-slate-500">
              Plan configuration is locked after creation. Only price, display order, and status can be changed.
            </p>
          ) : null}
          <div className={`grid gap-5 ${mode === "create" ? "lg:grid-cols-3" : "max-w-xl"}`}>
            {mode === "create" ? <>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                Plan Name <span className="text-red-500">*</span>
              </label>
              <input
                name="planName"
                value={form.planName}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium outline-none focus:border-red-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                Plan Duration<span className="text-red-500">*</span>
              </label>
              <div className="flex rounded-lg border border-gray-200 bg-gray-50 focus-within:border-red-500">
                <input
                  name="durationValue"
                  type="number"
                  min="1"
                  value={form.durationValue}
                  onChange={handleChange}
                  className="min-w-0 flex-1 rounded-l-lg bg-transparent px-4 py-3 text-sm font-medium outline-none"
                />
                <select
                  name="durationUnit"
                  value={form.durationUnit}
                  onChange={handleChange}
                  className="rounded-r-lg bg-transparent px-3 py-3 text-sm font-medium outline-none"
                >
                  <option value="DAYS">Days</option>
                  <option value="MONTHS">Month</option>
                  <option value="YEARS">Years</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                Add Label <span className="font-normal text-red-500">(Optional)</span>
              </label>
              <input
                name="label"
                value={form.label}
                onChange={handleChange}
                placeholder="Diwali Special"
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium outline-none focus:border-red-500"
              />
            </div>
            </> : null}

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                Enter Plan Base Price <span className="text-red-500">*</span>
              </label>
              <input
                name="price"
                type="number"
                min="1"
                value={form.price}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium outline-none focus:border-red-500"
              />
            </div>

            {mode === "edit" ? (
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Display Order <span className="text-red-500">*</span>
                </label>
                <input
                  name="rank"
                  type="number"
                  min="1"
                  step="1"
                  value={form.rank}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium outline-none focus:border-red-500"
                />
              </div>
            ) : null}

            {mode === "create" ? <>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                Profile Unlocks <span className="text-red-500">*</span>
              </label>
              <input
                name="accessLimit"
                type="number"
                min="1"
                value={form.accessLimit}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium outline-none focus:border-red-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                Display Order <span className="text-red-500">*</span>
              </label>
              <input
                name="rank"
                type="number"
                min="1"
                value={form.rank}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium outline-none focus:border-red-500"
              />
            </div>
            </> : null}
          </div>

          {mode === "create" ? (
            <fieldset className="mt-8">
              <legend className="text-sm font-semibold text-slate-700">Select Benefits</legend>
              <p className="mt-1 text-xs text-slate-500">All benefits are selected automatically. Uncheck any benefit that is not included in this plan.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {benefitCatalog.map((benefit) => (
                  <label key={benefit.key} className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      name={benefit.key}
                      checked={Boolean(form.benefits[benefit.key])}
                      onChange={handleBenefitChange}
                      className="h-5 w-5 accent-blue-500"
                    />
                    {benefit.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-700">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                className="h-5 w-5 accent-red-500"
              />
              Active plan
            </label>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : editingPlan ? "Update Plan" : "Save Plan"}
              </Button>
            </div>
          </div>
        </form>
      ) : (
        <>
                {false && (
        <div className="mt-5 rounded-lg border border-slate-200 bg-white px-3 py-3 shadow-sm">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-end">
            <div className="min-w-0 xl:w-72 xl:flex-none">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Search</span>
              <SearchInput value={search} onChange={(event) => { setSearch(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} placeholder="Plan or label" size="sm" className="text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100" />
            </div>
            <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 md:grid-cols-4">
              <FilterSelect label="Status" name="isActive" value={quickFilters.isActive} onChange={(event) => { setQuickFilters((current) => ({ ...current, isActive: event.target.value })); setPagination((current) => ({ ...current, page: 1 })); }} options={[{ label: "Active", value: "true" }, { label: "Inactive", value: "false" }]} />
              <FilterSelect label="Duration" name="durationUnit" value={quickFilters.durationUnit} onChange={(event) => { setQuickFilters((current) => ({ ...current, durationUnit: event.target.value })); setPagination((current) => ({ ...current, page: 1 })); }} options={[{ label: "Days", value: "DAYS" }, { label: "Months", value: "MONTHS" }, { label: "Years", value: "YEARS" }]} />
              <label className="min-w-0">
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Sort</span>
                <select
                  value={`${sort.sortBy}:${sort.sortOrder}`}
                  onChange={(event) => {
                    const [sortBy, sortOrder] = event.target.value.split(":");
                    setSort({ sortBy, sortOrder });
                    setPagination((current) => ({ ...current, page: 1 }));
                  }}
                  className="h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none"
                >
                  <option value="rank:asc">Display order</option>
                  <option value="planName:asc">Name A-Z</option>
                  <option value="planName:desc">Name Z-A</option>
                  <option value="price:asc">Price low-high</option>
                  <option value="price:desc">Price high-low</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-none">
              <Button type="button" variant="secondary" onClick={resetFilters} className="h-9 gap-1.5 rounded-md px-3 text-xs"><FiRefreshCw /> Reset</Button>
              <Button type="button" onClick={() => setShowExportModal(true)} className="h-9 gap-1.5 rounded-md px-3 text-xs"><FiDownload /> Export</Button>
            </div>
          </div>
        </div>
        )}
        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          {plans.length === 0 ? (
            <div className="rounded-xl border bg-white p-8 text-center text-sm text-gray-400 lg:col-span-3">
              No membership plans yet
            </div>
          ) : (
            plans.map((plan) => {
              const gstBreakup = getGstBreakup(plan.price);
              return (
              <article
                key={plan._id}
                className="rounded-xl border bg-white p-4 shadow-sm"
                style={{ borderTop: `4px solid ${planTheme(plan.planName)}` }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {plan.planName}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {plan.duration?.value} {durationLabels[plan.duration?.unit] || "Months"}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      title="Edit plan"
                      onClick={() => startEdit(plan)}
                      className="rounded-md p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                    >
                      <MdEdit size={20} />
                    </button>
                    <button
                      type="button"
                      title="Delete plan"
                      onClick={() => setDeletePlan(plan)}
                      className="rounded-md p-1 text-gray-500 hover:bg-red-50 hover:text-red-600"
                    >
                      <MdOutlineDeleteForever size={20} />
                    </button>
                  </div>
                </div>

                {plan.label && (
                  <span className="mt-4 inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-500">
                    {plan.label}
                  </span>
                )}

                <p className="mt-5 text-2xl font-bold text-slate-950">
                  {formatPrice(plan.price)}
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-500">
                  + 18% GST {formatPrice(gstBreakup.taxAmount)}
                </p>
                <p className="mt-1 text-base font-bold text-slate-900">
                  User pays {formatPrice(gstBreakup.totalAmount)}
                </p>

                <ul className="mt-4 space-y-2 text-sm font-medium text-slate-600">
                  {benefitCatalog
                    .filter(({ key }) => Boolean(plan.benefits?.[key]))
                    .map((benefit) => (
                      <li key={benefit.key} className="flex items-center gap-3">
                        <span className="h-2 w-2 rounded-full bg-red-500" />
                        {benefit.label}
                      </li>
                    ))}
                  <li className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-red-500" />
                    {formatNumber(plan.accessLimit)} profile unlocks
                  </li>
                </ul>

                <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs font-semibold">
                  <span className="text-slate-500">Order #{plan.displayOrder ?? plan.rank}</span>
                  <span
                    className={`rounded-full px-3 py-1 ${
                      plan.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {plan.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </article>
              );
            })
          )}
        </div>
        <Pagination
          {...pagination}
          onPageChange={(page) => setPagination((current) => ({ ...current, page }))}
          onLimitChange={(limit) => setPagination((current) => ({ ...current, page: 1, limit }))}
        />
        </>
      )}

      {deletePlan && (
        <Modal open={Boolean(deletePlan)} onClose={() => setDeletePlan(null)}>
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Confirm Delete
            </h2>
            <p className="text-gray-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-900">
                {deletePlan.planName}
              </span>
              ?
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setDeletePlan(null)}
                disabled={deleteLoading}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleConfirmDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {showExportModal && (
        <MembershipPlanExportModal open={showExportModal} onClose={() => setShowExportModal(false)} onExport={handleExport} exporting={exporting} quickFilters={quickFilters} search={search} />
      )}
    </>
  );
};

export default MembershipPlans;
