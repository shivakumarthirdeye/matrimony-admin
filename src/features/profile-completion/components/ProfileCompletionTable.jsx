const ProfileCompletionTable = ({
  data = [],
  onViewDetails,
}) => {
  if (!data.length) {
    return (
      <div className="p-6 text-center text-gray-500 border rounded-xl">
        No incomplete profiles
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border">
      <div className="overflow-x-auto">
        <table className="w-full">

          {/* HEADER */}
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">#</th>
              <th className="px-4 py-3 text-left">Profile</th>
              <th className="px-4 py-3 text-center">Completion</th>
              <th className="px-4 py-3 text-center">Missing Fields</th>
              <th className="px-4 py-3 text-center">Action</th>
            </tr>
          </thead>

          {/* BODY */}
          <tbody>
            {data.map((user, index) => (
              <tr key={user._id} className="border-t">

                {/* INDEX */}
                <td className="px-4 py-4 text-left">
                  {index + 1}
                </td>

                {/* PROFILE */}
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                      {user.profilePicture ? (
                        <img
                          src={user.profilePicture}
                          alt={user.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-semibold text-gray-600">
                          {user.name?.charAt(0)?.toUpperCase()}
                        </span>
                      )}
                    </div>

                    <span className="font-medium">
                      {user.name || "Unknown"}
                    </span>

                  </div>
                </td>

                {/* COMPLETION */}
                <td className="px-4 py-4 text-center">
                  <div className="flex flex-col items-center gap-1">

                    <div className="w-28 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${user.completionPercentage || 0}%` }}
                      />
                    </div>

                    <span className="text-sm text-gray-600">
                      {user.completionPercentage || 0}%
                    </span>

                  </div>
                </td>

                {/* MISSING FIELDS */}
                <td className="px-4 py-4 text-center">
                  <span className="text-sm text-red-600">
                    {user.missingFieldsCount || 0} missing
                  </span>
                </td>

                {/* ACTION */}
                <td className="px-4 py-4 text-center">
                  <button
                    onClick={() => onViewDetails(user)}
                    className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    View Details
                  </button>
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>
    </div>
  );
};

export default ProfileCompletionTable;