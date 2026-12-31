import { userFormInitialValues } from "../userForm.config";

const normalizeEntityId = (value) => {
  if (!value) return "";
  return String(value?._id || value);
};

export const normalizeUserData = (data) => {
  return {
    ...userFormInitialValues,

    user: {
      ...userFormInitialValues.user,
      ...data.user,
      firstName: data?.profile?.basicInfo?.firstName || data?.user?.firstName || "",
      lastName: data?.profile?.basicInfo?.lastName || data?.user?.lastName || "",
    },

    profile: {
      ...userFormInitialValues.profile,
      ...data.profile,
      basicInfo: {
        ...userFormInitialValues.profile.basicInfo,
        ...data?.profile?.basicInfo,
        caste: data?.profile?.basicInfo?.customCasteName
          ? "__OTHER__"
          : normalizeEntityId(data?.profile?.basicInfo?.caste),
        dob: formatDateForInput(data?.profile?.basicInfo?.dob),
      },
      lifestyle: {
        ...userFormInitialValues.profile.lifestyle,
        ...data?.profile?.lifestyle,
      },
      healthDisclosure: {
        ...userFormInitialValues.profile.healthDisclosure,
        ...data?.profile?.healthDisclosure,
        hasCondition:
          data?.profile?.healthDisclosure?.hasCondition === true
            ? "YES"
            : data?.profile?.healthDisclosure?.hasCondition === false
              ? "NO"
              : "",
      },
      education: {
        ...userFormInitialValues.profile.education,
        ...data?.profile?.education,
      },
      employment: {
        ...userFormInitialValues.profile.employment,
        ...data?.profile?.employment,
      },
      family: {
        ...userFormInitialValues.profile.family,
        ...data?.profile?.family,
      },
      about: {
        ...userFormInitialValues.profile.about,
        ...data?.profile?.about,
      },
    },

    partnerPreference: {
      ...userFormInitialValues.partnerPreference,
      ...data.partnerPreference,
      caste: Array.isArray(data?.partnerPreference?.caste)
        ? data.partnerPreference.caste.map(normalizeEntityId).filter(Boolean)
        : [],
    },
  };
};


export const setDeep = (obj = {}, keys, value) => {
  if (keys.length === 1) {
    return {
      ...obj,
      [keys[0]]: value,
    };
  }

  return {
    ...obj,
    [keys[0]]: setDeep(obj[keys[0]], keys.slice(1), value),
  };
};

export const formatDateForInput = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toISOString().split("T")[0];
};

export const toOptions = (arr = []) => {
  return arr.map((item) => ({
    label: item,
    value: item,
  }));
};

export const getNestedValue = (obj, path) => {
  if (!path) return "";

  return path.split(".").reduce((acc, key) => {
    if (acc === null || acc === undefined) return "";
    return acc[key];
  }, obj) ?? "";
};


export const setNestedValue = (obj, path, value) => {
  const keys = path.split(".");

  const setDeep = (current, index) => {
    const key = keys[index];

    if (index === keys.length - 1) {
      return {
        ...(current || {}),
        [key]: value,
      };
    }

    return {
      ...(current || {}),
      [key]: setDeep(current?.[key], index + 1),
    };
  };

  return setDeep(obj, 0);
};

export const buildPayload = (formData) => {
  const profile = {
    ...formData.profile,
    healthDisclosure: formData.profile.healthDisclosure?.hasCondition
      ? {
          hasCondition: formData.profile.healthDisclosure.hasCondition === "YES",
          details:
            formData.profile.healthDisclosure.hasCondition === "YES"
              ? formData.profile.healthDisclosure.details
              : undefined,
        }
      : undefined,
  };

  return {
    user: {
      firstName: formData.profile.basicInfo.firstName,
      lastName: formData.profile.basicInfo.lastName,
      mobile: formData.user.mobile,
      email: formData.user.email,
      status: formData.user.status,
    },

    profile: {
      ...profile,
      basicInfo: {
        ...formData.profile.basicInfo,
        firstName: formData.profile.basicInfo.firstName,
        lastName: formData.profile.basicInfo.lastName,
      },
    },

    partnerPreference: formData.partnerPreference,
  };
};

export const buildFormDataPayload = (payload) => {
  const formData = new FormData();

  const aadhaarFile = payload.profile?.documents?.aadhaarcard;
  const profilePhotoFile = payload.profile?.profilePhotoFile;
  const newGalleryPhotos = payload.profile?.newGalleryPhotos;

  const cleanPayload = structuredClone(payload);

  cleanPayload.profile.documents.aadhaarcard = undefined;
  cleanPayload.profile.photos = undefined;
  cleanPayload.profile.profilePhotoFile = undefined;
  cleanPayload.profile.newGalleryPhotos = undefined;

  formData.append("data", JSON.stringify(cleanPayload));

  if (aadhaarFile instanceof File) {
    formData.append("aadhaarcard", aadhaarFile);
  }

  if (profilePhotoFile instanceof File) {
    formData.append("profilePhoto", profilePhotoFile);
  }

  if (Array.isArray(newGalleryPhotos)) {
    newGalleryPhotos.forEach((file) => {
      if (file instanceof File) {
        formData.append("photos", file);
      }
    });
  }

  return formData;
};
