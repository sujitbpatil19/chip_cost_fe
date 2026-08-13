import '@/styles/globals.scss';
import ReduxProvider from '@/store/ReduxProvider';

export const metadata = {
  title: 'ChipCost — AI Cost Estimator',
  description: 'Estimate chip design costs with AI-powered insights.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );
}
