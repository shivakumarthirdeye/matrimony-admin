import { useState } from "react";
import { FiEye, FiEyeOff, FiRefreshCw } from "react-icons/fi";
import Modal from "../../../components/ui/Modal.jsx";
import Button from "../../../components/ui/Button";

// Same rule as account creation on the server.
const MIN_PASSWORD_LENGTH = 6;

// Strong, easy-to-read password: no 0/O or 1/l/I look-alikes.
const generatePassword = () => {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnpqrstuvwxyz";
  const digits = "23456789";
  const symbols = "@#$%&*";
  const all = upper + lower + digits + symbols;
  const pick = (chars) => {
    const values = new Uint32Array(1);
    window.crypto.getRandomValues(values);
    return chars[values[0] % chars.length];
  };
  const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
  while (chars.length < 10) chars.push(pick(all));
  // Shuffle so the required characters aren't always first.
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const values = new Uint32Array(1);
    window.crypto.getRandomValues(values);
    const j = values[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
};

// Super Admin sets a new password for an RM / BDM. The server saves it,
// signs the user out of existing sessions and emails them the new password.
const ResetPortalPasswordModal = ({ user, roleLabel, onClose, onSubmit, loading = false }) => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  if (!user) return null;

  const handleGenerate = () => {
    const next = generatePassword();
    setPassword(next);
    setConfirmPassword(next);
    setShowPassword(true);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const value = password.trim();
    if (!value) return setError("Please enter a new password.");
    if (value !== password) return setError("Password can't start or end with a space.");
    if (value.length < MIN_PASSWORD_LENGTH) {
      return setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    }
    if (password !== confirmPassword) return setError("Passwords do not match.");
    setError("");
    try {
      await onSubmit(password);
    } catch (submitError) {
      setError(submitError?.response?.data?.message || "Failed to reset password. Please try again.");
    }
  };

  return (
    // Clicking outside must not close it and lose a half-typed password;
    // use Cancel to close.
    <Modal open={Boolean(user)} onClose={() => !loading && onClose()} closeOnBackdropClick={false}>
      <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
        <div>
          <h2 className="text-xl font-semibold">Reset Password</h2>
          <p className="mt-1 text-sm text-gray-600">
            Set a new password for <span className="font-semibold">{user.name}</span>
            {roleLabel ? ` (${roleLabel})` : ""}.
          </p>
        </div>

        <input type="password" name="fake-password" autoComplete="new-password" style={{ display: "none" }} />

        <label className="block space-y-1">
          <span className="text-sm font-medium">New password</span>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              autoComplete="new-password"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-10 text-sm outline-none focus:border-red-500"
              placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
            </button>
          </div>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium">Confirm new password</span>
          <input
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              setError("");
            }}
            autoComplete="new-password"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500"
            disabled={loading}
          />
        </label>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
        >
          <FiRefreshCw size={14} />
          Generate a strong password
        </button>

        <p className="rounded-md bg-gray-50 px-3 py-2 text-xs text-gray-600">
          The new password will be emailed to <span className="font-semibold">{user.email}</span>, and
          they will be signed out of the portal on all devices.
        </p>

        {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}

        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Reset Password
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ResetPortalPasswordModal;
