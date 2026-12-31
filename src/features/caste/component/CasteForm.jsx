import { useState } from "react";
import FullWidthCard from "../../../components/ui/FullWidthCard";
import Input from "../../../components/ui/Input";
import { createCaste, updateCaste } from "../casteService.js";
import Button from "../../../components/ui/Button";
import Select from "../../../components/ui/Select";
import { RELIGIONS } from "../../../constants/religions";

const CasteForm = ({ data = null, castes = [], onSuccess = () => {} }) => {
  const [mode, setMode] = useState(data || castes.length > 0 ? "update" : "create");

  const [formData, setFormData] = useState(() => ({
    casteId: data?._id || "",
    religion: data?.religion || "",
    casteName: data?.casteName || "",
    subCastes: data?.subCastes?.join(", ") || "",
  }));

  const [loading, setLoading] = useState(false);

  const handleChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      casteId: "",
      religion: "",
      casteName: "",
      subCastes: "",
    });

    setMode("create");
  };

  const handleSubmit = async () => {
    if (!formData.religion || !formData.casteName.trim()) {
      window.alert("Religion and caste name are required.");
      return;
    }
    try {
      setLoading(true);

      const payload = {
        religion: formData.religion,
        casteName: formData.casteName,
        subCastes: formData.subCastes
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };



      if (mode === "create") {
        await createCaste(payload);
      } else {
        await updateCaste(formData.casteId, payload);
      }

      await onSuccess()

      resetForm();
    } catch (error) {
      console.log(error);
      window.alert(error?.response?.data?.message || "Unable to save caste");
    } finally {
      setLoading(false);
    }
  };

  const handleCasteSelect = (casteId) => {
  const selectedCaste = castes.find(
    (caste) => caste._id === casteId
  );

  setFormData((prev) => ({
    ...prev,
    casteId,
    religion: selectedCaste?.religion || "",
    casteName: selectedCaste?.casteName || "",
    subCastes: selectedCaste?.subCastes?.join(", ") || "",
  }));

  setMode("update");
};

  return (
    <FullWidthCard title="Manage Caste">
      <div className="space-y-6">
        {/* Mode Selection */}

        {/* Form */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Select
            label="Religion"
            value={formData.religion}
            onChange={(e) => handleChange("religion", e.target.value)}
            options={RELIGIONS.map((religion) => ({ label: religion, value: religion }))}
          />
          {castes.length > 0 ? (
            <Select
              label="Select Caste"
              value={formData.casteId}
               onChange={(e) => handleCasteSelect(e.target.value)}
              options={castes.map((caste) => ({
                label: `${caste.casteName}${caste.religion ? ` (${caste.religion})` : ""}`,
                value: caste._id,
              }))}
            />
          ) : (
            <Input
              label="Caste Name"
              placeholder="Enter caste name"
              value={formData.casteName}
              onChange={(e) => handleChange("casteName", e.target.value)}
            />
          )}

          <Input
            label="Sub Castes"
            placeholder="e.g. Iyer, Iyengar"
            value={formData.subCastes}
            onChange={(e) => handleChange("subCastes", e.target.value)}
          />
        </div>

        {/* Buttons */}

        <div className="flex gap-3">
          <Button onClick={handleSubmit} disabled={loading}>
            {loading
              ? "Saving..."
              : mode === "create"
                ? "Create Caste"
                : "Update Caste"}
          </Button>

          <Button variant="secondary" onClick={resetForm}>
            Cancel
          </Button>
        </div>
      </div>
    </FullWidthCard>
  );
};

export default CasteForm;
