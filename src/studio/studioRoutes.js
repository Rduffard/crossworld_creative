export const squashDemoUrl = "https://squash.crossworldcreative.com/public/demo";
export const southernImplicationAvailability = "Listening link currently unavailable.";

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
      ["The Southern Implication", null, southernImplicationAvailability],
      ["Solo projects", "/music/solo-projects"],
    ],
  },
  { label: "Writing", path: "/writing" },
  { label: "Community", path: "/community" },
];
