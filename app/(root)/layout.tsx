export default function RootRedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ background: "#08090B" }}>{children}</body>
    </html>
  );
}
