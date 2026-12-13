import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { CreditCard, Plus, History, IndianRupee } from 'lucide-react'
import { vendorService } from '@/services/vendorService'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/hooks/useToast'
import { extractApiError } from '@/lib/axios'
import { formatCurrency, formatDateTime } from '@/lib/utils'

export default function VendorCredit() {
  const qc = useQueryClient()
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null)
  const [newAcct, setNewAcct] = useState({ customerName: '', customerPhone: '', villageName: '' })
  const [txForm, setTxForm] = useState({ type: 'CREDIT', amount: '', description: '' })

  const { data: accounts, isLoading } = useQuery({
    queryKey: ['vendor-credit-accounts'],
    queryFn: vendorService.getCreditAccounts,
  })

  const { data: history } = useQuery({
    queryKey: ['vendor-credit-history', selectedAccountId],
    queryFn: () => vendorService.getCreditHistory(selectedAccountId!),
    enabled: !!selectedAccountId,
  })

  const createAcctMutation = useMutation({
    mutationFn: () => vendorService.createCreditAccount(newAcct),
    onSuccess: (created) => {
      toast({ title: 'Credit account created', variant: 'success' })
      setNewAcct({ customerName: '', customerPhone: '', villageName: '' })
      setSelectedAccountId(created.id)
      qc.invalidateQueries({ queryKey: ['vendor-credit-accounts'] })
    },
    onError: (err) => toast({ title: 'Failed', description: extractApiError(err), variant: 'destructive' }),
  })

  const addTxMutation = useMutation({
    mutationFn: () =>
      vendorService.addCreditTransaction({
        creditAccountId: selectedAccountId!,
        type: txForm.type,
        amount: Number(txForm.amount),
        description: txForm.description || txForm.type,
      }),
    onSuccess: () => {
      toast({ title: 'Transaction recorded', variant: 'success' })
      setTxForm({ type: 'CREDIT', amount: '', description: '' })
      qc.invalidateQueries({ queryKey: ['vendor-credit-accounts'] })
      qc.invalidateQueries({ queryKey: ['vendor-credit-history', selectedAccountId] })
      qc.invalidateQueries({ queryKey: ['vendor-dashboard'] })
    },
    onError: (err) => toast({ title: 'Transaction failed', description: extractApiError(err), variant: 'destructive' }),
  })

  const totalOutstanding = (accounts ?? []).reduce((sum, a) => sum + Number(a.outstandingBalance ?? 0), 0)
  const selectedAccount = (accounts ?? []).find((a) => a.id === selectedAccountId)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-earth-800">Digital Credit Ledger</h1>
          <p className="text-sm text-muted mt-0.5">Manage village customer credit accounts and repayments</p>
        </div>
        <div className="bg-white border border-ivory-200 rounded-xl px-4 py-2 flex items-center gap-2">
          <IndianRupee className="h-4 w-4 text-forest-600" />
          <span className="text-xs text-muted">Total Outstanding:</span>
          <span className="font-bold text-earth-800">{formatCurrency(totalOutstanding)}</span>
        </div>
      </div>

      {/* Add credit account */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Plus className="h-4 w-4 text-forest-600" /> New Customer Credit Account</CardTitle></CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createAcctMutation.mutate()
            }}
            className="grid sm:grid-cols-4 gap-3 items-end"
          >
            <Input
              label="Customer Name"
              placeholder="e.g. Kavitha"
              value={newAcct.customerName}
              onChange={(e) => setNewAcct({ ...newAcct, customerName: e.target.value })}
              required
            />
            <Input
              label="Phone Number"
              placeholder="10-digit mobile"
              value={newAcct.customerPhone}
              onChange={(e) => setNewAcct({ ...newAcct, customerPhone: e.target.value })}
              required
            />
            <Input
              label="Village"
              placeholder="e.g. Karaikudi"
              value={newAcct.villageName}
              onChange={(e) => setNewAcct({ ...newAcct, villageName: e.target.value })}
              required
            />
            <Button type="submit" loading={createAcctMutation.isPending}>Create Account</Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Accounts list */}
        <Card>
          <CardHeader><CardTitle>Customer Accounts ({accounts?.length ?? 0})</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
            ) : !accounts || accounts.length === 0 ? (
              <div className="text-center py-8">
                <CreditCard className="h-10 w-10 text-sage-300 mx-auto mb-2" />
                <p className="text-sm text-muted">No credit accounts yet.</p>
              </div>
            ) : (
              accounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => setSelectedAccountId(acc.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    selectedAccountId === acc.id
                      ? 'border-forest-500 bg-forest-50'
                      : 'border-ivory-200 hover:border-forest-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-earth-800">{acc.customerName}</p>
                      <p className="text-xs text-muted">{acc.customerPhone} · {acc.villageName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-earth-800">{formatCurrency(acc.outstandingBalance)}</p>
                      <p className="text-xs text-muted">Balance</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        {/* Selected account ledger */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-4 w-4 text-forest-600" />
              {selectedAccount ? `${selectedAccount.customerName} — Ledger` : 'Select an Account'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedAccount ? (
              <p className="text-sm text-muted py-8 text-center">Select a customer account on the left to record credit/repayment or view history.</p>
            ) : (
              <div className="space-y-5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    addTxMutation.mutate()
                  }}
                  className="grid sm:grid-cols-2 gap-3 p-4 bg-ivory-100 rounded-xl"
                >
                  <div>
                    <label className="block text-xs font-medium text-earth-700 mb-1">Type</label>
                    <select
                      value={txForm.type}
                      onChange={(e) => setTxForm({ ...txForm, type: e.target.value })}
                      className="input-base"
                    >
                      <option value="CREDIT">Credit Given (+)</option>
                      <option value="REPAYMENT">Repayment Received (-)</option>
                      <option value="ADJUSTMENT">Adjustment</option>
                    </select>
                  </div>
                  <Input
                    label="Amount (₹)"
                    type="number"
                    min={1}
                    step="0.01"
                    value={txForm.amount}
                    onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })}
                    required
                  />
                  <div className="sm:col-span-2">
                    <Input
                      label="Description"
                      placeholder="e.g. Weekly groceries"
                      value={txForm.description}
                      onChange={(e) => setTxForm({ ...txForm, description: e.target.value })}
                      required
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <Button type="submit" size="sm" loading={addTxMutation.isPending}>Record Entry</Button>
                  </div>
                </form>

                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {!history || history.length === 0 ? (
                    <p className="text-sm text-muted text-center py-4">No transactions yet.</p>
                  ) : (
                    history.map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between p-3 rounded-xl border border-ivory-200 text-sm">
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge variant={tx.type === 'REPAYMENT' ? 'success' : 'warning'}>{tx.type}</Badge>
                            <span className="font-medium text-earth-800">{tx.description}</span>
                          </div>
                          <p className="text-xs text-muted mt-1">{formatDateTime(tx.createdAt)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-earth-800">{formatCurrency(tx.amount)}</p>
                          <p className="text-xs text-muted">Bal: {formatCurrency(tx.balanceAfter)}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
