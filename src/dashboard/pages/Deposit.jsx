import { WalletShell, DepositPanel } from '../components/walletParts'

export default function Deposit() {
  return <WalletShell>{({ onDone }) => <DepositPanel onDone={onDone} />}</WalletShell>
}
