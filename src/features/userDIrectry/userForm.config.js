import { toOptions } from "./pages/userDirectryHelper";
import { RELIGIONS } from "../../constants/religions";
import { RASHI_OPTIONS, NAKSHATRA_OPTIONS } from "../../constants/horoscope";

const QUALIFICATIONS = [
  "10th",
  "12th",
  "Diploma",
  "ITI",
  "B.Tech",
  "B.E",
  "BCA",
  "BBA",
  "B.Com",
  "BA",
  "M.Tech",
  "MCA",
  "MBA",
  "M.Com",
  "MA",
  "M.Sc",
  "MSW",
  "MBBS",
  "BDS",
  "PhD",
  "CA",
  "CS",
];

const MOTHER_TONGUES = [
  "Kannada",
  "Hindi",
  "English",
  "Telugu",
  "Tamil",
  "Malayalam",
  "Marathi",
  "Konkani",
  "Tulu",
  "Kodava",
  "Urdu",
  "Gujarati",
  "Bengali",
  "Punjabi",
  "Other",
];

const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

const ANNUAL_INCOME_SLABS = [
  "Below ₹3 Lakhs",
  "₹3 – ₹5 Lakhs",
  "₹5 – ₹10 Lakhs",
  "₹10 – ₹20 Lakhs",
  "₹20 – ₹50 Lakhs",
  "Above ₹50 Lakhs",
];

const DESIGNATIONS = [
  "Software Engineer",
  "Senior Software Engineer",
  "Team Lead",
  "Project Manager",
  "Doctor",
  "Teacher",
  "Professor",
  "Lawyer",
  "Business Owner",
  "Government Officer",
  "Associate",
  "Manager",
  "Mid-Senior",
  "Senior",
  "Director",
  "VP",
  "Executive",
  "Senior Executive",
  "Others",
];

/*
|--------------------------------------------------------------------------
| Partner Preference Options
|--------------------------------------------------------------------------
|
| Backend compatibility:
|
| Other
|   -> displayed as "Any Religion"
|
| ANY_CASTE
|   -> displayed as "Any Caste"
|
| ANY_SUB_CASTE
|   -> displayed as "Any Sub-Caste"
|
| These labels are for the Admin UI.
|--------------------------------------------------------------------------
*/

const ANY_CASTE_OPTION = {
  label: "Any Caste",
  value: "ANY_CASTE",
};

const ANY_SUB_CASTE_OPTION = {
  label: "Any Sub-Caste",
  value: "ANY_SUB_CASTE",
};

export const userFormInitialValues = {
  user: {
    mobile: "",
    email: "",
    status: "ACTIVE",
  },

  profile: {
    basicInfo: {
      firstName: "",
      lastName: "",
      gender: "",
      dob: "",
      profileFor: "",
      maritalStatus: "",
      religion: "",
      caste: "",
      subCaste: "",
      motherTongue: "",

      height: {
        feet: "",
        inches: "",
      },

      weight: {
        value: "",
        units: "KG",
      },
    },

    horoscopeDetail: {
      rashi: "",
      nakshatra: "",
    },

    hobbiesAndInterests: [],

    address: {
      current: {
        residenceType: "INDIA",
        addressLine1: "",
        addressLine2: "",
        district: "",
        state: "",
        country: "India",
        stateOrProvince: "",
        postalCode: "",
      },

      permanent: {
        sameAsCurrent: false,
        residenceType: "INDIA",
        addressLine1: "",
        addressLine2: "",
        district: "",
        state: "",
        country: "India",
        stateOrProvince: "",
        postalCode: "",
      },
    },

    education: {
      highestQualification: "",
      college: "",
    },

    employment: {
      employedType: "",
      companyName: "",
      designation: "",
      annualIncome: "",
      companyLocation: "",
      typeOfBusiness: "",
      totalExperienceYears: "",
      totalExperienceMonths: "",
      linkedInProfile: "",
    },

    family: {
      fatherName: "",
      motherName: "",
      fatherOccupation: "",
      motherOccupation: "",
      familyType: "",
      brothers: 0,
      sisters: 0,
    },

    lifestyle: {
      diet: "",
      smoking: "",
      drinking: "",
    },

    healthDisclosure: {
      hasCondition: "",
      details: "",
    },

    about: {
      aboutMe: "",
    },

    documents: {
      aadhaarNumber: "",
      aadhaarcard: null,
    },

    photos: [],
    profilePhotoFile: null,
    newGalleryPhotos: [],
    // Stored URLs of existing gallery photos removed in this edit (applied on save).
    removedGalleryPhotos: [],
  },

  partnerPreference: {
    ageRange: {
      min: "",
      max: "",
    },

    maritalStatus: [],
    religion: [],
    caste: [],
    subCaste: [],
    education: [],
    profession: [],
    ressident: [],
  },
};

