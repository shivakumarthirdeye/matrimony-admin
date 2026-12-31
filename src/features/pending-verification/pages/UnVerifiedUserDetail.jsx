import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { canEditMemberProfile } from "../../../utils/portalAccess";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiExternalLink,
  FiUser,
  FiXCircle,
} from "react-icons/fi";

import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";
import DetailCard from "../../../components/ui/DetailCard";
import DetailRow from "../../../components/ui/DetailRow";
import MediaLightbox from "../../../components/ui/MediaLightbox";
import GalleryPreviewGrid from "../../../components/ui/GalleryPreviewGrid";
import Modal from "../../../components/ui/Modal";
import Textarea from "../../../components/ui/Textarea";

import {
  approveUnverifiedUser,
  getUnverifiedUserById,
  rejectUnverifiedUser,
} from "../verificationServices";

/* =========================================================
   API / MEDIA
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
    return (
      [
        address.addressLine1,
        address.addressLine2,
        address.stateOrProvince,
        address.country,
        address.postalCode,
      ]
        .filter(Boolean)
        .join(", ") || "-"
    );
  }

  return (
    [
      address.addressLine1,
      address.addressLine2,
      address.district,
      address.state,
      address.country,
    ]
      .filter(Boolean)
      .join(", ") || "-"
  );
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
   PARTNER PREFERENCE
   CASTE
========================================================= */

/*
  User side:
    Any Caste is a frontend-only option.

  Backend may therefore return:
    []
    undefined
    null

  Admin displays:
    Any Caste

  Legacy "Other" is also displayed as:
    Any Caste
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

        if (caste === "Other") {
          return "Any Caste";
        }

        return caste || "";
      }

      if (item === "Other") {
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
   PARTNER PREFERENCE
   SUB-CASTE
========================================================= */

/*
  Empty sub-caste:
    Any Sub-Caste

  "Other":
    Any Sub-Caste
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
          item.subCaste ||
          item.name ||
          item.label ||
          item.value;

        if (subCaste === "Other") {
          return "Any Sub-Caste";
        }

        return subCaste || "";
      }

      if (item === "Other") {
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
   ERROR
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
   APPROVAL ROLES
========================================================= */

const APPROVAL_ROLES = [
  "ADMIN",
  "RELATIONSHIP_MANAGER",
];

/* =========================================================
   UNVERIFIED USER DETAIL
========================================================= */

