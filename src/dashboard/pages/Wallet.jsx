import { Navigate, useSearchParams } from 'react-router-dom'
import { WalletShell, HistoryTable } from '../components/walletParts'

/** /dashboard/wallet — balance and transaction history. Old ?tab= links go to the new pages. */
export default function Wallet() {
  const [params] = useSearchParams()
  const tab = params.get('tab')
  if (tab === 'deposit') return <Navigate to="/dashboard/deposit" replace />
  if (tab === 'withdraw') return <Navigate to="/dashboard/withdraw" replace />
  return <WalletShell>{() => <HistoryTable />}</WalletShell>
}
