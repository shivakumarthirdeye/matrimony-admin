import { useState } from "react";
import toast from "react-hot-toast";
import { FiEye, FiEyeOff, FiLock, FiSave, FiUser } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";

import Button from "../../../components/ui/Button";
import { updatePortalProfile } from "../../auth/authSlice";

const roleLabel = {
  ADMIN: "Admin",
  RELATIONSHIP_MANAGER: "Relationship Manager",
  SALES_CONSULTANT: "Business Development Manager (BDM)",
  BUSINESS_ASSOCIATE: "Business Associate",
};

const passwordInitialState = {
  currentPassword: "",
  newPassword: "",
};

const passwordVisibilityInitialState = {
  currentPassword: false,
  newPassword: false,
};

const getProfileForm = (user) => ({
  name: user?.name || "",
  email: user?.email || "",
  phone: user?.phone || "",
});

const getErrorMessage = (error, fallback) =>
  error?.message ||
  error?.response?.data?.message ||
  error?.data?.message ||
  fallback;

const baseInputClass =
  "h-11 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:bg-slate-50 disabled:text-slate-500";

const errorInputClass = "border-red-300 focus:border-red-500 focus:ring-red-100";
const normalInputClass = "border-slate-200";

const TextField = ({ label, error, className = "", ...props }) => (
  <label className={`block ${className}`}>
    <span className="mb-1 block text-sm font-medium text-slate-700">
      {label}
    </span>
    <input
      className={`${baseInputClass} ${error ? errorInputClass : normalInputClass}`}
      {...props}
    />
    {error ? <p className="mt-1 text-xs text-red-500">{error}</p> : null}
  </label>
);

