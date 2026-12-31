import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheckCircle,
  FiEdit2,
  FiUser,
} from "react-icons/fi";
import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";
import DetailCard from "../../../components/ui/DetailCard";
import DetailRow from "../../../components/ui/DetailRow";
import Skeleton from "../../../components/ui/Skeleton";
import { fetchUserProfileDetails } from "../profileCompletionService";

const apiOrigin = (() => {
  const apiUrl =
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? "https://api.shubhakalyana.com/api/v1" : "");
  return apiUrl.replace(/\/api\/v1\/?$/, "").replace(/\/$/, "");
})();

const resolveMediaUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;

  const normalized = url.replace(/\\/g, "/").replace(/^\/?/, "/");
  return `${apiOrigin}${normalized}`;
};

const unwrapPayload = (payload) => {
  const data = payload?.data || payload || {};

  if (!data?.user) return data;

  return {
    ...data.user,
    profile: data.profile || {},
    partnerPreference: data.partnerPreference || null,
  };
};

const formatDate = (date) => {
  if (!date) return "-";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "-";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatHeight = (height) => {
  if (!height?.feet && !height?.inches) return "-";

  return `${height.feet || 0}' ${height.inches || 0}"`;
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

const formatList = (value) => {
  if (Array.isArray(value)) {
    return value.length ? value.join(", ") : "-";
  }

  return value || "-";
};

/*
|--------------------------------------------------------------------------
| Partner Preference Helpers
|--------------------------------------------------------------------------
| These are display-only helpers.
|
| User side:
|   Other       -> Any Religion
|   ANY_CASTE   -> Any Caste
|
| Admin side:
|   empty caste      -> Any Caste
|   empty sub-caste  -> Any Sub-Caste
|
| This does NOT change the backend payload.
|--------------------------------------------------------------------------
*/

const isEmptyPreference = (value) =>
  value === null ||
  value === undefined ||
  value === "" ||
  (Array.isArray(value) && value.length === 0);

const extractPreferenceName = (item, type) => {
  if (item === null || item === undefined) return "";

  // If backend returns a simple string
  if (typeof item !== "object") return item;

  // Religion object
  if (type === "religion") {
    return (
      item.religion ||
      item.religionName ||
      item.name ||
      item.label ||
      item.value ||
      ""
    );
  }

  // Caste object
  if (type === "caste") {
    return (
      item.casteName ||
      item.name ||
      item.label ||
      item.value ||
      ""
    );
  }

  // Sub-caste object
  return (
    item.subCasteName ||
    item.subcasteName ||
    item.subCaste ||
    item.name ||
    item.label ||
    item.value ||
    ""
  );
};

const formatPartnerPreference = (
  value,
  type,
  emptyLabel
) => {
  /*
   * If nothing is stored:
   *
   * Religion  -> Any Religion
   * Caste     -> Any Caste
   * Sub-Caste -> Any Sub-Caste
   */
  if (isEmptyPreference(value)) {
    return emptyLabel;
  }

  const values = Array.isArray(value) ? value : [value];

  const formatted = values
    .map((item) => {
      const raw = extractPreferenceName(item, type);

      /*
       * Existing backend "Other" value
       */
      if (raw === "Other") {
        if (type === "religion") {
          return "Any Religion";
        }

        if (type === "caste") {
          return "Any Caste";
        }

        if (type === "subcaste") {
          return "Any Sub-Caste";
        }
      }

      /*
       * Frontend-only Any Caste value
       */
      if (
        raw === "ANY_CASTE" &&
        type === "caste"
      ) {
        return "Any Caste";
      }

      /*
       * Frontend-only Any Sub-Caste values
       */
      if (
        (raw === "ANY_SUB_CASTE" ||
          raw === "ANY_SUBCASTE") &&
        type === "subcaste"
      ) {
        return "Any Sub-Caste";
      }

      return raw;
    })
    .filter(Boolean);

  return formatted.length
    ? formatted.join(", ")
    : emptyLabel;
};

const titleCase = (value) => {
  if (!value) return "";

  return String(value)
    .replace(/([A-Z])/g, " $1")
    .replace(/[\_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (char) => char.toUpperCase());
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

const getUserId = (user) =>
  user?._id ||
  user?.id ||
  user?.userId ||
  user?.user?._id;

const getName = (user, basic = {}) => {
  return (
    user?.fullName ||
    user?.name ||
    `${user?.firstName || basic.firstName || ""} ${
      user?.lastName || basic.lastName || ""
    }`.trim() ||
    "Unknown User"
  );
};

const getCompletion = (user) => {
  const value =
    user?.completion ??
    user?.completionPercentage ??
    user?.profileCompletion ??
    user?.profileCompletionPercentage ??
    0;

  return Math.max(
    0,
    Math.min(100, Number(value) || 0)
  );
};

const getMissingFields = (user) => {
  const list =
    user?.missingFieldsList ||
    user?.missingFields ||
    user?.missingProfileFields ||
    [];

  if (Array.isArray(list)) {
    return list.map(titleCase).filter(Boolean);
  }

  if (typeof list === "number") {
    return Array.from(
      { length: list },
      (_, index) => `Field ${index + 1}`
    );
  }

  return [];
};

const SectionStatus = ({ complete, optionalMissing = false }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
      complete
        ? "bg-green-100 text-green-700"
        : optionalMissing
        ? "bg-amber-100 text-amber-700"
        : "bg-red-100 text-red-700"
    }`}
  >
    {complete ? <FiCheckCircle /> : <FiAlertCircle />}
    {complete
      ? "Complete"
      : optionalMissing
      ? "Optional missing"
      : "Incomplete"}
  </span>
);

const ProfileCompletionDetail = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let ignore = false;

    const loadDetails = async () => {
      try {
        setLoading(true);

        const response =
          await fetchUserProfileDetails(id);

        if (!ignore) {
          setUser({
            ...(location.state?.user || {}),
            ...unwrapPayload(response),
          });
        }
      } catch (error) {
        if (!ignore) {
          const fallbackUser =
            location.state?.user;

          if (fallbackUser) {
            setUser(fallbackUser);

            toast.error(
              "Unable to load full profile details. Showing list data."
            );
          } else {
            setUser(null);

            toast.error(
              error?.response?.data?.message ||
                "Unable to load profile completion details."
            );
          }
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadDetails();

    return () => {
      ignore = true;
    };
  }, [id, location.state?.user]);

  const profile = user?.profile || {};
  const basic = profile.basicInfo || {};
  const address = profile.address || {};
  const family = profile.family || {};
  const education = profile.education || {};
  const employment = profile.employment || {};
  const lifestyle = profile.lifestyle || {};
  const about = profile.about || {};
  const documents = profile.documents || {};

  const partner =
    user?.partnerPreference ||
    user?.partnerPrefrence ||
    {};

  const fullName = getName(user, basic);

  const profilePhoto =
    profile.photos?.find(
      (photo) => photo.isProfilePhoto
    ) || profile.photos?.[0];

  const completion = getCompletion(user);
  const missingFields = getMissingFields(user);

  const sections = [
    {
      label: "Basic Details",
      complete:
        Boolean(
          basic.firstName || user?.firstName
        ) &&
        Boolean(basic.gender) &&
        Boolean(basic.dob),
    },
    {
      label: "Contact & Address",
      complete:
        Boolean(
          user?.email ||
            user?.mobile ||
            user?.phone ||
            user?.user?.email ||
            user?.user?.mobile
        ) &&
        Boolean(address.current),
    },
    {
      label: "Education & Employment",
      complete:
        Boolean(
          education.highestQualification
        ) &&
        Boolean(employment.designation),
    },
    {
      label: "Family Details",
      complete:
        Boolean(family.fatherName) &&
        Boolean(family.motherName),
    },
    {
      label: "Documents & Media",
      complete:
        Boolean(profilePhoto?.url) &&
        Boolean(
          documents.aadhaarcard?.url ||
            documents.aadhaarCard?.url
        ) &&
        Boolean(documents.aadhaarLast4),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-5 pb-8">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-48" />

          <div className="flex gap-2">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-24" />
          </div>
        </div>

        <DetailCard>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <Skeleton className="h-20 w-20 rounded-xl" />

              <div>
                <Skeleton className="h-7 w-56" />
                <Skeleton className="mt-3 h-4 w-40" />
                <Skeleton className="mt-2 h-3 w-32" />
              </div>
            </div>

            <div className="sm:min-w-72">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="mt-3 h-2 w-full rounded-full" />

              <div className="mt-4 flex gap-2">
                <Skeleton className="h-10 flex-1" />
                <Skeleton className="h-10 flex-1" />
              </div>
            </div>
          </div>
        </DetailCard>

        <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
          <div className="grid gap-5 xl:grid-cols-2">
            {Array.from({ length: 6 }).map(
              (_, index) => (
                <DetailCard key={index}>
                  <Skeleton className="h-5 w-36" />

                  <div className="mt-5 space-y-4">
                    {Array.from({
                      length: 5,
                    }).map((__, rowIndex) => (
                      <div
                        key={rowIndex}
                        className="flex justify-between gap-4"
                      >
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-4 w-36" />
                      </div>
                    ))}
                  </div>
                </DetailCard>
              )
            )}
          </div>

          <aside className="space-y-5">
            <DetailCard>
              <Skeleton className="h-5 w-44" />

              <div className="mt-5 space-y-4">
                {Array.from({
                  length: 5,
                }).map((_, index) => (
                  <Skeleton
                    key={index}
                    className="h-8 w-full"
                  />
                ))}
              </div>
            </DetailCard>
          </aside>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <p className="text-sm font-medium text-red-500">
          Profile not found
        </p>

        <Button
          variant="secondary"
          onClick={() =>
            navigate("/profile-completion")
          }
        >
          Back to list
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() =>
            navigate("/profile-completion")
          }
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900"
        >
          <FiArrowLeft /> Back to profile completion
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={
              completion >= 90
                ? "success"
                : completion >= 60
                ? "warning"
                : "danger"
            }
          >
            {completion}% Complete
          </Badge>

          {missingFields.length > 0 && (
            <Badge variant="danger">
              {missingFields.length} Missing
            </Badge>
          )}
        </div>
      </div>

      <DetailCard>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl bg-gray-100 text-3xl text-gray-400">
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
              <h1 className="text-2xl font-bold text-gray-900">
                {fullName}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {basic.gender || "-"} | Profile for{" "}
                {basic.profileFor || "-"}
              </p>

              <p className="mt-1 text-xs text-gray-400">
                Created on{" "}
                {formatDate(user.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:min-w-72">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-500">
                Profile Completion
              </span>

              <span className="font-bold text-gray-900">
                {completion}%
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-red-500"
                style={{
                  width: `${completion}%`,
                }}
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="secondary"
                className="flex-1 gap-2"
                onClick={() =>
                  navigate(
                    `/user-directory/edit/${getUserId(
                      user
                    )}`
                  )
                }
              >
                <FiEdit2 /> Edit Profile
              </Button>

              <Button
                className="flex-1 gap-2"
                onClick={() =>
                  navigate(
                    `/user-directory/${getUserId(
                      user
                    )}`
                  )
                }
              >
                <FiUser /> User Detail
              </Button>
            </div>
          </div>
        </div>
      </DetailCard>

      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <DetailCard title="Missing Fields">
            {missingFields.length ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {missingFields.map((field) => (
                  <div
                    key={field}
                    className="flex items-center justify-between gap-3 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm"
                  >
                    <span className="font-medium text-red-700">
                      {field}
                    </span>

                    <span className="text-xs font-medium text-red-500">
                      Required
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-green-100 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
                All required fields are completed.
              </div>
            )}
          </DetailCard>

          <div className="grid gap-5 xl:grid-cols-2">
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
                value={formatDate(
                  basic.dob ||
                    user.dateOfBirth
                )}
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

            <DetailCard title="Contact & Address">
              <DetailRow
                label="Mobile Number"
                value={
                  user.mobile ||
                  user.phone ||
                  user.user?.mobile
                }
              />

              <DetailRow
                label="Email ID"
                value={
                  user.email ||
                  user.user?.email
                }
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
                label="Permanent Address"
                value={fullAddress(
                  address.permanent
                )}
              />
            </DetailCard>

            <DetailCard title="Caste & Horoscope">
              <DetailRow
                label="Religion"
                value={
                  basic.religion ||
                  user.religion
                }
              />

              <DetailRow
                label="Caste"
                value={
                  basic.caste?.casteName ||
                  basic.caste ||
                  basic.customCasteName ||
                  user.caste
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

            <DetailCard title="Education & Employment">
              <DetailRow
                label="Education"
                value={
                  education.highestQualification ||
                  user.education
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
                {(employment.employedType === "PRIVATE" || employment.employedType === "GOVERNMENT" || employment.employedType === "SEMI_GOVERNMENT" || employment.employedType === "BUSINESS") && (
                  <DetailRow
                    label={employment.employedType === "GOVERNMENT" || employment.employedType === "SEMI_GOVERNMENT" ? "Name of the department" : employment.employedType === "BUSINESS" ? "Designation" : "Profession / Role"}
                    value={
                      employment.designation ||
                      user.occupation ||
                      user.profession
                    }
                  />
                )}

                {(employment.employedType === "PRIVATE" || employment.employedType === "GOVERNMENT" || employment.employedType === "SEMI_GOVERNMENT") && (
                  <DetailRow label={employment.employedType === "GOVERNMENT" || employment.employedType === "SEMI_GOVERNMENT" ? "Work as" : "Company Name"} value={employment.companyName} />
                )}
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

                {(employment.employedType === "PRIVATE" || employment.employedType === "GOVERNMENT" || employment.employedType === "SEMI_GOVERNMENT" || employment.employedType === "BUSINESS") && (
                  <DetailRow
                    label={employment.employedType === "BUSINESS" ? "Firm Location" : "Work Location"}
                    value={employment.companyLocation}
                  />
                )}
              </>}
            </DetailCard>

            <DetailCard title="Family Details">
              <DetailRow
                label="Father"
                value={family.fatherName}
              />

              <DetailRow
                label="Father Occupation"
                value={
                  family.fatherOccupation
                }
              />

              <DetailRow
                label="Mother"
                value={family.motherName}
              />

              <DetailRow
                label="Mother Occupation"
                value={
                  family.motherOccupation
                }
              />

              <DetailRow
                label="Family Type"
                value={family.familyType}
              />

              <DetailRow
                label="Brothers / Sisters"
                value={`${family.brothers || "-"} / ${
                  family.sisters || "-"
                }`}
              />
            </DetailCard>

            {/* -------------------------------------------------
                PARTNER PREFERENCES
               ------------------------------------------------- */}
            <DetailCard title="Partner Preferences">
              <DetailRow
                label="Age Range"
                value={`${partner.ageRange?.min || "-"} - ${
                  partner.ageRange?.max || "-"
                }`}
              />

              <DetailRow
                label="Preferred Caste"
                value={formatPartnerPreference(
                  partner.caste,
                  "caste",
                  "Any Caste"
                )}
              />

              <DetailRow
                label="Preferred Sub-Caste"
                value={formatPartnerPreference(
                  partner.subCaste,
                  "subcaste",
                  "Any Sub-Caste"
                )}
              />

              <DetailRow
                label="Preferred Education"
                value={formatList(
                  partner.education
                )}
              />

              <DetailRow
                label="Marital Status"
                value={formatList(
                  partner.maritalStatus
                )}
              />
            </DetailCard>
          </div>

          <DetailCard title="About User">
            <p className="text-sm leading-6 text-gray-700">
              {about.aboutMe ||
                user.bio ||
                "-"}
            </p>
          </DetailCard>
        </div>

        <aside className="space-y-5">
          <DetailCard title="Completion Checklist">
            {missingFields.length === 0 && completion < 100 && (
              <p className="mb-4 rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                Required fields are complete. Some optional details are still missing.
              </p>
            )}
            <div className="space-y-3">
              {sections.map((section) => (
                <div
                  key={section.label}
                  className="flex items-center justify-between gap-3"
                >
                  <p className="text-sm font-medium text-gray-800">
                    {section.label}
                  </p>

                  <SectionStatus
                    complete={section.complete}
                    optionalMissing={
                      !section.complete &&
                      missingFields.length === 0 &&
                      completion < 100
                    }
                  />
                </div>
              ))}
            </div>
          </DetailCard>

          <DetailCard title="Staff Follow-up">
            <div className="rounded-lg bg-gray-50 px-4 py-3">
              <p className="text-sm font-semibold text-gray-900">
                Recommended Action
              </p>

              <p className="mt-1 text-xs leading-5 text-gray-500">
                Contact the user and ask them to
                complete the missing fields shown
                above.
              </p>
            </div>

            <DetailRow
              label="Contact"
              value={
                user.mobile ||
                user.phone ||
                user.email ||
                user.user?.mobile ||
                user.user?.email
              }
            />

            <DetailRow
              label="Last Updated"
              value={formatDate(
                user.updatedAt
              )}
            />
          </DetailCard>
        </aside>
      </div>
    </div>
  );
};

export default ProfileCompletionDetail;
