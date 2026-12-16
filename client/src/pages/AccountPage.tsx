import { ThemeProvider } from "@mui/material/styles";
import { adminTheme, publicUiTokens as studio } from "../theme";
import { CheckCircleOutlined, Logout } from "@mui/icons-material";
import { Box, Button, Card, CardContent, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export function AccountPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const displayName = auth.user?.displayName.trim() || "Cô Vy";
  const username = auth.user?.username || "—";
  const initial = displayName.charAt(0).toLocaleUpperCase("vi-VN") || "V";

  async function logout() {
    setLoggingOut(true);
    await auth.logout();
    navigate("/admin/login", { replace: true });
  }

  return (
    <ThemeProvider theme={adminTheme}>
    <Stack spacing={{ xs: 1.5, md: 2 }} data-testid="account-page" sx={{ width: "100%", maxWidth: 540, px: 2, py: { xs: 4, md: 8 }, mx: "auto", minWidth: 0, overflowX: "clip" }}>
      <Box>
        <Typography component="h1" variant="h5">Tài khoản</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Thông tin đăng nhập của cô Vy.</Typography>
      </Box>

      <Card component="section" aria-labelledby="account-name" sx={{ borderColor: studio.border, bgcolor: "white", borderRadius: studio.radius, boxShadow: studio.shadow }}>
        <CardContent><Stack spacing={2}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
            <Box aria-hidden="true" sx={{ display: "grid", placeItems: "center", width: 64, height: 64, flexShrink: 0, borderRadius: "50%", color: "common.white", bgcolor: studio.primary, fontSize: 25, fontWeight: 700 }}>{initial}</Box>
            <Stack spacing={0.25} sx={{ minWidth: 0 }}>
              <Typography id="account-name" component="h2" variant="h6" sx={{ overflowWrap: "anywhere" }}>{displayName}</Typography>
              <Typography color="text.secondary" sx={{ overflowWrap: "anywhere" }}>Tên đăng nhập: {username}</Typography>
            </Stack>
          </Stack>

          <Stack direction="row" spacing={1} sx={{ alignItems: "center", p: 1.5, borderRadius: 2, bgcolor: studio.paper }}>
            <CheckCircleOutlined color="success" />
            <Box>
              <Typography variant="subtitle2">Đang đăng nhập</Typography>
              <Typography variant="body2" color="text.secondary">Tài khoản đang hoạt động trên thiết bị này.</Typography>
            </Box>
          </Stack>

          <Button component={Link} to="/" variant="contained" fullWidth sx={{ minHeight: 44 }}>Trang chủ</Button>
          <Button fullWidth variant="outlined" startIcon={<Logout />} disabled={loggingOut} onClick={() => void logout()} sx={{ minHeight: 44 }}>
            {loggingOut ? "Đang đăng xuất…" : "Đăng xuất"}
          </Button>
        </Stack></CardContent>
      </Card>

    </Stack>
    </ThemeProvider>
  );
}
