import { Box, Button, Card, Stack, Typography } from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import type { PublicBook } from "../types";

export function BookCard({ book }: { book: PublicBook }) {
  const { search } = useLocation();
  const isTeacherBook = book.bookType === "TEACHER_BOOK";
  const bookTypeLabel = isTeacherBook ? "Tài liệu giáo viên" : "Sách học sinh";
  return (
    <Card component="article" variant="outlined" data-testid={`book-card-${book.slug}`} sx={{ py: 2, border: 0, borderTop: "1px solid", borderColor: "divider", borderRadius: 0, display: "grid", gridTemplateColumns: { xs: "36% minmax(0,1fr)", sm: "148px minmax(0,1fr)" }, gridTemplateAreas: { xs: '"cover content" "action action"', sm: '"cover content" "cover action"' }, gap: 2, alignItems: "center", boxShadow: "none", bgcolor: "transparent" }}>
      <Box component="img" src={book.coverUrl} alt={`Bìa minh họa ${book.title}`} loading="lazy" sx={{ gridArea: "cover", display: "block", width: "100%", height: "auto", aspectRatio: "3 / 4", objectFit: "contain", borderRadius: "3px 8px 8px 3px" }} />
      <Stack spacing={1} sx={{ gridArea: "content", minWidth: 0, justifyContent: "center" }}>
        <Typography color="primary.dark" sx={{ fontSize: 13, fontWeight: 700 }}>
          {book.seriesName} · Lớp {book.grade}{book.volume && ` · Tập ${book.volume}`}
        </Typography>
        <Typography color="text.secondary" variant="body2">{bookTypeLabel}</Typography>
        <Box>
          <Typography component="h3" sx={{ fontWeight: 800, fontSize: { xs: 18, sm: 20 }, lineHeight: 1.35 }}>{book.title}</Typography>
          <Typography data-testid="book-description" color="text.secondary" sx={{ display: { xs: "none", sm: "block" }, mt: 0.5, fontSize: 13 }}>{isTeacherBook ? "Tài liệu hỗ trợ giảng dạy" : `Sách học sinh Tiếng Anh lớp ${book.grade}`}</Typography>
        </Box>
      </Stack>
      <Button component={Link} to={`/sach/${book.seriesSlug}/${book.slug}${search}`} variant="contained" fullWidth sx={{ gridArea: "action", minHeight: 46, alignSelf: "end", bgcolor: "primary.main", borderRadius: 2, "&:hover": { bgcolor: "primary.dark" } }}>
        {isTeacherBook ? "Mở tài liệu" : "Mở sách"}
      </Button>
    </Card>
  );
}
