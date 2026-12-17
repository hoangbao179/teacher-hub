import { lessonPaths } from "../../ipa/content/routes.ts";

export const stableLearningPathnames = [
  "/hoc",
  "/hoc/ipa",
  "/hoc/alphabet",
  "/hoc/alphabet/games",
  ...Array.from("abcdefghijklmnopqrstuvwxyz", c => "/hoc/alphabet/" + c),
  "/hoc/ipa/games",
  "/hoc/ipa/chart",
  ...lessonPaths.keys(),
];

export function learningRouteMetadata(path: string) {
  const pathname = path.replace(/\/$/, "");
  const symbol = lessonPaths.get(pathname);
  const indexed = stableLearningPathnames.includes(pathname);
  const valid =
    indexed || ["/hoc/ipa/practice", "/hoc/ipa/progress"].includes(pathname);
  const alphabet = indexed && pathname.startsWith("/hoc/alphabet");
  const title = pathname === "/hoc" ? "Góc tự học tiếng Anh"
    : alphabet ? pathname.endsWith("/games") ? "Trò chơi bảng chữ cái"
      : pathname.endsWith("/alphabet") ? "Bảng chữ cái tiếng Anh A–Z"
        : "Học chữ " + pathname.slice(-1).toUpperCase() + " trong tiếng Anh"
    : pathname.endsWith("/games")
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
    description: alphabet || pathname === "/hoc"
      ? title + ". Nghe tên chữ cái Anh–Mỹ, xem từ mẫu và chơi cùng chữ."
      : title + ". Học khẩu hình, nghe mẫu và luyện nói trên thiết bị của em.",
    canonical: indexed ? "https://tienganhcovy.com" + pathname : undefined,
    valid,
    robots: indexed ? "index,follow" : "noindex,follow",
  };
}
