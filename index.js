import express from "express";
import axios from "axios";

const app = express();
app.use(express.json());

const TOKEN = process.env.TOKEN;      // tu Access Token
const PHONE_ID = process.env.PHONE_ID; // tu Phone Number ID
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || "botclave";

const canales = {
  "2125777": "https://t.me/canal1",
  "3456789": "https://t.me/canal2",
  "5551111": "https://t.me/canal3",
  "7779999": "https://t.me/canal4",
};

// Webhook GET → verificación
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("Webhook verificado!");
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// Webhook POST → mensajes
app.post("/webhook", async (req, res) => {
  try {
    const entry = req.body.entry?.[0];
    const message = entry?.changes?.[0]?.value?.messages?.[0];

    if (message && message.text) {
      const from = message.from;
      const body = message.text.body.trim();
      const link = canales[body];
      const respuesta = link
        ? `✅ Aquí tienes tu canal: ${link}`
        : "❌ Clave inválida. Intenta de nuevo.";

      await axios.post(
        `https://graph.facebook.com/v22.0/${PHONE_ID}/messages`,
        {
          messaging_product: "whatsapp",
          to: from,
          type: "text",
          text: { body: respuesta },
        },
        { headers: { Authorization: `Bearer ${TOKEN}` } }
      );
    }
  } catch (err) {
    console.error(err);
  }
  res.sendStatus(200);
});

// Puerto dinámico
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Servidor activo en puerto ${PORT}`));
