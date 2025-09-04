import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()

    // Verify the IPN with PayPal
    const verifyUrl = "https://ipnpb.paypal.com/cgi-bin/webscr" // Use 'https://ipnpb.sandbox.paypal.com/cgi-bin/webscr' for sandbox

    const verifyResponse = await fetch(verifyUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: `cmd=_notify-validate&${body}`,
    })

    const verifyResult = await verifyResponse.text()

    if (verifyResult === "VERIFIED") {
      // Parse the IPN data
      const params = new URLSearchParams(body)
      const paymentStatus = params.get("payment_status")
      const txnId = params.get("txn_id")
      const receiverEmail = params.get("receiver_email")
      const amount = params.get("mc_gross")
      const currency = params.get("mc_currency")
      const custom = params.get("custom")

      // Verify this is for your business
      if (receiverEmail === "your-paypal-business-email@example.com") {
        if (paymentStatus === "Completed") {
          // Payment successful - activate user's subscription
          console.log("Payment completed:", {
            txnId,
            amount,
            currency,
            custom: custom ? JSON.parse(custom) : null,
          })

          // Here you would:
          // 1. Update your database with the payment info
          // 2. Activate the user's subscription
          // 3. Send confirmation email
          // 4. Set up the user's AI agents

          // Example database update (replace with your actual database logic):
          // await updateUserSubscription({
          //   transactionId: txnId,
          //   amount: parseFloat(amount),
          //   currency,
          //   status: 'active',
          //   planDetails: custom ? JSON.parse(custom) : null
          // })

          return NextResponse.json({ status: "success" })
        } else {
          console.log("Payment not completed:", paymentStatus)
          return NextResponse.json({ status: "payment_not_completed" })
        }
      } else {
        console.log("Invalid receiver email:", receiverEmail)
        return NextResponse.json({ status: "invalid_receiver" }, { status: 400 })
      }
    } else {
      console.log("IPN verification failed")
      return NextResponse.json({ status: "verification_failed" }, { status: 400 })
    }
  } catch (error) {
    console.error("IPN processing error:", error)
    return NextResponse.json({ status: "error" }, { status: 500 })
  }
}
