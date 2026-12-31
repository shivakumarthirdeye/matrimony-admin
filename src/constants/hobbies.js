// Client rule: at most 3 picks per section (its "Others" chip included).
export const HOBBY_GROUP_LIMIT = 3;

// Canonical hobby sections (same as the server, web app and mobile app).
export const HOBBY_GROUPS = [
  {
    title: "Entertainment",
    items: [
      "Music",
      "Movies",
      "Web Series",
      "Reading",
      "Podcasts",
      "Others",
    ],
  },

  {
    title: "Lifestyle & Activities",
    items: [
      "Traveling",
      "Cooking",
      "Gardening",
      "Shopping",
      "Driving",
      "Smoking",
      "Drinking",
      "Others",
    ],
  },

  {
    title: "Fitness & Health",
    items: [
      "Gym",
      "Yoga",
      "Running",
      "Meditation",
      "Sports",
      "Cycling",
      "Others",
    ],
  },
];
