import { useEffect, useState } from "react";
import styles from "../styles/ProfileCompletionDetailsModal.module.css";
import { fetchUserProfileDetails } from '../profileCompletionService';
const ProfileCompletionDetailsModal = ({
  userId,
  onClose,
}) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

useEffect(() => {
  let ignore = false;
  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchUserProfileDetails(userId);
      if (!ignore) setUser(res?.data || res);
    } catch (requestError) {
      if (!ignore) setError(requestError.message || "Unable to load user details");
    } finally {
      if (!ignore) setLoading(false);
    }
  };

  if (userId) load();
  return () => { ignore = true; };
}, [userId]);

  // Prevent rendering empty UI
  if (!userId) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        {/* Header */}
        <div className={styles.header}>
          <h2 className={styles.title}>
            User Profile Details
          </h2>

          <button
            className={styles.closeBtn}
            onClick={onClose}
          >
            ✖
          </button>
        </div>

        {/* Body */}
        <div className={styles.body}>
          {loading && (
            <p>Loading user details...</p>
          )}

          {error && (
            <p style={{ color: "red" }}>
              {error}
            </p>
          )}

          {!loading && user && (
            <>
              <div className={styles.row}>
                <span>Name</span>
                <span>{user.name || "-"}</span>
              </div>

              <div className={styles.row}>
                <span>Email</span>
                <span>{user.email || "-"}</span>
              </div>

              <div className={styles.row}>
                <span>Phone</span>
                <span>{user.phone || "-"}</span>
              </div>

              <div className={styles.row}>
                <span>Completion</span>
                <span>
                  {user.completion || 0}%
                </span>
              </div>

              <div className={styles.row}>
                <span>
                  Missing Fields
                </span>
                <span>
                  {user.missingFieldsList
                    ?.length || 0}
                </span>
              </div>

              {/* Missing fields list */}
              {user.missingFieldsList?.length >
                0 && (
                <>
                  <h4
                    style={{
                      marginTop: "15px",
                    }}
                  >
                    Missing Fields
                  </h4>

                  <ul>
                    {user.missingFieldsList.map(
                      (field) => (
                        <li key={field}>
                          {field}
                        </li>
                      )
                    )}
                  </ul>
                </>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <button
            className={styles.closeActionBtn}
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileCompletionDetailsModal;
