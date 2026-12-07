export type Category = {
  id: string;
  name: string;
  icon: "camera" | "mic" | "music" | "video" | "palette";
  aliases?: string[];
};

export const categories: Category[] = [
  {
    id: "1",
    name: "Photography Studio",
    icon: "camera",
    aliases: ["Photo Studio"],
  },
  {
    id: "2",
    name: "Podcast Room",
    icon: "mic",
    aliases: ["Podcast Studio"],
  },
  {
    id: "3",
    name: "Music Studio",
    icon: "music",
  },
  {
    id: "4",
    name: "Video Production",
    icon: "video",
    aliases: ["Video Production Studio", "Sound Stage"],
  },
  {
    id: "5",
    name: "Creative Space",
    icon: "palette",
    aliases: ["Creative Workspace", "Meeting Room"],
  },
  {
    id: "6",
    name: "Painting Studio",
    icon: "palette",
    aliases: ["Art Workshop"],
  },
];

export const categoryBadgeColors: Record<string, string> = {
  "Photography Studio": "bg-emerald-500",
  "Photo Studio": "bg-emerald-500",
  "Podcast Room": "bg-indigo-500",
  "Podcast Studio": "bg-indigo-500",
  "Music Studio": "bg-orange-500",
  "Video Production": "bg-sky-500",
  "Video Production Studio": "bg-sky-500",
  "Sound Stage": "bg-sky-500",
  "Creative Space": "bg-violet-500",
  "Creative Workspace": "bg-violet-500",
  "Meeting Room": "bg-violet-500",
  "Painting Studio": "bg-pink-500",
  "Art Workshop": "bg-pink-500",
};

export function getCategoryBadgeColor(category?: string): string {
  if (!category) return "bg-emerald-500";
  return categoryBadgeColors[category.trim()] ?? "bg-emerald-500";
}

export function matchesCategory(
  studioCategory: string | undefined,
  selectedCategory: string
): boolean {
  if (!selectedCategory || selectedCategory === "All") return true;
  if (!studioCategory) return false;

  const target = selectedCategory.trim().toLowerCase();
  const actual = studioCategory.trim().toLowerCase();
  if (actual === target) return true;

  const group = categories.find(
    (cat) =>
      cat.name.toLowerCase() === target ||
      cat.aliases?.some((alias) => alias.toLowerCase() === target)
  );

  if (!group) return false;

  const allNames = [group.name, ...(group.aliases ?? [])].map((item) =>
    item.toLowerCase()
  );
  return allNames.includes(actual);
}
