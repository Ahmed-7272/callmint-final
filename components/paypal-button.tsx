"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

interface PayPalButtonProps {
  plan: {
    name: string
    monthlyPrice: number
    annualPrice: number
  }
  isAnnual: boolean
}

export function PayPalButton({ plan, isAnnual }: PayPalButtonProps) {
  const handlePayPalPayment = () => {
    const amount = isAnnual ? plan.annualPrice * 12 : plan.monthlyPrice
    const planType = isAnnual ? "Annual" : "Monthly"

    // PayPal payment configuration
    const paypalConfig = {
      business: "your-paypal-business-email@example.com", // Replace with your PayPal business email
      item_name: `CallMint.tech ${plan.name} Plan - ${planType}`,
      amount: amount,
      currency_code: "USD",
      return_url: `${window.location.origin}/payment-success`,
      cancel_return: `${window.location.origin}/payment-cancelled`,
      notify_url: `${window.location.origin}/api/paypal-ipn`, // For payment notifications
    }

    // Create PayPal payment URL
    const paypalUrl = new URL("https://www.paypal.com/cgi-bin/webscr")
    paypalUrl.searchParams.append("cmd", "_xclick")
    paypalUrl.searchParams.append("business", paypalConfig.business)
    paypalUrl.searchParams.append("item_name", paypalConfig.item_name)
    paypalUrl.searchParams.append("amount", paypalConfig.amount.toString())
    paypalUrl.searchParams.append("currency_code", paypalConfig.currency_code)
    paypalUrl.searchParams.append("return", paypalConfig.return_url)
    paypalUrl.searchParams.append("cancel_return", paypalConfig.cancel_return)
    paypalUrl.searchParams.append("notify_url", paypalConfig.notify_url)

    // Add custom variables for tracking
    paypalUrl.searchParams.append(
      "custom",
      JSON.stringify({
        plan: plan.name,
        billing: planType,
        timestamp: Date.now(),
      }),
    )

    // For demo purposes, show the payment details
    const confirmPayment = confirm(
      `Proceed to PayPal payment?\n\n` +
        `Plan: ${plan.name}\n` +
        `Billing: ${planType}\n` +
        `Amount: $${amount} USD\n\n` +
        `Click OK to redirect to PayPal (in production, this would open the actual PayPal checkout)`,
    )

    if (confirmPayment) {
      // In production, uncomment the line below to redirect to PayPal
      // window.location.href = paypalUrl.toString()

      // For demo, simulate successful payment
      setTimeout(() => {
        alert(
          `✅ Payment Successful!\n\nTransaction Details:\n- Plan: ${plan.name}\n- Amount: $${amount}\n- Billing: ${planType}\n\nWelcome to CallMint.tech!`,
        )
      }, 1000)
    }
  }

  return (
    <Button
      className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
      onClick={handlePayPalPayment}
    >
      <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
        <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106zm14.146-14.42a3.35 3.35 0 0 0-.607-.541c-.013.076-.026.175-.041.26-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81.394.45.67.99.824 1.607z" />
      </svg>
      Pay with PayPal
      <ArrowRight className="w-4 h-4 ml-2" />
    </Button>
  )
}
