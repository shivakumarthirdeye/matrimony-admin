import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import FullWidthCard from "../../../components/ui/FullWidthCard";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import Select from "../../../components/ui/Select";
import ImagePreviewUpload from "../../../components/ui/ImagePreviewUpload";
import Modal from "../../../components/ui/Modal.jsx";
import { resolveMediaUrl } from "../../../utils/resolveMediaUrl";
import {
  DISTRICTS_BY_STATE,
  getDistrictOptionsForStates,
} from "../../../constants/districtsByState";

import {
  createVendor,
  getVendorById,
  setVendorStatus,
  updateVendor,
} from "../vendorServices.js";

const initialFormData = {
  vendorName: "",
  serviceCategory: "",
  location: "",
  state: "",
  city: "",
  contactNumber: "",
  email: "",
  experience: "",
  portfolioLink: "",
  about: "",
  image: null,
  imagePreview: "",
};

const stateOptions = Object.keys(DISTRICTS_BY_STATE).map((state) => ({
  label: state,
  value: state,
}));

const serviceCategoryOptions = [
  { label: "Photography", value: "Photography" },
  { label: "Beautician", value: "Beautician" },
  { label: "Wedding Services", value: "Wedding Services" },
  { label: "Catering", value: "Catering" },
  { label: "Wedding Planner", value: "Wedding Planner" },
  { label: "Marriage Hall", value: "Marriage Hall" },

];

const BackButton = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M19 12H5" />
      <path d="M12 19l-7-7 7-7" />
    </svg>
    Back to list
  </button>
);

const VendorForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState(initialFormData);
  const [pageLoading, setPageLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);

  const handleChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  useEffect(() => {
    if (!isEditMode) return;

    const fetchVendorDetails = async () => {
      try {
        setPageLoading(true);

        const res = await getVendorById(id);
        const vendor = res?.data;

        setFormData({
          vendorName: vendor?.vendorName || "",
          serviceCategory: vendor?.serviceCategory || "",
          location: vendor?.location || "",
          state: vendor?.state || "",
          city: vendor?.city || "",
          contactNumber: vendor?.contactNumber || "",
          email: vendor?.email || "",
          experience: vendor?.experience || "",
          portfolioLink: vendor?.portfolioLink || "",
          about: vendor?.about || "",
          image: null,
          imagePreview: resolveMediaUrl(vendor?.image?.url) || "",
        });
        setIsActive(vendor?.isActive !== false);
      } catch (error) {
        console.log(error);
      } finally {
        setPageLoading(false);
      }
    };

    fetchVendorDetails();
  }, [id, isEditMode]);

