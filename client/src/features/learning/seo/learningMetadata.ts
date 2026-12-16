import { lessonPaths } from "../../ipa/content/routes.ts";

export const stableLearningPathnames = [
  "/hoc",
  "/hoc/ipa/games",
  "/hoc/ipa/chart",
  ...lessonPaths.keys(),
];

export function learningRouteMetadata(path: string) {
  const pathname = path.replace(/\/$/, "").replace(/^\/hoc\/ipa$/, "/hoc");
  const symbol = lessonPaths.get(pathname);
  const indexed = stableLearningPathnames.includes(pathname);
  const valid =
    indexed || ["/hoc/ipa/practice", "/hoc/ipa/progress"].includes(pathname);
  const title = pathname.endsWith("/games")
    ? "Trò chơi nghe và ghép âm IPA"
    : symbol
      ? `Âm /${symbol}/ trong ${pathname.split("/").at(-1)}`
      : pathname.endsWith("/chart")
        ? "Bảng IPA Anh–Mỹ"
        : valid
          ? "Luyện phát âm Anh–Mỹ"
          : "Không tìm thấy bài học";
  return {
    title: title + " | Lớp học cô Vy",
    description:
      title + ". Học khẩu hình, nghe mẫu và luyện nói trên thiết bị của em.",
    canonical: indexed ? "https://tienganhcovy.com" + pathname : undefined,
    valid,
    robots: indexed ? "index,follow" : "noindex,follow",
  };
}
