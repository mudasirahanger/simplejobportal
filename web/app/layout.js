import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import BootstrapClient from '@/components/BootstrapClient';

export const metadata = {
  title: 'JobPortal – Find your next job',
  description: 'Search and apply for the latest jobs.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-light">
        <AuthProvider>
          <Navbar />
          <main className="container py-4">{children}</main>
        </AuthProvider>
        <BootstrapClient />
      </body>
    </html>
  );
}