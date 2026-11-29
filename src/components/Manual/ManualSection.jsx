import { Box, Typography, Divider } from "@mui/material";

// 가이드·업데이트 내역 두 탭이 같은 섹션 모양을 쓰도록 공용으로 둔다
export default function ManualSection({ title, children }) {
  return (
    <Box sx={{ mb: 5 }}>
      <Typography
        variant="h5"
        component="h2"
        sx={{ fontWeight: 700, fontSize: "1.9rem", mb: 2 }}
      >
        {title}
      </Typography>
      <Divider sx={{ mb: 2.5, borderColor: "primary.main", opacity: 0.4 }} />
      {children}
    </Box>
  );
}
