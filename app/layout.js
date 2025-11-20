import './globals.css'
import { FinanceProvider } from '@/lib/financeContext'
import Navigation from '@/components/Navigation'
import GlobalAddTransaction from '@/components/GlobalAddTransaction'
import Header from '@/components/Header'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
    title: 'Finance Tracker',
    description: 'Track your finances, wallets, and reimbursements',
    manifest: '/manifest.json',
    themeColor: '#0a0a0a',
    viewport: {
        width: 'device-width',
        initialScale: 1,
        maximumScale: 1,
        userScalable: false,
    },
    other: {
        'mobile-web-app-capable': 'yes',
    },
    appleWebApp: {
        capable: true,
        statusBarStyle: 'black-translucent',
        title: 'Finance Tracker',
    },
}

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <FinanceProvider>
                    <Header />
                    <div style={{ paddingTop: '80px', paddingBottom: '80px' }}>
                        {children}
                    </div>
                    <GlobalAddTransaction />
                    <Navigation />
                </FinanceProvider>
            </body>
        </html>
    )
}
