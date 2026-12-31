import { useEffect, useRef, useState } from "react";
import { HOBBY_GROUPS, HOBBY_GROUP_LIMIT } from "../../../constants/hobbies";

const namedCount = (values, group) =>
  values.filter((hobby) => hobby !== "Others" && group.items.includes(hobby)).length;

// A saved "Others" never recorded which section it came from. Show it in
// the first section that still has room, so it takes one slot -- not one
// slot in every section, which would wrongly block picks elsewhere.
const initialOthersGroups = (values) => {
  if (!values.includes("Others")) return new Set();
  const withRoom = HOBBY_GROUPS.find((group) => namedCount(values, group) < HOBBY_GROUP_LIMIT);
  return new Set([(withRoom || HOBBY_GROUPS[0]).title]);
};

const limitMessage = (groupTitle) =>
  `You can select only ${HOBBY_GROUP_LIMIT} hobbies from ${groupTitle}.`;

const HobbiesSelector = ({ label, value = [], error, onChange }) => {
  const selectedValues = Array.isArray(value) ? value : [];
  const [othersActiveGroups, setOthersActiveGroups] = useState(() =>
    initialOthersGroups(selectedValues),
  );
  const [limitNotice, setLimitNotice] = useState(null);
  // The last list this component emitted. Lets the effect below tell a
  // value it caused apart from one loaded from outside (edit mode), so
  // picking "Others" in one section no longer lights it up in all three.
  const lastEmitted = useRef(null);

  const emit = (next) => {
    lastEmitted.current = next.join("|");
    onChange(next);
  };

  useEffect(() => {
    if (lastEmitted.current === selectedValues.join("|")) return;
    setOthersActiveGroups(initialOthersGroups(selectedValues));
  }, [selectedValues.includes("Others")]);

  const groupCount = (group) =>
    namedCount(selectedValues, group) + (othersActiveGroups.has(group.title) ? 1 : 0);

  // Max 3 per section (its Others chip included); deselecting is always allowed.
  const blockedByLimit = (group) => {
    if (groupCount(group) < HOBBY_GROUP_LIMIT) return false;
    setLimitNotice({ group: group.title, text: limitMessage(group.title) });
    return true;
  };

  const toggleHobby = (group, hobby) => {
    if (selectedValues.includes(hobby)) {
      setLimitNotice(null);
      emit(selectedValues.filter((item) => item !== hobby));
      return;
    }
    if (blockedByLimit(group)) return;
    setLimitNotice(null);
    emit([...selectedValues, hobby]);
  };

  const toggleOthers = (group) => {
    const activating = !othersActiveGroups.has(group.title);
    if (activating && blockedByLimit(group)) return;
    setLimitNotice(null);

    const next = new Set(othersActiveGroups);
    if (activating) next.add(group.title);
    else next.delete(group.title);
    setOthersActiveGroups(next);

    const hasOthers = selectedValues.includes("Others");
    if (next.size > 0 && !hasOthers) emit([...selectedValues, "Others"]);
    if (next.size === 0 && hasOthers) {
      emit(selectedValues.filter((item) => item !== "Others"));
    }
  };

  return (
    <div className="md:col-span-2">
      <label className="mb-3 block text-sm font-medium text-gray-700">
        {label}
      </label>

      <div className="space-y-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
        {HOBBY_GROUPS.map((group) => (
          <div key={group.title}>
            <h4 className="mb-2 text-sm font-semibold text-gray-800">
              {group.title}
            </h4>

            <div className="flex flex-wrap gap-2">
              {group.items.map((hobby) => {
                const selected = hobby === "Others"
                  ? othersActiveGroups.has(group.title)
                  : selectedValues.includes(hobby);

                return (
                  <button
                    key={hobby}
                    type="button"
                    onClick={() => hobby === "Others" ? toggleOthers(group) : toggleHobby(group, hobby)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      selected
                        ? "bg-red-600 text-white shadow-sm"
                        : "bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-red-50 hover:text-red-600"
                    }`}
                  >
                    {hobby}
                  </button>
                );
              })}
            </div>

            {limitNotice?.group === group.title ? (
              <p className="mt-2 text-xs font-medium text-red-600" role="alert">
                {limitNotice.text}
              </p>
            ) : null}
          </div>
        ))}
      </div>

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};

export default HobbiesSelector;