export const userFormTabs = [
  {
    id: "basic",
    label: "Basic",

    fields: [
      {
        name: "profile.basicInfo.firstName",
        label: "First Name",
        type: "text",
        required: true,
        placeholder: "Enter first name",
      },

      {
        name: "profile.basicInfo.lastName",
        label: "Last Name",
        type: "text",
        required: true,
        placeholder: "Enter last name",
      },

      {
        name: "profile.basicInfo.gender",
        label: "Gender",
        type: "select",
        required: true,
        placeholder: "Select gender",

        options: [
          {
            label: "Male",
            value: "MALE",
          },
          {
            label: "Female",
            value: "FEMALE",
          },
          {
            label: "Other",
            value: "OTHER",
          },
        ],
      },

      {
        name: "profile.basicInfo.dob",
        label: "Date of Birth",
        type: "date",
        required: true,
        placeholder: "Select date of birth",
      },

      {
        name: "profile.basicInfo.profileFor",
        label: "Profile For",
        type: "select",
        required: true,
        placeholder: "Select profile for",

        options: [
          {
            label: "Myself",
            value: "Myself",
          },
          {
            label: "My Son",
            value: "My Son",
          },
          {
            label: "My Daughter",
            value: "My Daughter",
          },
          {
            label: "My Brother",
            value: "My Brother",
          },
          {
            label: "My Sister",
            value: "My Sister",
          },
          {
            label: "My Relative",
            value: "My Relative",
          },
          {
            label: "My Friend",
            value: "My Friend",
          },
        ],
      },

      {
        name: "profile.basicInfo.maritalStatus",
        label: "Marital Status",
        type: "select",
        required: true,
        placeholder: "Select marital status",

        options: [
          {
            label: "Never Married",
            value: "NEVER_MARRIED",
          },
          {
            label: "Divorced",
            value: "DIVORCED",
          },
          {
            label: "Widowed",
            value: "WIDOWED",
          },
          {
            label: "Awaiting Divorce",
            value: "AWAITING_DIVORCE",
          },
        ],
      },

      {
        name: "profile.basicInfo.height",
        label: "Height",
        type: "heightGroup",
        required: true,

        placeholder: {
          feet: "Feet",
          inches: "Inch",
        },
      },

      {
        name: "profile.basicInfo.weight",
        label: "Weight",
        type: "weightGroup",
        required: true,

        placeholder: {
          value: "Weight",
          units: "Unit",
        },
      },

      {
        name: "profile.horoscopeDetail.rashi",
        label: "Rashi (Moon Sign)",
        type: "select",
        required: true,
        placeholder: "Select rashi",
        options: RASHI_OPTIONS,
      },

      {
        name: "profile.horoscopeDetail.nakshatra",
        label: "Nakshatra (Birth Star)",
        type: "select",
        required: true,
        placeholder: "Select nakshatra",
        options: NAKSHATRA_OPTIONS,
      },
    ],
  },

  {
    id: "contact",
    label: "Contact",

    fields: [
      {
        name: "user.mobile",
        label: "Mobile",
        type: "text",
        required: true,
        maxLength: 10,
        placeholder: "Enter 10-digit mobile number",
      },

      {
        name: "user.email",
        label: "Email",
        type: "email",
        placeholder: "Enter email address",
      },
    ],
  },

  {
    id: "caste",
    label: "Castes",

    fields: [
      {
        name: "profile.basicInfo.religion",
        label: "Religion",
        type: "select",
        required: true,
        placeholder: "Select religion",
        options: toOptions(RELIGIONS),
      },

      {
        name: "profile.basicInfo.caste",
        label: "Caste",
        type: "select",
        required: true,
        placeholder: "Select caste",
        options: [],
        dynamic: "caste",
      },

      {
        name: "profile.basicInfo.customCasteName",
        label: "Other Caste",
        // Compact sizing to match the Caste select it appears right under
        // (the generic "text" field is taller -- see FieldRenderer.jsx).
        type: "compactText",
        required: true,
        placeholder: "Type your own caste",
        visibleWhen: {
          field: "profile.basicInfo.caste",
          equals: "__OTHER__",
        },
      },

      {
        name: "profile.basicInfo.subCaste",
        label: "Sub Caste",
        type: "creatableSelect",
        placeholder: "Select sub caste",
        otherLabel: "Other (Type your own)",
        otherPlaceholder: "Type sub-caste",
        dynamic: "subCaste",
      },

      {
        name: "profile.basicInfo.motherTongue",
        required: true,
        label: "Mother Tongue",
        type: "select",
        placeholder: "Select mother tongue",
        options: toOptions(MOTHER_TONGUES),
      },
    ],
  },

  {
    id: "address",
    label: "Address",

    fields: [
      {
        name: "profile.address.current.residenceType",
        label: "Residence Type",
        type: "select",
        placeholder: "Select residence type",

        options: [
          {
            label: "India",
            value: "INDIA",
          },
          {
            label: "NRI",
            value: "NRI",
          },
        ],
      },

      {
        name: "profile.address.current.addressLine1",
        label: "Address Line 1",
        type: "text",
        required: true,
        fullWidth: true,
        placeholder: "Enter address line 1",
      },

      {
        name: "profile.address.current.addressLine2",
        label: "Address Line 2",
        type: "text",
        fullWidth: true,
        placeholder: "Enter address line 2 (optional)",
      },

      {
        name: "profile.address.current.state",
        required: true,
        label: "State",
        type: "select",
        placeholder: "Select state",
        options: toOptions(INDIAN_STATES),
      },

      {
        name: "profile.address.current.district",
        required: true,
        label: "District",
        type: "select",
        districtOptionsFor: "profile.address.current.state",
      },

      {
        name: "profile.address.permanent.sameAsCurrent",
        label:
          "Permanent address is the same as current address",
        type: "checkbox",
        fullWidth: true,
      },

      {
        name: "profile.address.permanent.residenceType",
        label: "Residence Type",
        type: "select",
        placeholder: "Select residence type",

        options: [
          {
            label: "India",
            value: "INDIA",
          },
          {
            label: "NRI",
            value: "NRI",
          },
        ],

        visibleWhen: {
          field:
            "profile.address.permanent.sameAsCurrent",
          equals: false,
        },
      },

      {
        name: "profile.address.permanent.addressLine1",
        label: "Address Line 1",
        type: "text",
        required: true,
        fullWidth: true,
        placeholder: "Enter address line 1",

        visibleWhen: {
          field:
            "profile.address.permanent.sameAsCurrent",
          equals: false,
        },
      },

      {
        name: "profile.address.permanent.addressLine2",
        label: "Address Line 2",
        type: "text",
        fullWidth: true,
        placeholder: "Enter address line 2 (optional)",

        visibleWhen: {
          field:
            "profile.address.permanent.sameAsCurrent",
          equals: false,
        },
      },

      {
        name: "profile.address.permanent.state",
        required: true,
        label: "State",
        type: "select",
        placeholder: "Select state",
        options: toOptions(INDIAN_STATES),

        visibleWhen: {
          field:
            "profile.address.permanent.sameAsCurrent",
          equals: false,
        },
      },

      {
        name: "profile.address.permanent.district",
        required: true,
        label: "District",
        type: "select",
        districtOptionsFor: "profile.address.permanent.state",

        visibleWhen: {
          field:
            "profile.address.permanent.sameAsCurrent",
          equals: false,
        },
      },

    ],
  },

  {
    id: "education",
    label: "Education",

    fields: [
      {
        name: "profile.education.highestQualification",
        label: "Highest Qualification",
        type: "creatableSelect",
        required: true,
        placeholder: "Select qualification",
        otherPlaceholder:
          "Enter highest qualification",
        options: toOptions(QUALIFICATIONS),
      },

      {
        name: "profile.education.college",
        required: true,
        label: "College",
        type: "text",
        placeholder: "Enter college name",
      },
    ],
  },

  {
    id: "employment",
    label: "Employment",

    fields: [
      {
        name: "profile.employment.employedType",
        label: "Employment Type",
        type: "select",
        required: true,
        placeholder: "Select employment type",

        options: [
          {
            label: "Government",
            value: "GOVERNMENT",
          },
          {
            label: "Private",
            value: "PRIVATE",
          },
          {
            label: "Semi-Government",
            value: "SEMI_GOVERNMENT",
          },
          {
            label: "Business",
            value: "BUSINESS",
          },
          {
            label: "Agriculture",
            value: "AGRICULTURE",
          },
        ],
      },

      {
        name: "profile.employment.annualIncome",
        required: true,
        label: "Annual Income",
        type: "creatableSelect",
        placeholder: "Select income range",
        otherPlaceholder: "Enter annual income",
        options: toOptions(ANNUAL_INCOME_SLABS),
      },

      {
        name: "profile.employment.companyName",
        required: true,
        label: "Company Name",
        type: "text",
        placeholder: "Enter company name",

        visibleWhen: {
          field: "profile.employment.employedType",
          equals: "PRIVATE",
        },
      },

      {
        name: "profile.employment.companyName",
        required: true,
        label: "Work as",
        type: "text",
        placeholder: "Designation",

        visibleWhen: {
          field: "profile.employment.employedType",
          in: ["GOVERNMENT", "SEMI_GOVERNMENT"],
        },
      },

      {
        name: "profile.employment.totalExperienceYears",
        required: true,
        label: "Total Experience (Years)",
        type: "number",
        min: 0,
        max: 50,
        placeholder: "Years",

        visibleWhen: {
          field: "profile.employment.employedType",
          in: [
            "PRIVATE",
            "GOVERNMENT",
            "SEMI_GOVERNMENT",
          ],
        },
      },

      {
        name: "profile.employment.totalExperienceMonths",
        required: true,
        label: "Total Experience (Months)",
        type: "number",
        min: 0,
        max: 11,
        placeholder: "Months",

        visibleWhen: {
          field: "profile.employment.employedType",
          in: [
            "PRIVATE",
            "GOVERNMENT",
            "SEMI_GOVERNMENT",
          ],
        },
      },

      {
        name: "profile.employment.designation",
        required: true,
        label: "Name of the department",
        type: "text",
        placeholder: "Enter your department.",

        visibleWhen: {
          field: "profile.employment.employedType",
          in: ["GOVERNMENT", "SEMI_GOVERNMENT"],
        },
      },

      {
        name: "profile.employment.designation",
        required: true,
        label: "Designation",
        type: "creatableSelect",
        placeholder: "Select designation",
        otherPlaceholder: "Enter designation",
        options: toOptions(DESIGNATIONS),

        visibleWhen: {
          field: "profile.employment.employedType",
          equals: "PRIVATE",
        },
      },

      {
        name: "profile.employment.designation",
        required: true,
        label: "Designation",
        type: "text",
        placeholder: "Enter your designation",

        visibleWhen: {
          field: "profile.employment.employedType",
          equals: "BUSINESS",
        },
      },

      {
        name: "profile.employment.companyLocation",
        required: true,
        label: "Work Location",
        type: "text",
        placeholder: "Enter your work location",

        visibleWhen: {
          field: "profile.employment.employedType",
          in: ["GOVERNMENT", "SEMI_GOVERNMENT"],
        },
      },

      {
        name: "profile.employment.companyLocation",
        required: true,
        label: "Company / Firm Location",
        type: "text",
        placeholder: "Enter company or firm location",

        visibleWhen: {
          field: "profile.employment.employedType",
          in: ["PRIVATE", "BUSINESS"],
        },
      },

      {
        name: "profile.employment.jobType",
        required: true,
        label: "Job Type",
        type: "select",
        placeholder: "Select job type",
        options: [
          { label: "Permanent", value: "PERMANENT" },
          { label: "Contractor", value: "CONTRACTOR" },
        ],
        visibleWhen: {
          field: "profile.employment.employedType",
          in: ["GOVERNMENT", "SEMI_GOVERNMENT"],
        },
      },

      {
        name: "profile.employment.typeOfBusiness",
        label: "Type of Business",
        type: "text",
        placeholder: "Enter type of business",

        visibleWhen: {
          field:
            "profile.employment.employedType",
          equals: "BUSINESS",
        },
      },

      {
        name: "profile.employment.linkedInProfile",
        label: "LinkedIn Profile",
        type: "text",
        placeholder: "Enter LinkedIn URL",

        visibleWhen: {
          field: "profile.employment.employedType",
          in: [
            "PRIVATE",
            "GOVERNMENT",
            "SEMI_GOVERNMENT",
          ],
        },
      },
    ],
  },

  {
    id: "family",
    label: "Family",

    fields: [
      {
        name: "profile.family.fatherName",
        label: "Father Name",
        type: "text",
        required: true,
        placeholder: "Enter father name",
      },

      {
        name: "profile.family.motherName",
        label: "Mother Name",
        type: "text",
        required: true,
        placeholder: "Enter mother name",
      },

      {
        name: "profile.family.fatherOccupation",
        required: true,
        label: "Father Occupation",
        type: "text",
        placeholder: "Enter father occupation",
      },

      {
        name: "profile.family.motherOccupation",
        required: true,
        label: "Mother Occupation",
        type: "text",
        placeholder: "Enter mother occupation",
      },

      {
        name: "profile.family.familyType",
        label: "Family Type",
        type: "select",
        required: true,
        placeholder: "Select family type",

        options: [
          {
            label: "Joint",
            value: "JOINT",
          },
          {
            label: "Nuclear",
            value: "NUCLEAR",
          },
        ],
      },

      {
        name: "profile.family.brothers",
        required: true,
        label: "Brothers",
        type: "number",
        min: 0,
        max: 20,
        placeholder: "Enter brothers count",
      },

      {
        name: "profile.family.sisters",
        required: true,
        label: "Sisters",
        type: "number",
        min: 0,
        max: 20,
        placeholder: "Enter sisters count",
      },
    ],
  },

  {
    id: "lifestyle",
    label: "Lifestyle",

    fields: [
      {
        name: "profile.lifestyle.diet",
        label: "Diet",
        type: "select",
        placeholder: "Select diet",

        options: [
          {
            label: "Veg",
            value: "VEG",
          },
          {
            label: "Non Veg",
            value: "NON_VEG",
          },
          {
            label: "Eggitarian",
            value: "EGGITARIAN",
          },
          {
            label: "Jain",
            value: "JAIN",
          },
          {
            label: "Vegan",
            value: "VEGAN",
          },
        ],
      },

      {
        name: "profile.lifestyle.smoking",
        required: true,
        label: "Smoking",
        type: "select",
        placeholder: "Select smoking habit",

        options: [
          {
            label: "No",
            value: "NO",
          },
          {
            label: "Yes",
            value: "YES",
          },
          {
            label: "Occasionally",
            value: "OCCASIONALLY",
          },
        ],
      },

      {
        name: "profile.lifestyle.drinking",
        required: true,
        label: "Drinking",
        type: "select",
        placeholder: "Select drinking habit",

        options: [
          {
            label: "No",
            value: "NO",
          },
          {
            label: "Yes",
            value: "YES",
          },
          {
            label: "Occasionally",
            value: "OCCASIONALLY",
          },
        ],
      },

      {
        name: "profile.healthDisclosure.hasCondition",
        required: true,
        label:
          "Is there any ongoing health condition the user would like us to be aware of?",
        type: "select",
        placeholder: "Select yes or no",

        options: [
          {
            label: "No",
            value: "NO",
          },
          {
            label: "Yes",
            value: "YES",
          },
        ],
      },

      {
        name: "profile.healthDisclosure.details",
        label:
          "Brief health note (only what the user is comfortable sharing)",
        type: "textarea",
        placeholder:
          "Briefly describe the condition or any relevant support needs",
        maxLength: 500,
        fullWidth: true,

        visibleWhen: {
          field:
            "profile.healthDisclosure.hasCondition",
          equals: "YES",
        },
      },
    ],
  },

  {
    id: "hobbies",
    label: "Hobbies",

    fields: [
      {
        name: "profile.hobbiesAndInterests",
        label: "Hobbies & Interests",
        type: "hobbies",
      },
    ],
  },

  {
    id: "partnerPreference",
    label: "Partner Preferences",

    fields: [
      {
        name: "partnerPreference.ageRange.min",
        label: "Min Age",
        type: "number",
        placeholder: "Enter minimum age",
      },

      {
        name: "partnerPreference.ageRange.max",
        label: "Max Age",
        type: "number",
        placeholder: "Enter maximum age",
      },

      {
        name: "partnerPreference.maritalStatus",
        label: "Preferred Marital Status",
        type: "multiSelect",
        placeholder: "Select marital status",

        options: [
          {
            label: "Never Married",
            value: "NEVER_MARRIED",
          },
          {
            label: "Divorced",
            value: "DIVORCED",
          },
          {
            label: "Widowed",
            value: "WIDOWED",
          },
          {
            label: "Awaiting Divorce",
            value: "AWAITING_DIVORCE",
          },
        ],
      },

      /*
       * Preferred Caste
       *
       * ANY_CASTE is a frontend/Admin sentinel.
       * It displays as "Any Caste".
       */
      {
        name: "partnerPreference.caste",
        label: "Preferred Caste",
        type: "multiSelect",
        placeholder: "Select caste",

        options: [
          ANY_CASTE_OPTION,
        ],

        dynamic: "partnerCaste",
      },

      /*
       * Preferred Sub-Caste
       *
       * ANY_SUB_CASTE is a frontend/Admin sentinel.
       * It displays as "Any Sub-Caste".
       */
      {
        name: "partnerPreference.subCaste",
        label: "Preferred Sub Caste",
        type: "multiSelect",
        placeholder: "Select sub caste",

        options: [
          ANY_SUB_CASTE_OPTION,
        ],

        dynamic: "partnerSubCaste",
      },

      {
        name: "partnerPreference.education",
        label: "Preferred Education",
        type: "multiSelect",
        placeholder: "Select education",
        options: toOptions(QUALIFICATIONS),
      },

      {
        name: "partnerPreference.ressident",
        label: "Resident Type",
        type: "multiSelect",
        placeholder: "Select resident type",

        options: [
          {
            label: "Indian",
            value: "Indian",
          },
          {
            label: "NRI",
            value: "NRI",
          },
        ],
      },
    ],
  },

  {
    id: "documents",
    label: "Documents",

    fields: [
      {
        name: "profile.documents.aadhaarNumber",
        label: "Aadhaar Card Number",
        type: "text",
        maxLength: 12,
        placeholder:
          "Enter 12-digit Aadhaar number",
      },

      {
        name: "profile.documents.aadhaarcard",
        label: "Aadhaar Card",
        type: "file",
        accept: ".jpg,.jpeg,.png,.pdf",
      },

      {
        name: "profile.profilePhotoFile",
        label: "Profile Photo",
        type: "adminProfilePhoto",
      },

      {
        name: "profile.newGalleryPhotos",
        label: "Gallery Photos (optional, up to 3)",
        type: "adminGalleryPhotos",
      },
    ],
  },

  {
    id: "about",
    label: "About",

    fields: [
      {
        name: "profile.about.aboutMe",
        required: true,
        label: "About Me",
        type: "textarea",
        fullWidth: true,
        rows: 6,
        maxLength: 2000,
        placeholder: "Write something about user",
      },
    ],
  },
];
