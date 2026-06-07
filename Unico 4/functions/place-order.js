// functions/place-order.js
export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const { amount, purchase_order_id, purchase_order_name, return_url } = body;

    // Standard Khalti Sandbox Payment Endpoint
    const KHALTI_API_URL = "https://a.khalti.com/api/v2/epayment/initiate/";
    
    // Test Live Public Key Secret (Do not use production keys in static code)
    const KHALTI_SECRET_KEY = "Key 1234567890abcdef1234567890abcdef"; 

    const payload = {
      return_url: return_url,
      website_url: return_url.split('/checkout')[0],
      amount: Math.round(amount * 100), // Khalti expects amounts in Paisa (NPR 1 = 100 Paisa)
      purchase_order_id: purchase_order_id,
      purchase_order_name: purchase_order_name || "UNICO Order Check",
      customer_info: {
        name: "Test Customer",
        email: "test@example.com",
        phone: "9800000000"
      }
    };

    const khaltiResponse = await fetch(KHALTI_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Key ${KHALTI_SECRET_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await khaltiResponse.json();

    if (data.payment_url) {
      return new Response(JSON.stringify({ payment_url: data.payment_url }), {
        headers: { "Content-Type": "application/json" }
      });
    } else {
      return new Response(JSON.stringify({ error: "Khalti Initialization Failed", details: data }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}