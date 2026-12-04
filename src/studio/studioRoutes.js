export const studioRoutes = [
  { label: "Studio", path: "/studio" },
  {
    label: "Engineering",
    path: "/engineering",
    links: [
      ["Engineering portfolio", "/dashboard/projects"],
      ["Squash", "/dashboard/projects/squash"],
      ["WTWR", "/dashboard/projects/wtwr"],
    ],
  },
  {
    label: "Games",
    path: "/games",
    links: [
      ["Sanguine Archipelago", "/dashboard/projects/archipelago"],
      ["Loom", "/dashboard/projects/loom"],
      ["Taxi Cop game concept", "/games/taxi-cop"],
    ],
  },
  {
    label: "Music",
    path: "/music",
    links: [
      ["Pale Shelter", "https://paleshelter.crossworldcreative.com"],
      ["The Southern Implication", "https://thesouthernimplication.crossworldcreative.com"],
      ["Solo projects", "/music/solo-projects"],
    ],
  },
  {
    label: "Writing",
    path: "/writing",
    links: [
      ["Taxi Cop novel", "/dashboard/literature/taxi-cop"],
      ["Persona Non Grata", "/dashboard/literature/persona-non-grata"],
    ],
  },
  {
    label: "Community",
    path: "/community",
    links: [
      ["Browse community spaces", "/dashboard/community"],
      ["Development log", "/studio#updates"],
    ],
  },
];
