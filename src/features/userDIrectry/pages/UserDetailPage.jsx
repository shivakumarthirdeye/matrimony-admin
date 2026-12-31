import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiEdit2,
  FiExternalLink,
  FiTrash2,
  FiUser,
} from "react-icons/fi";
import { useSelector } from "react-redux";

import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";
import DetailCard from "../../../components/ui/DetailCard";
import DetailRow from "../../../components/ui/DetailRow";
import { LEAD_SOURCE_LABELS, PORTAL_ROLE_LABELS } from "../../../utils/portalAccess";

const ACTIVITY_LABELS = {
  CREATED: "Created",
  EDITED: "Edited",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};
const ACTIVITY_STYLES = {
  CREATED: "bg-blue-50 text-blue-700",
  EDITED: "bg-gray-100 text-gray-700",
  APPROVED: "bg-green-50 text-green-700",
  REJECTED: "bg-red-50 text-red-700",
};
const formatActivityTime = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";
import MediaLightbox from "../../../components/ui/MediaLightbox";
import GalleryPreviewGrid from "../../../components/ui/GalleryPreviewGrid";
import Modal from "../../../components/ui/Modal";

import { deleteUser, getUserById } from "../userDirectryService";

/* =========================================================
   API / MEDIA HELPERS
========================================================= */

const apiOrigin = (() => {
  const apiUrl =
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? "https://api.shubhakalyana.com/api/v1" : "");

  return apiUrl
    .replace(/\/api\/v1\/?$/, "")
    .replace(/\/$/, "");
})();

const resolveMediaUrl = (url) => {
  if (!url) return "";

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  const normalized = url
    .replace(/\\/g, "/")
    .replace(/^\/?/, "/");

  return `${apiOrigin}${normalized}`;
};

/* =========================================================
   FORMAT HELPERS
========================================================= */

const formatDate = (date) => {
  if (!date) return "-";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "-";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatHeight = (height) => {
  if (!height?.feet && !height?.inches) {
    return "-";
  }

  return `${height.feet || 0}' ${height.inches || 0}"`;
};

// The form saves years and months separately (totalExperienceYears /
// totalExperienceMonths) — there is no single `totalExperience` field.
const formatExperience = (employment) => {
  const years = employment?.totalExperienceYears;
  const months = employment?.totalExperienceMonths;

  if (!years && !months) return "-";

  const parts = [];
  if (years) parts.push(`${years} yr${years === 1 ? "" : "s"}`);
  if (months) parts.push(`${months} mo${months === 1 ? "" : "s"}`);

  return parts.join(" ");
};

const INCOME_SLAB_LABELS = {
  BELOW_3L: "Below ₹3 Lakhs",
  "3L_5L": "₹3 – ₹5 Lakhs",
  "5L_10L": "₹5 – ₹10 Lakhs",
  "10L_20L": "₹10 – ₹20 Lakhs",
  "20L_50L": "₹20 – ₹50 Lakhs",
  ABOVE_50L: "Above ₹50 Lakhs",
};

const formatIncome = (amount) => {
  if (!amount) return "-";

  // Slab codes saved by the user apps, e.g. "5L_10L".
  const slabLabel = INCOME_SLAB_LABELS[amount];
  if (slabLabel) return slabLabel;

  // The admin form saves the readable label itself ("₹5 – ₹10 Lakhs"), so any
  // non-numeric value is already display-ready -- showing it beats "Rs. NaN".
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount)) return String(amount);

  return `Rs. ${numericAmount.toLocaleString(
    "en-IN"
  )} per annum`;
};

const fullAddress = (address) => {
  if (!address) return "-";

  if (address.residenceType === "NRI") {
    return [
      address.addressLine1,
      address.addressLine2,
      address.stateOrProvince,
      address.country,
      address.postalCode,
    ]
      .filter(Boolean)
      .join(", ") || "-";
  }

  return [
    address.addressLine1,
    address.addressLine2,
    address.district,
    address.state,
    address.country,
  ]
    .filter(Boolean)
    .join(", ") || "-";
};