const UnVerifiedUserDetail = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] =
    useState(false);

  const [approveOpen, setApproveOpen] =
    useState(false);

  const [rejectOpen, setRejectOpen] =
    useState(false);

  const [rejectReason, setRejectReason] =
    useState("");

  const [rejectError, setRejectError] =
    useState("");

  const { id } = useParams();
  const navigate = useNavigate();

  const { user: loggedInUser } =
    useSelector((state) => state.auth);

  const role =
    loggedInUser?.role ||
    localStorage.getItem("role");

  const canApprove =
    APPROVAL_ROLES.includes(role);

  /* =======================================================
     LOAD USER
  ======================================================= */

  useEffect(() => {
    let ignore = false;

    getUnverifiedUserById(id)
      .then((res) => {
        if (!ignore) {
          setUser(res);
        }
      })
      .catch((error) => {
        if (!ignore) {
          toast.error(
            getErrorMessage(
              error,
              "Unable to load profile."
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
  const education = profile.education || {};
  const employment =
    profile.employment || {};
  const lifestyle =
    profile.lifestyle || {};
  const about = profile.about || {};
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
    return (
      user?.fullName ||
      `${user?.firstName || basic.firstName || ""} ${
        user?.lastName ||
        basic.lastName ||
        ""
      }`.trim() ||
      "-"
    );
  }, [
    basic.firstName,
    basic.lastName,
    user,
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

  const partnerCaste =
    formatPartnerCaste(
      partner.caste
    );

  const partnerSubCaste =
    formatPartnerSubCaste(
      partner.subCaste
    );

  /* =======================================================
     APPROVE
  ======================================================= */

  const handleApprove = async () => {
    try {
      setActionLoading(true);

      await approveUnverifiedUser(id);

      toast.success(
        "Profile approved successfully."
      );

      navigate("/pending-verification");
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Unable to approve profile."
        )
      );
    } finally {
      setActionLoading(false);
      setApproveOpen(false);
    }
  };

  /* =======================================================
     REJECT
  ======================================================= */

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      setRejectError(
        "Please enter a rejection reason."
      );
      return;
    }

    try {
      setActionLoading(true);

      await rejectUnverifiedUser(
        id,
        rejectReason.trim()
      );

      toast.success(
        "Profile rejected successfully."
      );

      navigate("/pending-verification");
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Unable to reject profile."
        )
      );
    } finally {
      setActionLoading(false);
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
    <div className="space-y-5 pb-24">

      {/* ===================================================
          HEADER
      =================================================== */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <button
          type="button"
          onClick={() =>
            navigate("/pending-verification")
          }
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900"
        >
          <FiArrowLeft />
          Back to list
        </button>

        <div className="flex items-center gap-2">

          <Badge
            variant={
              documents.verificationStatus ===
              "REJECTED"
                ? "danger"
                : "warning"
            }
          >
            {documents.verificationStatus ||
              user.status}
          </Badge>

          <Badge
            active={user.isMobileVerified}
          >
            {user.isMobileVerified
              ? "Mobile verified"
              : "Mobile not verified"}
          </Badge>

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
                {basic.gender || "-"} |
                {" "}
                Profile for{" "}
                {basic.profileFor || "-"}
              </p>

              <p className="mt-1 text-xs text-gray-400">
                Submitted on{" "}
                {formatDate(user.createdAt)}
              </p>

            </div>
          </div>

          {canApprove && (
            <div className="flex gap-2 max-sm:[&>button]:flex-1">

              <Button
                variant="secondary"
                onClick={() =>
                  setRejectOpen(true)
                }
                disabled={actionLoading}
                className="gap-2"
              >
                <FiXCircle />
                Reject
              </Button>

              <Button
                onClick={() =>
                  setApproveOpen(true)
                }
                disabled={actionLoading}
                className="gap-2"
              >
                <FiCheckCircle />
                {actionLoading
                  ? "Processing..."
                  : "Approve"}
              </Button>

            </div>
          )}

        </div>
      </DetailCard>

      {/* ===================================================
          REJECTION REASON
      =================================================== */}

      {documents.rejectionReason ? (
        <div className="rounded-lg border border-red-100 bg-red-50 px-5 py-4 text-sm text-red-800">

          <p className="font-semibold">
            Previously rejected reason
          </p>

          <p className="mt-1 leading-6">
            {documents.rejectionReason}
          </p>

        </div>
      ) : null}

      {/* ===================================================
          DETAILS GRID
      =================================================== */}

      <div className="grid gap-5 xl:grid-cols-2">

        {/* =================================================
            BASIC DETAILS
        ================================================= */}

        <DetailCard title="Basic Details">

          <DetailRow
            label="First Name"
            value={
              user.firstName ||
              basic.firstName
            }
          />

          <DetailRow
            label="Last Name"
            value={
              user.lastName ||
              basic.lastName
            }
          />

          <DetailRow
            label="Gender"
            value={basic.gender}
          />

          <DetailRow
            label="Date of Birth"
            value={formatDate(basic.dob)}
          />

          <DetailRow
            label="Marital Status"
            value={basic.maritalStatus}
          />

          <DetailRow
            label="Height"
            value={formatHeight(
              basic.height
            )}
          />

          <DetailRow
            label="Weight"
            value={`${basic.weight?.value || "-"} ${
              basic.weight?.units || ""
            }`}
          />

          <DetailRow
            label="Diet"
            value={lifestyle.diet}
          />

          <DetailRow
            label="Smoking"
            value={lifestyle.smoking}
          />

          <DetailRow
            label="Drinking"
            value={lifestyle.drinking}
          />

          <DetailRow
            label="Ongoing Health Condition"
            value={
              profile.healthDisclosure
                ?.hasCondition === true
                ? "Yes"
                : profile.healthDisclosure
                    ?.hasCondition === false
                  ? "No"
                  : "-"
            }
          />

          {profile.healthDisclosure
            ?.hasCondition ? (
            <DetailRow
              label="Health Note"
              value={
                profile.healthDisclosure
                  .details
              }
            />
          ) : null}

        </DetailCard>

        {/* =================================================
            CONTACT & ADDRESS
        ================================================= */}

        <DetailCard title="Contact & Address">

          <DetailRow
            label="Mobile Number"
            value={user.mobile}
          />

          <DetailRow
            label="Email ID"
            value={user.email}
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
              basic.caste?.casteName
            }
          />

          <DetailRow
            label="Sub-Caste"
            value={basic.subCaste}
          />

          <DetailRow
            label="Mother Tongue"
            value={basic.motherTongue}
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
            value={education.college}
          />

          <DetailRow
            label="Employment Type"
            value={employment.employedType?.replace(/_/g, " ")}
          />

          <DetailRow
            label="Annual Income"
            value={formatIncome(
              employment.annualIncome
            )}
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

            {(employment.employedType === "GOVERNMENT" || employment.employedType === "SEMI_GOVERNMENT") && (
              <DetailRow
                label="Job Type"
                value={employment.jobType === "PERMANENT" ? "Permanent" : employment.jobType === "CONTRACTOR" ? "Contractor" : employment.jobType}
              />
            )}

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

          <DetailRow
            label="Father"
            value={family.fatherName}
          >
            <p>
              {family.fatherName || "-"}
            </p>

            <p className="mt-1 text-[11px] text-gray-500">
              {family.fatherOccupation ||
                "-"}
            </p>
          </DetailRow>

          <DetailRow
            label="Mother"
            value={family.motherName}
          >
            <p>
              {family.motherName || "-"}
            </p>

            <p className="mt-1 text-[11px] text-gray-500">
              {family.motherOccupation ||
                "-"}
            </p>
          </DetailRow>

          <DetailRow
            label="Family Type"
            value={family.familyType}
          />

          <DetailRow
            label="Brothers"
            value={family.brothers}
          />

          <DetailRow
            label="Sisters"
            value={family.sisters}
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
            value={partnerCaste}
          />

          <DetailRow
            label="Preferred Sub-Caste"
            value={partnerSubCaste}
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

        {documents.rejectionReason && (
          <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            Rejection reason:{" "}
            {documents.rejectionReason}
          </div>
        )}

      </DetailCard>

      {/* ===================================================
          FIXED ACTION BAR
      =================================================== */}

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white">

        <div className="mx-auto flex max-w-5xl justify-end gap-2 px-4 py-3 max-sm:grid max-sm:auto-cols-fr max-sm:grid-flow-col max-sm:px-3 max-sm:py-2.5 max-sm:[&>button]:px-2 max-sm:[&>button]:text-xs">

          {/* Business Associates can't edit; BDMs only their own listings. */}
          {canEditMemberProfile(loggedInUser, user) ? (
            <Button
              variant="secondary"
              onClick={() =>
                navigate(
                  `/user-directory/edit/${user._id}`
                )
              }
            >
              Edit Profile
            </Button>
          ) : null}

          {canApprove && (
            <>
              <Button
                variant="secondary"
                onClick={() =>
                  setRejectOpen(true)
                }
                disabled={actionLoading}
              >
                Reject Profile
              </Button>

              <Button
                onClick={() =>
                  setApproveOpen(true)
                }
                disabled={actionLoading}
              >
                {actionLoading
                  ? "Processing..."
                  : "Approve Profile"}
              </Button>
            </>
          )}

        </div>
      </div>

      {/* ===================================================
          APPROVE MODAL
      =================================================== */}

      <Modal
        open={approveOpen}
        onClose={() => {
          if (actionLoading) return;

          setApproveOpen(false);
        }}
      >
        <div className="space-y-4">

          <div>

            <h2 className="text-xl font-semibold text-gray-900">
              Approve this profile?
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {fullName}'s profile will be
              marked verified and become
              visible to other members on
              the platform. You can review it
              again later if needed.
            </p>

          </div>

          <div className="flex justify-end gap-3">

            <Button
              variant="secondary"
              onClick={() =>
                setApproveOpen(false)
              }
              disabled={actionLoading}
            >
              Cancel
            </Button>

            <Button
              onClick={handleApprove}
              disabled={actionLoading}
            >
              {actionLoading
                ? "Approving..."
                : "Yes, Approve"}
            </Button>

          </div>

        </div>
      </Modal>

      {/* ===================================================
          REJECT MODAL
      =================================================== */}

      <Modal
        open={rejectOpen}
        onClose={() => {
          if (actionLoading) return;

          setRejectOpen(false);
          setRejectError("");
        }}
      >
        <div className="space-y-4">

          <div>

            <h2 className="text-xl font-semibold text-gray-900">
              Reject this profile?
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Let {fullName} know why. This
              reason is saved with the
              verification record and shown if
              they resubmit.
            </p>

          </div>

          <Textarea
            label="Reason"
            value={rejectReason}
            error={rejectError}
            onChange={(event) => {
              setRejectReason(
                event.target.value
              );
              setRejectError("");
            }}
            placeholder="Example: Aadhaar document is unclear."
          />

          <div className="flex justify-end gap-3">

            <Button
              variant="secondary"
              onClick={() => {
                setRejectOpen(false);
                setRejectError("");
              }}
              disabled={actionLoading}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              onClick={handleReject}
              disabled={actionLoading}
            >
              {actionLoading
                ? "Rejecting..."
                : "Yes, Reject"}
            </Button>

          </div>

        </div>
      </Modal>

    </div>
  );
};

export default UnVerifiedUserDetail;
