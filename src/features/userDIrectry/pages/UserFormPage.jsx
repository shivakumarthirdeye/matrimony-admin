import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { userFormInitialValues, userFormTabs } from "../userForm.config";
import {
  buildFormDataPayload,
  buildPayload,
  getNestedValue,
  normalizeUserData,
  setNestedValue,
} from "./userDirectryHelper";
import Modal from "../../../components/ui/Modal";
import {
  checkContactAvailability,
  createUser,
  getCastes,
  getUserById,
  updateUser,
} from "../userDirectryService";
import FieldRenderer from "../components/FieldRenderer";
import Button from "../../../components/ui/Button";
import PageHeader from "../../../components/common/PageHeader";
import LeadSourceField from "../components/LeadSourceField";

// Only Admin / RM choose the source (Customer Care / BDM / Business Associate);
// a BDM or Associate creating a profile is recorded as the source automatically.
const CREDIT_ROLES = ["ADMIN", "RELATIONSHIP_MANAGER"];

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const AADHAAR_MULTIPLICATION_TABLE = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5], [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7], [4, 0, 1, 2, 3, 9, 5, 6, 7, 8], [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3], [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const AADHAAR_PERMUTATION_TABLE = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4], [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7], [9, 4, 5, 3, 1, 2, 6, 8, 7, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

const isValidAadhaarChecksum = (value) => {
  const digits = String(value || "").replace(/\D/g, "");
  if (!/^\d{12}$/.test(digits)) return false;

  let checksum = 0;
  [...digits].reverse().forEach((digit, index) => {
    checksum = AADHAAR_MULTIPLICATION_TABLE[checksum][AADHAAR_PERMUTATION_TABLE[index % 8][Number(digit)]];
  });

  return checksum === 0;
};

const GROUPED_LEAF_TO_GROUP = {
  "profile.basicInfo.height.feet": "profile.basicInfo.height",
  "profile.basicInfo.height.inches": "profile.basicInfo.height",
  "profile.basicInfo.weight.value": "profile.basicInfo.weight",
};

const getGroupedLeafError = (name, value) => {
  if (name === "profile.basicInfo.height.feet" && value !== "" && value !== undefined) {
    if (Number(value) < 3 || Number(value) > 8) return "Feet must be between 3 and 8";
  }
  if (name === "profile.basicInfo.height.inches" && value !== "" && value !== undefined) {
    if (Number(value) < 0 || Number(value) > 11) return "Inches must be between 0 and 11";
  }
  if (name === "profile.basicInfo.weight.value" && value !== "" && value !== undefined) {
    if (Number(value) < 20 || Number(value) > 250) return "Weight must be between 20 and 250 KG";
  }
  return "";
};

const getLeafValueError = (name, value) => {
  if (name === "user.email" && value && !EMAIL_REGEX.test(value)) {
    return "Enter a valid email";
  }

  if (name === "user.mobile" && value && !INDIAN_MOBILE_REGEX.test(String(value))) {
    return "Enter a valid 10-digit Indian mobile number";
  }

  if (name === "profile.documents.aadhaarNumber" && value) {
    const normalized = String(value).replace(/[\s-]/g, "");
    if (!/^\d{12}$/.test(normalized)) {
      return "Enter a valid 12-digit Aadhaar number";
    }
    if (!isValidAadhaarChecksum(normalized)) {
      return "This Aadhaar number is invalid";
    }
  }

  return "";
};

const UserFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEditMode = Boolean(id);

  const [activeTab, setActiveTab] = useState(userFormTabs[0]?.id);
  const [formData, setFormData] = useState(userFormInitialValues);
  const [errors, setErrors] = useState({});
  const [castes, setCastes] = useState([]);
  const [currentCaste, setCurrentCaste] = useState(null);
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [checkingContact, setCheckingContact] = useState({ mobile: false, email: false });
  const [contactConflicts, setContactConflicts] = useState({ mobile: "", email: "" });
  // No default: the RM must choose the source.
  const [leadSource, setLeadSource] = useState("");
  const [currentSourcedBy, setCurrentSourcedBy] = useState(null);
  const [originalLeadSource, setOriginalLeadSource] = useState("");
  const [creditToCode, setCreditToCode] = useState("");
  const [creditToStatus, setCreditToStatus] = useState({ valid: true, checking: false });
  const [creditToError, setCreditToError] = useState("");
  const portalRole = typeof localStorage !== "undefined" ? localStorage.getItem("role") : "";
  const canCreditTo = CREDIT_ROLES.includes(portalRole);

  const contentRef = useRef(null);

  // NEW: success modal state
  const [successModal, setSuccessModal] = useState({
    open: false,
    title: "",
    message: "",
    onConfirm: null,
  });

  const activeTabIndex = useMemo(() => {
    return userFormTabs.findIndex((tab) => tab.id === activeTab);
  }, [activeTab]);

  const currentTab = userFormTabs[activeTabIndex];

  const availableCastes = useMemo(() => {
    if (
      currentCaste?._id &&
      !castes.some((caste) => String(caste._id) === String(currentCaste._id))
    ) {
      return [...castes, currentCaste];
    }

    return castes;
  }, [castes, currentCaste]);

  const selectedReligion = getNestedValue(formData, "profile.basicInfo.religion");
  const casteOptions = useMemo(() => {
    return [
      ...availableCastes
      .filter((caste) => !selectedReligion || caste.religion === selectedReligion)
      .map((caste) => ({
      label: caste.casteName,
      value: String(caste._id),
      })),
      { label: "Other (Type your own)", value: "__OTHER__" },
    ];
  }, [availableCastes, selectedReligion]);

  const selectedCasteId = getNestedValue(formData, "profile.basicInfo.caste");

  const subCasteOptions = useMemo(() => {
    const selectedCaste = availableCastes.find(
      (caste) => String(caste._id) === String(selectedCasteId),
    );

    return (selectedCaste?.subCastes || []).map((subCaste) => ({
      label: subCaste,
      value: subCaste,
    }));
  }, [availableCastes, selectedCasteId]);

  const selectedPartnerCastes = useMemo(
    () => getNestedValue(formData, "partnerPreference.caste") || [],
    [formData],
  );

  const partnerCasteOptions = useMemo(() => availableCastes
    .map((caste) => ({ label: caste.casteName, value: String(caste._id) })),
  [availableCastes]);

  const partnerSubCasteOptions = useMemo(() => {
    const allSubCastes = availableCastes
      .filter((caste) => selectedPartnerCastes.includes(String(caste._id)))
      .flatMap((caste) => caste.subCastes || []);

    return [...new Set(allSubCastes)].map((subCaste) => ({
      label: subCaste,
      value: subCaste,
    }));
  }, [availableCastes, selectedPartnerCastes]);

  const getFieldOptions = (field) => {
    if (field.dynamic === "caste") return casteOptions;
    if (field.dynamic === "subCaste") return subCasteOptions;
    if (field.dynamic === "partnerCaste") return partnerCasteOptions;
    if (field.dynamic === "partnerSubCaste") return partnerSubCasteOptions;

    return field.options || [];
  };

  const isFieldVisible = (field) => {
    if (!field.visibleWhen) return true;
    const currentValue = getNestedValue(formData, field.visibleWhen.field);
    if (field.visibleWhen.in) return field.visibleWhen.in.includes(currentValue);
    return currentValue === field.visibleWhen.equals;
  };

  useEffect(() => {
    const fetchCastes = async () => {
      try {
        const res = await getCastes();
        setCastes(res?.castes || []);
      } catch (error) {
        console.error(error);
      }
    };

    fetchCastes();
  }, []);

  useEffect(() => {
    if (!isEditMode) return;

    const fetchUser = async () => {
      try {
        setLoading(true);

        const res = await getUserById(id);
        const data = res?.data || res;

        setCurrentCaste(data?.profile?.basicInfo?.caste || null);
        setFormData(normalizeUserData(data));
        setLeadSource(data?.leadSource || "");
        setCurrentSourcedBy(data?.sourcedBy || null);
        setOriginalLeadSource(data?.leadSource || "");
        setCreditToCode(data?.sourcedBy?.employeeCode || "");
      } catch (error) {
        console.error(error);
        alert(error?.response?.data?.message || "Failed to fetch user");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id, isEditMode]);

  const mobileValue = getNestedValue(formData, "user.mobile");
  const emailValue = getNestedValue(formData, "user.email");

  useEffect(() => {
    if (!mobileValue || !INDIAN_MOBILE_REGEX.test(String(mobileValue))) return undefined;

    let ignore = false;
    setCheckingContact((prev) => ({ ...prev, mobile: true }));

    const timer = setTimeout(async () => {
      try {
        const res = await checkContactAvailability({ mobile: mobileValue, excludeId: id });
        if (ignore) return;

        const conflict = res?.data?.mobile;
        const message = conflict?.taken
          ? `This mobile number is already linked to ${conflict.user.name}${conflict.user.profileCode ? ` (${conflict.user.profileCode})` : ""}`
          : "";

        setContactConflicts((prev) => ({ ...prev, mobile: message }));
        setErrors((prev) => ({ ...prev, "user.mobile": message }));
      } catch (error) {
        console.error(error);
      } finally {
        if (!ignore) setCheckingContact((prev) => ({ ...prev, mobile: false }));
      }
    }, 450);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [mobileValue, id]);

  useEffect(() => {
    if (!emailValue || !EMAIL_REGEX.test(String(emailValue))) return undefined;

    let ignore = false;
    setCheckingContact((prev) => ({ ...prev, email: true }));

    const timer = setTimeout(async () => {
      try {
        const res = await checkContactAvailability({ email: emailValue, excludeId: id });
        if (ignore) return;

        const conflict = res?.data?.email;
        const message = conflict?.taken
          ? `This email is already linked to ${conflict.user.name}${conflict.user.profileCode ? ` (${conflict.user.profileCode})` : ""}`
          : "";

        setContactConflicts((prev) => ({ ...prev, email: message }));
        setErrors((prev) => ({ ...prev, "user.email": message }));
      } catch (error) {
        console.error(error);
      } finally {
        if (!ignore) setCheckingContact((prev) => ({ ...prev, email: false }));
      }
    }, 450);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [emailValue, id]);

  const handleChange = (name, value) => {
    setFormData((prev) => {
      let updated = setNestedValue(prev, name, value);

      if (name === "profile.basicInfo.caste") {
        if (value !== "__OTHER__") {
          updated = setNestedValue(updated, "profile.basicInfo.customCasteName", "");
        }
        const caste = availableCastes.find((item) => String(item._id) === String(value));
        if (caste?.religion) {
          updated = setNestedValue(updated, "profile.basicInfo.religion", caste.religion);
        }
        updated = setNestedValue(updated, "profile.basicInfo.subCaste", "");
      }

      if (name === "profile.basicInfo.religion") {
        const casteId = getNestedValue(prev, "profile.basicInfo.caste");
        const caste = availableCastes.find((item) => String(item._id) === String(casteId));
        if (caste && caste.religion !== value) {
          updated = setNestedValue(updated, "profile.basicInfo.caste", "");
          updated = setNestedValue(updated, "profile.basicInfo.subCaste", "");
        }
      }

      if (name === "partnerPreference.caste") {
        const selected = availableCastes.filter((caste) => value.includes(String(caste._id)));
        const allowedSubs = selected.flatMap((caste) => caste.subCastes || []);
        updated = setNestedValue(updated, "partnerPreference.subCaste",
          (getNestedValue(prev, "partnerPreference.subCaste") || []).filter((item) => allowedSubs.includes(item)));
      }

      if (name === "profile.healthDisclosure.hasCondition" && value === "NO") {
        updated = setNestedValue(updated, "profile.healthDisclosure.details", "");
      }

      // District options depend on the selected state -- clear it so a
      // stale district from a different state can't remain selected.
      if (name === "profile.address.current.state") {
        updated = setNestedValue(updated, "profile.address.current.district", "");
      }
      if (name === "profile.address.permanent.state") {
        updated = setNestedValue(updated, "profile.address.permanent.district", "");
      }

      return updated;
    });

    if (name === "user.mobile") setContactConflicts((prev) => ({ ...prev, mobile: "" }));
    if (name === "user.email") setContactConflicts((prev) => ({ ...prev, email: "" }));

    const liveMessage = getGroupedLeafError(name, value) || getLeafValueError(name, value);
    const errorKey = GROUPED_LEAF_TO_GROUP[name] || name;

    setErrors((prev) => ({
      ...prev,
      [errorKey]: liveMessage,
    }));
  };

  const getFieldError = (field) => {
    const value = getNestedValue(formData, field.name);

    if (field.required) {
      if (field.type === "heightGroup") {
        if (!value?.feet || !value?.inches) return `${field.label} is required`;
      } else if (field.type === "weightGroup") {
        if (!value?.value) return `${field.label} is required`;
      } else if (Array.isArray(value)) {
        if (value.length === 0) return `${field.label} is required`;
      } else if (!String(value ?? "").trim()) {
        // `?? ""` and not `|| ""`, so a numeric 0 (e.g. Brothers: 0) counts
        // as an answer rather than as an empty field.
        return `${field.label} is required`;
      }
    }

    if (field.type === "heightGroup" && value) {
      return (
        getGroupedLeafError(`${field.name}.feet`, value.feet) ||
        getGroupedLeafError(`${field.name}.inches`, value.inches)
      );
    }

    if (field.type === "weightGroup" && value) {
      return getGroupedLeafError(`${field.name}.value`, value.value);
    }

    return getLeafValueError(field.name, value);
  };

  const validateFieldSet = (fields) => {
    const newErrors = {};

    fields.forEach((field) => {
      if (!isFieldVisible(field)) return;

      const message = getFieldError(field);
      if (message) newErrors[field.name] = message;
    });

    const aadhaarFile = getNestedValue(formData, "profile.documents.aadhaarcard");
    const aadhaarNumber = getNestedValue(formData, "profile.documents.aadhaarNumber");
    if (aadhaarFile instanceof File && !String(aadhaarNumber || "").trim()) {
      newErrors["profile.documents.aadhaarNumber"] = "Aadhaar number is required when uploading a document";
    }

    if (
      fields.some((field) => field.name === "profile.healthDisclosure.details") &&
      getNestedValue(formData, "profile.healthDisclosure.hasCondition") === "YES" &&
      !String(getNestedValue(formData, "profile.healthDisclosure.details") || "").trim()
    ) {
      newErrors["profile.healthDisclosure.details"] = "Please add a brief health note";
    }

    if (fields.some((field) => field.name === "profile.address.current.state")) {
      const residenceType = getNestedValue(formData, "profile.address.current.residenceType");
      if (residenceType !== "NRI") {
        if (!String(getNestedValue(formData, "profile.address.current.state") || "").trim()) {
          newErrors["profile.address.current.state"] = "State is required";
        }
      }
    }

    // Async "already linked to another account" checks run on a debounce and can't be
    // recomputed synchronously here — carry the latest known result forward instead.
    if (fields.some((field) => field.name === "user.mobile") && contactConflicts.mobile) {
      newErrors["user.mobile"] = contactConflicts.mobile;
    }
    if (fields.some((field) => field.name === "user.email") && contactConflicts.email) {
      newErrors["user.email"] = contactConflicts.email;
    }

    return newErrors;
  };

  const validateFields = (fields) => {
    const newErrors = validateFieldSet(fields);

    setErrors((prev) => ({
      ...prev,
      ...newErrors,
    }));

    return Object.keys(newErrors).length === 0;
  };

  const validateAllTabs = () => {
    const allFields = userFormTabs.flatMap((tab) => tab.fields);
    const allErrors = validateFieldSet(allFields);

    setErrors(allErrors);

    if (Object.keys(allErrors).length > 0) {
      const firstErrorField = Object.keys(allErrors)[0];

      const errorTab = userFormTabs.find((tab) =>
        tab.fields.some((field) => field.name === firstErrorField),
      );

      if (errorTab) setActiveTab(errorTab.id);

      return false;
    }

    return true;
  };

  const handleNext = () => {
    const isValid = validateFields(currentTab.fields);
    if (!isValid) return;

    const nextTab = userFormTabs[activeTabIndex + 1];
    if (nextTab) setActiveTab(nextTab.id);
  };

  useEffect(() => {
    const firstErrorKey = Object.keys(errors).find((key) => errors[key]);
    if (!firstErrorKey || !contentRef.current) return;

    const target = contentRef.current.querySelector(`[data-field="${firstErrorKey}"]`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      target.querySelector("input, select, textarea")?.focus?.({ preventScroll: true });
    }
  }, [errors]);

  const handlePrevious = () => {
    const prevTab = userFormTabs[activeTabIndex - 1];
    if (prevTab) setActiveTab(prevTab.id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    const isValid = validateAllTabs();

    if (!isValid) return;

    const sourceNeedsId = leadSource === "BDM" || leadSource === "BUSINESS_ASSOCIATE";
    if (canCreditTo && (!leadSource || (sourceNeedsId && (creditToStatus.checking || !creditToStatus.valid)))) {
      const kind = leadSource === "BDM" ? "BDM" : "Business Associate";
      setCreditToError(
        !leadSource
          ? "Please select the source: Walk-in, Customer Care, BDM or Business Associate."
          : creditToStatus.checking
            ? `Please wait while the ${kind} list loads.`
            : `Please select the ${kind} from the list.`,
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setCreditToError("");

    try {
      setSubmitting(true);

      const payload = buildPayload(formData);
      if (canCreditTo) {
        payload.user = {
          ...(payload.user || {}),
          leadSource,
          sourcedByCode: sourceNeedsId ? creditToCode.trim().toUpperCase() : "",
        };
      }
      const finalPayload = buildFormDataPayload(payload);

      if (isEditMode) {
        await updateUser(id, finalPayload);
      } else {
        await createUser(finalPayload);
      }

      setSuccessModal({
        open: true,
        title: isEditMode ? "Changes Saved" : "User Created",
        message: isEditMode
          ? "The user's changes have been saved successfully."
          : "The user profile has been created successfully.",
        onConfirm: () => {
          setSuccessModal((prev) => ({ ...prev, open: false }));
          navigate("/user-directory");
        },
      });
    } catch (error) {
      console.error(error);
      const rawMessage = error?.response?.data?.message || "Something went wrong. Please try again.";
      const isDuplicateAadhaar = /aadhaar/i.test(rawMessage) && /already/i.test(rawMessage);

      setSubmitError(rawMessage);

      if (isDuplicateAadhaar) {
        setErrors((prev) => ({
          ...prev,
          "profile.documents.aadhaarNumber": rawMessage,
        }));
        setActiveTab("documents");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm text-gray-500">Loading user details...</p>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title={isEditMode ? "Edit User" : "Add New Profile"}
        description={`User Directory › ${isEditMode ? "Edit User" : "Add New Profile"}`}
      />

      {submitError && (
        <div className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{submitError}</span>
          <button
            type="button"
            onClick={() => setSubmitError("")}
            className="shrink-0 font-medium text-red-500 hover:text-red-700"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="min-h-[calc(100vh-80px)] pb-24 w-full max-sm:min-h-0">
        <div className="w-full">
          {canCreditTo ? (
            <LeadSourceField
              source={leadSource}
              code={creditToCode}
              currentPerson={currentSourcedBy}
              allowSelf={isEditMode && originalLeadSource === "SELF"}
              onSourceChange={(next) => {
                setLeadSource(next);
                setCreditToError("");
              }}
              onCodeChange={(next) => {
                setCreditToCode(next);
                setCreditToError("");
              }}
              onStatusChange={setCreditToStatus}
              error={creditToError}
            />
          ) : null}
          <div className="mb-6 overflow-x-auto rounded-xl border border-gray-200 bg-white p-2 max-sm:mb-4 max-sm:p-1.5">
            <div className="flex min-w-max gap-2">
              {userFormTabs.map((tab) => {
                const isActive = tab.id === activeTab;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition max-sm:px-3 ${
                      isActive
                        ? "bg-red-600 text-white"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div ref={contentRef} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm max-sm:p-4">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-gray-900">
                {currentTab.label}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 max-sm:gap-4 md:grid-cols-2">
              {currentTab.fields.map((field) => {
                if (!isFieldVisible(field)) {
                  return null;
                }
                const fieldWithOptions = {
                  ...field,
                  options: getFieldOptions(field),
                };

                return (
                  <FieldRenderer
                    key={field.name}
                    field={fieldWithOptions}
                    value={getNestedValue(formData, field.name)}
                    error={errors[field.name]}
                    onChange={handleChange}
                    formData={formData}
                  />
                );
              })}
            </div>

            {currentTab.id === "contact" && (checkingContact.mobile || checkingContact.email) && (
              <p className="mt-3 text-xs text-gray-400">Checking availability...</p>
            )}
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 border-t border-gray-200 bg-white px-8 py-4 max-lg:z-30 max-sm:px-3 max-sm:py-2.5 max-sm:[&_button]:px-3 max-sm:[&_button]:text-xs">
          <div className="mx-auto flex  items-center justify-between gap-3 max-sm:gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={activeTabIndex === 0}
              onClick={handlePrevious}
            >
              Previous
            </Button>

            <div className="flex gap-3 max-sm:gap-2">
                           <Button
                type="button"
                variant="secondary"
                onClick={() => setShowCancelModal(true)}
              >
                Cancel
              </Button>

              {activeTabIndex < userFormTabs.length - 1 && (
                <Button type="button" onClick={handleNext}>
                  Next
                </Button>
              )}

              {(isEditMode || activeTabIndex === userFormTabs.length - 1) && (
                <Button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                >
                  {submitting
                    ? "Saving..."
                    : isEditMode
                      ? "Save Changes"
                      : "Create User"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal open={showCancelModal} onClose={() => setShowCancelModal(false)}>
        <h3 className="text-lg font-semibold text-gray-900">
          Discard changes?
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          Are you sure you want to confirm cancel.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setShowCancelModal(false)}>
            No
          </Button>
          <Button variant="danger" onClick={() => { setShowCancelModal(false); navigate("/user-directory"); }}>
            Confirm
          </Button>
        </div>
      </Modal>

      {/* NEW: Success confirmation modal */}
      <Modal
        open={successModal.open}
        onClose={() => setSuccessModal((prev) => ({ ...prev, open: false }))}
      >
        <h3 className="text-lg font-semibold text-gray-900">
          {successModal.title}
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          {successModal.message}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button onClick={successModal.onConfirm}>
            OK
          </Button>
        </div>
      </Modal>
    </>
  );
};

export default UserFormPage;