//   const resetForm = () => {
//     setFormData(initialFormData);
//   };

  const handleRemoveImage = () => {
    setFormData((prev) => ({
      ...prev,
      image: null,
      imagePreview: "",
    }));
  };

  // Changing the state clears the district, since districts belong to one
  // state. The Location text follows the picks while it's empty or still the
  // text filled in from them; once the admin types their own, it's kept.
  const autoLocation = (city, state) => (city && state ? `${city}, ${state}` : "");

  const handleStateChange = (state) => {
    setFormData((prev) => ({
      ...prev,
      state,
      city: "",
      location: prev.location === autoLocation(prev.city, prev.state) ? "" : prev.location,
    }));
  };

  const handleCityChange = (city) => {
    setFormData((prev) => ({
      ...prev,
      city,
      location:
        !prev.location.trim() || prev.location === autoLocation(prev.city, prev.state)
          ? autoLocation(city, prev.state)
          : prev.location,
    }));
  };

  const handleSubmit = async () => {
    // The vendor directory's Location filter only finds vendors that have
    // both of these.
    if (!formData.state || !formData.city) {
      toast.error("Please select the vendor's State and City / District.");
      return;
    }

    try {
      setLoading(true);

      const payload = new FormData();

      payload.append("vendorName", formData.vendorName);
      payload.append("serviceCategory", formData.serviceCategory);
      payload.append("location", formData.location);
      payload.append("state", formData.state);
      payload.append("city", formData.city);
      payload.append("contactNumber", formData.contactNumber);
      payload.append("email", formData.email || "");
      payload.append("experience", formData.experience || 0);
      payload.append("portfolioLink", formData.portfolioLink || "");
      payload.append("about", formData.about || "");

      if (formData.image) {
        payload.append("image", formData.image);
      }

      if (isEditMode) {
        await updateVendor(id, payload);
      } else {
        await createVendor(payload);
      }

      toast.success(isEditMode ? "Vendor updated successfully" : "Vendor created successfully");
      navigate("/vendors");
    } catch (error) {
      console.log(error);
      toast.error(error?.message || "Could not save vendor. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmStatusChange = async () => {
    try {
      setStatusLoading(true);
      const res = await setVendorStatus(id, !isActive);
      setIsActive(res?.data?.isActive ?? !isActive);
      setShowStatusModal(false);
    } catch (error) {
      console.log(error);
    } finally {
      setStatusLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="space-y-4">
        <BackButton onClick={() => navigate("/vendors")} />

        <FullWidthCard title="Vendor Details">
          <p className="text-sm text-gray-500">Loading vendor details...</p>
        </FullWidthCard>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <BackButton onClick={() => navigate("/vendors")} />

      <FullWidthCard title={isEditMode ? "Update Vendor" : "Add New Vendor"}>
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ImagePreviewUpload
              label="Vendor Image"
              value={formData.image}
              previewUrl={formData.imagePreview}
              onChange={(file) => {
                handleChange("image", file);
                handleChange("imagePreview", "");
              }}
              onRemove={handleRemoveImage}
            />

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                About
              </label>

              <textarea
                placeholder="Write Bio"
                value={formData.about}
                onChange={(e) => handleChange("about", e.target.value)}
                className="min-h-[170px] w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input
              label="Vendor Name"
              placeholder="Enter vendor name"
              value={formData.vendorName}
              onChange={(e) =>
                handleChange("vendorName", e.target.value)
              }
            />

            <Select
              label="Service Category"
              value={formData.serviceCategory}
              onChange={(e) =>
                handleChange("serviceCategory", e.target.value)
              }
              options={serviceCategoryOptions}
            />

            <Select
              label="State"
              required
              value={formData.state}
              onChange={(e) => handleStateChange(e.target.value)}
              options={stateOptions}
              placeholder="Select State"
            />

            <Select
              label="City / District"
              required
              value={formData.city}
              onChange={(e) => handleCityChange(e.target.value)}
              options={getDistrictOptionsForStates(formData.state ? [formData.state] : [])}
              placeholder={formData.state ? "Select City / District" : "Select State first"}
              disabled={!formData.state}
            />

            <Input
              label="Location (shown to users)"
              placeholder="Area, City"
              value={formData.location}
              onChange={(e) => handleChange("location", e.target.value)}
            />

            <Input
              label="Contact Number"
              placeholder="+91 XXXXX XXXXX"
              value={formData.contactNumber}
              onChange={(e) =>
                handleChange("contactNumber", e.target.value)
              }
            />

            <Input
              label="Email"
              type="email"
              placeholder="vendor@example.com"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
            />

            <Input
              label="Experience"
              placeholder="3 Years"
              value={formData.experience}
              onChange={(e) => handleChange("experience", e.target.value)}
            />

            <Input
              label="Portfolio Link"
              placeholder="Paste Link here"
              value={formData.portfolioLink}
              onChange={(e) =>
                handleChange("portfolioLink", e.target.value)
              }
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={handleSubmit} disabled={loading}>
              {loading
                ? "Saving..."
                : isEditMode
                  ? "Update Vendor"
                  : "Save Vendor"}
            </Button>

            <Button
              variant="secondary"
              onClick={() => navigate("/vendors")}
              disabled={loading}
            >
              Cancel
            </Button>

            {isEditMode && (
              <Button
                type="button"
                variant={isActive ? "danger" : "secondary"}
                onClick={() => setShowStatusModal(true)}
                disabled={loading}
                className="ml-auto"
              >
                {isActive ? "Deactivate Vendor" : "Activate Vendor"}
              </Button>
            )}
          </div>
        </div>
      </FullWidthCard>

      {showStatusModal && (
        <Modal
          open={showStatusModal}
          onClose={() => {
            if (statusLoading) return;
            setShowStatusModal(false);
          }}
        >
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">
              {isActive ? "Deactivate this vendor?" : "Activate this vendor?"}
            </h2>

            <p className="text-gray-600">
              {isActive ? (
                <>
                  <span className="font-semibold text-gray-900">{formData.vendorName}</span>
                  {" "}will be hidden from the vendor directory on both the mobile app and website
                  immediately. {formData.email ? "The vendor will be notified by email." : ""}
                </>
              ) : (
                <>
                  <span className="font-semibold text-gray-900">{formData.vendorName}</span>
                  {" "}will become visible again on the mobile app and website.
                  {formData.email ? " The vendor will be notified by email." : ""}
                </>
              )}
            </p>

            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setShowStatusModal(false)}
                disabled={statusLoading}
              >
                Cancel
              </Button>

              <Button
                variant={isActive ? "danger" : "primary"}
                onClick={handleConfirmStatusChange}
                disabled={statusLoading}
              >
                {statusLoading
                  ? "Please wait..."
                  : isActive
                    ? "Yes, Deactivate"
                    : "Yes, Activate"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default VendorForm;