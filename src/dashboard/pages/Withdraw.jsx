import { WalletShell, WithdrawPanel } from '../components/walletParts'

export default function Withdraw() {
  return <WalletShell>{({ summary, onDone }) => <WithdrawPanel summary={summary} onDone={onDone} />}</WalletShell>
}