const PasswordField = ({
  label,
  name,
  value,
  visible,
  onChange,
  onToggleVisibility,
  error,
  autoComplete,
}) => (
  <label className="block">
    <span className="mb-1 block text-sm font-medium text-slate-700">
      {label}
    </span>
    <div className="relative">
      <input
        className={`${baseInputClass} ${error ? errorInputClass : normalInputClass} pr-11`}
        type={visible ? "text" : "password"}
        name={name}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
      />
      <button
        type="button"
        aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        aria-pressed={visible}
        title={visible ? "Hide password" : "Show password"}
        onClick={onToggleVisibility}
        className="absolute inset-y-0 right-3 flex items-center text-slate-500 transition hover:text-red-500 focus:outline-none"
      >
        {visible ? <FiEyeOff size={19} /> : <FiEye size={19} />}
      </button>
    </div>
    {error ? <p className="mt-1 text-xs text-red-500">{error}</p> : null}
  </label>
);

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [profileForm, setProfileForm] = useState(() => getProfileForm(user));
  const [profileErrors, setProfileErrors] = useState({});
  const [passwordForm, setPasswordForm] = useState(passwordInitialState);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordVisible, setPasswordVisible] = useState(passwordVisibilityInitialState);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Admin and RM change their own password; BDM / Associate passwords are
  // reset by the Super Admin.
  const canChangePassword = user?.role === "ADMIN" || user?.role === "RELATIONSHIP_MANAGER";
  // Email and phone on an RM/BDM account are managed by Admin, so they are
  // shown read-only here.
  const canEditContact = user?.role === "ADMIN";
  const initial = (user?.name || "Portal User").charAt(0).toUpperCase();
  const role = roleLabel[user?.role] || user?.role || "-";

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfileForm((current) => ({
      ...current,
      [name]: value,
    }));
    setProfileErrors((current) => ({
      ...current,
      [name]: "",
    }));
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordForm((current) => ({
      ...current,
      [name]: value,
    }));
    setPasswordErrors((current) => ({
      ...current,
      [name]: "",
    }));
  };

  const validateProfileForm = () => {
    const errors = {};
    const email = profileForm.email.trim();

    if (!profileForm.name.trim()) {
      errors.name = "Name is required";
    }

    if (!email) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Enter a valid email address";
    }

    if (!profileForm.phone.trim()) {
      errors.phone = "Phone number is required";
    }

    setProfileErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePasswordForm = () => {
    const errors = {};

    if (!passwordForm.currentPassword) {
      errors.currentPassword = "Current password is required";
    }

    if (!passwordForm.newPassword) {
      errors.newPassword = "New password is required";
    } else if (passwordForm.newPassword.length < 6) {
      errors.newPassword = "New password must be at least 6 characters";
    }

    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    if (savingProfile || !validateProfileForm()) return;

    setSavingProfile(true);
    try {
      await dispatch(updatePortalProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim().toLowerCase(),
        phone: profileForm.phone.trim(),
      })).unwrap();
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update profile"));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    if (savingPassword || !validatePasswordForm()) return;

    setSavingPassword(true);
    try {
      await dispatch(updatePortalProfile({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      })).unwrap();
      setPasswordForm(passwordInitialState);
      setPasswordErrors({});
      setPasswordVisible(passwordVisibilityInitialState);
      toast.success("Password updated successfully");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update password"));
    } finally {
      setSavingPassword(false);
    }
  };

  const resetProfileForm = () => {
    setProfileForm(getProfileForm(user));
    setProfileErrors({});
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
          <p className="mt-1 text-sm text-slate-500">Portal account settings</p>
        </div>
      </div>

      <div
        className={`grid gap-6 ${
          canChangePassword
            ? "xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]"
            : "xl:grid-cols-1"
        }`}
      >
        <form
          onSubmit={handleProfileSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-red-50 text-xl font-bold text-red-500">
              {initial}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-slate-900">Account Details</h2>
              <p className="truncate text-sm text-slate-500">{user?.email || "-"}</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              label="Name"
              name="name"
              value={profileForm.name}
              onChange={handleProfileChange}
              error={profileErrors.name}
              autoComplete="name"
            />
            <TextField
              label="Email"
              type="email"
              name="email"
              value={profileForm.email}
              onChange={handleProfileChange}
              error={profileErrors.email}
              autoComplete="email"
              disabled={!canEditContact}
              title={canEditContact ? undefined : "Contact your admin to change this"}
            />
            <TextField
              label="Phone"
              name="phone"
              value={profileForm.phone}
              onChange={handleProfileChange}
              error={profileErrors.phone}
              autoComplete="tel"
              disabled={!canEditContact}
              title={canEditContact ? undefined : "Contact your admin to change this"}
            />

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">
                Role
              </span>
              <div className="flex h-11 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-600">
                {role}
              </div>
            </label>

            {user?.employeeCode ? (
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-slate-700">
                  {user?.role === "BUSINESS_ASSOCIATE" ? "Associate ID" : "Employee ID"}
                </span>
                <div className="flex h-11 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-600">
                  {user.employeeCode}
                </div>
              </label>
            ) : null}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={resetProfileForm}
              disabled={savingProfile}
            >
              Reset
            </Button>
            <Button type="submit" className="gap-2" disabled={savingProfile}>
              <FiSave />
              {savingProfile ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>

        {canChangePassword ? (
        <form
          onSubmit={handlePasswordSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <FiLock size={20} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Password</h2>
              <p className="text-sm text-slate-500">Change portal login password</p>
            </div>
          </div>

          <div className="space-y-4">
            <PasswordField
              label="Current Password"
              name="currentPassword"
              value={passwordForm.currentPassword}
              visible={passwordVisible.currentPassword}
              onChange={handlePasswordChange}
              onToggleVisibility={() =>
                setPasswordVisible((current) => ({
                  ...current,
                  currentPassword: !current.currentPassword,
                }))
              }
              error={passwordErrors.currentPassword}
              autoComplete="current-password"
            />

            <PasswordField
              label="New Password"
              name="newPassword"
              value={passwordForm.newPassword}
              visible={passwordVisible.newPassword}
              onChange={handlePasswordChange}
              onToggleVisibility={() =>
                setPasswordVisible((current) => ({
                  ...current,
                  newPassword: !current.newPassword,
                }))
              }
              error={passwordErrors.newPassword}
              autoComplete="new-password"
            />
          </div>

          <div className="mt-6 flex justify-end">
            <Button type="submit" className="gap-2" disabled={savingPassword}>
              <FiUser />
              {savingPassword ? "Updating..." : "Update Password"}
            </Button>
          </div>
        </form>
        ) : null}
      </div>
    </div>
  );
};

export default Profile;
