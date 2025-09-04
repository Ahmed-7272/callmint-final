import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { plan, amount } = await request.json()
    
    // TODO: Replace with your actual PayPal client ID and secret
    const clientId = process.env.PAYPAL_CLIENT_ID
    const clientSecret = process.env.PAYPAL_CLIENT_SECRET
    
    // Get access token
    const authResponse = await fetch('https://api-m.sandbox.paypal.com/v1/oauth2/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    })
    
    const authData = await authResponse.json()
    const accessToken = authData.access_token
    
    // Create order
    const orderResponse = await fetch('https://api-m.sandbox.paypal.com/v2/checkout/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [
          {
            amount: {
              currency_code: 'USD',
              value: amount.toString(),
            },
            description: `CallMint.tech ${plan} Plan`,
          },
        ],
        application_context: {
          return_url: `${request.nextUrl.origin}/payment-success`,
          cancel_url: `${request.nextUrl.origin}/payment-cancelled`,
        },
      }),
    })
    
    const orderData = await orderResponse.json()
    
    return NextResponse.json({ orderId: orderData.id })
  } catch (error) {
    console.error('PayPal order error:', error)
    return NextResponse.json(
      { error: 'Failed to create PayPal order' },
      { status: 500 }
    )
  }
}
