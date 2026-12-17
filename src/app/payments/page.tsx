export default function PaymentsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Payments</h1>
      <div className="rounded border p-4 space-y-2">
        <p className="font-semibold">M-PESA PayBill</p>
        <p>Business Number: <span className="font-mono">222111</span></p>
        <p>Account Number: <span className="font-mono">REDA#CUSTOMER_CODE</span></p>
        <p className="text-sm text-muted-foreground">Example: REDA#ABC123 (example only)</p>
      </div>
      <ol className="list-decimal pl-6 space-y-1 text-sm">
        <li>Open M-PESA.</li>
        <li>Select Lipa na M-PESA.</li>
        <li>Select Pay Bill.</li>
        <li>Enter Business Number 222111.</li>
        <li>Enter account number REDA# followed by your customer code.</li>
        <li>Enter approved quotation/invoice amount.</li>
        <li>Confirm and enter M-PESA PIN.</li>
      </ol>
      <p className="text-sm text-muted-foreground">Never share your M-PESA PIN or OTP.</p>
    </div>
  );
}
