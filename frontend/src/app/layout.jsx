import './globals.css';
import { AuthProvider } from '../context/AuthContext';

export const metadata = {
  title: 'RAILMIND AI — Train Traffic Control & Section Optimizer',
  description: 'AI-Powered Precise Train Traffic Control & Section Throughput Maximizer for Indian Railways. Deep RL (PPO) + OR-Tools CP-SAT solving the section controller optimization problem.',
  keywords: 'Indian Railways, AI, Train Traffic Control, Deep Reinforcement Learning, PPO, Section Throughput, SIH 2025',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