/* =========================================================
   GENERIC VALUE FORMATTER
========================================================= */

const valueOrDash = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "-";
  }

  if (Array.isArray(value)) {
    if (!value.length) {
      return "-";
    }

    const formatted = value
      .map((item) => {
        if (
          typeof item === "object" &&
          item !== null
        ) {
          return (
            item.casteName ||
            item.religionName ||
            item.subCasteName ||
            item.subcasteName ||
            item.name ||
            item.label ||
            item.value ||
            item._id ||
            ""
          );
        }

        return item;
      })
      .filter(Boolean);

    return formatted.length
      ? formatted.join(", ")
      : "-";
  }

  if (
    typeof value === "object" &&
    value !== null
  ) {
    return (
      value.casteName ||
      value.religionName ||
      value.subCasteName ||
      value.subcasteName ||
      value.name ||
      value.label ||
      value.value ||
      value._id ||
      "-"
    );
  }

  return value || "-";
};

/* =========================================================
   PARTNER CASTE
========================================================= */

/*
  "Any Caste" is a frontend preference and may not
  necessarily be stored as a real caste record.

  Therefore:

  []                  -> Any Caste
  undefined           -> Any Caste
  null                -> Any Caste
  "Other"             -> Any Caste
  "ANY_CASTE"         -> Any Caste
  casteName "Other"   -> Any Caste

  Actual caste:

  "Brahmin"           -> Brahmin
*/

const formatPartnerCaste = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "Any Caste";
  }

  if (
    Array.isArray(value) &&
    value.length === 0
  ) {
    return "Any Caste";
  }

  const values = Array.isArray(value)
    ? value
    : [value];

  const formatted = values
    .map((item) => {
      if (
        typeof item === "object" &&
        item !== null
      ) {
        const caste =
          item.casteName ||
          item.caste ||
          item.name ||
          item.label ||
          item.value;

        if (
          caste === "Other" ||
          caste === "ANY_CASTE"
        ) {
          return "Any Caste";
        }

        return caste || "";
      }

      if (
        item === "Other" ||
        item === "ANY_CASTE"
      ) {
        return "Any Caste";
      }

      return item || "";
    })
    .filter(Boolean);

  return formatted.length
    ? formatted.join(", ")
    : "Any Caste";
};

/* =========================================================
   PARTNER SUB-CASTE
========================================================= */

/*
  Backend/frontend values may be:

  []                  -> Any Sub-Caste
  undefined           -> Any Sub-Caste
  null                -> Any Sub-Caste
  "Other"             -> Any Sub-Caste
  "ANY_SUB_CASTE"     -> Any Sub-Caste
  "ANY_SUBCASTE"      -> Any Sub-Caste

  Actual sub-caste:

  "Madhwa"            -> Madhwa
*/

const formatPartnerSubCaste = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "Any Sub-Caste";
  }

  if (
    Array.isArray(value) &&
    value.length === 0
  ) {
    return "Any Sub-Caste";
  }

  const values = Array.isArray(value)
    ? value
    : [value];

  const formatted = values
    .map((item) => {
      if (
        typeof item === "object" &&
        item !== null
      ) {
        const subCaste =
          item.subCasteName ||
          item.subcasteName ||
          item.subCaste ||
          item.subcaste ||
          item.name ||
          item.label ||
          item.value;

        if (
          subCaste === "Other" ||
          subCaste === "ANY_SUB_CASTE" ||
          subCaste === "ANY_SUBCASTE"
        ) {
          return "Any Sub-Caste";
        }

        return subCaste || "";
      }

      if (
        item === "Other" ||
        item === "ANY_SUB_CASTE" ||
        item === "ANY_SUBCASTE"
      ) {
        return "Any Sub-Caste";
      }

      return item || "";
    })
    .filter(Boolean);

  return formatted.length
    ? formatted.join(", ")
    : "Any Sub-Caste";
};

