import "../globals.css";

export const metadata = {
  title: "mazChain | Admin Console",
  description: "Administrative oversight and management.",
};

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#0b0e11]">
      {children}
    </div>
  );
}