import { GeistSans } from "geist/font/sans";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${GeistSans.variable} ${GeistSans.className} min-h-screen bg-[#fcfdff] antialiased`}
    >
      {children}
    </div>
  );
}