/* =========================================================
   ERROR HELPER
========================================================= */

const getErrorMessage = (
  error,
  fallback
) => {
  return (
    error?.response?.data?.message ||
    fallback
  );
};

/* =========================================================
   MEDIA PREVIEW
========================================================= */

const MediaPreview = ({
  title,
  url,
  emptyText,
  square = false,
}) => {
  const src = resolveMediaUrl(url);
  const [open, setOpen] = useState(false);

  return (
    <div>
      <p className="mb-3 text-xs font-medium text-gray-500">
        {title}
      </p>

      {src ? (
        <>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className={`group flex items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 ${
              square
                ? "h-36 w-36"
                : "h-40 w-full"
            }`}
          >
            <img
              src={src}
              alt={title}
              className="h-full w-full object-cover transition group-hover:scale-[1.02]"
            />
          </button>

          {open && (
            <MediaLightbox
              src={src}
              title={title}
              onClose={() => setOpen(false)}
            />
          )}
        </>
      ) : (
        <div
          className={`flex items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-xs text-gray-400 ${
            square
              ? "h-36 w-36"
              : "h-40 w-full"
          }`}
        >
          {emptyText}
        </div>
      )}
    </div>
  );
};

/* =========================================================
   USER DETAIL PAGE
========================================================= */

