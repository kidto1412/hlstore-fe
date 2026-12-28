import { CardElevated } from "@/components/ui/card-elevated"
import { Badge } from "@/components/ui/badge"

export default function ResellerDeposit() {
  return (
    <div className="min-h-[1024px] flex bg-dark-surface">

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-title-lg text-dark-on-surface">Saldo Deposit Reseller</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Deposit saldo untuk transaksi tanpa perlu pembayaran per pesanan.
          </p>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          <CardElevated className="h-full">
            <header className="flex items-center justify-between">
              <h2 className="font-body text-label-md text-dark-on-surface-variant">Saldo Saat Ini</h2>
              <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
                account_balance_wallet
              </span>
            </header>
            <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">Rp 2.500.000</p>
            <span className="font-body text-body-sm text-dark-on-surface-variant">Saldo dapat digunakan untuk transaksi top-up</span>
          </CardElevated>

          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Isi Saldo Deposit</h2>
            <div className="flex flex-col gap-gutter-md">
              <div className="relative flex items-center w-full max-w-md">
                <span aria-hidden="true" className="material-symbols-outlined text-title-md text-dark-on-surface-variant absolute left-3 pointer-events-none">
                  attach_money
                </span>
                <input
                  type="number"
                  placeholder="Masukkan jumlah deposit"
                  className="w-full pl-10 pr-3 py-2 rounded bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md placeholder:text-dark-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <button type="button" className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-dark-surface-container-lowest text-dark-primary border border-dark-outline-variant font-body hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change">
                  QRIS
                </button>
                <button type="button" className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-dark-surface-container-lowest text-dark-primary border border-dark-outline-variant font-body hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change">
                  Transfer Bank
                </button>
              </div>
              <button type="button" className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change">
                Ajukan Deposit
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
