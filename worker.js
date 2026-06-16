// Change this to your secret password!
const ADMIN_PASSWORD = "MySecretPassword123"; 

export const onRequest = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);

  // Pull the saved string from your database binding.
  let sharedString = await env.STRING_STORE?.get("my_string") || "Default String Value";

  // --- ROUTE 1: THE SUBPAGE TO CHANGE THE STRING ---
  if (url.pathname === "/change") {
    let statusMessage = "";

    if (request.method === "POST") {
      const formData = await request.formData();
      const password = formData.get("password");
      const newString = formData.get("newString");

      if (password !== ADMIN_PASSWORD) {
        statusMessage = `<p style="color:red; font-weight:bold;">❌ Incorrect Password!</p>`;
      } else if (newString) {
        await env.STRING_STORE.put("my_string", newString);
        sharedString = newString; 
        statusMessage = `<p style="color:green; font-weight:bold;">✅ String updated successfully!</p>`;
      }
    }

    return new Response(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>String Controller</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { font-family: -apple-system, sans-serif; background: #f4f6f9; padding: 40px 20px; max-width: 500px; margin: 0 auto; }
          .card { background: white; padding: 25px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          input, button { width: 100%; padding: 12px; margin: 8px 0; box-sizing: border-box; border-radius: 6px; border: 1px solid #ccc; font-size: 16px; }
          button { background: #0070f3; color: white; border: none; font-weight: bold; cursor: pointer; }
          button:hover { background: #0051cb; }
          code { background: #eee; padding: 4px 8px; border-radius: 4px; word-break: break-all; }
        </style>
      </head>
      <body>
        <div class="card">
          <h2>Live App String</h2>
          <p>Current: <code>${sharedString}</code></p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
          <h3>Update Value</h3>
          ${statusMessage}
          <form method="POST">
            <input type="text" name="newString" placeholder="Enter new string..." required autocomplete="off">
            <input type="password" name="password" placeholder="Admin Password" required>
            <button type="submit">Save Changes</button>
          </form>
        </div>
      </body>
      </html>
    `, { headers: { "Content-Type": "text/html" } });
  }

  // --- ROUTE 2: MAIN PAGE (Returns ONLY the clean string) ---
  return new Response(sharedString, {
    headers: { 
      "Content-Type": "text/plain",
      "Access-Control-Allow-Origin": "*" 
    }
  });
};