const UserDetailPage = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] =
    useState(false);
  const [deleting, setDeleting] =
    useState(false);

  const { user: portalUser } =
    useSelector((state) => state.auth);

  const { id } = useParams();
  const navigate = useNavigate();

  const portalRole =
    portalUser?.role ||
    localStorage.getItem("role");

  // Server decides (BDM: own profiles only; Business Associate: never).
  const canDeleteUser =
    user?.access ? Boolean(user.access.canDelete) : portalRole === "ADMIN";
  const canEditUser =
    user?.access ? Boolean(user.access.canEdit) : ["ADMIN", "RELATIONSHIP_MANAGER"].includes(portalRole);
  const describePerson = (person) =>
    person
      ? `${person.name}${person.employeeCode ? ` (${person.employeeCode})` : ""}`
      : "-";

  /* =======================================================
     LOAD USER
  ======================================================= */

  useEffect(() => {
    let ignore = false;

    getUserById(id)
      .then((res) => {
        if (!ignore) {
          console.log(res.data);

          setUser(
            res?.data || res
          );
        }
      })
      .catch((error) => {
        if (!ignore) {
          toast.error(
            getErrorMessage(
              error,
              "Unable to load user profile."
            )
          );

          setUser(null);
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  /* =======================================================
     PROFILE DATA
  ======================================================= */

  const profile = user?.profile || {};
  const basic = profile.basicInfo || {};
  const address = profile.address || {};
  const family = profile.family || {};
  const education =
    profile.education || {};

  const employment =
    profile.employment || {};

  const lifestyle =
    profile.lifestyle || {};

  const about =
    profile.about || {};

  const documents =
    profile.documents || {};

  const partner =
    user?.partnerPreference ||
    user?.partnerPrefrence ||
    {};

  /* =======================================================
     FULL NAME
  ======================================================= */

  const fullName = useMemo(() => {
    const name =
      user?.fullName ||
      user?.name ||
      `${user?.firstName || basic.firstName || ""} ${
        user?.lastName ||
        basic.lastName ||
        ""
      }`.trim();

    return name || "-";
  }, [
    user,
    basic.firstName,
    basic.lastName,
  ]);

  /* =======================================================
     PROFILE PHOTO
  ======================================================= */

  const profilePhoto = profile.photos?.find(
    (photo) => photo.isProfilePhoto
  );

  const galleryPhotos = (profile.photos || [])
    .filter((photo) => !photo.isProfilePhoto)
    .map((photo) => ({ url: resolveMediaUrl(photo.url) }));

  /* =======================================================
     PARTNER PREFERENCE DISPLAY VALUES
  ======================================================= */

  const formattedPartnerCaste =
    formatPartnerCaste(
      partner.caste
    );

  const formattedPartnerSubCaste =
    formatPartnerSubCaste(
      partner.subCaste
    );

  /*
    If caste is empty because the user selected
    Any Caste, display Any Caste.

    This also covers:
      religion = ["Other"]
      caste = []
  */

  const partnerCasteDisplay =
    formattedPartnerCaste ||
    "Any Caste";

  /* =======================================================
     DELETE USER
  ======================================================= */

  const handleDeleteUser =
    async () => {
      if (!canDeleteUser) {
        toast.error(
          "Only admins can delete users."
        );

        return;
      }

      try {
        setDeleting(true);

        await deleteUser(id);

        toast.success(
          "User moved to Trash"
        );

        navigate("/user-directory", {
          replace: true,
        });
      } catch (error) {
        toast.error(
          getErrorMessage(
            error,
            "Unable to delete user."
          )
        );
      } finally {
        setDeleting(false);
      }
    };

  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm font-medium text-gray-500">
          Loading profile...
        </p>
      </div>
    );
  }

  /* =======================================================
     USER NOT FOUND
  ======================================================= */

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm font-medium text-red-500">
          User not found
        </p>
      </div>
    );
  }

  /* =======================================================
     PAGE
  ======================================================= */

  return (
    <div className="space-y-5 pb-8">

      {/* ===================================================
          HEADER
      =================================================== */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <button
          type="button"
          onClick={() =>
            navigate(
              "/user-directory"
            )
          }
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900"
        >
          <FiArrowLeft />
          Back to users
        </button>

        <div className="flex flex-wrap items-center justify-end gap-2 max-sm:justify-start">

          <Badge
            variant={
              user.user?.status === "ACTIVE"
                ? "success"
                : "warning"
            }
          >
            {user.user?.status || "-"}
          </Badge>

          <Badge
            active={
              user.user?.isMobileVerified
            }
          >
            {user.user?.isMobileVerified
              ? "Mobile verified"
              : "Mobile not verified"}
          </Badge>

          {canEditUser ? (
  
            <Button
              onClick={() =>
                navigate(
                  `/user-directory/edit/${id}`
                )
              }
              className="gap-2"
            >
              <FiEdit2 />
              Edit Profile
            </Button>

          ) : null}

          {canDeleteUser ? (
            <Button
              type="button"
              variant="danger"
              onClick={() =>
                setDeleteOpen(true)
              }
              className="gap-2"
            >
              <FiTrash2 />
              Delete User
            </Button>
          ) : null}

        </div>
      </div>

      {/* ===================================================
          PROFILE HEADER
      =================================================== */}

      <DetailCard>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-4">

            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100 text-3xl text-gray-400 max-sm:h-16 max-sm:w-16">

              {profilePhoto?.url ? (
                <img
                  src={resolveMediaUrl(
                    profilePhoto.url
                  )}
                  alt={fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <FiUser />
              )}

            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900 max-sm:text-xl">
                {fullName}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {basic.gender || "-"} | Profile for{" "}
                {basic.profileFor || "-"}
              </p>

              <p className="mt-1 text-xs text-gray-400">
                Created on{" "}
                {formatDate(
                  user.user?.createdAt
                )}
              </p>
            </div>

          </div>

          {canEditUser ? (
  
            <Button
              variant="secondary"
              onClick={() =>
                navigate(
                  `/user-directory/edit/${id}`
                )
              }
              className="gap-2"
            >
              <FiEdit2 />
              Edit
            </Button>

          ) : null}

        </div>
      </DetailCard>

      {/* ===================================================
          DETAILS GRID
      =================================================== */}

      <div className="grid gap-5 xl:grid-cols-2">

        {/* =================================================
            BASIC DETAILS
            (Was missing on this page — the same info is shown on the
            Pending Verification detail page, so this mirrors it.)
        ================================================= */}

        {/* Who listed the profile and the BDM / Associate it is credited to. */}
        {user?.leadSource ? (
          <DetailCard title="Listing Details">
            <DetailRow label="Source" value={LEAD_SOURCE_LABELS[user.leadSource] || user.leadSource} />
            <DetailRow label="Credited To" value={describePerson(user.sourcedBy)} />
            <DetailRow
              label="Entered By"
              value={user.createdBy ? describePerson(user.createdBy) : user.leadSource === "SELF" ? "Self" : "-"}
            />
          </DetailCard>
        ) : null}

        {/* Which staff member created, edited, approved or rejected it. */}
        {user?.activity?.length ? (
          <DetailCard title="Activity History">
            <ul className="space-y-3">
              {user.activity.map((entry) => (
                <li key={entry._id} className="flex flex-col gap-1 border-b border-gray-100 pb-2 last:border-0">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        ACTIVITY_STYLES[entry.action] || "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {ACTIVITY_LABELS[entry.action] || entry.action}
                    </span>
                    <span className="font-medium text-gray-900">
                      {entry.portalUserName || "-"}
                      {entry.portalUserCode ? ` (${entry.portalUserCode})` : ""}
                    </span>
                    {entry.portalUserRole ? (
                      <span className="text-xs text-gray-500">
                        {PORTAL_ROLE_LABELS[entry.portalUserRole] || entry.portalUserRole}
                      </span>
                    ) : null}
                    <span className="ml-auto text-xs text-gray-500">{formatActivityTime(entry.createdAt)}</span>
                  </div>
                  {entry.note ? <p className="text-xs text-gray-600">{entry.note}</p> : null}
                </li>
              ))}
            </ul>
          </DetailCard>
        ) : null}

        <DetailCard title="Basic Details">

          <DetailRow
            label="Marital Status"
            value={basic.maritalStatus}
          />

          <DetailRow
            label="Height"
            value={formatHeight(basic.height)}
          />

          <DetailRow
            label="Weight"
            value={`${basic.weight?.value || "-"} ${
              basic.weight?.units || ""
            }`}
          />

          <DetailRow label="Diet" value={lifestyle.diet} />

          <DetailRow label="Smoking" value={lifestyle.smoking} />

          <DetailRow label="Drinking" value={lifestyle.drinking} />

          <DetailRow
            label="Ongoing Health Condition"
            value={
              profile.healthDisclosure?.hasCondition === true
                ? "Yes"
                : profile.healthDisclosure?.hasCondition === false
                  ? "No"
                  : "-"
            }
          />

          {profile.healthDisclosure?.hasCondition ? (
            <DetailRow
              label="Health Note"
              value={profile.healthDisclosure.details}
            />
          ) : null}

        </DetailCard>

        {/* =================================================
            CONTACT & ADDRESS
        ================================================= */}

        <DetailCard title="Contact & Address">

          <DetailRow
            label="Mobile Number"
            value={user.user?.mobile}
          />

          <DetailRow
            label="Email ID"
            value={user.user?.email}
          />

          <DetailRow
            label="Current Residence"
            value={
              address.current
                ?.residenceType ||
              "INDIA"
            }
          />

          <DetailRow
            label="Current Address"
            value={fullAddress(
              address.current
            )}
          />

          <DetailRow
            label="Permanent Residence"
            value={
              address.permanent
                ?.residenceType ||
              "INDIA"
            }
          />

          <DetailRow
            label="Permanent Address"
            value={fullAddress(
              address.permanent
            )}
          />

        </DetailCard>

        {/* =================================================
            CASTE & HOROSCOPE
        ================================================= */}

        <DetailCard title="Caste & Horoscope">

          <DetailRow
            label="Religion"
            value={basic.religion}
          />

          <DetailRow
            label="Caste"
            value={
              basic.customCasteName ||
              basic.caste?.casteName ||
              basic.caste
            }
          />

          <DetailRow
            label="Sub-Caste"
            value={basic.subCaste}
          />

          <DetailRow
            label="Mother Tongue"
            value={
              basic.motherTongue
            }
          />

          <DetailRow
            label="Rashi"
            value={
              profile.horoscopeDetail
                ?.rashi
            }
          />

          <DetailRow
            label="Nakshatra"
            value={
              profile.horoscopeDetail
                ?.nakshatra
            }
          />

        </DetailCard>

        {/* =================================================
            EDUCATION & EMPLOYMENT
        ================================================= */}

        <DetailCard title="Education & Employment">

          <DetailRow
            label="Education"
            value={
              education.highestQualification
            }
          />

          <DetailRow
            label="College / University"
            value={
              education.college
            }
          />

          <DetailRow
            label="Employment Type"
            value={employment.employedType?.replace(/_/g, " ")}
          />

          <DetailRow
            label="Annual Income"
            value={formatIncome(employment.annualIncome)}
          />

          {employment.employedType !== "AGRICULTURE" && <>
            {(employment.employedType === "PRIVATE" || employment.employedType === "GOVERNMENT" || employment.employedType === "SEMI_GOVERNMENT" || employment.employedType === "BUSINESS") && <DetailRow
              label={employment.employedType === "GOVERNMENT" || employment.employedType === "SEMI_GOVERNMENT" ? "Name of the department" : employment.employedType === "BUSINESS" ? "Designation" : "Profession / Role"}
              value={employment.designation}
            />}

            {(employment.employedType === "PRIVATE" || employment.employedType === "GOVERNMENT" || employment.employedType === "SEMI_GOVERNMENT") && <DetailRow label={employment.employedType === "GOVERNMENT" || employment.employedType === "SEMI_GOVERNMENT" ? "Work as" : "Company Name"} value={employment.companyName} />}
            {employment.employedType === "BUSINESS" && <>
              <DetailRow label="Firm Name" value={employment.companyName} />
              <DetailRow label="Type of Business" value={employment.typeOfBusiness} />
            </>}

            {(employment.employedType === "GOVERNMENT" || employment.employedType === "SEMI_GOVERNMENT") && <DetailRow
              label="Job Type"
              value={employment.jobType === "PERMANENT" ? "Permanent" : employment.jobType === "CONTRACTOR" ? "Contractor" : employment.jobType}
            />}

            {(employment.employedType === "PRIVATE" || employment.employedType === "GOVERNMENT" || employment.employedType === "SEMI_GOVERNMENT" || employment.employedType === "BUSINESS") && <DetailRow
              label={employment.employedType === "BUSINESS" ? "Firm Location" : "Work Location"}
              value={employment.companyLocation}
            />}

          {(employment.employedType === "PRIVATE" || employment.employedType === "GOVERNMENT" || employment.employedType === "SEMI_GOVERNMENT") && (
            <DetailRow
              label="Total Experience"
              value={formatExperience(employment)}
            />
          )}

          {(employment.employedType === "PRIVATE" || employment.employedType === "GOVERNMENT" || employment.employedType === "SEMI_GOVERNMENT") && <DetailRow label="LinkedIn Profile">
            {employment.linkedInProfile ? (
              <a
                href={
                  employment.linkedInProfile
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-red-500 hover:underline"
              >
                View Profile{" "}
                <FiExternalLink />
              </a>
            ) : (
              "-"
            )}
          </DetailRow>}
          </>}

        </DetailCard>

        {/* =================================================
            FAMILY DETAILS
        ================================================= */}

        <DetailCard title="Family Details">

          <DetailRow label="Father">
            <p>
              {family.fatherName ||
                "-"}
            </p>

            <p className="mt-1 text-[11px] text-gray-500">
              {family.fatherOccupation ||
                "-"}
            </p>
          </DetailRow>

          <DetailRow label="Mother">
            <p>
              {family.motherName ||
                "-"}
            </p>

            <p className="mt-1 text-[11px] text-gray-500">
              {family.motherOccupation ||
                "-"}
            </p>
          </DetailRow>

          <DetailRow
            label="Family Type"
            value={
              family.familyType
            }
          />

          <DetailRow
            label="Brothers"
            value={
              family.brothers
            }
          />

          <DetailRow
            label="Sisters"
            value={
              family.sisters
            }
          />

        </DetailCard>

        {/* =================================================
            PARTNER PREFERENCES
        ================================================= */}

        <DetailCard title="Partner Preferences">

          <DetailRow
            label="Age Range"
            value={`${partner.ageRange?.min || "-"} - ${
              partner.ageRange?.max || "-"
            }`}
          />

          <DetailRow
            label="Preferred Caste"
            value={partnerCasteDisplay}
          />

          <DetailRow
            label="Preferred Sub-Caste"
            value={
              formattedPartnerSubCaste
            }
          />

          <DetailRow
            label="Preferred Education"
            value={valueOrDash(
              partner.education
            )}
          />

          <DetailRow
            label="Resident"
            value={
              partner.resident ||
              partner.ressident
            }
          />

          <DetailRow
            label="Marital Status"
            value={valueOrDash(
              partner.maritalStatus
            )}
          />

        </DetailCard>

      </div>

      {/* ===================================================
          ABOUT USER
      =================================================== */}

      <DetailCard title="About User">

        <p className="text-sm leading-6 text-gray-700">
          {about.aboutMe || "-"}
        </p>

      </DetailCard>

      {/* ===================================================
          HOBBIES
      =================================================== */}

      <DetailCard title="Hobbies & Interests">

        <div className="flex flex-wrap gap-2">

          {profile.hobbiesAndInterests
            ?.length ? (
            profile.hobbiesAndInterests.map(
              (item) => (
                <Badge
                  key={item}
                  variant="neutral"
                >
                  {item}
                </Badge>
              )
            )
          ) : (
            <p className="text-sm text-gray-500">
              No hobbies added
            </p>
          )}

        </div>

      </DetailCard>

      {/* ===================================================
          DOCUMENTS & MEDIA
      =================================================== */}

      <DetailCard title="Documents & Media">

        <div className="grid gap-5 md:grid-cols-2">

          <div>
            <MediaPreview
              title="Profile Photo"
              url={profilePhoto?.url}
              emptyText="No profile photo"
              square
            />

            <GalleryPreviewGrid photos={galleryPhotos} />
          </div>

          <MediaPreview
            title="Aadhaar Card"
            url={
              documents.aadhaarcard?.url
            }
            emptyText="No Aadhaar uploaded"
          />

          {documents.aadhaarNumber ? (
            <p className="text-sm text-gray-600">
              Aadhaar Number:{" "}
              {documents.aadhaarNumber}
            </p>
          ) : documents.aadhaarLast4 ? (
            <p className="text-sm text-gray-600">
              Aadhaar Number: XXXX XXXX{" "}
              {documents.aadhaarLast4}
            </p>
          ) : null}

        </div>

        {documents.verificationStatus && (
          <div className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-600">
            Verification Status:{" "}
            <span className="font-semibold">
              {
                documents.verificationStatus
              }
            </span>
          </div>
        )}

      </DetailCard>

      {/* ===================================================
          DELETE MODAL
      =================================================== */}

      <Modal
        open={deleteOpen}
        onClose={() =>
          !deleting &&
          setDeleteOpen(false)
        }
      >
        <div className="space-y-5">

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Delete User
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              This will remove{" "}
              {fullName} from the portal —
              they will disappear from search,
              interests, connections, and chat
              for every other user. Their profile,
              chats, and payment history are kept
              and moved to the Trash tab for
              reference; nothing is permanently
              deleted.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">

            <Button
              type="button"
              variant="secondary"
              disabled={deleting}
              onClick={() =>
                setDeleteOpen(false)
              }
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="danger"
              disabled={deleting}
              onClick={
                handleDeleteUser
              }
              className="gap-2"
            >
              <FiTrash2 />{" "}
              {deleting
                ? "Deleting..."
                : "Delete User"}
            </Button>

          </div>

        </div>
      </Modal>

    </div>
  );
};

export default UserDetailPage;
